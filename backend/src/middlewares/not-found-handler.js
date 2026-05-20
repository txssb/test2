import { fail } from "../utils/api-response.js";

export function notFoundHandler(req, res) {
  return res.status(404).json(
    fail({
      message: `接口不存在: ${req.method} ${req.originalUrl}`,
      code: "ROUTE_NOT_FOUND"
    })
  );
}
