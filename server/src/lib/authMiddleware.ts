import { Context, Next } from "hono";
import { getSessionEmail } from "./store.js";

export async function authMiddleware(c: Context, next: Next) {
  const header = c.req.header("Authorization") ?? "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : "";
  const email = token ? getSessionEmail(token) : undefined;

  if (!email) {
    return c.json({ error: "認証が必要です。" }, 401);
  }

  c.set("email", email);
  await next();
}
