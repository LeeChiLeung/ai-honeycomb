import { Request, Response, NextFunction } from "express";
import { checkToken } from "@/plugins/token";
import { tokenError, accountBanned, error } from "@/core/resFnList";

export default function jwtCheck<T>(secret: string) {
  return async function (req: Request, res: Response, next: NextFunction) {
    const authHeader = req.headers["authorization"];
    if (!authHeader) return res.status(401).send(tokenError())

    try {
      // 兼容现有管理后台直接传 JWT 的行为，也支持标准 Bearer 认证。
      const token = authHeader.startsWith("Bearer ") ? authHeader : `Bearer ${authHeader}`;
      const decoded: any = await checkToken(secret, token);
      if (decoded) req.user = decoded.data ?? decoded;
      return next();
    } catch (e) {
      return res.status(401).send(tokenError())
    }
  };
}
