export const Card = ({ className = "", children, ...props }) => (
  <div className={`card ${className}`} {...props}>
    {children}
  </div>
);

export const CardHeader = ({ title, subtitle, action, className = "" }) => (
  <div className={`flex items-start justify-between gap-4 px-5 pt-5 ${className}`}>
    <div className="min-w-0">
      <h3 className="text-[15px] font-semibold text-slate-900">{title}</h3>
      {subtitle && <p className="text-[13px] text-slate-500 mt-0.5">{subtitle}</p>}
    </div>
    {action && <div className="shrink-0 flex items-center gap-2">{action}</div>}
  </div>
);

export const CardBody = ({ className = "", children }) => <div className={`p-5 ${className}`}>{children}</div>;

export default Card;
