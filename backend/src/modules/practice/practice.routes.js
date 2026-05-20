import { Router } from "express";

import { requireAuth } from "../../middlewares/auth-middleware.js";
import { ok } from "../../utils/api-response.js";
import { asyncHandler } from "../../utils/async-handler.js";
import { generatePracticeSet, getLatestPracticeSet, submitPracticeAnswers } from "./practice.service.js";

const practiceRouter = Router();

practiceRouter.post(
  "/:bookId/generate",
  requireAuth,
  asyncHandler(async (req, res) => {
    const set = await generatePracticeSet(req.user.id, req.params.bookId, req.body?.count);
    res.status(201).json(ok({ set }, "练习题生成成功"));
  })
);

practiceRouter.get(
  "/:bookId",
  requireAuth,
  asyncHandler(async (req, res) => {
    const set = await getLatestPracticeSet(req.user.id, req.params.bookId);
    res.json(ok({ set }, "获取练习题成功"));
  })
);

practiceRouter.post(
  "/:setId/submit",
  requireAuth,
  asyncHandler(async (req, res) => {
    const record = await submitPracticeAnswers(req.user.id, req.params.setId, req.body.answers);
    res.json(ok({ record }, "提交练习成功"));
  })
);

export { practiceRouter };
