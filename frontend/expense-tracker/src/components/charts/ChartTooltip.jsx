import { formatCurrency } from "../../utils/helper";

/** Shared Recharts tooltip: title + one row per series, currency formatted. */
const ChartTooltip = ({ active, payload, label, labelFormatter }) => {
  if (!active || !payload?.length) return null;
  const title = labelFormatter ? labelFormatter(label, payload) : label ?? payload[0]?.payload?.name;
  return (
    <div className="rounded-lg border border-line bg-panel px-3 py-2 shadow-[var(--shadow-pop)] min-w-36">
      {title && <p className="text-xs font-semibold text-slate-900 mb-1.5">{title}</p>}
      <div className="space-y-1">
        {payload.map((p) => (
          <div key={p.dataKey ?? p.name} className="flex items-center justify-between gap-4 text-xs">
            <span className="flex items-center gap-1.5 text-slate-500">
              <span className="size-2 rounded-full" style={{ background: p.color || p.payload?.fill }} />
              {p.name}
            </span>
            <span className="num font-semibold text-slate-900">{formatCurrency(p.value)}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ChartTooltip;
