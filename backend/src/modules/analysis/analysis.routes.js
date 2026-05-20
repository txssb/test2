import { Router } from "express";

import { requireAuth } from "../../middlewares/auth-middleware.js";
import { ok } from "../../utils/api-response.js";
import { asyncHandler } from "../../utils/async-handler.js";
import { generateAnalysisReport, getLatestAnalysis } from "./analysis.service.js";

const analysisRouter = Router();

analysisRouter.post(
  "/:bookId",
  requireAuth,
  asyncHandler(async (req, res) => {
    const report = await generateAnalysisReport(req.user.id, req.params.bookId);
    res.status(201).json(ok({ report }, "分析报告生成成功"));
  })
);

analysisRouter.get(
  "/:bookId",
  requireAuth,
  asyncHandler(async (req, res) => {
    const report = await getLatestAnalysis(req.user.id, req.params.bookId);
    res.json(ok({ report }, "获取分析报告成功"));
  })
);

export { analysisRouter };
