import express from "express";
import knex from "@/utils/knex";
import { success } from "@/lib/responseFormat";
import { getSystemConfig } from "../../../../../shared/systemConfig";

const router = express.Router();

export default router.get("/", async (_req, res) => {
  const config = await getSystemConfig(knex);
  res.set("Cache-Control", "no-store");
  res.status(200).send(success(config));
});
