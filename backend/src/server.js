import { createApp } from "./app.js";
import { env } from "./config/env.js";
import { initializeDatabase } from "./infrastructure/database.js";

async function bootstrap() {
  const app = createApp();

  await initializeDatabase();

  app.listen(env.port, () => {
    console.log(`AI 阅读系统后端已启动: http://localhost:${env.port}${env.apiPrefix}`);
  });
}

bootstrap().catch((error) => {
  console.error("后端启动失败:", error);
  process.exit(1);
});
