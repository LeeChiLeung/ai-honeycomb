import express from "express";
import u from "@/utils";
import { z } from "zod";
import { success, error } from "@/lib/responseFormat";
import { validateFields } from "@/middleware/middleware";
import { formatQuickModelSummary, type QuickModelSummary } from "@/utils/supplierQuickModels";
const router = express.Router();

export default router.post(
  "/",
  // 获取供应商
  validateFields(
    {
      id: z.number().optional(),
      name: z.string().optional().nullable(),
      code: z.string().optional().nullable(),
      fuse: z.number().optional().nullable(),
      weight: z.number().optional(),
      page: z.number().min(1).optional().default(1),
      limit: z.number().min(1).optional().default(10),
    },
    "body",
  ),
  async (req, res) => {
    const { id, name, code, fuse, weight, page, limit } = req.body;

    const offset = (Number(page) - 1) * Number(limit);

    const data = await u
      .knex("t_supplier")
      .modify((qb) => {
        if (id !== undefined) {
          qb.where("id", id);
        }
        if (name) {
          qb.where("name", "like", `%${name}%`);
        }
        if (code) {
          qb.where("code", "like", `%${code}%`);
        }
        if (fuse) {
          qb.where("fuse", fuse);
        }
        if (weight !== undefined) {
          qb.where("weight", weight);
        }
      })
      .select("*")
      .offset(offset)
      .limit(Number(limit));

    // const ids = data.map((item: any) => item.id);

    // const totalCost = await u.knex("t_task").whereIn("supplierId", ids).sum("cost as totalCost");

    const total = await u
      .knex("t_supplier")
      .modify((qb) => {
        if (id !== undefined) {
          qb.where("id", id);
        }
        if (name) {
          qb.where("name", "like", `%${name}%`);
        }
        if (code) {
          qb.where("code", "like", `%${code}%`);
        }
        if (fuse) {
          qb.where("fuse", fuse);
        }
        if (weight !== undefined) {
          qb.where("weight", weight);
        }
      })
      .count("* as total")
      .first();

    const supplierIds = data.map((item: any) => item.id).filter((sid: unknown): sid is number => typeof sid === "number");
    const modelsBySupplier = new Map<number, QuickModelSummary[]>();
    if (supplierIds.length > 0) {
      const modelRows = await u
        .knex("t_model")
        .whereIn("supplierId", supplierIds)
        .select("id", "name", "codeName", "supplierId", "type", "state", "billingType", "billingData")
        .orderBy("id", "asc");
      for (const row of modelRows) {
        if (typeof row.supplierId !== "number") continue;
        const list = modelsBySupplier.get(row.supplierId) ?? [];
        list.push(formatQuickModelSummary(row));
        modelsBySupplier.set(row.supplierId, list);
      }
    }

    const enriched = data.map((item: any) => ({
      ...item,
      models: modelsBySupplier.get(item.id) ?? [],
    }));

    res.status(200).send(success({ data: enriched, total: total?.total || 0 }));
  },
);
