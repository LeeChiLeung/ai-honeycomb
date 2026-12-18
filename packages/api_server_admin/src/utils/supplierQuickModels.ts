import type { Knex } from "knex";
import { z } from "zod";

export const quickModelItemSchema = z.object({
  id: z.number().int().positive().optional(),
  name: z.string().trim().min(1, "模型 ID 不能为空").max(255),
  codeName: z.string().trim().min(1).max(255).optional(),
  type: z.enum(["text", "image", "video", "audio"]),
  billingType: z.union([z.literal(0), z.literal(1), z.literal(2)]).optional(),
  inputPrice: z.number().min(0).optional(),
  outputPrice: z.number().min(0).optional(),
  fixedPrice: z.number().min(0).optional(),
  state: z.union([z.literal(0), z.literal(1), z.literal(2)]).optional(),
});

export type QuickModelInput = z.infer<typeof quickModelItemSchema>;

export interface QuickModelSummary {
  id: number;
  name: string;
  codeName: string;
  supplierId: number;
  type: "text" | "image" | "video" | "audio";
  state: number;
  billingType: number;
  inputPrice?: number;
  outputPrice?: number;
  fixedPrice?: number;
}

function resolveQuickBilling(item: QuickModelInput): { billingType: 0 | 1 | 2; billingData: string } {
  const billingType: 0 | 1 | 2 = item.billingType ?? (item.type === "text" ? 0 : 1);
  if (billingType === 0) {
    return {
      billingType,
      billingData: JSON.stringify({
        inputPrice: Number(item.inputPrice ?? 0),
        outputPrice: Number(item.outputPrice ?? 0),
      }),
    };
  }
  return {
    billingType,
    billingData: JSON.stringify({
      fixedPrice: Number(item.fixedPrice ?? 0),
    }),
  };
}

export function formatQuickModelSummary(row: {
  id?: number;
  name: string;
  codeName: string;
  supplierId?: number | null;
  type: string;
  state?: number | null;
  billingType: number;
  billingData: string;
}): QuickModelSummary {
  let parsed: Record<string, unknown> = {};
  try {
    parsed = typeof row.billingData === "string" ? JSON.parse(row.billingData) : {};
  } catch {}

  return {
    id: Number(row.id ?? 0),
    name: row.name,
    codeName: row.codeName,
    supplierId: Number(row.supplierId ?? 0),
    type: row.type as QuickModelSummary["type"],
    state: Number(row.state ?? 1),
    billingType: row.billingType,
    ...(typeof parsed.inputPrice === "number" ? { inputPrice: parsed.inputPrice } : {}),
    ...(typeof parsed.outputPrice === "number" ? { outputPrice: parsed.outputPrice } : {}),
    ...(typeof parsed.fixedPrice === "number" ? { fixedPrice: parsed.fixedPrice } : {}),
  };
}

export async function syncSupplierQuickModels(
  trx: Knex.Transaction,
  supplierId: number,
  models: QuickModelInput[],
  removeModelIds: number[] = [],
): Promise<void> {
  const seenCodeNames = new Set<string>();
  for (const item of models) {
    const codeName = (item.codeName ?? item.name).trim();
    if (seenCodeNames.has(codeName)) {
      throw new Error(`模型代号重复: ${codeName}`);
    }
    seenCodeNames.add(codeName);
  }

  if (removeModelIds.length > 0) {
    await trx("t_model")
      .where("supplierId", supplierId)
      .whereIn("id", removeModelIds)
      .del();
  }

  const existingRows = await trx("t_model")
    .where("supplierId", supplierId)
    .select("id", "codeName");

  for (const item of models) {
    const name = item.name.trim();
    const codeName = (item.codeName ?? item.name).trim();
    const conflict = existingRows.find((row) => row.codeName === codeName && row.id !== item.id);
    if (conflict) {
      throw new Error(`该供应商下已存在代号为 ${codeName} 的模型`);
    }

    const { billingType, billingData } = resolveQuickBilling(item);
    const state = item.state ?? 1;

    if (item.id) {
      const ownsRow = existingRows.some((row) => row.id === item.id);
      if (!ownsRow) {
        throw new Error(`模型 ID ${item.id} 不属于当前供应商`);
      }
      const updatePayload: Record<string, unknown> = {
        name,
        codeName,
        type: item.type,
        state,
      };
      // Only overwrite billing when caller explicitly provided billing settings.
      if (
        item.billingType !== undefined ||
        item.inputPrice !== undefined ||
        item.outputPrice !== undefined ||
        item.fixedPrice !== undefined
      ) {
        updatePayload.billingType = billingType;
        updatePayload.billingData = billingData;
      }
      await trx("t_model").where({ id: item.id, supplierId }).update(updatePayload);
    } else {
      const [insertedId] = await trx("t_model").insert({
        name,
        codeName,
        supplierId,
        type: item.type,
        ability: "[]",
        quality: "[]",
        state,
        billingType,
        billingData,
        returnOfViolations: 1,
        returnOnFailure: 1,
        fuse: 1,
        illustrate: "",
        incrRate: 0,
        visible: 1,
        visibleUsers: "[]",
      });
      existingRows.push({ id: Number(insertedId), codeName });
    }
  }
}
