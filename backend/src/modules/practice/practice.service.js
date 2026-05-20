import { addLog, generateId, getBookById } from "../../infrastructure/db-helpers.js";
import { query } from "../../infrastructure/database.js";
import { HttpError } from "../../utils/http-error.js";
import { generateStructuredJson, normalizePracticeResult } from "../ai/ai.service.js";

function buildQuestions(book, count) {
  const seedQuestions = Array.isArray(book.practiceSeed) ? book.practiceSeed : [];
  const fallbackSeed = seedQuestions.length
    ? seedQuestions
    : [
        {
          type: "single_choice",
          question: `根据《${book.title}》的核心内容，这本书最适合哪类读者？`,
          options: ["完全无阅读目标的人", "希望围绕该主题建立初步理解的读者", "只想下载资源的人", "与主题完全无关的读者"],
          answer: 1,
          explanation: "在没有现成题库时，系统会基于书籍主题生成基础理解题。"
        },
        {
          type: "single_choice",
          question: `阅读《${book.title}》时，更适合优先关注什么？`,
          options: ["书中的核心观点与案例", "页面颜色", "下载链接", "无关评论"],
          answer: 0,
          explanation: "抓住核心观点与案例，通常是理解一本书是否值得继续深入的关键。"
        },
        {
          type: "single_choice",
          question: `如果你已经上传了《${book.title}》的文本，下一步最有价值的动作是什么？`,
          options: ["立即删除记录", "生成分析与练习", "停止阅读", "忽略内容"],
          answer: 1,
          explanation: "上传文本后继续做结构化分析和练习，能更好沉淀阅读成果。"
        }
      ];

  return fallbackSeed.slice(0, count).map((question, index) => ({
    id: generateId(`question${index + 1}`),
    prompt: question.prompt || question.question,
    ...question
  }));
}

export async function generatePracticeSet(userId, bookId, count = 3) {
  const book = await getBookById(bookId);
  if (!book) {
    throw new HttpError(404, "书籍不存在", "BOOK_NOT_FOUND");
  }

  const uploadResult = await query(
    "select content from uploaded_files where user_id = $1 and book_id = $2 order by uploaded_at desc limit 1",
    [userId, bookId]
  );
  const latestContent = uploadResult.rows[0]?.content || "";
  const fallbackQuestions = buildQuestions(book, Number(count) || 3);
  const aiQuestions = await generateStructuredJson({
    systemPrompt: [
      "你是阅读系统中的练习题生成助手。",
      "请根据书籍内容生成适合读者复盘的选择题。",
      "必须严格返回 JSON 对象，不要输出额外文字。",
      'JSON 结构: {"questions": [{"prompt": string, "options": string[], "answer": number, "explanation": string}]}',
      "answer 使用 0 到 3 的数字索引。"
    ].join("\n"),
    userPrompt: [
      `书名: ${book.title}`,
      `作者: ${book.author}`,
      `目标题目数量: ${Number(count) || 3}`,
      `文本内容（节选）: ${latestContent.slice(0, 5000) || book.description}`,
      "请生成中文题目，选项长度控制在 4 个。"
    ].join("\n"),
    fallback: fallbackQuestions,
    normalize: (value) => normalizePracticeResult(value, fallbackQuestions),
    temperature: 0.5
  });

  const set = {
    id: generateId("practice"),
    userId,
    bookId,
    questions: aiQuestions.map((question, index) => ({
      id: generateId(`question${index + 1}`),
      question: question.prompt || question.question,
      ...question
    })),
    createdAt: new Date().toISOString()
  };

  await query(
    "insert into practice_sets (id, user_id, book_id, questions, created_at) values ($1,$2,$3,$4::jsonb,$5)",
    [set.id, userId, bookId, JSON.stringify(set.questions), set.createdAt]
  );
  await query("update bookshelf_items set status = $1, updated_at = $2 where user_id = $3 and book_id = $4", [
    "practice_ready",
    set.createdAt,
    userId,
    bookId
  ]);

  await addLog(userId, "practice.generated", { bookId, practiceSetId: set.id });
  return set;
}

export async function getLatestPracticeSet(userId, bookId) {
  const result = await query(
    "select * from practice_sets where user_id = $1 and book_id = $2 order by created_at desc limit 1",
    [userId, bookId]
  );
  const row = result.rows[0];
  const set = row
    ? {
        id: row.id,
        userId: row.user_id,
        bookId: row.book_id,
        questions: row.questions,
        createdAt: row.created_at
      }
    : null;

  if (!set) {
    throw new HttpError(404, "尚未生成练习题", "PRACTICE_NOT_FOUND");
  }

  return set;
}

export async function submitPracticeAnswers(userId, setId, answers) {
  if (!Array.isArray(answers)) {
    throw new HttpError(400, "answers 必须是数组", "VALIDATION_ERROR");
  }

  const result = await query("select * from practice_sets where id = $1 and user_id = $2", [setId, userId]);
  const row = result.rows[0];
  const set = row
    ? {
        id: row.id,
        userId: row.user_id,
        bookId: row.book_id,
        questions: row.questions
      }
    : null;
  if (!set) {
    throw new HttpError(404, "练习题组不存在", "PRACTICE_SET_NOT_FOUND");
  }

  const results = set.questions.map((question, index) => {
    const selected = answers[index];
    const isCorrect = Number(selected) === question.answer;
    return {
      questionId: question.id,
      selectedAnswer: selected ?? null,
      correctAnswer: question.answer,
      isCorrect,
      explanation: question.explanation
    };
  });

  const correctCount = results.filter((item) => item.isCorrect).length;
  const accuracy = Math.round((correctCount / set.questions.length) * 100);
  const record = {
    id: generateId("record"),
    userId,
    practiceSetId: setId,
    bookId: set.bookId,
    answers,
    accuracy,
    results,
    submittedAt: new Date().toISOString()
  };

  await query(
    `insert into practice_records (id, user_id, practice_set_id, book_id, answers, accuracy, results, submitted_at)
     values ($1,$2,$3,$4,$5::jsonb,$6,$7::jsonb,$8)`,
    [record.id, userId, setId, set.bookId, JSON.stringify(answers), accuracy, JSON.stringify(results), record.submittedAt]
  );
  await query("update bookshelf_items set status = $1, updated_at = $2 where user_id = $3 and book_id = $4", [
    "practiced",
    record.submittedAt,
    userId,
    set.bookId
  ]);

  await addLog(userId, "practice.submitted", { practiceSetId: setId, accuracy });

  return record;
}
