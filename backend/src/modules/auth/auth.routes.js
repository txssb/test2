import { Router } from "express";

import { requireAuth } from "../../middlewares/auth-middleware.js";
import { ok } from "../../utils/api-response.js";
import { asyncHandler } from "../../utils/async-handler.js";
import { getCurrentUser, loginUser, registerUser } from "./auth.service.js";

const authRouter = Router();

authRouter.post(
  "/register",
  asyncHandler(async (req, res) => {
    const result = await registerUser(req.body);
    res.status(201).json(ok(result, "注册成功"));
  })
);

authRouter.post(
  "/login",
  asyncHandler(async (req, res) => {
    const result = await loginUser(req.body);
    res.json(ok(result, "登录成功"));
  })
);

authRouter.get(
  "/me",
  requireAuth,
  asyncHandler(async (req, res) => {
    res.json(ok({ user: getCurrentUser(req.user) }, "获取当前用户成功"));
  })
);

export { authRouter };
