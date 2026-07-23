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
  purchasedAt: string;
}

export type AnomalyReason = "amount_spike" | "unusual_hour" | "new_category";
export type Severity = "low" | "medium" | "high";

export interface Anomaly {
  purchaseId: string;
  severity: Severity;
  reasons: AnomalyReason[];
  score: number;
}

export interface PurchaseWithAnomaly extends Purchase {
  anomaly: Anomaly | null;
}

export interface AlertRules {
  amountZScoreThreshold: number;
  nightHourEnabled: boolean;
  nightHourStart: number;
  nightHourEnd: number;
  newCategoryEnabled: boolean;
}

export interface NotificationSettings {
  emailAlert: boolean;
  highSeverityOnly: boolean;
}

export interface Profile {
  name: string;
  email: string;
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
  date: string;
  label: string;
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

export const REASON_LABELS: Record<AnomalyReason, string> = {
  amount_spike: "金額が通常より大幅に高い",
  unusual_hour: "普段と異なる時間帯の購入",
  new_category: "初めて利用するカテゴリ",
};
