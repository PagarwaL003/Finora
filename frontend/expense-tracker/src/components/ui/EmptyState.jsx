import { LuInbox } from "react-icons/lu";

const EmptyState = ({ icon: Icon = LuInbox, title, description, action, compact = false }) => (
  <div className={`flex flex-col items-center justify-center text-center ${compact ? "py-8" : "py-14"} px-6`}>
    <div className="size-12 rounded-xl bg-slate-100 text-slate-400 flex items-center justify-center mb-3">
      <Icon className="size-6" />
    </div>
    <p className="text-sm font-semibold text-slate-800">{title}</p>
    {description && <p className="text-[13px] text-slate-500 mt-1 max-w-sm">{description}</p>}
    {action && <div className="mt-4">{action}</div>}
  </div>
);

export default EmptyState;
