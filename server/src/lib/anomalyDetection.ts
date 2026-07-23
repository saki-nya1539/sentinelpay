import { Purchase, PurchaseWithAnomaly, AlertRules, Anomaly, AnomalyReason, Severity, Category } from "./types.js";

/**
 * 「普段と違う金額・時間帯・カテゴリ」の購入を検知するルールベースの異常検知ロジック。
 *
 * 本来はユーザーごとの購入統計・機械学習モデルを使う部分だが、この練習用リポジトリでは
 * シンプルな統計（カテゴリ内平均からの標準偏差）とルールベースの判定で異常度を算出する。
 */

function groupIndicesByCategory(purchases: Purchase[]): Map<Category, number[]> {
  const byCategory = new Map<Category, number[]>();
  purchases.forEach((p, index) => {
    const list = byCategory.get(p.category) ?? [];
    list.push(index);
    byCategory.set(p.category, list);
  });
  return byCategory;
}

/**
 * 対象の購入自体を除いた「同カテゴリの他の購入」の平均・標準偏差との比較でz-scoreを計算する
 * （leave-one-out）。こうすることで、1件だけ突出した購入がその購入自身の基準値を
 * 引き上げてしまい、異常として検知されにくくなるのを防ぐ。
 */
function zScoreExcludingSelf(target: Purchase, sameCategoryOthers: number[]): number {
  if (sameCategoryOthers.length === 0) return 0;

  const mean = sameCategoryOthers.reduce((sum, a) => sum + a, 0) / sameCategoryOthers.length;
  const variance =
    sameCategoryOthers.reduce((sum, a) => sum + (a - mean) ** 2, 0) / sameCategoryOthers.length;
  const stddev = Math.sqrt(variance);

  if (stddev === 0) {
    return target.amount > mean ? 999 : 0;
  }
  return (target.amount - mean) / stddev;
}

function isWithinNightHours(hour: number, start: number, end: number): boolean {
  if (start === end) return false;
  if (start < end) return hour >= start && hour < end;
  // 深夜0時をまたぐ範囲（例：23時〜5時）
  return hour >= start || hour < end;
}

/** 全購入データに対して異常検知を実行し、購入データにanomaly情報を付与して返す */
export function detectAnomalies(purchases: Purchase[], rules: AlertRules): PurchaseWithAnomaly[] {
  const indicesByCategory = groupIndicesByCategory(purchases);

  return purchases.map((p, index) => {
    const reasons: AnomalyReason[] = [];
    let score = 0;

    const sameCategoryIndices = indicesByCategory.get(p.category) ?? [];
    const othersAmounts = sameCategoryIndices.filter((i) => i !== index).map((i) => purchases[i].amount);
    const zScore = zScoreExcludingSelf(p, othersAmounts);

    if (zScore >= rules.amountZScoreThreshold) {
      reasons.push("amount_spike");
      score += Math.min(60, Math.round(zScore * 12));
    }

    if (rules.nightHourEnabled) {
      const hour = new Date(p.purchasedAt).getHours();
      if (isWithinNightHours(hour, rules.nightHourStart, rules.nightHourEnd)) {
        reasons.push("unusual_hour");
        score += 30;
      }
    }

    if (rules.newCategoryEnabled && sameCategoryIndices.length === 1) {
      reasons.push("new_category");
      score += 25;
    }

    if (reasons.length === 0) {
      return { ...p, anomaly: null };
    }

    score = Math.min(100, score);
    const severity: Severity = score >= 60 ? "high" : score >= 30 ? "medium" : "low";

    const anomaly: Anomaly = {
      purchaseId: p.purchaseId,
      severity,
      reasons,
      score,
    };

    return { ...p, anomaly };
  });
}

export const REASON_LABELS: Record<AnomalyReason, string> = {
  amount_spike: "金額が通常より大幅に高い",
  unusual_hour: "普段と異なる時間帯の購入",
  new_category: "初めて利用するカテゴリ",
};
