interface SummaryCardProps {
  label: string;
  value: string;
  sub?: string;
  subColor?: "positive" | "negative" | "neutral";
}

export function SummaryCard({ label, value, sub, subColor = "neutral" }: SummaryCardProps) {
  const subColorClass =
    subColor === "negative" ? "text-red-500" : subColor === "positive" ? "text-emerald-500" : "text-muted";

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5 flex-1 min-w-[220px]">
      <p className="text-sm text-muted">{label}</p>
      <p className="text-3xl font-bold text-ink mt-2">{value}</p>
      {sub && <p className={`text-xs mt-2 ${subColorClass}`}>{sub}</p>}
    </div>
  );
}
