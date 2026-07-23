import { serve } from "@hono/node-server";
import { Hono } from "hono";
import { cors } from "hono/cors";
import { authRoutes } from "./routes/auth.js";
import { purchaseRoutes } from "./routes/purchases.js";
import { alertRoutes } from "./routes/alerts.js";
import { settingsRoutes } from "./routes/settings.js";

const app = new Hono();

const clientOrigin = process.env.CLIENT_ORIGIN ?? "http://localhost:5173";
app.use(
  "*",
  cors({
    origin: clientOrigin,
    allowHeaders: ["Content-Type", "Authorization"],
    allowMethods: ["GET", "POST", "PATCH", "DELETE", "OPTIONS"],
  })
);

app.get("/", (c) => c.json({ name: "SentinelPay API", status: "ok" }));

app.route("/api/auth", authRoutes);
app.route("/api/purchases", purchaseRoutes);
app.route("/api/alerts", alertRoutes);
app.route("/api/settings", settingsRoutes);

const port = Number(process.env.PORT ?? 8787);
console.log(`SentinelPay server listening on http://localhost:${port}`);

serve({ fetch: app.fetch, port });
