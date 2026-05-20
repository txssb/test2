import { addLog, generateId, getBookById } from "../../infrastructure/db-helpers.js";
import { query } from "../../infrastructure/database.js";
import { HttpError } from "../../utils/http-error.js";
import { generateStructuredJson, normalizeAnalysisResult } from "../ai/ai.service.js";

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
    .slice(0, 5)
    .map(([word]) => word);
}

function buildDynamicAnalysis(book, upload) {
  const content = upload?.content?.trim() || "";
  if (!content) {
    return book.analysisSeed;
  }

  const paragraphs = content
    .split(/\n+/)
    .map((entry) => entry.trim())
    .filter(Boolean);

  const summary = content.slice(0, 220) + (content.length > 220 ? "..." : "");
  const keywords = extractKeywords(content);
  const chapters = paragraphs.slice(0, 3).map((paragraph, index) => ({
    title: `内容片段 ${index + 1}`,
    summary: paragraph.slice(0, 80) + (paragraph.length > 80 ? "..." : "")
  }));

  return {
    summary,
    keywords: keywords.length ? keywords : book.analysisSeed.keywords,
    audience: book.analysisSeed.audience,
    tips: book.analysisSeed.tips,
    chapters: chapters.length ? chapters : book.analysisSeed.chapters
  };
}

export async function generateAnalysisReport(userId, bookId) {
  const book = await getBookById(bookId);
  if (!book) {
    throw new HttpError(404, "书籍不存在", "BOOK_NOT_FOUND");
  }

  const uploadResult = await query(
    "select * from uploaded_files where user_id = $1 and book_id = $2 order by uploaded_at desc limit 1",
    [userId, bookId]
  );
  const upload = uploadResult.rows[0]
    ? {
        id: uploadResult.rows[0].id,
        content: uploadResult.rows[0].content
      }
    : null;

  const fallbackAnalysis = buildDynamicAnalysis(book, upload);
  const contentSample = upload?.content?.trim() || "";
  const aiAnalysis = await generateStructuredJson({
    systemPrompt: [
      "你是阅读系统中的书籍分析助手。",
      "请基于用户上传的书籍文本输出结构化阅读分析。",
      "必须严格返回 JSON 对象，不要输出 JSON 之外的任何文字。",
      'JSON 结构: {"summary": string, "keywords": string[], "audience": string, "tips": string[], "chapters": [{"title": string, "summary": string}]}'
    ].join("\n"),
    userPrompt: [
      `书名: ${book.title}`,
      `作者: ${book.author}`,
      `简介: ${book.description}`,
      `文本内容（节选）: ${contentSample.slice(0, 6000) || "暂无上传文本，请结合书籍信息生成基础分析。"}`,
      "请输出简洁、可直接展示给读者的中文分析内容。"
    ].join("\n"),
    fallback: fallbackAnalysis,
    normalize: (value) => normalizeAnalysisResult(value, fallbackAnalysis),
    temperature: 0.3
  });
  const report = {
    id: generateId("analysis"),
    userId,
    bookId,
    uploadId: upload?.id || null,
    summary: aiAnalysis.summary,
    keywords: aiAnalysis.keywords,
    audience: aiAnalysis.audience,
    tips: aiAnalysis.tips,
    chapters: aiAnalysis.chapters,
    createdAt: new Date().toISOString()
  };

  await query(
    `insert into analysis_reports (id, user_id, book_id, upload_id, summary, keywords, audience, tips, chapters, created_at)
     values ($1,$2,$3,$4,$5,$6::jsonb,$7,$8::jsonb,$9::jsonb,$10)`,
    [
      report.id,
      userId,
      bookId,
      report.uploadId,
      report.summary,
      JSON.stringify(report.keywords),
      report.audience,
      JSON.stringify(report.tips),
      JSON.stringify(report.chapters),
      report.createdAt
    ]
  );
  await query("update bookshelf_items set status = $1, updated_at = $2 where user_id = $3 and book_id = $4", [
    "analyzed",
    report.createdAt,
    userId,
    bookId
  ]);

  await addLog(userId, "analysis.generated", { bookId, reportId: report.id });

  return report;
}

export async function getLatestAnalysis(userId, bookId) {
  const result = await query(
    "select * from analysis_reports where user_id = $1 and book_id = $2 order by created_at desc limit 1",
    [userId, bookId]
  );
  const row = result.rows[0];
  const report = row
    ? {
        id: row.id,
        userId: row.user_id,
        bookId: row.book_id,
        uploadId: row.upload_id,
        summary: row.summary,
        keywords: row.keywords,
        audience: row.audience,
        tips: row.tips,
        chapters: row.chapters,
        createdAt: row.created_at
      }
    : null;

  if (!report) {
    throw new HttpError(404, "尚未生成分析报告", "ANALYSIS_NOT_FOUND");
  }

  return report;
}
