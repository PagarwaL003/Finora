const PageHeader = ({ title, description, actions, children }) => (
  <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between mb-6">
    <div className="min-w-0">
      <h1 className="text-[22px] font-semibold tracking-tight text-slate-900">{title}</h1>
      {description && <p className="text-sm text-slate-500 mt-1">{description}</p>}
      {children}
    </div>
    {actions && <div className="flex flex-wrap items-center gap-2 md:shrink-0 md:justify-end">{actions}</div>}
  </div>
);

export default PageHeader;
