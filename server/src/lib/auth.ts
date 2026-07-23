import { randomBytes } from "node:crypto";

/**
 * 練習用の簡易認証まわりの処理。
 * 本番のアプリペイ連携時は、OAuth等の適切な認証基盤に置き換える想定。
 */

const DEMO_EMAIL = "demo@sentinelpay.app";
const DEMO_PASSWORD = "sentinel2026";

export const DEMO_ACCOUNT_HINT = { email: DEMO_EMAIL, password: DEMO_PASSWORD };

export function verifyCredentials(email: string, password: string): boolean {
  return email.trim().toLowerCase() === DEMO_EMAIL && password === DEMO_PASSWORD;
}

export function createToken(): string {
  return randomBytes(24).toString("hex");
}
