import { Suspense, useCallback, useContext, useMemo, useState } from "react";
import { Outlet, useNavigate } from "react-router-dom";
import Sidebar from "./Sidebar";
import Topbar from "./Topbar";
import PageLoader from "../ui/PageLoader";
import TransactionFormModal from "../transactions/TransactionFormModal";
import { UserContext } from "../../context/userContext";
import { QuickAddContext } from "../../context/quickAddContext";

const DashboardLayout = () => {
  const { user, logout } = useContext(UserContext);
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [quickAdd, setQuickAdd] = useState({ open: false, type: "expense" });
  const [dataVersion, setDataVersion] = useState(0);

  const notifyChange = useCallback(() => setDataVersion((v) => v + 1), []);
  const openQuickAdd = useCallback((type = "expense") => setQuickAdd({ open: true, type }), []);

  const handleLogout = useCallback(() => {
    logout();
    navigate("/login", { replace: true });
  }, [logout, navigate]);

  const ctx = useMemo(() => ({ openQuickAdd, notifyChange, dataVersion }), [openQuickAdd, notifyChange, dataVersion]);

  return (
    <QuickAddContext.Provider value={ctx}>
      <div className="min-h-screen">
        <Sidebar user={user} onLogout={handleLogout} open={menuOpen} onClose={() => setMenuOpen(false)} />
        <div className="lg:pl-64">
          <Topbar user={user} onMenu={() => setMenuOpen(true)} onQuickAdd={openQuickAdd} onLogout={handleLogout} />
          <main className="px-4 sm:px-6 lg:px-8 py-6 lg:py-8 max-w-[1440px] mx-auto">
            <Suspense fallback={<PageLoader inline />}>
              <Outlet />
            </Suspense>
          </main>
        </div>
      </div>
      <TransactionFormModal
        isOpen={quickAdd.open}
        type={quickAdd.type}
        allowTypeSwitch
        onClose={() => setQuickAdd((q) => ({ ...q, open: false }))}
        onSaved={notifyChange}
      />
    </QuickAddContext.Provider>
  );
};

export default DashboardLayout;
