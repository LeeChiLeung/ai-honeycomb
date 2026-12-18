import { Express } from "express";

import userToken from "@/middleware/token/userToken";
import httpLogger from "@/middleware/httpLogger";

//加载前中间件
export function beforeLoader(app: Express) {
  //日志记录
  app.use(httpLogger);

  //token验证
  const authenticate = userToken(process.env.ADMIN_TOKEN_SECRET as string);
  app.use((req, res, next) => {
    const path = req.path.toLowerCase().replace(/\/+$/, "");
    if ((req.method === "GET" && ["/other/getcaptcha", "/other/getsystemconfig"].includes(path)) || (req.method === "POST" && path === "/other/login")) {
      return next();
    }
    return authenticate(req, res, next);
  });
}

//加载后中间件
export function afterLoader(app: Express) {}
