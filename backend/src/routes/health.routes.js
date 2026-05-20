import { Router } from "express";

import { getDatabaseHealth } from "../infrastructure/database.js";
import { ok } from "../utils/api-response.js";

const healthRouter = Router();

healthRouter.get("/", (_req, res) => {
  return res.json(
    ok({
      service: "ai-reading-system-backend",
      status: "ok",
      timestamp: new Date().toISOString(),
      database: getDatabaseHealth()
    })
  );
});

export { healthRouter };
