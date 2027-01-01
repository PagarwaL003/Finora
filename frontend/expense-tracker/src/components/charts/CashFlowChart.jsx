import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import ChartTooltip from "./ChartTooltip";
import { compactTick } from "./axis";
import { useChartTheme } from "./useChartTheme";
import { EXPENSE_COLOR, INCOME_COLOR } from "../../utils/data";

/** Grouped income vs expense bars per period. data: [{ label, income, expense }] */
const CashFlowChart = ({ data = [], height = 300 }) => {
  const t = useChartTheme();
  return (
  <ResponsiveContainer width="100%" height={height}>
    <BarChart data={data} barGap={4} barCategoryGap="28%" margin={{ top: 8, right: 4, left: -8, bottom: 0 }}>
      <CartesianGrid vertical={false} stroke={t.grid} />
      <XAxis dataKey="label" tick={t.tick} axisLine={false} tickLine={false} dy={6} />
      <YAxis tick={t.tick} axisLine={false} tickLine={false} tickFormatter={compactTick} width={64} />
      <Tooltip content={<ChartTooltip />} cursor={{ fill: t.cursorFill }} />
      <Legend
        verticalAlign="top"
        align="right"
        iconType="circle"
        iconSize={8}
        height={32}
        formatter={(v) => <span className="text-xs text-slate-600 ml-0.5">{v}</span>}
      />
      <Bar dataKey="income" name="Income" fill={INCOME_COLOR} radius={[4, 4, 0, 0]} maxBarSize={28} />
      <Bar dataKey="expense" name="Expenses" fill={EXPENSE_COLOR} radius={[4, 4, 0, 0]} maxBarSize={28} />
    </BarChart>
  </ResponsiveContainer>
  );
};

export default CashFlowChart;
