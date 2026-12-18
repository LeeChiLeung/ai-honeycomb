import express from "express";
import u from "@/utils";
import { success, error } from "@/lib/responseFormat";
import { getTaskPublicConfig } from "@/utils/taskSubmission";
import { getTaskStatusUrl } from "../../../../../../shared/serviceAddresses";

const router = express.Router({ mergeParams: true });

export default router.get<{ taskId: string }>("/", async (req, res) => {
  const taskId = req.params.taskId;
  if (typeof taskId !== "string" || !taskId) return res.status(400).send(error("无效的任务ID"));
  if (!req.userKey?.userId) return res.status(401).send(error("请提供 API Key"));

  const task = await u.knex("t_task")
    .where({ taskICode: taskId, userId: req.userKey.userId })
    .whereIn("type", ["image", "video"])
    .select("state", "type", "extractUrl", "errorReason")
    .first();
  if (!task) return res.status(404).send(error("任务不存在"));

  const statusUrl = getTaskStatusUrl(await getTaskPublicConfig(), taskId);
  const status = task.state === 1 ? "running" : task.state === 2 ? "success" : "failed";
  const details = {
    id: taskId,
    type: task.type,
    status,
    ...(statusUrl ? { status_url: statusUrl } : {}),
    ...(status === "success" ? { result_url: task.extractUrl ?? null } : {}),
    ...(status === "failed" ? { fail_reason: task.errorReason ?? null } : {}),
  };
  return res.status(200).send(success(details));
});
