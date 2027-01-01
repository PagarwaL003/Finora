const Logo = ({ dark = false, className = "" }) => (
  <div className={`flex items-center gap-2.5 ${className}`}>
    <svg viewBox="0 0 32 32" className="size-8 shrink-0" aria-hidden="true">
      <rect width="32" height="32" rx="8" fill="#2552eb" />
      <path d="M10 22V10h12M10 16h8" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </svg>
    <span className={`text-lg font-bold tracking-tight ${dark ? "text-white" : "text-slate-900"}`}>Finora</span>
  </div>
);

export default Logo;
