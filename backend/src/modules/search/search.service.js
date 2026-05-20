import { env } from "../../config/env.js";

function createTimeoutSignal(timeoutMs) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  return {
    signal: controller.signal,
    clear: () => clearTimeout(timer)
  };
}

function isLikelyJunkResult(item) {
  const text = `${item.name || ""} ${item.snippet || ""} ${item.url || ""}`.toLowerCase();
  const blockedTokens = ["pdf下载", "免费下载", "电子书下载", "网盘", "资源下载", "广告", "推广"];
  return blockedTokens.some((token) => text.includes(token));
}

function normalizeBochaResult(item) {
  return {
    title: item.name || "",
    url: item.url || "",
    siteName: item.siteName || "",
    snippet: item.summary || item.snippet || ""
  };
}

export function isSearchReady() {
  return Boolean(env.searchEnabled && env.searchProvider === "bocha" && env.bochaApiKey);
}

export function buildReviewSearchQuery({ title, author = "" }) {
  return [title, author, "书评 评价 推荐 值得读吗"].filter(Boolean).join(" ");
}

export async function searchBookReviews({ title, author = "" }) {
  if (!isSearchReady()) {
    return [];
  }

  const query = buildReviewSearchQuery({ title, author });
  const { signal, clear } = createTimeoutSignal(env.searchTimeoutMs);

  try {
    const response = await fetch(`${env.bochaBaseUrl}/v1/web-search`, {
      method: "POST",
      signal,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${env.bochaApiKey}`
      },
      body: JSON.stringify({
        query,
        summary: true,
        count: 8
      })
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Bocha 请求失败 (${response.status}): ${errorText}`);
    }

    const payload = await response.json();
    const rawResults = payload?.webPages?.value || [];
    return rawResults
      .map(normalizeBochaResult)
      .filter((item) => item.title && item.url && item.snippet)
      .filter((item) => !isLikelyJunkResult(item))
      .slice(0, 5);
  } finally {
    clear();
  }
}
