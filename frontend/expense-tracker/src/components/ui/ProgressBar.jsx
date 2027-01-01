const ProgressBar = ({ value = 0, tone, className = "h-2" }) => {
  const pct = Math.max(0, Math.min(100, value));
  const color = tone || (value >= 100 ? "bg-rose-500" : value >= 80 ? "bg-amber-500" : "bg-emerald-500");
  return (
    <div className={`w-full rounded-full bg-slate-100 overflow-hidden ${className}`}>
      <div className={`h-full rounded-full transition-all duration-500 ${color}`} style={{ width: `${pct}%` }} />
    </div>
  );
};

export default ProgressBar;
