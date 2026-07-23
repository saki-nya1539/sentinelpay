import { Link } from "react-router-dom";
import { PurchaseWithAnomaly, REASON_LABELS } from "../types";
import { SeverityBadge } from "./SeverityBadge";

function formatDateTime(iso: string): string {
  const d = new Date(iso);
  return `${d.getMonth() + 1}/${d.getDate()} ${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
}

export function AlertList({ alerts, limit = 0 }: { alerts: PurchaseWithAnomaly[]; limit?: number }) {
  const list = limit ? alerts.slice(0, limit) : alerts;

  if (list.length === 0) {
    return <p className="text-sm text-muted">該当するアラートはありません。</p>;
  }

  return (
    <ul className="space-y-1">
      {list.map((a) => (
        <li key={a.purchaseId}>
          <Link
            to={`/alerts/${a.purchaseId}`}
            className="flex justify-between items-center text-sm py-2.5 px-2 -mx-2 rounded-lg hover:bg-gray-50 transition-colors"
          >
            <div>
              <div className="flex items-center gap-2">
                {a.anomaly && <SeverityBadge severity={a.anomaly.severity} />}
                <p className="font-medium text-ink">
                  {a.appName} <span className="text-muted font-normal">{a.itemName}</span>
                </p>
              </div>
              <p className="text-muted text-xs mt-1">
                {a.anomaly?.reasons.map((r) => REASON_LABELS[r]).join(" / ")}
              </p>
            </div>
            <div className="text-right">
              <p className="font-semibold text-ink">¥{a.amount.toLocaleString()}</p>
              <p className="text-muted text-xs">{formatDateTime(a.purchasedAt)}</p>
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}
