import { query } from "../infrastructure/database.js";
import { HttpError } from "../utils/http-error.js";
import { verifyToken } from "../utils/token.js";

export async function requireAuth(req, _res, next) {
  try {
    const authorization = req.headers.authorization || "";
    const [scheme, token] = authorization.split(" ");

    if (scheme !== "Bearer" || !token) {
      return next(new HttpError(401, "缺少有效的 Bearer Token", "UNAUTHORIZED"));
    }

    const payload = verifyToken(token);
    if (!payload?.userId) {
      return next(new HttpError(401, "Token 无效或已过期", "INVALID_TOKEN"));
    }

    const result = await query("select * from users where id = $1", [payload.userId]);
    const row = result.rows[0];
    if (!row) {
      return next(new HttpError(401, "用户不存在", "USER_NOT_FOUND"));
    }

    req.user = {
      id: row.id,
      name: row.name,
      email: row.email,
      passwordHash: row.password_hash,
      createdAt: row.created_at
    };
    return next();
  } catch (error) {
    return next(error);
  }
}
