const SegmentedControl = ({ options, value, onChange, size = "md" }) => (
  <div className="inline-flex p-1 rounded-lg bg-slate-100 border border-line/60">
    {options.map((opt) => {
      const active = opt.value === value;
      return (
        <button
          key={opt.value}
          type="button"
          onClick={() => onChange(opt.value)}
          className={`${size === "sm" ? "px-2.5 h-7 text-xs" : "px-3 h-8 text-[13px]"} rounded-md font-medium transition ${
            active ? "bg-white text-slate-900 shadow-sm dark:bg-slate-200" : "text-slate-500 hover:text-slate-800"
          }`}
        >
          {opt.label}
        </button>
      );
    })}
  </div>
);

export default SegmentedControl;
