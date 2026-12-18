import knex from "@/utils/knex";
import getOrderNumber from "@/utils/getOrderNumber";
import crypto from "crypto";
import axios from "axios";
import { round } from "mathjs";
import { getSystemConfig } from "../../../../shared/systemConfig";
import { getPaymentNotifyUrl } from "../../../../shared/serviceAddresses";

const payMethodMap = {
  wx: "WX_NATIVE",
  zfb: "ALI_QR",
} as const;

/** 生成签名 */
function createSign(params: Record<string, any>, secret: string) {
  const sorted = Object.keys(params)
    .filter((k) => params[k] !== "" && params[k] !== undefined && params[k] !== null && k !== "sign")
    .sort()
    .map((k) => `${k}=${params[k]}`)
    .join("&");
  return crypto
    .createHash("md5")
    .update(sorted + "&key=" + secret)
    .digest("hex")
    .toUpperCase();
}

interface PayResult {
  state: boolean;
  message: string;
  data?: {
    orderNumber: string;
    payUrl?: string;
  };
}

export default async (orderInfo: {
  userId: number;
  way: "wx" | "zfb";
  goodsTitle: string;
  goodsDesc: string;
  amount: number;
  divisionMode?: 0 | 1;
  points: number;
}): Promise<PayResult> => {
  const orderNumber = getOrderNumber();
  const { userId, way, goodsTitle, goodsDesc, amount, divisionMode, points } = orderInfo;

  // 防御性校验：金额和点数必须为正
  if (amount <= 0 || points <= 0) {
    return { state: false, message: "金额和点数必须大于0" };
  }

  const mchNo = process.env.MCHNO as string;
  const appId = process.env.APPID as string;
  const paySecret = process.env.PRIVATE_KEY as string;
  const payBaseUrl = process.env.PAY_BASE_URL as string;
  const payWay = payMethodMap[way];

  if (!payWay)
    return {
      state: false,
      message: "非法的支付方式",
    };

  const channelExtra = JSON.stringify({ payDataType: "codeImgUrl" });
  const reqTime = Date.now();
  const extParam = JSON.stringify({ userId: userId });
  const systemConfig = await getSystemConfig(knex);
  const payOption: Record<string, any> = {
    mchNo,
    appId,
    mchOrderNo: orderNumber,
    amount: round(amount * 100), // 元→分，mathjs.round 避免浮点精度问题
    currency: "cny",
    subject: goodsTitle,
    body: goodsDesc,
    notifyUrl: getPaymentNotifyUrl(systemConfig.serverUrl, process.env.PAY_NOTIFY_URL || ""),
    expiredTime: 600,
    divisionMode: divisionMode ?? 0,
    reqTime: reqTime,
    version: "1.0",
    signType: "MD5",
    extParam: extParam,
    wayCode: payWay,
    channelExtra,
  };

  // 生成签名
  payOption.sign = createSign(payOption, paySecret);

  try {
    // 创建本地订单记录
    await knex("t_order").insert({
      userId,
      orderNumber,
      goodsName: goodsTitle,
      amount: amount,
      status: 0,
      type: 2,
      creationTime: reqTime,
      paymentTime: reqTime,
      points,
      wayCode: payWay,
    });

    // 请求支付网关下单

    const response = await axios.post<{ code: number; msg: string; data?: { payData?: string; orderState?: number } }>(
      `${payBaseUrl}/api/pay/unifiedOrder`,
      payOption,
    );

    const result = response.data;

    if (result.code !== 0) {
      await knex("t_order").where({ orderNumber }).update({ status: -1 });
      return { state: false, message: result.msg || "下单失败" };
    }
    await knex("t_order").where({ orderNumber }).update({ status: result.data?.orderState });

    return {
      state: true,
      message: "下单成功",
      data: {
        orderNumber,
        payUrl: result.data?.payData,
      },
    };
  } catch (err: any) {
    await knex("t_order").where({ orderNumber }).update({ status: -1 });
    return { state: false, message: err?.message || "支付请求异常" };
  }
};
