import crypto from "crypto";
import { round } from "mathjs";

/** 验证计全回调签名 */
function verifySign(params: Record<string, any>, secret: string) {
  const sign = params.sign;
  if (!sign) return false;
  const sorted = Object.keys(params)
    .filter((k) => params[k] !== "" && params[k] !== undefined && params[k] !== null && k !== "sign")
    .sort()
    .map((k) => `${k}=${params[k]}`)
    .join("&");
  const expected = crypto
    .createHash("md5")
    .update(sorted + "&key=" + secret)
    .digest("hex")
    .toUpperCase();
  // 使用 timingSafeEqual 防止时序攻击

  if (sign.length !== expected.length) return false;

  return crypto.timingSafeEqual(Buffer.from(sign), Buffer.from(expected));
}
// 计全支付平台异步回调通知
import express from "express";
import u from "@/utils";

import { v4 as uuidv4 } from "uuid";
import { z } from "zod";
import { success, error } from "@/lib/responseFormat";
import { validateFields } from "@/middleware/middleware";
const router = express.Router();

export default router.post("/", async (req, res) => {
  try {
    const body = req.body;

    const paySecret = process.env.PRIVATE_KEY as string;
    const mchNo = process.env.MCHNO as string;

    // 1. 验签
    if (!verifySign(body, paySecret)) {
      return res.status(200).send(success("签名失败"));
    }

    // 2. 验证商户号，防止伪造
    if (body.mchNo !== mchNo) {
      return res.status(200).send(success("非法商户号"));
    }

    let { mchOrderNo, state, amount, extParam, wayCode } = body;
    try {
      extParam = JSON.parse(extParam);
    } catch {
      return res.status(200).send(success("扩展参数解析失败"));
    }
    if (!extParam?.userId) return res.status(200).send(success("未找到用户ID"));
    if (!mchOrderNo) {
      return res.status(200).send(success("非法订单号"));
    }

    // 3. 查询本地订单
    const order = await u
      .knex("t_order")
      .where({ orderNumber: mchOrderNo })
      .select("status", "amount", "points", "userId", "wayCode")
      .first<{ status: number; amount: number; points: number; userId: string; wayCode: string }>();

    if (!order) {
      return res.status(200).send(success("非法订单"));
    }

    // 验证 userId 一致性，防止用户ID被篡改
    if (String(extParam.userId) !== String(order.userId)) {
      return res.status(200).send(success("用户ID不匹配"));
    }
    if (order.wayCode != wayCode) return res.status(200).send(success("支付方式错误"));
    // 4. 幂等：已处理过的订单直接返回成功，防止重放/重复通知
    if (order.status !== 1) {
      return res.send("success");
    }

    // 5. 校验金额一致（使用 mathjs.round 避免浮点精度问题），防止篡改
    if (Number(amount) !== round(Number(order.amount) * 100)) {
      return res.status(200).send(success("amount mismatch"));
    }

    // 6. state=2 表示支付成功，原子更新订单状态
    if (Number(state) === 2) {
      // 条件更新：仅 status=1 时可更新为 2，返回受影响行数防止竞态重复加积分
      const affectedRows = await u.knex("t_order").where({ orderNumber: mchOrderNo, status: 1 }).update({ status: 2, paymentTime: Date.now() });

      // 仅当确实更新成功时才加积分（防止并发回调重复加积分）
      if (affectedRows > 0) {
        await u.knex("t_user").where("id", order.userId).increment("totalPoints", order.points);
      }
    } else if (Number(state)) {
      // 其他非 0/2 状态（如退款等），只更新状态不加积分
      await u
        .knex("t_order")
        .where({ orderNumber: mchOrderNo, status: 1 })
        .update({ status: Number(state), paymentTime: Date.now() });
    }

    // 7. 返回 success，告知计全不再重复通知
    res.send("success");
  } catch (e) {
    console.error(e);
    // 出错返回 fail，计全会重试
    res.status(400).send(error("失败"));
  }
});
