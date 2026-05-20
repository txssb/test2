import { randomUUID } from "node:crypto";

import { query } from "./database.js";

export function generateId(prefix) {
  return `${prefix}_${randomUUID()}`;
}

export function mapBook(row) {
  if (!row) {
    return null;
  }

  return {
    id: row.id,
    title: row.title,
    author: row.author,
    coverTitle: row.cover_title,
    description: row.description,
    tags: row.tags || [],
    difficulty: row.difficulty,
    matchTopics: row.match_topics || [],
    review: row.review,
    analysisSeed: row.analysis_seed || {},
    practiceSeed: row.practice_seed || []
  };
}

export async function getBookById(bookId) {
  const result = await query("select * from books where id = $1", [bookId]);
  return mapBook(result.rows[0]);
}

export async function listBooks() {
  const result = await query("select * from books order by created_at asc");
  return result.rows.map(mapBook);
}

export async function ensureBookRecord(bookInput) {
  if (!bookInput?.id) {
    return null;
  }

  const existing = await getBookById(bookInput.id);
  if (existing) {
    return existing;
  }

  const now = new Date().toISOString();
  const book = {
    id: bookInput.id,
    title: bookInput.title || "未命名书籍",
    author: bookInput.author || "作者待补充",
    coverTitle: bookInput.coverTitle || bookInput.title || "未命名书籍",
    description: bookInput.description || "来自联网书评的轻量书籍记录。",
    tags: bookInput.tags || ["联网推荐"],
    difficulty: bookInput.difficulty || "未知",
    matchTopics: bookInput.matchTopics || [],
    review: bookInput.review || bookInput.reason || "根据联网书评整理出的候选书籍。",
    analysisSeed: bookInput.analysisSeed || {
      summary: bookInput.description || "这本书尚未上传正文，建议先查看联网评价后再决定是否深入阅读。",
      keywords: bookInput.tags || ["联网推荐"],
      audience: "适合先根据联网评价判断是否值得读的读者。",
      tips: ["先查看联网口碑结论", "加入书架后可上传文本继续分析", "上传全文后再生成练习题更准确"],
      chapters: []
    },
    practiceSeed: bookInput.practiceSeed || []
  };

  await query(
    `insert into books (
      id, title, author, cover_title, description, tags, difficulty, match_topics, review, analysis_seed, practice_seed, created_at
    ) values ($1,$2,$3,$4,$5,$6::jsonb,$7,$8::jsonb,$9,$10::jsonb,$11::jsonb,$12)`,
    [
      book.id,
      book.title,
      book.author,
      book.coverTitle,
      book.description,
      JSON.stringify(book.tags),
      book.difficulty,
      JSON.stringify(book.matchTopics),
      book.review,
      JSON.stringify(book.analysisSeed),
      JSON.stringify(book.practiceSeed),
      now
    ]
  );

  return book;
}

export async function addLog(userId, action, details = {}) {
  const log = {
    id: generateId("log"),
    userId,
    action,
    details,
    createdAt: new Date().toISOString()
  };

  await query(
    "insert into reading_logs (id, user_id, action, details, created_at) values ($1, $2, $3, $4::jsonb, $5)",
    [log.id, log.userId, log.action, JSON.stringify(log.details), log.createdAt]
  );

  return log;
}
