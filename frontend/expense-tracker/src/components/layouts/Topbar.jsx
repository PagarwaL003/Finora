import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { LuChevronDown, LuLogOut, LuMenu, LuPlus, LuReceipt, LuSearch, LuSettings, LuWalletMinimal } from "react-icons/lu";
import Dropdown, { DropdownItem } from "../ui/Dropdown";
import Avatar from "../ui/Avatar";
import Button from "../ui/Button";
import { PAGE_TITLES } from "../../utils/data";
import ThemeToggle from "../ui/ThemeToggle";

const Topbar = ({ user, onMenu, onQuickAdd, onLogout }) => {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [query, setQuery] = useState("");

  const submitSearch = (e) => {
    e.preventDefault();
    const q = query.trim();
    navigate(q ? `/transactions?q=${encodeURIComponent(q)}` : "/transactions");
    setQuery("");
  };

  return (
    <header className="sticky top-0 z-30 h-16 bg-panel/85 backdrop-blur border-b border-line">
      <div className="h-full flex items-center gap-3 px-4 sm:px-6 lg:px-8">
        <button onClick={onMenu} className="lg:hidden -ml-1 p-2 rounded-lg text-slate-600 hover:bg-slate-100" aria-label="Open menu">
          <LuMenu className="size-5" />
        </button>
        <p className="lg:hidden font-semibold text-slate-900">{PAGE_TITLES[pathname] || "Finora"}</p>

        <form onSubmit={submitSearch} className="hidden md:block flex-1 max-w-md">
          <div className="relative">
            <LuSearch className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-slate-400" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search transactions…"
              className="w-full h-9 rounded-lg bg-slate-100/80 border border-transparent pl-9 pr-3 text-sm placeholder:text-slate-400 outline-none focus:bg-panel focus:border-line focus:ring-4 focus:ring-brand-500/10"
              aria-label="Search transactions"
            />
          </div>
        </form>

        <div className="ml-auto flex items-center gap-2">
          <ThemeToggle />
          <Dropdown
            width="w-52"
            trigger={({ toggle }) => (
              <Button size="sm" icon={LuPlus} iconRight={LuChevronDown} onClick={toggle} className="h-9">
                <span className="hidden sm:inline">New</span>
              </Button>
            )}
          >
            <DropdownItem icon={LuReceipt} onClick={() => onQuickAdd("expense")}>
              Add expense
            </DropdownItem>
            <DropdownItem icon={LuWalletMinimal} onClick={() => onQuickAdd("income")}>
              Add income
            </DropdownItem>
          </Dropdown>

          <Dropdown
            trigger={({ toggle }) => (
              <button onClick={toggle} className="flex items-center gap-2 rounded-full p-0.5 pr-1.5 hover:bg-slate-100" aria-label="Account menu">
                <Avatar src={user?.profileImageUrl} name={user?.fullName} size="sm" />
                <LuChevronDown className="size-4 text-slate-400 hidden sm:block" />
              </button>
            )}
          >
            <div className="px-2.5 py-2 mb-1 border-b border-line">
              <p className="text-sm font-semibold text-slate-900 truncate">{user?.fullName}</p>
              <p className="text-xs text-slate-500 truncate">{user?.email}</p>
            </div>
            <DropdownItem icon={LuSettings} onClick={() => navigate("/settings")}>
              Settings
            </DropdownItem>
            <DropdownItem icon={LuLogOut} danger onClick={onLogout}>
              Sign out
            </DropdownItem>
          </Dropdown>
        </div>
      </div>
    </header>
  );
};

export default Topbar;
