import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import ChartTooltip from "./ChartTooltip";
import { CHART_COLORS } from "../../utils/data";
import { formatCurrency } from "../../utils/helper";

/**
 * Donut with a centred total and an optional legend.
 * data: [{ name, value, color? }]
 */
const DonutChart = ({ data = [], centerLabel = "Total", centerValue, height = 220, legend = true, maxLegend = 6 }) => {
  const total = data.reduce((s, d) => s + d.value, 0);
  const colored = data.map((d, i) => ({ ...d, color: d.color || CHART_COLORS[i % CHART_COLORS.length] }));

  return (
    <div className={legend ? "grid grid-cols-1 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-4 items-center" : ""}>
      <div className="relative" style={{ height }}>
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie data={colored} dataKey="value" nameKey="name" innerRadius="68%" outerRadius="92%" paddingAngle={data.length > 1 ? 2 : 0} stroke="none" startAngle={90} endAngle={-270}>
              {colored.map((d) => (
                <Cell key={d.name} fill={d.color} />
              ))}
            </Pie>
            <Tooltip content={<ChartTooltip />} />
          </PieChart>
        </ResponsiveContainer>
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
          <span className="text-[11px] font-medium uppercase tracking-wide text-slate-400">{centerLabel}</span>
          <span className="num text-lg font-semibold text-slate-900">{centerValue ?? formatCurrency(total, { compact: true })}</span>
        </div>
      </div>
      {legend && (
        <ul className="space-y-2.5">
          {colored.slice(0, maxLegend).map((d) => (
            <li key={d.name} className="flex items-center gap-2 text-[13px]">
              <span className="size-2.5 rounded-sm shrink-0" style={{ background: d.color }} />
              <span className="text-slate-600 truncate flex-1">{d.name}</span>
              <span className="num font-medium text-slate-900">{total ? Math.round((d.value / total) * 100) : 0}%</span>
            </li>
          ))}
          {colored.length > maxLegend && <li className="text-xs text-slate-400">+{colored.length - maxLegend} more</li>}
        </ul>
      )}
    </div>
  );
};

export default DonutChart;
