export type Category =
  | "ゲーム課金"
  | "サブスクリプション"
  | "電子書籍"
  | "音楽・動画配信"
  | "学習・自己投資"
  | "その他";

export interface Purchase {
  purchaseId: string;
  appName: string;
  itemName: string;
  category: Category;
  amount: number;
  purchasedAt: string; // ISO date
}

export type AnomalyReason = "amount_spike" | "unusual_hour" | "new_category";
export type Severity = "low" | "medium" | "high";

export interface Anomaly {
  purchaseId: string;
  severity: Severity;
  reasons: AnomalyReason[];
  score: number; // 0-100の異常度スコア
}

export interface PurchaseWithAnomaly extends Purchase {
  anomaly: Anomaly | null;
}

export interface AlertRules {
  amountZScoreThreshold: number; // カテゴリ内平均からの標準偏差の何倍で異常とみなすか
  nightHourEnabled: boolean;
  nightHourStart: number; // 0-23
  nightHourEnd: number; // 0-23
  newCategoryEnabled: boolean; // そのユーザーが初めて使うカテゴリを異常候補にするか
}

export interface NotificationSettings {
  emailAlert: boolean;
  highSeverityOnly: boolean;
}

export interface Profile {
  name: string;
  email: string;
}

export interface AlertFilter {
  severity: Severity | "all";
  category: Category | "all";
  from: string;
  to: string;
  q: string;
}

export interface DashboardSummary {
  totalAlerts: number;
  highSeverityCount: number;
  mediumSeverityCount: number;
  lowSeverityCount: number;
  currentMonthPurchaseTotal: number;
  currentMonthAlertCount: number;
}

export interface DailyAlertPoint {
  date: string; // "2026-07-01"
  label: string; // "7/1"
  count: number;
}

export const ALL_CATEGORIES: Category[] = [
  "ゲーム課金",
  "サブスクリプション",
  "電子書籍",
  "音楽・動画配信",
  "学習・自己投資",
  "その他",
];
