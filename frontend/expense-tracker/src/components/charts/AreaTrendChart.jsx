import { useId } from "react";
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import ChartTooltip from "./ChartTooltip";
import { compactTick } from "./axis";
import { useChartTheme } from "./useChartTheme";

/** Smooth single- or multi-series area chart. series: [{ key, name, color }] */
const AreaTrendChart = ({ data = [], xKey = "label", series = [], height = 260, showYAxis = true }) => {
  const uid = useId().replace(/:/g, "");
  const t = useChartTheme();
  return (
    <ResponsiveContainer width="100%" height={height}>
      <AreaChart data={data} margin={{ top: 8, right: 4, left: showYAxis ? -8 : 4, bottom: 0 }}>
        <defs>
          {series.map((s) => (
            <linearGradient key={s.key} id={`g-${uid}-${s.key}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={s.color} stopOpacity={0.22} />
              <stop offset="100%" stopColor={s.color} stopOpacity={0} />
            </linearGradient>
          ))}
        </defs>
        <CartesianGrid vertical={false} stroke={t.grid} />
        <XAxis dataKey={xKey} tick={t.tick} axisLine={false} tickLine={false} dy={6} minTickGap={24} />
        {showYAxis && <YAxis tick={t.tick} axisLine={false} tickLine={false} tickFormatter={compactTick} width={64} />}
        <Tooltip content={<ChartTooltip />} cursor={{ stroke: t.cursorStroke, strokeDasharray: "4 4" }} />
        {series.map((s) => (
          <Area
            key={s.key}
            type="monotone"
            dataKey={s.key}
            name={s.name}
            stroke={s.color}
            strokeWidth={2}
            fill={`url(#g-${uid}-${s.key})`}
            activeDot={{ r: 4, strokeWidth: 2, stroke: t.dotStroke }}
          />
        ))}
      </AreaChart>
    </ResponsiveContainer>
  );
};

export default AreaTrendChart;
