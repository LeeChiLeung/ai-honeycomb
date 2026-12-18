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
      code: z.string().trim().min(1),
      name: z.string().trim().min(1),
      weight: z.number(),
      models: z.array(quickModelItemSchema).max(100).optional(),
    },
    "body",
  ),
  async (req, res) => {
    const { code, name, weight, models } = req.body;

    try {
      const supplierId = await u.knex.transaction(async (trx) => {
        const [insertedId] = await trx("t_supplier").insert({
          code,
          creationTime: Date.now(),
          name,
          weight,
          state: 1,
        });
        const id = Number(insertedId);
        if (Array.isArray(models) && models.length > 0) {
          await syncSupplierQuickModels(trx, id, models);
        }
        return id;
      });

      res.status(200).send(success({ id: supplierId }, "新增成功"));
    } catch (err: any) {
      res.status(400).send(error(err?.message ?? "新增供应商失败"));
    }
  },
);
