import { env } from "../../config/env.js";

function extractJsonBlock(content) {
  if (!content) {
    throw new Error("AI 返回内容为空");
  }

  const fencedMatch = content.match(/```json\s*([\s\S]*?)```/i) || content.match(/```\s*([\s\S]*?)```/i);
  const candidate = fencedMatch?.[1] || content;
  const firstBrace = candidate.indexOf("{");
  const lastBrace = candidate.lastIndexOf("}");

  if (firstBrace === -1 || lastBrace === -1 || lastBrace < firstBrace) {
    throw new Error("AI 返回内容中未找到 JSON 对象");
  }

  return candidate.slice(firstBrace, lastBrace + 1);
}

function normalizeArray(value) {
  return Array.isArray(value) ? value : [];
}

function createTimeoutSignal(timeoutMs) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  return {
    signal: controller.signal,
    clear: () => clearTimeout(timer)
  };
}

async function callDeepSeekChat({ systemPrompt, userPrompt, temperature }) {
  const { signal, clear } = createTimeoutSignal(env.aiTimeoutMs);

  try {
    const response = await fetch(`${env.aiBaseUrl}/chat/completions`, {
      method: "POST",
      signal,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${env.aiApiKey}`
      },
      body: JSON.stringify({
        model: env.aiModel,
        temperature,
        response_format: {
          type: "json_object"
        },
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt }
        ]
      })
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`DeepSeek 请求失败 (${response.status}): ${errorText}`);
    }

    const payload = await response.json();
    return payload?.choices?.[0]?.message?.content || "";
  } finally {
    clear();
  }
}

async function callProvider({ systemPrompt, userPrompt, temperature }) {
  if (env.aiProvider === "deepseek") {
    return callDeepSeekChat({ systemPrompt, userPrompt, temperature });
  }

  throw new Error(`暂不支持的 AI_PROVIDER: ${env.aiProvider}`);
}

export function isAiReady() {
  return Boolean(env.aiEnabled && env.aiApiKey && env.aiProvider !== "mock");
}

export async function generateStructuredJson({ systemPrompt, userPrompt, fallback, normalize, temperature = 0.3 }) {
  if (!isAiReady()) {
    return typeof fallback === "function" ? fallback() : fallback;
  }

  try {
    const rawContent = await callProvider({ systemPrompt, userPrompt, temperature });
    const jsonText = extractJsonBlock(rawContent);
    const parsed = JSON.parse(jsonText);
    return normalize ? normalize(parsed) : parsed;
  } catch (error) {
    console.warn("[ai] fallback due to provider error:", error.message);
    return typeof fallback === "function" ? fallback() : fallback;
  }
}

export function normalizeRecommendationResult(value, fallback) {
  if (!value || typeof value !== "object") {
    return fallback;
  }

  return {
    matchScore: Number(value.matchScore) || fallback.matchScore,
    reason: String(value.reason || fallback.reason),
    highlights: normalizeArray(value.highlights).slice(0, 4).map((item) => String(item))
  };
}

export function normalizeRecommendationList(value, fallbackItems) {
  const items = normalizeArray(value?.recommendations)
    .slice(0, fallbackItems.length)
    .map((item, index) => {
      const fallback = fallbackItems[index];
      if (!fallback) {
        return null;
      }

      return {
        bookId: String(item?.bookId || fallback.bookId),
        matchScore: Number(item?.matchScore) || fallback.matchScore,
        reason: String(item?.reason || fallback.reason),
        highlights: normalizeArray(item?.highlights).slice(0, 4).map((entry) => String(entry))
      };
    })
    .filter(Boolean);

  return items.length ? items : fallbackItems;
}

export function normalizeAnalysisResult(value, fallback) {
  if (!value || typeof value !== "object") {
    return fallback;
  }

  return {
    summary: String(value.summary || fallback.summary),
    keywords: normalizeArray(value.keywords).slice(0, 8).map((item) => String(item)),
    audience: String(value.audience || fallback.audience),
    tips: normalizeArray(value.tips).slice(0, 5).map((item) => String(item)),
    chapters: normalizeArray(value.chapters).slice(0, 5).map((item, index) => ({
      title: String(item?.title || `内容片段 ${index + 1}`),
      summary: String(item?.summary || "")
    }))
  };
}

export function normalizePracticeResult(value, fallbackQuestions) {
  if (!value || typeof value !== "object") {
    return fallbackQuestions;
  }

  const questions = normalizeArray(value.questions)
    .slice(0, fallbackQuestions.length || 3)
    .map((item, index) => {
      const fallback = fallbackQuestions[index];

      if (!fallback) {
        return null;
      }

      const options = normalizeArray(item?.options).slice(0, 4).map((option) => String(option));
      const answerIndex = Number(item?.answer);

      return {
        ...fallback,
        prompt: String(item?.prompt || fallback.prompt),
        options: options.length === 4 ? options : fallback.options,
        answer: Number.isInteger(answerIndex) && answerIndex >= 0 && answerIndex <= 3 ? answerIndex : fallback.answer,
        explanation: String(item?.explanation || fallback.explanation)
      };
    })
    .filter(Boolean);

  return questions.length ? questions : fallbackQuestions;
}

export function normalizeWebReviewResult(value, fallback) {
  if (!value || typeof value !== "object") {
    return fallback;
  }

  return {
    verdict: String(value.verdict || fallback.verdict),
    fitFor: String(value.fitFor || fallback.fitFor),
    pros: normalizeArray(value.pros).slice(0, 4).map((item) => String(item)),
    cons: normalizeArray(value.cons).slice(0, 4).map((item) => String(item)),
    confidence: Number(value.confidence) || fallback.confidence,
    readingDecision: ["recommended", "mixed", "not_recommended"].includes(value.readingDecision)
      ? value.readingDecision
      : fallback.readingDecision,
    alternatives: normalizeArray(value.alternatives)
      .slice(0, 2)
      .map((item, index) => ({
        title: String(item?.title || fallback.alternatives[index]?.title || ""),
        author: String(item?.author || fallback.alternatives[index]?.author || "作者待补充"),
        description: String(item?.description || fallback.alternatives[index]?.description || ""),
        reason: String(item?.reason || fallback.alternatives[index]?.reason || ""),
        highlights: normalizeArray(item?.highlights)
          .slice(0, 3)
          .map((entry) => String(entry))
      }))
      .filter((item) => item.title)
  };
}
