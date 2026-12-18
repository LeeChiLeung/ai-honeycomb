import { Express } from "express";

import userToken from "@/middleware/token/userToken";
import checkApiKey from "@/middleware/token/checkApiKey";
import httpLogger from "@/middleware/httpLogger";
import checkApiMaxReqPerMin from "@/middleware/maxReqPerMin/api";
import checkWebMaxReqPerMin from "@/middleware/maxReqPerMin/web";
import { tokenError, accountBanned, error, rateLimitError } from "@/core/resFnList";
//加载前中间件
export function beforeLoader(app: Express) {
  //日志记录
  app.use(httpLogger);

  //token验证
  app.use((req, res, next) => {
    const requestPath = req.path.toLowerCase();
    if (requestPath.includes("/v1/")) {
      return checkApiKey(req, res, async () => {
        const userId = req.userKey?.userId;
        if (!userId) return res.status(401).send(tokenError());

        const allowed = await checkApiMaxReqPerMin(userId);
        if (!allowed) return res.status(429).send(rateLimitError());

        return next();
      });
    }
    if (requestPath.includes("/web/")) {
      return userToken(process.env.USER_TOKEN_SECRET as string)(req, res, async () => {
        const userId = req.user?.id;
        if (!userId) return next();
        const allowed = await checkWebMaxReqPerMin(userId);
        if (!allowed) return res.status(429).send(rateLimitError());
        return next();
      });
    }
    next();
  });
}

//加载后中间件
export function afterLoader(app: Express) {}
