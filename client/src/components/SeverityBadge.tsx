import { Severity } from "../types";

const STYLES: Record<Severity, string> = {
  high: "bg-red-50 text-red-600 border-red-200",
  medium: "bg-amber-50 text-amber-700 border-amber-200",
  low: "bg-lime-50 text-lime-700 border-lime-200",
};

const LABELS: Record<Severity, string> = {
  high: "重大",
  medium: "警告",
  low: "注意",
};

export function SeverityBadge({ severity }: { severity: Severity }) {
  return (
    <span className={`text-[10px] px-2 py-0.5 rounded-full border font-semibold ${STYLES[severity]}`}>
      {LABELS[severity]}
    </span>
  );
}
