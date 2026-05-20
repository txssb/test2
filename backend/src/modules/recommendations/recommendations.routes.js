import { Router } from "express";

import { requireAuth } from "../../middlewares/auth-middleware.js";
import { ok } from "../../utils/api-response.js";
import { asyncHandler } from "../../utils/async-handler.js";
import { generateRecommendation } from "./recommendations.service.js";

const recommendationsRouter = Router();

recommendationsRouter.post(
  "/",
  requireAuth,
  asyncHandler(async (req, res) => {
    const data = await generateRecommendation({
      userId: req.user.id,
      goal: req.body.goal
    });
    res.json(ok(data, "推荐生成成功"));
  })
);

export { recommendationsRouter };
