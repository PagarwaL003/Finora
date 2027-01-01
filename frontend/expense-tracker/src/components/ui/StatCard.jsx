import { LuArrowDownRight, LuArrowUpRight } from "react-icons/lu";
import { Skeleton } from "./Skeleton";

const TONES = {
  brand: "bg-brand-50 text-brand-600",
  success: "bg-emerald-50 text-emerald-600",
  danger: "bg-rose-50 text-rose-600",
  warning: "bg-amber-50 text-amber-600",
  violet: "bg-violet-50 text-violet-600",
};

/**
 * KPI tile. `delta` is a % change; `positiveIsGood=false` flips the colour (e.g. expenses).
 */
const StatCard = ({ label, value, icon: Icon, tone = "brand", delta, deltaLabel = "vs last month", positiveIsGood = true, footer, loading }) => {
  const hasDelta = delta !== undefined && delta !== null && Number.isFinite(delta);
  const up = hasDelta && delta >= 0;
  const good = up === positiveIsGood;

  return (
    <div className="card p-5">
      <div className="flex items-center justify-between">
        <p className="text-[13px] font-medium text-slate-500">{label}</p>
        {Icon && (
          <div className={`size-9 rounded-lg flex items-center justify-center ${TONES[tone]}`}>
            <Icon className="size-[18px]" />
          </div>
        )}
      </div>
      {loading ? (
        <Skeleton className="h-7 w-32 mt-3" />
      ) : (
        <p className="num mt-2 text-2xl font-semibold tracking-tight text-slate-900">{value}</p>
      )}
      <div className="mt-2 min-h-5 flex items-center gap-1.5 text-xs">
        {hasDelta && !loading && (
          <>
            <span
              className={`inline-flex items-center gap-0.5 font-semibold rounded px-1 py-0.5 ${
                good ? "text-emerald-700 bg-emerald-50" : "text-rose-700 bg-rose-50"
              }`}
            >
              {up ? <LuArrowUpRight className="size-3.5" /> : <LuArrowDownRight className="size-3.5" />}
              {Math.abs(delta).toFixed(1)}%
            </span>
            <span className="text-slate-500">{deltaLabel}</span>
          </>
        )}
        {!hasDelta && footer && !loading && <span className="text-slate-500">{footer}</span>}
      </div>
    </div>
  );
};

export default StatCard;
