import { Hono } from "hono";
import { getPurchases, getAlertRules } from "../lib/store.js";
import { detectAnomalies } from "../lib/anomalyDetection.js";
import { authMiddleware } from "../lib/authMiddleware.js";

export const purchaseRoutes = new Hono();

purchaseRoutes.use("*", authMiddleware);

purchaseRoutes.get("/", async (c) => {
  const { purchases, source } = await getPurchases();
  const rules = getAlertRules();
  const withAnomaly = detectAnomalies(purchases, rules);
  return c.json({ purchases: withAnomaly, source });
});

purchaseRoutes.get("/:id", async (c) => {
  const { purchases } = await getPurchases();
  const rules = getAlertRules();
  const withAnomaly = detectAnomalies(purchases, rules);
  const purchase = withAnomaly.find((p) => p.purchaseId === c.req.param("id"));

  if (!purchase) {
    return c.json({ error: "購入データが見つかりません。" }, 404);
  }
  return c.json({ purchase });
});
