import { Purchase, AlertRules, NotificationSettings, Profile } from "./types.js";
import { generatePurchases } from "./mockData.js";
import { fetchPurchasesFromApi, hasPurchaseApiCredentials } from "./purchaseClient.js";
import { createToken } from "./auth.js";

/**
 * サーバープロセス上の簡易インメモリストア。
 *
 * 本来はDBに保存するデータだが、練習用リポジトリではNode.jsプロセスのメモリ上に
 * 保持するだけの簡易実装にしている。サーバーを再起動すると内容はリセットされる。
 */

interface Store {
  purchases: Purchase[] | null;
  dataSource: "api" | "mock";
  alertRules: AlertRules;
  notificationSettings: NotificationSettings;
  profile: Profile;
  sessions: Map<string, string>; // token -> email
}

function createDefaultStore(): Store {
  return {
    purchases: null,
    dataSource: "mock",
    alertRules: {
      amountZScoreThreshold: 2.5,
      nightHourEnabled: true,
      nightHourStart: 0,
      nightHourEnd: 5,
      newCategoryEnabled: true,
    },
    notificationSettings: {
      emailAlert: true,
      highSeverityOnly: false,
    },
    profile: {
      name: "田中さくら",
      email: "demo@sentinelpay.app",
    },
    sessions: new Map(),
  };
}

const store: Store = createDefaultStore();

export async function getPurchases(): Promise<{ purchases: Purchase[]; source: "api" | "mock" }> {
  if (store.purchases) {
    return { purchases: store.purchases, source: store.dataSource };
  }

  let purchases: Purchase[] | null = null;
  let source: "api" | "mock" = "mock";

  if (hasPurchaseApiCredentials()) {
    purchases = await fetchPurchasesFromApi();
    if (purchases) source = "api";
  }

  if (!purchases) {
    purchases = generatePurchases();
  }

  store.purchases = purchases;
  store.dataSource = source;
  return { purchases, source };
}

export function getAlertRules(): AlertRules {
  return store.alertRules;
}

export function updateAlertRules(partial: Partial<AlertRules>): AlertRules {
  store.alertRules = { ...store.alertRules, ...partial };
  return store.alertRules;
}

export function getNotificationSettings(): NotificationSettings {
  return store.notificationSettings;
}

export function updateNotificationSettings(partial: Partial<NotificationSettings>): NotificationSettings {
  store.notificationSettings = { ...store.notificationSettings, ...partial };
  return store.notificationSettings;
}

export function getProfile(): Profile {
  return store.profile;
}

export function updateProfile(partial: Partial<Profile>): Profile {
  store.profile = { ...store.profile, ...partial };
  return store.profile;
}

export function createSession(email: string): string {
  const token = createToken();
  store.sessions.set(token, email);
  return token;
}

export function getSessionEmail(token: string): string | undefined {
  return store.sessions.get(token);
}

export function destroySession(token: string): void {
  store.sessions.delete(token);
}
