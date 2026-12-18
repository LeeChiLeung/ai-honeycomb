import { createGenerateVideoHandler } from "@/routes/v1/video/generateVideo";
import { transformVideoCompatBody } from "@/utils/videoCompatTransform";
import { captureTaskSubmission } from "@/utils/taskSubmission";

import express from "express";
import u from "@/utils";

import { v4 as uuidv4 } from "uuid";
import { z } from "zod";
import { success, error } from "@/lib/responseFormat";
import { validateFields } from "@/middleware/middleware";
const router = express.Router();

export default router.post(
  "/",
  validateFields({
    model: z.string(),
    prompt: z.string(),
    duration: z.number().optional(),
    size: z.string().optional(),
    resolution: z.string().optional(), // 分辨率
    images: z.array(z.string()).optional().nullable(), // 图片/视频/音频
    metadata: z.any().optional(),
  }),
  async (req: any, res: any) => {
    try {
      req.body = transformVideoCompatBody(req.body);
    } catch (e) {
      return res.status(400).send(error(u.error(e)?.message ?? "参数错误"));
    }

    try {
      const task = await captureTaskSubmission(createGenerateVideoHandler(u), req);
      return res.json({ id: task.taskId, ...(task.statusUrl ? { status_url: task.statusUrl } : {}) });
    } catch (err: any) {
      return res.status(400).send(error(err?.message ?? "任务提交失败"));
    }
  },
);
