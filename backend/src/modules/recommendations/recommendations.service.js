import { addLog, generateId, listBooks } from "../../infrastructure/db-helpers.js";
import { HttpError } from "../../utils/http-error.js";
import { generateStructuredJson, normalizeRecommendationList, normalizeWebReviewResult } from "../ai/ai.service.js";
import { buildReviewSearchQuery, searchBookReviews } from "../search/search.service.js";

const GENERIC_INTENT_TOKENS = ["我想", "入门", "系统", "学习", "了解", "提高", "探索", "基础", "怎么", "如何", "推荐", "主题"];

function calculateScore(book, goalText) {
  const goal = goalText.toLowerCase();
  let score = 0;

  for (const keyword of [...book.matchTopics, ...book.tags, book.title, book.description]) {
    if (goal.includes(String(keyword).toLowerCase())) {
      score += 20;
    }
  }

  if (goal.includes("入门") && book.difficulty === "入门") {
    score += 10;
  }

  if (goal.includes("系统") && book.tags.includes("系统学习")) {
    score += 12;
  }

  return score;
}

function detectSpecificBookQuery(goal) {
  const normalized = goal.trim();
  const quotedMatch = normalized.match(/《([^》]+)》/);
  if (quotedMatch) {
    const title = quotedMatch[1].trim();
    const authorMatch = normalized.match(/(?:作者|by|BY)\s*[:：]?\s*([^\s，,]+)/);
    return {
      isSpecific: true,
      title,
      author: authorMatch?.[1]?.trim() || ""
    };
  }

  const looksGeneric = GENERIC_INTENT_TOKENS.some((token) => normalized.includes(token));
  if (looksGeneric) {
    return { isSpecific: false, title: "", author: "" };
  }

  const parts = normalized.split(/[\s/|,，]+/).filter(Boolean);
  if (parts.length >= 1 && normalized.length <= 28) {
    return {
      isSpecific: true,
      title: parts[0]?.trim() || normalized,
      author: parts.length > 1 ? parts.slice(1).join(" ").trim() : ""
    };
  }

  return { isSpecific: false, title: "", author: "" };
}

async function generateCatalogRecommendation(userId, goal) {
  const books = await listBooks();
  const rankedBooks = [...books]
    .map((book) => ({
      book,
      score: calculateScore(book, goal)
    }))
    .sort((left, right) => right.score - left.score);

  const shortlistedBooks = rankedBooks.slice(0, Math.min(3, rankedBooks.length));
  const bestMatch = shortlistedBooks[0]?.book;
  if (!bestMatch || shortlistedBooks.length === 0) {
    throw new HttpError(404, "没有可用的推荐书籍", "BOOK_NOT_FOUND");
  }

  const fallbackRecommendations = shortlistedBooks.map(({ book, score }) => {
    const matchedTags = book.tags.slice(0, 3);

    return {
      bookId: book.id,
      matchScore: Math.max(82, score || 82),
      reason: `系统根据你的目标“${goal}”匹配到 ${matchedTags.join("、")} 等特征，因此推荐这本书。`,
      highlights: matchedTags
    };
  });

  const aiRecommendations = await generateStructuredJson({
    systemPrompt: [
      "你是阅读系统中的荐书助手。",
      "你只能在提供的候选书中做排序和生成推荐说明，不能推荐候选之外的书。",
      "请根据用户目标，从最匹配到次匹配给出最多 3 本候选书。",
      "请严格返回 JSON 对象，不要输出额外说明。",
      'JSON 结构: {"recommendations": [{"bookId": string, "matchScore": number, "reason": string, "highlights": string[]}]}'
    ].join("\n"),
    userPrompt: [
      `用户阅读目标: ${goal}`,
      "候选书如下：",
      ...shortlistedBooks.map(
        ({ book, score }, index) =>
          `${index + 1}. bookId=${book.id}; 书名=${book.title}; 作者=${book.author}; 简介=${book.description}; 标签=${book.tags.join("、")}; 难度=${book.difficulty}; 规则分=${score}`
      ),
      "请输出按匹配度排序的推荐列表，并给出每本书的简洁理由与亮点。"
    ].join("\n"),
    fallback: fallbackRecommendations,
    normalize: (value) => normalizeRecommendationList(value, fallbackRecommendations),
    temperature: 0.4
  });
  const recommendedBooks = aiRecommendations
    .map((item) => {
      const matched = shortlistedBooks.find(({ book }) => book.id === item.bookId);
      if (!matched) {
        return null;
      }

      return {
        ...matched.book,
        matchScore: item.matchScore,
        reason: item.reason,
        highlights: item.highlights
      };
    })
    .filter(Boolean);

  const primaryRecommendation = recommendedBooks[0] || {
    ...bestMatch,
    ...fallbackRecommendations[0]
  };
  const alternatives = recommendedBooks.slice(1);

  await addLog(userId, "recommendation.generated", {
    goal,
    bookIds: recommendedBooks.map((book) => book.id)
  });

  return {
    mode: "catalog_recommendation",
    goal,
    recommendation: primaryRecommendation,
    alternatives,
    sources: []
  };
}

