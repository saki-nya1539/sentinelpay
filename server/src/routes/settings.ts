import { Hono } from "hono";
import { getNotificationSettings, updateNotificationSettings, getProfile, updateProfile } from "../lib/store.js";
import { authMiddleware } from "../lib/authMiddleware.js";

export const settingsRoutes = new Hono();

settingsRoutes.use("*", authMiddleware);

settingsRoutes.get("/", (c) => {
  return c.json({ notificationSettings: getNotificationSettings(), profile: getProfile() });
});

settingsRoutes.patch("/", async (c) => {
  const body = await c.req.json().catch(() => null);
  if (!body) return c.json({ error: "リクエストの形式が正しくありません。" }, 400);

  if (body.notificationSettings) updateNotificationSettings(body.notificationSettings);
  if (body.profile) updateProfile(body.profile);

  return c.json({ notificationSettings: getNotificationSettings(), profile: getProfile() });
});
