import { addLog, generateId } from "../../infrastructure/db-helpers.js";
import { query } from "../../infrastructure/database.js";
import { HttpError } from "../../utils/http-error.js";
import { hashPassword, verifyPassword } from "../../utils/password.js";
import { createToken } from "../../utils/token.js";

function sanitizeUser(user) {
  const { passwordHash, ...safeUser } = user;
  return safeUser;
}

export async function registerUser({ name, email, password }) {
  if (!name || !email || !password) {
    throw new HttpError(400, "name、email、password 都是必填项", "VALIDATION_ERROR");
  }

  const normalizedEmail = email.trim().toLowerCase();
  const existingUser = await query("select id from users where email = $1", [normalizedEmail]);
  if (existingUser.rowCount > 0) {
    throw new HttpError(409, "该邮箱已注册", "EMAIL_EXISTS");
  }

  const user = {
    id: generateId("user"),
    name: name.trim(),
    email: normalizedEmail,
    passwordHash: hashPassword(password),
    createdAt: new Date().toISOString()
  };

  await query(
    "insert into users (id, name, email, password_hash, created_at) values ($1, $2, $3, $4, $5)",
    [user.id, user.name, user.email, user.passwordHash, user.createdAt]
  );
  await addLog(user.id, "auth.registered", { email: user.email });

  return {
    user: sanitizeUser(user),
    token: createToken({ userId: user.id, email: user.email })
  };
}

export async function loginUser({ email, password }) {
  if (!email || !password) {
    throw new HttpError(400, "email、password 都是必填项", "VALIDATION_ERROR");
  }

  const normalizedEmail = email.trim().toLowerCase();
  const result = await query("select * from users where email = $1", [normalizedEmail]);
  const row = result.rows[0];
  const user = row
    ? {
        id: row.id,
        name: row.name,
        email: row.email,
        passwordHash: row.password_hash,
        createdAt: row.created_at
      }
    : null;

  if (!user || !verifyPassword(password, user.passwordHash)) {
    throw new HttpError(401, "邮箱或密码错误", "INVALID_CREDENTIALS");
  }

  await addLog(user.id, "auth.logged_in", { email: user.email });

  return {
    user: sanitizeUser(user),
    token: createToken({ userId: user.id, email: user.email })
  };
}

export function getCurrentUser(user) {
  return sanitizeUser(user);
}
