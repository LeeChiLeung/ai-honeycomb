import express from "express";
import u from "@/utils";
import { z } from "zod";
import { success, error } from "@/lib/responseFormat";
import { validateFields } from "@/middleware/middleware";
import { quickModelItemSchema, syncSupplierQuickModels } from "@/utils/supplierQuickModels";
const router = express.Router();

export default router.post(
  "/",
  validateFields(
    {
      id: z.number(),
      code: z.string().trim().min(1),
      name: z.string().trim().min(1),
      weight: z.number(),
      models: z.array(quickModelItemSchema).max(100).optional(),
      removeModelIds: z.array(z.number().int().positive()).max(100).optional(),
    },
    "body",
  ),
  async (req, res) => {
    const { id, code, name, weight, models, removeModelIds } = req.body;

    try {
      await u.knex.transaction(async (trx) => {
        const existing = await trx("t_supplier").where({ id }).first("id");
        if (!existing) {
          throw new Error("供应商不存在");
        }

        await trx("t_supplier").where({ id }).update({
          code,
          name,
          weight,
        });

        if (models !== undefined || (Array.isArray(removeModelIds) && removeModelIds.length > 0)) {
          await syncSupplierQuickModels(trx, id, models ?? [], removeModelIds ?? []);
        }
      });

      res.status(200).send(success("更新成功"));
    } catch (err: any) {
      res.status(400).send(error(err?.message ?? "更新供应商失败"));
    }
  },
);
