import { Hono } from "hono";
import { verifyCredentials, DEMO_ACCOUNT_HINT } from "../lib/auth.js";
import { createSession, destroySession } from "../lib/store.js";
import { authMiddleware } from "../lib/authMiddleware.js";

export const authRoutes = new Hono();

authRoutes.get("/demo-account", (c) => c.json(DEMO_ACCOUNT_HINT));

authRoutes.post("/login", async (c) => {
  const body = await c.req.json().catch(() => null);
  const email = body?.email ?? "";
  const password = body?.password ?? "";

  if (!verifyCredentials(email, password)) {
    return c.json({ error: "メールアドレスまたはパスワードが正しくありません。" }, 401);
  }

  const token = createSession(email);
  return c.json({ token });
});

authRoutes.post("/logout", authMiddleware, async (c) => {
  const header = c.req.header("Authorization") ?? "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : "";
  if (token) destroySession(token);
  return c.json({ ok: true });
});
