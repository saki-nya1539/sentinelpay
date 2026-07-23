import { useEffect, useMemo, useState } from "react";
import { apiFetch } from "../lib/api";
import { PurchaseWithAnomaly, Severity, Category, ALL_CATEGORIES, REASON_LABELS } from "../types";
import { AppShell } from "../components/AppShell";
import { AlertList } from "../components/AlertList";

interface AlertsResponse {
  alerts: PurchaseWithAnomaly[];
  source: "api" | "mock";
}

function toCsv(alerts: PurchaseWithAnomaly[]): string {
  const header = ["日時", "アプリ名", "商品名", "カテゴリ", "金額", "重大度", "検知理由"];
  const rows = alerts.map((a) => [
    a.purchasedAt.slice(0, 16).replace("T", " "),
    a.appName,
    a.itemName,
    a.category,
    String(a.amount),
    a.anomaly?.severity ?? "",
    a.anomaly?.reasons.map((r) => REASON_LABELS[r]).join(" / ") ?? "",
  ]);
  return [header, ...rows].map((r) => r.map((c) => `"${c.replace(/"/g, '""')}"`).join(",")).join("\n");
}

export function AlertsPage() {
  const [data, setData] = useState<AlertsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [severity, setSeverity] = useState<Severity | "all">("all");
  const [category, setCategory] = useState<Category | "all">("all");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [q, setQ] = useState("");

  useEffect(() => {
    apiFetch<AlertsResponse>("/api/alerts")
      .then(setData)
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    if (!data) return [];
    return data.alerts
      .filter((a) => (severity === "all" ? true : a.anomaly?.severity === severity))
      .filter((a) => (category === "all" ? true : a.category === category))
      .filter((a) => (from ? a.purchasedAt.slice(0, 10) >= from : true))
      .filter((a) => (to ? a.purchasedAt.slice(0, 10) <= to : true))
      .filter((a) => {
        if (!q.trim()) return true;
        const kw = q.trim().toLowerCase();
        return a.appName.toLowerCase().includes(kw) || a.itemName.toLowerCase().includes(kw);
      })
      .sort((a, b) => new Date(b.purchasedAt).getTime() - new Date(a.purchasedAt).getTime());
  }, [data, severity, category, from, to, q]);

  function handleExportCsv() {
    const csv = toCsv(filtered);
    const blob = new Blob(["﻿" + csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `sentinelpay_alerts_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <AppShell dataSourceBadge={data ? { source: data.source } : undefined}>
      <section className="mt-6">
        <h1 className="text-xl font-bold text-ink mb-4">アラート一覧</h1>

        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end">
            <div>
              <label className="text-xs text-muted block mb-1">重大度</label>
              <select
                value={severity}
                onChange={(e) => setSeverity(e.target.value as Severity | "all")}
                className="w-full border border-gray-300 rounded-lg px-2 py-1.5 text-sm"
              >
                <option value="all">すべて</option>
                <option value="high">重大</option>
                <option value="medium">警告</option>
                <option value="low">注意</option>
              </select>
            </div>
            <div>
              <label className="text-xs text-muted block mb-1">カテゴリ</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as Category | "all")}
                className="w-full border border-gray-300 rounded-lg px-2 py-1.5 text-sm"
              >
                <option value="all">すべて</option>
                {ALL_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-xs text-muted block mb-1">開始日</label>
              <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} className="w-full border border-gray-300 rounded-lg px-2 py-1.5 text-sm" />
            </div>
            <div>
              <label className="text-xs text-muted block mb-1">終了日</label>
              <input type="date" value={to} onChange={(e) => setTo(e.target.value)} className="w-full border border-gray-300 rounded-lg px-2 py-1.5 text-sm" />
            </div>
            <div>
              <label className="text-xs text-muted block mb-1">検索</label>
              <input
                type="text"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="アプリ名・商品名"
                className="w-full border border-gray-300 rounded-lg px-2 py-1.5 text-sm"
              />
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between mt-5 mb-2">
          <p className="text-sm text-muted">{loading ? "読み込み中..." : `${filtered.length}件のアラート`}</p>
          <button
            onClick={handleExportCsv}
            disabled={filtered.length === 0}
            className="text-xs px-3 py-1.5 rounded-lg bg-primary text-white font-semibold disabled:opacity-50"
          >
            CSVエクスポート
          </button>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-5 mb-10">
          {loading ? <p className="text-sm text-muted">読み込み中...</p> : <AlertList alerts={filtered} />}
        </div>
      </section>
    </AppShell>
  );
}
