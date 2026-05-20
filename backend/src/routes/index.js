import { Router } from "express";

import { analysisRouter } from "../modules/analysis/analysis.routes.js";
import { authRouter } from "../modules/auth/auth.routes.js";
import { bookshelfRouter } from "../modules/bookshelf/bookshelf.routes.js";
import { matchingRouter } from "../modules/matching/matching.routes.js";
import { metricsRouter } from "../modules/metrics/metrics.routes.js";
import { practiceRouter } from "../modules/practice/practice.routes.js";
import { recommendationsRouter } from "../modules/recommendations/recommendations.routes.js";
import { uploadsRouter } from "../modules/uploads/uploads.routes.js";
import { healthRouter } from "./health.routes.js";

const apiRouter = Router();

apiRouter.get("/", (_req, res) => {
  res.json({
    success: true,
    message: "AI 阅读系统 API 已就绪"
  });
});

apiRouter.use("/health", healthRouter);
apiRouter.use("/auth", authRouter);
apiRouter.use("/recommendations", recommendationsRouter);
apiRouter.use("/bookshelf", bookshelfRouter);
apiRouter.use("/matching", matchingRouter);
apiRouter.use("/uploads", uploadsRouter);
apiRouter.use("/analysis", analysisRouter);
apiRouter.use("/practice", practiceRouter);
apiRouter.use("/metrics", metricsRouter);

export { apiRouter };
