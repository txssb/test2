import { fail } from "../utils/api-response.js";

export function errorHandler(error, _req, res, _next) {
  const statusCode = error.statusCode || 500;
  const message = error.message || "服务器内部错误";

  if (statusCode >= 500) {
    console.error("Unhandled error:", error);
  }

  return res.status(statusCode).json(
    fail({
      message,
      code: error.code || "INTERNAL_SERVER_ERROR",
      details: error.details || null
    })
  );
}
