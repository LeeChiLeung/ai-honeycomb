import express from "express";
import u from "@/utils";

import { v4 as uuidv4 } from "uuid";
import { z } from "zod";
import { success, error } from "@/lib/responseFormat";
import { validateFields } from "@/middleware/middleware";
const router = express.Router();

export default router.post(
  "/",
  validateFields(
    {
      taskICode: z.string(),
    },
    "body",
  ),
  async (req, res) => {
    const taskICode = req.body.taskICode as string;
    const apiKeyData = req.userKey;

    // 1. 优先读取 Redis 缓存（终态结果已由回调写入，TTL=10m）

    const cached = await u.redis.get<{ state: number }>(`toonflowApi:image:${apiKeyData?.userId}:task:${taskICode}`);

    if (cached) {
      if (cached.state === 1) {
        return res.status(200).send(success({ status: "running", id: taskICode }));
      }
    }

    // 2. 缓存未命中，回落到数据库查询
    const data = await u
      .knex("t_task")
      .where("taskICode", taskICode)
      .where("userId", apiKeyData?.userId)
      .select("state", "extractUrl", "errorReason")
      .first();

    if (!data) {
      return res.status(400).send(error("任务不存在"));
    }
    if (data.state === 1) {
      return res.status(200).send(success({ status: "running", id: taskICode }));
    }

    if (data.state === -1) {
      return res.status(200).send(success({ status: "failed", failReason: data.errorReason, id: taskICode }));
    }

    if (data.state === 2) {
      return res.status(200).send(success({ status: "success", id: taskICode, data: data.extractUrl ?? null }));
    }
    // 未知状态兜底
    return res.status(200).send(success({ status: "failed", data: "未知任务状态", id: taskICode }));
  },
);