function buildWebReviewFallback({ title, sources }) {
  return {
    verdict: `已联网检索《${title}》的公开评价。当前更适合先把它作为候选书，再结合来源内容决定是否投入完整阅读时间。`,
    fitFor: "适合已经对这本书感兴趣、希望先通过公开评价快速做阅读决策的读者。",
    pros: ["有公开讨论与评价可参考", "可以先判断口碑再决定是否上传全文", "后续可继续用系统做深入分析"],
    cons: sources.length < 2 ? ["当前可用来源较少，结论可信度有限"] : ["公开评价存在主观性，建议结合多个来源判断"],
    confidence: sources.length >= 3 ? 78 : 62,
    readingDecision: sources.length >= 2 ? "mixed" : "not_recommended",
    alternatives: []
  };
}

async function generateWebReviewRecommendation(userId, goal, { title, author }) {
  const sources = await searchBookReviews({ title, author });
  if (!sources.length) {
    return generateCatalogRecommendation(userId, goal);
  }

  const fallback = buildWebReviewFallback({ title, sources });
  const query = buildReviewSearchQuery({ title, author });
  const webReview = await generateStructuredJson({
    systemPrompt: [
      "你是阅读系统中的联网书评情报助手。",
      "你只能基于提供的公开网页来源做总结，不能捏造没有出现在来源中的信息。",
      "请判断这本书是否值得读、适合谁、优缺点分别是什么。",
      "如果来源较少或观点冲突，要主动降低 confidence 并在结论中体现谨慎。",
      "可以额外给出最多 2 本同主题的替代阅读候选。",
      "请严格输出 JSON 对象，不要输出任何额外文字。",
      'JSON 结构: {"verdict": string, "fitFor": string, "pros": string[], "cons": string[], "confidence": number, "readingDecision": "recommended" | "mixed" | "not_recommended", "alternatives": [{"title": string, "author": string, "description": string, "reason": string, "highlights": string[]}]}'
    ].join("\n"),
    userPrompt: [
      `用户原始目标: ${goal}`,
      `目标书名: ${title}`,
      `作者: ${author || "未知"}`,
      `搜索查询: ${query}`,
      "以下是公开网页来源，请只基于这些来源进行总结：",
      ...sources.map((item, index) => `${index + 1}. [${item.siteName}] ${item.title}\n链接: ${item.url}\n摘要: ${item.snippet}`)
    ].join("\n\n"),
    fallback,
    normalize: (value) => normalizeWebReviewResult(value, fallback),
    temperature: 0.3
  });

  const recommendation = {
    id: generateId("external_book"),
    title,
    author: author || "作者待补充",
    coverTitle: title,
    description: webReview.verdict,
    review: webReview.fitFor,
    reason: `${webReview.verdict} 适合人群：${webReview.fitFor}`,
    matchScore: webReview.confidence,
    highlights: [...webReview.pros].slice(0, 3),
    tags: ["联网书评", webReview.readingDecision === "recommended" ? "值得考虑" : "待谨慎判断"],
    difficulty: "未知",
    queryTitle: title,
    queryAuthor: author || "",
    verdict: webReview.verdict,
    fitFor: webReview.fitFor,
    pros: webReview.pros,
    cons: webReview.cons,
    confidence: webReview.confidence,
    readingDecision: webReview.readingDecision,
    sourceType: "web_review"
  };

  const alternatives = webReview.alternatives.map((item) => ({
    id: generateId("external_book"),
    title: item.title,
    author: item.author,
    coverTitle: item.title,
    description: item.description || item.reason || "来自联网书评情报的替代候选书。",
    review: item.reason,
    reason: item.reason,
    matchScore: Math.max(60, webReview.confidence - 8),
    highlights: item.highlights,
    tags: ["联网候选", "替代阅读"],
    difficulty: "未知",
    sourceType: "web_review"
  }));

  await addLog(userId, "recommendation.generated", {
    goal,
    mode: "web_review",
    query,
    queryTitle: title,
    queryAuthor: author || "",
    verdict: webReview.verdict,
    sources
  });

  return {
    mode: "web_review",
    goal,
    recommendation,
    alternatives,
    sources
  };
}

export async function generateRecommendation({ userId, goal }) {
  if (!goal || !goal.trim()) {
    throw new HttpError(400, "goal 为必填项", "VALIDATION_ERROR");
  }

  const queryMeta = detectSpecificBookQuery(goal);
  if (queryMeta.isSpecific) {
    try {
      return await generateWebReviewRecommendation(userId, goal, queryMeta);
    } catch (error) {
      console.warn("[recommendations] web review fallback:", error.message);
    }
  }

  return generateCatalogRecommendation(userId, goal);
}
