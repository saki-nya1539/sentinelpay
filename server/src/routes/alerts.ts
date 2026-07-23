import { Hono } from "hono";
import { getPurchases, getAlertRules, updateAlertRules } from "../lib/store.js";
import { detectAnomalies } from "../lib/anomalyDetection.js";
import { authMiddleware } from "../lib/authMiddleware.js";
import { DailyAlertPoint, DashboardSummary } from "../lib/types.js";

export const alertRoutes = new Hono();

alertRoutes.use("*", authMiddleware);

function monthKey(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

alertRoutes.get("/", async (c) => {
  const { purchases, source } = await getPurchases();
  const rules = getAlertRules();
  const withAnomaly = detectAnomalies(purchases, rules);
  const alerts = withAnomaly.filter((p) => p.anomaly !== null);
  return c.json({ alerts, source });
});

alertRoutes.get("/dashboard", async (c) => {
  const { purchases, source } = await getPurchases();
  const rules = getAlertRules();
  const withAnomaly = detectAnomalies(purchases, rules);
  const alerts = withAnomaly.filter((p) => p.anomaly !== null);

  const now = new Date();
  const currentMonth = monthKey(now);

  const summary: DashboardSummary = {
    totalAlerts: alerts.length,
    highSeverityCount: alerts.filter((a) => a.anomaly?.severity === "high").length,
    mediumSeverityCount: alerts.filter((a) => a.anomaly?.severity === "medium").length,
    lowSeverityCount: alerts.filter((a) => a.anomaly?.severity === "low").length,
    currentMonthPurchaseTotal: purchases
      .filter((p) => monthKey(new Date(p.purchasedAt)) === currentMonth)
      .reduce((sum, p) => sum + p.amount, 0),
    currentMonthAlertCount: alerts.filter((a) => monthKey(new Date(a.purchasedAt)) === currentMonth).length,
  };

  const dailyTrend: DailyAlertPoint[] = [];
  for (let daysAgo = 13; daysAgo >= 0; daysAgo--) {
    const d = new Date(now);
    d.setDate(d.getDate() - daysAgo);
    const dateStr = d.toISOString().slice(0, 10);
    const count = alerts.filter((a) => a.purchasedAt.slice(0, 10) === dateStr).length;
    dailyTrend.push({ date: dateStr, label: `${d.getMonth() + 1}/${d.getDate()}`, count });
  }

  const recentAlerts = [...alerts]
    .sort((a, b) => new Date(b.purchasedAt).getTime() - new Date(a.purchasedAt).getTime())
    .slice(0, 5);

  return c.json({ summary, dailyTrend, recentAlerts, source });
});

alertRoutes.get("/rules", (c) => c.json({ rules: getAlertRules() }));

alertRoutes.patch("/rules", async (c) => {
  const body = await c.req.json().catch(() => null);
  if (!body) return c.json({ error: "リクエストの形式が正しくありません。" }, 400);
  const rules = updateAlertRules(body);
  return c.json({ rules });
});
