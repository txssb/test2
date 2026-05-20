import dotenv from "dotenv";

dotenv.config();

function readRequiredEnv(name, fallback = "") {
  return process.env[name] || fallback;
}

function readBooleanEnv(name, fallback = false) {
  const value = process.env[name];
  if (value === undefined) {
    return fallback;
  }

  return ["1", "true", "yes", "on"].includes(String(value).toLowerCase());
}

export const env = {
  nodeEnv: readRequiredEnv("NODE_ENV", "development"),
  port: Number(readRequiredEnv("PORT", "3000")),
  apiPrefix: readRequiredEnv("API_PREFIX", "/api"),
  databaseUrl: readRequiredEnv("DATABASE_URL", ""),
  tokenSecret: readRequiredEnv("TOKEN_SECRET", "dev-token-secret"),
  aiProvider: readRequiredEnv("AI_PROVIDER", "mock"),
  aiEnabled: readBooleanEnv("AI_ENABLED", false),
  aiApiKey: readRequiredEnv("AI_API_KEY", ""),
  aiBaseUrl: readRequiredEnv("AI_BASE_URL", "https://api.deepseek.com"),
  aiModel: readRequiredEnv("AI_MODEL", "deepseek-chat"),
  aiTimeoutMs: Number(readRequiredEnv("AI_TIMEOUT_MS", "45000")),
  searchProvider: readRequiredEnv("SEARCH_PROVIDER", "mock"),
  searchEnabled: readBooleanEnv("SEARCH_ENABLED", false),
  bochaApiKey: readRequiredEnv("BOCHA_API_KEY", ""),
  bochaBaseUrl: readRequiredEnv("BOCHA_BASE_URL", "https://api.bochaai.com"),
  searchTimeoutMs: Number(readRequiredEnv("SEARCH_TIMEOUT_MS", "15000"))
};
