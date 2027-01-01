import { NavLink } from "react-router-dom";
import { LuLogOut, LuX } from "react-icons/lu";
import Logo from "./Logo";
import Avatar from "../ui/Avatar";
import { NAV_SECTIONS } from "../../utils/data";

const Sidebar = ({ user, onLogout, open, onClose }) => (
  <>
    {/* mobile backdrop */}
    <div
      className={`fixed inset-0 z-40 bg-black/60 lg:hidden transition-opacity ${open ? "opacity-100" : "opacity-0 pointer-events-none"}`}
      onClick={onClose}
    />
    <aside
      className={`fixed inset-y-0 left-0 z-50 w-64 bg-ink-900 text-[#cbd5e1] flex flex-col transition-transform duration-200 lg:translate-x-0 ${
        open ? "translate-x-0" : "-translate-x-full"
      }`}
    >
      <div className="h-16 flex items-center justify-between px-5 border-b border-white/5">
        <Logo dark />
        <button onClick={onClose} className="lg:hidden p-1.5 rounded-md text-[#94a3b8] hover:text-white hover:bg-white/5" aria-label="Close menu">
          <LuX className="size-5" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto scrollbar-thin px-3 py-5 space-y-6">
        {NAV_SECTIONS.map((section) => (
          <div key={section.title}>
            <p className="px-3 mb-2 text-[11px] font-semibold uppercase tracking-wider text-[#64748b]">{section.title}</p>
            <ul className="space-y-0.5">
              {section.items.map((item) => (
                <li key={item.path}>
                  <NavLink
                    to={item.path}
                    onClick={onClose}
                    className={({ isActive }) =>
                      `flex items-center gap-3 h-10 px-3 rounded-lg text-sm font-medium transition-colors ${
                        isActive ? "bg-brand-600 text-white shadow-sm shadow-brand-900/40" : "text-[#94a3b8] hover:text-white hover:bg-white/5"
                      }`
                    }
                  >
                    <item.icon className="size-[18px]" />
                    {item.label}
                  </NavLink>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>

      <div className="p-3 border-t border-white/5">
        <div className="flex items-center gap-3 p-2 rounded-lg">
          <Avatar src={user?.profileImageUrl} name={user?.fullName} size="sm" />
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium text-white truncate">{user?.fullName}</p>
            <p className="text-xs text-[#64748b] truncate">{user?.email}</p>
          </div>
          <button onClick={onLogout} className="p-2 rounded-md text-[#94a3b8] hover:text-white hover:bg-white/5" aria-label="Sign out" title="Sign out">
            <LuLogOut className="size-4" />
          </button>
        </div>
      </div>
    </aside>
  </>
);

export default Sidebar;
