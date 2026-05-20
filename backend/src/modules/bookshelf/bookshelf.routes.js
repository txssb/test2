import { Router } from "express";

import { requireAuth } from "../../middlewares/auth-middleware.js";
import { ok } from "../../utils/api-response.js";
import { asyncHandler } from "../../utils/async-handler.js";
import { addToBookshelf, listBookshelf, updateBookshelfStatus } from "./bookshelf.service.js";

const bookshelfRouter = Router();

bookshelfRouter.get(
  "/",
  requireAuth,
  asyncHandler(async (req, res) => {
    res.json(ok({ items: await listBookshelf(req.user.id) }, "获取书架成功"));
  })
);

bookshelfRouter.post(
  "/",
  requireAuth,
  asyncHandler(async (req, res) => {
    const item = await addToBookshelf(req.user.id, req.body);
    res.status(201).json(ok({ item }, "加入书架成功"));
  })
);

bookshelfRouter.patch(
  "/:itemId",
  requireAuth,
  asyncHandler(async (req, res) => {
    const item = await updateBookshelfStatus(req.user.id, req.params.itemId, req.body);
    res.json(ok({ item }, "更新书架状态成功"));
  })
);

export { bookshelfRouter };
