import { addLog, getBookById } from "../../infrastructure/db-helpers.js";
import { query } from "../../infrastructure/database.js";
import { HttpError } from "../../utils/http-error.js";
import { generateStructuredJson } from "../ai/ai.service.js";

const STOP_WORDS = new Set(["的", "了", "和", "是", "在", "与", "及", "以及", "to", "the", "a", "of", "and"]);

function extractKeywords(content) {
  const matches = content.match(/[\u4e00-\u9fa5a-zA-Z]{2,}/g) || [];
  const counts = new Map();

  for (const token of matches) {
    const value = token.toLowerCase();
    if (STOP_WORDS.has(value)) {
      continue;
    }
    counts.set(token, (counts.get(token) || 0) + 1);
  }

  return [...counts.entries()]
    .sort((left, right) => right[1] - left[1])
    .slice(0, 6)
    .map(([word]) => word);
}

function buildFallbackReport({ goal, book, content }) {
  const keywords = extractKeywords(content);
  const goalTokens = goal.match(/[\u4e00-\u9fa5a-zA-Z]{2,}/g) || [];
  const normalizedGoalTokens = goalTokens.map((item) => item.toLowerCase());
  const matchedKeywords = keywords.filter((item) =>
    normalizedGoalTokens.some((goalToken) => item.toLowerCase().includes(goalToken) || goalToken.includes(item.toLowerCase()))
  );
  const scoreBase = 45 + matchedKeywords.length * 12;
  const matchScore = Math.max(38, Math.min(92, scoreBase));

  return {
    matchScore,
    summary: `系统基于《${book.title}》的上传文本与阅读目标“${goal}”做了初步比较。当前判断这本书${matchScore >= 70 ? "较适合" : matchScore >= 55 ? "部分适合" : "暂时不太适合"}作为你的目标阅读材料。`,
    verdict: matchScore >= 70 ? "这本书与当前目标较为契合，可以作为优先阅读对象。" : matchScore >= 55 ? "这本书与目标有一定相关性，但可能还需要结合你的预期进一步判断。" : "这本书和当前目标的直接匹配度不高，更适合先作为补充材料。",
    fitFor: matchScore >= 70 ? "适合希望围绕当前目标系统推进阅读的人。" : "适合把它作为补充阅读、拓展视角或建立背景知识的人。",
    strengths: matchedKeywords.length
      ? matchedKeywords.map((item) => `文本中明显涉及“${item}”相关内容，与目标存在交集。`)
      : ["上传文本中能提炼出明确主题，可用于后续更深入分析。"],
    gaps: matchScore >= 70
      ? ["仍建议先读前几节或目录，确认内容深度是否符合你的实际预期。"]
      : ["目标词和文本核心内容交集有限，可能无法直接满足你的主要阅读目标。"],
    readingSuggestion: matchScore >= 70
      ? "建议继续阅读，并在完成分析后结合练习模块检验理解程度。"
      : "建议先快速浏览摘要与章节重点，再决定是否投入完整阅读时间。",
    keywords
  };
}

function normalizeMatchingReport(value, fallback) {
  if (!value || typeof value !== "object") {
    return fallback;
  }

  const numberValue = Number(value.matchScore);
  const summary = String(value.summary || fallback.summary);
  const verdict = String(value.verdict || fallback.verdict);
  const readingSuggestion = String(value.readingSuggestion || fallback.readingSuggestion);
  const fitFor = String(value.fitFor || fallback.fitFor);
  const looksInvalid =
    !Number.isFinite(numberValue) ||
    numberValue <= 0 ||
    verdict.includes("无法判断") ||
    summary.includes("占位符") ||
    readingSuggestion.includes("请提供有效") ||
    fitFor === "无";

  if (looksInvalid) {
    return fallback;
  }

  return {
    matchScore: Math.max(0, Math.min(100, numberValue)),
    summary,
    verdict,
    fitFor,
    strengths:
      Array.isArray(value.strengths) && value.strengths.length
        ? value.strengths.slice(0, 4).map((item) => String(item))
        : fallback.strengths,
    gaps:
      Array.isArray(value.gaps) && value.gaps.length
        ? value.gaps.slice(0, 4).map((item) => String(item))
        : fallback.gaps,
    readingSuggestion,
    keywords:
      Array.isArray(value.keywords) && value.keywords.length
        ? value.keywords.slice(0, 6).map((item) => String(item))
        : fallback.keywords
  };
}

export async function evaluateBookMatching(userId, bookId, goal) {
  if (!goal || !goal.trim()) {
    throw new HttpError(400, "goal 为必填项", "VALIDATION_ERROR");
  }

  const book = await getBookById(bookId);
  if (!book) {
    throw new HttpError(404, "书籍不存在", "BOOK_NOT_FOUND");
  }

  const uploadResult = await query(
    "select content from uploaded_files where user_id = $1 and book_id = $2 order by uploaded_at desc limit 1",
    [userId, bookId]
  );
  const latestUpload = uploadResult.rows[0];
  if (!latestUpload?.content?.trim()) {
    throw new HttpError(400, "请先为这本书上传文本内容，再进行匹配评估", "UPLOAD_REQUIRED");
  }

  const content = latestUpload.content.trim();
  const fallback = buildFallbackReport({ goal, book, content });
  const report = await generateStructuredJson({
    systemPrompt: [
      "你是阅读系统中的目标匹配评估助手。",
      "你的任务是比较用户的阅读目标与用户上传的书籍文本内容，判断这本书是否适合当前目标。",
      "请只基于提供的书籍元信息、阅读目标和文本节选做判断，不要捏造不存在的内容。",
      "请严格返回 JSON 对象，不要输出额外文字。",
      'JSON 结构: {"matchScore": number, "summary": string, "verdict": string, "fitFor": string, "strengths": string[], "gaps": string[], "readingSuggestion": string, "keywords": string[]}'
    ].join("\n"),
    userPrompt: [
      `阅读目标: ${goal}`,
      `书名: ${book.title}`,
      `作者: ${book.author}`,
      `书籍简介: ${book.description}`,
      `文本节选: ${content.slice(0, 6000)}`,
      "请重点判断：这本书是否适合当前目标、为什么适合或不适合、有哪些明显优势和不足。"
    ].join("\n"),
    fallback,
    normalize: (value) => normalizeMatchingReport(value, fallback),
    temperature: 0.3
  });

  await addLog(userId, "matching.evaluated", {
    goal,
    bookId,
    matchScore: report.matchScore
  });

  return {
    goal,
    book: {
      id: book.id,
      title: book.title,
      author: book.author,
      coverTitle: book.coverTitle,
      description: book.description,
      tags: book.tags,
      difficulty: book.difficulty
    },
    report
  };
}
