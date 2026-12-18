import express from "express";
import u from "@/utils";

import { z } from "zod";
import { success, error } from "@/lib/responseFormat";
import { validateFields } from "@/middleware/middleware";
import { getSystemConfig } from "../../../../../shared/systemConfig";
const router = express.Router();

export default router.post(
  "/",
  validateFields(
    {
      userName: z.string(),
      phone: z.string(),
      password: z.string(),
      verificationCode: z.string(),
      agreeUserAgreement: z.boolean().optional(),
    },
    "body",
  ),
  async (req, res) => {
    const { userName, phone, password, verificationCode, agreeUserAgreement } = req.body;

    // 校验用户协议确认状态应在加锁和消费短信验证码之前完成
    const systemConfig = await getSystemConfig(u.knex);
    if (systemConfig.userAgreement.trim() && agreeUserAgreement !== true) {
      return res.status(400).send(error("请先阅读并同意用户协议"));
    }

    // 分布式锁，防止并发重复注册
    const lockKey = `toonflowApi:register:lock:${phone}`;
    const lockAcquired = await u.redis.raw.set(lockKey, "1", "EX", 10, "NX");
    if (!lockAcquired) return res.status(400).send(error("请勿重复提交"));

    try {
      //查询是否存在
      const phoneData = await u.knex("t_user").where({ phone }).first();
      if (phoneData) return res.status(400).send(error("手机号已被注册"));

      // 验证验证码
      const codeKey = `toonflowApi:sms:code:${phone}`;

      const storedCode = await u.redis.get(codeKey);

      if (!storedCode || storedCode != verificationCode) {
        return res.status(400).send(error("验证码错误"));
      }
      // 删除已使用的验证码
      await u.redis.delete(codeKey);

      await u.knex("t_user").insert({
        userName,
        phone,
        state: 1,
        password: u.md5(password),
        createTime: Date.now(),
      });

      res.status(200).send(success("注册成功"));
    } finally {
      await u.redis.raw.del(lockKey);
    }
  },
);
