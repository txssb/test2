import pg from "pg";

import { env } from "../config/env.js";
import { seededBooks } from "./catalog.js";

const { Pool } = pg;

let pool = null;
let databaseState = {
  configured: false,
  connected: false,
  checkedAt: null,
  message: "数据库尚未初始化"
};

export async function initializeDatabase() {
  if (!env.databaseUrl) {
    databaseState = {
      configured: false,
      connected: false,
      checkedAt: new Date().toISOString(),
      message: "未配置 DATABASE_URL，服务将以无数据库模式启动"
    };
    console.warn(databaseState.message);
    return;
  }

  pool = new Pool({
    connectionString: env.databaseUrl
  });

  try {
    await waitForDatabase();
    await seedBooks();

    databaseState = {
      configured: true,
      connected: true,
      checkedAt: new Date().toISOString(),
      message: "数据库连接正常"
    };
  } catch (error) {
    databaseState = {
      configured: true,
      connected: false,
      checkedAt: new Date().toISOString(),
      message: error.message
    };
    console.error("数据库连接失败:", error.message);
  }
}

async function waitForDatabase() {
  const maxAttempts = 20;
  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    try {
      const client = await pool.connect();
      await client.query("select 1");
      client.release();
      return;
    } catch (error) {
      if (attempt === maxAttempts) {
        throw error;
      }
      await new Promise((resolve) => setTimeout(resolve, 1500));
    }
  }
}

async function seedBooks() {
  const existing = await pool.query("select count(*)::int as count from books");
  if (existing.rows[0]?.count > 0) {
    return;
  }

  for (const book of seededBooks) {
    await pool.query(
      `insert into books (
        id, title, author, cover_title, description, tags, difficulty, match_topics, review, analysis_seed, practice_seed
      ) values ($1,$2,$3,$4,$5,$6::jsonb,$7,$8::jsonb,$9,$10::jsonb,$11::jsonb)`,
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
        JSON.stringify(book.practiceSeed)
      ]
    );
  }
}

export function getDatabasePool() {
  return pool;
}

export function getDatabaseHealth() {
  return databaseState;
}

export async function query(text, params = []) {
  if (!pool) {
    throw new Error("数据库连接尚未初始化");
  }
  return pool.query(text, params);
}
