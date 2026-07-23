import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { apiFetch } from "../lib/api";
import { PurchaseWithAnomaly, REASON_LABELS } from "../types";
import { AppShell } from "../components/AppShell";
import { SeverityBadge } from "../components/SeverityBadge";

interface PurchaseResponse {
  purchase: PurchaseWithAnomaly;
}

function formatDateTime(iso: string): string {
  const d = new Date(iso);
  const days = ["日", "月", "火", "水", "木", "金", "土"];
  return `${d.getFullYear()}/${d.getMonth() + 1}/${d.getDate()}（${days[d.getDay()]}） ${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
}

const SEVERITY_EXPLAIN: Record<string, string> = {
  high: "複数の要因が重なっており、不正利用の可能性が高いと判断されます。心当たりがない場合は速やかにご確認ください。",
  medium: "通常の利用パターンから外れた購入です。念のため内容をご確認ください。",
  low: "軽微な異常です。参考情報としてご確認ください。",
};

export function AlertDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [data, setData] = useState<PurchaseResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    apiFetch<PurchaseResponse>(`/api/purchases/${id}`)
      .then(setData)
      .catch((e) => setError(e instanceof Error ? e.message : "読み込みに失敗しました。"))
      .finally(() => setLoading(false));
  }, [id]);

  return (
    <AppShell>
      <section className="mt-6 max-w-2xl">
        <Link to="/alerts" className="text-sm text-primary font-medium hover:underline">
          ← アラート一覧に戻る
        </Link>

        {loading && <p className="text-sm text-muted mt-4">読み込み中...</p>}
        {error && <p className="text-sm text-red-600 mt-4">{error}</p>}

        {data && (
          <div className="mt-4 space-y-5">
            <div className="bg-white rounded-xl border border-gray-200 p-6">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs text-muted mb-1">{data.purchase.category}</p>
                  <h1 className="text-lg font-bold text-ink">
                    {data.purchase.appName} <span className="font-normal text-muted">/ {data.purchase.itemName}</span>
                  </h1>
                  <p className="text-sm text-muted mt-1">{formatDateTime(data.purchase.purchasedAt)}</p>
                </div>
                {data.purchase.anomaly && <SeverityBadge severity={data.purchase.anomaly.severity} />}
              </div>
              <p className="text-3xl font-bold text-ink mt-4">¥{data.purchase.amount.toLocaleString()}</p>
            </div>

            {data.purchase.anomaly ? (
              <div className="bg-white rounded-xl border border-gray-200 p-6">
                <h2 className="text-sm font-semibold text-ink mb-3">検知理由</h2>
                <ul className="space-y-2 mb-4">
                  {data.purchase.anomaly.reasons.map((r) => (
                    <li key={r} className="flex items-center gap-2 text-sm text-ink">
                      <span className="w-1.5 h-1.5 rounded-full bg-primary inline-block" />
                      {REASON_LABELS[r]}
                    </li>
                  ))}
                </ul>

                <div className="flex items-center gap-3 mb-4">
                  <span className="text-xs text-muted">異常スコア</span>
                  <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-primary rounded-full"
                      style={{ width: `${Math.min(100, data.purchase.anomaly.score)}%` }}
                    />
                  </div>
                  <span className="text-xs font-semibold text-ink">{data.purchase.anomaly.score}</span>
                </div>

                <p className="text-sm text-muted bg-gray-50 rounded-lg p-3">
                  {SEVERITY_EXPLAIN[data.purchase.anomaly.severity]}
                </p>
              </div>
            ) : (
              <div className="bg-white rounded-xl border border-gray-200 p-6">
                <p className="text-sm text-muted">この購入では異常は検知されていません。</p>
              </div>
            )}
          </div>
        )}
      </section>
    </AppShell>
  );
}
