import { Router } from "express";

import { requireAuth } from "../../middlewares/auth-middleware.js";
import { ok } from "../../utils/api-response.js";
import { asyncHandler } from "../../utils/async-handler.js";
import { evaluateBookMatching } from "./matching.service.js";

const matchingRouter = Router();

matchingRouter.post(
  "/:bookId",
  requireAuth,
  asyncHandler(async (req, res) => {
    const result = await evaluateBookMatching(req.user.id, req.params.bookId, req.body.goal);
    res.json(ok(result, "匹配评估成功"));
  })
);

export { matchingRouter };
