import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiFetch } from "../lib/api";
import { DashboardSummary, DailyAlertPoint, PurchaseWithAnomaly } from "../types";
import { AppShell } from "../components/AppShell";
import { SummaryCard } from "../components/SummaryCard";
import { DailyTrendChart } from "../components/DailyTrendChart";
import { AlertList } from "../components/AlertList";

interface DashboardResponse {
  summary: DashboardSummary;
  dailyTrend: DailyAlertPoint[];
  recentAlerts: PurchaseWithAnomaly[];
  source: "api" | "mock";
}

export function DashboardPage() {
  const [data, setData] = useState<DashboardResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    apiFetch<DashboardResponse>("/api/alerts/dashboard")
      .then(setData)
      .catch((err) => setError(err instanceof Error ? err.message : "取得に失敗しました"))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <main className="min-h-screen flex items-center justify-center text-muted">読み込み中...</main>;
  }

  if (error || !data) {
    return <main className="min-h-screen flex items-center justify-center text-red-500">{error}</main>;
  }

  const { summary } = data;

  return (
    <AppShell dataSourceBadge={{ source: data.source }}>
      {summary.highSeverityCount > 0 && (
        <div className="mt-6 bg-red-50 border border-red-200 text-red-700 text-sm rounded-xl px-4 py-3">
          重大度「重大」のアラートが{summary.highSeverityCount}件あります。至急ご確認ください。
        </div>
      )}

      <section className="flex flex-wrap gap-5 mt-6">
        <SummaryCard label="今月の異常検知件数" value={`${summary.currentMonthAlertCount}件`} />
        <SummaryCard
          label="重大度の内訳"
          value={`${summary.highSeverityCount} / ${summary.mediumSeverityCount} / ${summary.lowSeverityCount}`}
          sub="重大 / 警告 / 注意"
        />
        <SummaryCard label="今月の購入合計" value={`¥${summary.currentMonthPurchaseTotal.toLocaleString()}`} />
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-3 gap-5 mt-5 mb-10">
        <div className="bg-white rounded-xl border border-gray-200 p-5 lg:col-span-2">
          <h2 className="font-bold text-ink mb-3">直近14日間の異常検知トレンド</h2>
          <DailyTrendChart data={data.dailyTrend} />
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-bold text-ink">最近のアラート</h2>
            <Link to="/alerts" className="text-xs text-primary hover:underline">
              すべて見る
            </Link>
          </div>
          <AlertList alerts={data.recentAlerts} />
        </div>
      </section>
    </AppShell>
  );
}
