import type { Response } from "express";
import knex from "@/utils/knex";
import { logger } from "@/core/logger";
import { success } from "@/lib/responseFormat";
import { getSystemConfig } from "../../../../shared/systemConfig";
import { getTaskStatusUrl } from "../../../../shared/serviceAddresses";

export async function getTaskPublicConfig() {
  try {
    return await getSystemConfig(knex);
  } catch {
    // A failure reading optional public addresses must not invalidate a submitted task.
    logger.app.warn(["Task", "PublicUrl"], "读取异步任务公开地址失败");
    return { serverUrl: "", taskPublicUrl: "" };
  }
}

export async function sendTaskCreated(res: Response, taskId: string) {
  const statusUrl = getTaskStatusUrl(await getTaskPublicConfig(), taskId);
  return res.status(200).send({ ...success(taskId), ...(statusUrl ? { status_url: statusUrl } : {}) });
}

// Compatibility endpoints call the native submission handler, whose response uses
// res.status(...).send(success(taskId)). Capture that response without submitting twice.
export async function captureTaskSubmission(handler: (req: any, res: any) => Promise<any>, req: any) {
  let status = 200;
  let body: { code?: number; data?: unknown; message?: string; status_url?: string } | undefined;
  const capture = {
    status(code: number) { status = code; return capture; },
    send(value: typeof body) { body = value; return capture; },
  };
  await handler(req, capture);
  if (status >= 400 || body?.code !== 200 || typeof body.data !== "string" || !body.data) {
    throw new Error(body?.message || "任务提交失败");
  }
  return { taskId: body.data, statusUrl: body.status_url };
}
