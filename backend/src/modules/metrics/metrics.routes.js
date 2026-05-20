import { Router } from "express";

import { requireAuth } from "../../middlewares/auth-middleware.js";
import { ok } from "../../utils/api-response.js";
import { asyncHandler } from "../../utils/async-handler.js";
import { getLogs, getOverview } from "./metrics.service.js";

const metricsRouter = Router();

metricsRouter.get(
  "/overview",
  requireAuth,
  asyncHandler(async (req, res) => {
    res.json(ok({ overview: await getOverview(req.user.id) }, "获取统计概览成功"));
  })
);

metricsRouter.get(
  "/logs",
  requireAuth,
  asyncHandler(async (req, res) => {
    res.json(ok({ logs: await getLogs(req.user.id) }, "获取阅读日志成功"));
  })
);

export { metricsRouter };
