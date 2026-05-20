import { addLog, ensureBookRecord, generateId, getBookById } from "../../infrastructure/db-helpers.js";
import { query } from "../../infrastructure/database.js";
import { HttpError } from "../../utils/http-error.js";

function buildBookshelfView(item, book) {
  return {
    id: item.id,
    bookId: book.id,
    title: book.title,
    author: book.author,
    description: book.description,
    tags: book.tags,
    difficulty: book.difficulty,
    status: item.status,
    addedAt: item.addedAt || item.added_at,
    updatedAt: item.updatedAt || item.updated_at
  };
}

export async function listBookshelf(userId) {
  const result = await query(
    `select bi.id, bi.user_id, bi.book_id, bi.status, bi.added_at, bi.updated_at,
            b.title, b.author, b.description, b.tags, b.difficulty
       from bookshelf_items bi
       join books b on b.id = bi.book_id
      where bi.user_id = $1
      order by bi.updated_at desc`,
    [userId]
  );

  return result.rows.map((row) =>
    buildBookshelfView(
      row,
      {
        id: row.book_id,
        title: row.title,
        author: row.author,
        description: row.description,
        tags: row.tags,
        difficulty: row.difficulty
      }
    )
  );
}

export async function addToBookshelf(userId, { bookId, status = "saved", book }) {
  if (!bookId && !book?.id) {
    throw new HttpError(400, "bookId 或 book.id 为必填项", "VALIDATION_ERROR");
  }

  const resolvedBookId = bookId || book.id;
  const existingBook = await getBookById(resolvedBookId);
  const resolvedBook = existingBook || (book ? await ensureBookRecord(book) : null);
  if (!resolvedBook) {
    throw new HttpError(404, "书籍不存在", "BOOK_NOT_FOUND");
  }

  const existingItem = await query("select * from bookshelf_items where user_id = $1 and book_id = $2", [userId, resolvedBook.id]);
  if (existingItem.rowCount > 0) {
    return buildBookshelfView(existingItem.rows[0], resolvedBook);
  }

  const now = new Date().toISOString();
  const item = {
    id: generateId("shelf"),
    userId,
    bookId: resolvedBook.id,
    status,
    addedAt: now,
    updatedAt: now
  };

  await query(
    "insert into bookshelf_items (id, user_id, book_id, status, added_at, updated_at) values ($1, $2, $3, $4, $5, $6)",
    [item.id, userId, resolvedBook.id, status, now, now]
  );
  await addLog(userId, "bookshelf.added", { bookId: resolvedBook.id });

  return buildBookshelfView(item, resolvedBook);
}

export async function updateBookshelfStatus(userId, itemId, { status }) {
  if (!status) {
    throw new HttpError(400, "status 为必填项", "VALIDATION_ERROR");
  }

  const existing = await query("select * from bookshelf_items where id = $1 and user_id = $2", [itemId, userId]);
  const item = existing.rows[0];
  if (!item) {
    throw new HttpError(404, "书架记录不存在", "BOOKSHELF_ITEM_NOT_FOUND");
  }

  const updatedAt = new Date().toISOString();
  await query("update bookshelf_items set status = $1, updated_at = $2 where id = $3", [status, updatedAt, itemId]);
  const book = await getBookById(item.book_id);

  await addLog(userId, "bookshelf.status_updated", { itemId, status });

  return buildBookshelfView({ ...item, status, updated_at: updatedAt }, book);
}
