import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import ChartTooltip from "./ChartTooltip";
import { compactTick } from "./axis";
import { useChartTheme } from "./useChartTheme";

/** Single-series bar chart. */
const BarSeriesChart = ({ data = [], xKey = "label", dataKey = "amount", name = "Amount", color = "#2552eb", height = 260 }) => {
  const t = useChartTheme();
  return (
  <ResponsiveContainer width="100%" height={height}>
    <BarChart data={data} margin={{ top: 8, right: 4, left: -8, bottom: 0 }}>
      <CartesianGrid vertical={false} stroke={t.grid} />
      <XAxis dataKey={xKey} tick={t.tick} axisLine={false} tickLine={false} dy={6} minTickGap={16} />
      <YAxis tick={t.tick} axisLine={false} tickLine={false} tickFormatter={compactTick} width={64} />
      <Tooltip content={<ChartTooltip />} cursor={{ fill: t.cursorFill }} />
      <Bar dataKey={dataKey} name={name} fill={color} radius={[4, 4, 0, 0]} maxBarSize={32} />
    </BarChart>
  </ResponsiveContainer>
  );
};

export default BarSeriesChart;
