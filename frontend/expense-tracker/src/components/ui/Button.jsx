import Spinner from "./Spinner";

const VARIANTS = {
  primary: "bg-brand-600 text-white hover:bg-brand-700 dark:hover:bg-brand-600 dark:hover:brightness-110 shadow-sm shadow-brand-600/20 focus-visible:ring-brand-500/30",
  secondary: "bg-panel text-slate-700 border border-line hover:bg-slate-50 hover:text-slate-900 shadow-[var(--shadow-card)] focus-visible:ring-slate-400/20",
  ghost: "text-slate-600 hover:bg-slate-100 hover:text-slate-900 focus-visible:ring-slate-400/20",
  danger: "bg-rose-600 text-white hover:bg-rose-700 dark:hover:bg-rose-600 dark:hover:brightness-110 shadow-sm shadow-rose-600/20 focus-visible:ring-rose-500/30",
  "danger-ghost": "text-rose-600 hover:bg-rose-50 focus-visible:ring-rose-500/20",
  success: "bg-emerald-600 text-white hover:bg-emerald-700 dark:hover:bg-emerald-600 dark:hover:brightness-110 shadow-sm shadow-emerald-600/20 focus-visible:ring-emerald-500/30",
  dark: "bg-ink-900 text-white hover:bg-ink-700 focus-visible:ring-slate-500/30",
};

const SIZES = {
  xs: "h-7 px-2.5 text-xs gap-1.5 rounded-md",
  sm: "h-8 px-3 text-[13px] gap-1.5 rounded-lg",
  md: "h-10 px-4 text-sm gap-2 rounded-lg",
  lg: "h-11 px-5 text-sm gap-2 rounded-lg",
  icon: "size-9 rounded-lg justify-center",
  "icon-sm": "size-8 rounded-md justify-center",
};

const Button = ({
  variant = "primary",
  size = "md",
  loading = false,
  icon: Icon,
  iconRight: IconRight,
  className = "",
  children,
  disabled,
  type = "button",
  ...props
}) => (
  <button
    type={type}
    disabled={disabled || loading}
    className={`inline-flex items-center justify-center font-medium whitespace-nowrap transition outline-none focus-visible:ring-4 disabled:opacity-60 disabled:cursor-not-allowed ${VARIANTS[variant]} ${SIZES[size]} ${className}`}
    {...props}
  >
    {loading ? <Spinner /> : Icon ? <Icon className={size.startsWith("icon") ? "size-[18px]" : "size-4"} /> : null}
    {children}
    {IconRight && <IconRight className="size-4" />}
  </button>
);

export default Button;
