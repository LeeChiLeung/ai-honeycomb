import express from "express";
import knex from "@/utils/knex";
import { success } from "@/lib/responseFormat";
import { saveSystemConfig } from "../../../../../shared/systemConfig";
import { systemConfigSchema } from "@/utils/systemConfigValidation";

const router = express.Router();

export default router.post("/", async (req, res) => {
  const result = systemConfigSchema.safeParse(req.body);
  if (!result.success) {
    const errors = result.error.issues.map((issue) => `字段 ${issue.path.join(".")} ${issue.message}`);
    return res.status(400).json({ message: "参数错误", errors });
  }

  const config = await saveSystemConfig(knex, result.data);
  res.status(200).send(success(config, "保存成功"));
});
