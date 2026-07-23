import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import { DailyAlertPoint } from "../types";

export function DailyTrendChart({ data }: { data: DailyAlertPoint[] }) {
  return (
    <ResponsiveContainer width="100%" height={220}>
      <BarChart data={data} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
        <CartesianGrid stroke="#EFEAE8" vertical={false} />
        <XAxis dataKey="label" tick={{ fontSize: 10, fill: "#8A8F98" }} axisLine={false} tickLine={false} interval={1} />
        <YAxis tick={{ fontSize: 11, fill: "#8A8F98" }} axisLine={false} tickLine={false} width={30} allowDecimals={false} />
        <Tooltip formatter={(value: number) => `${value}件`} />
        <Bar dataKey="count" fill="#DC2626" radius={[4, 4, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}
