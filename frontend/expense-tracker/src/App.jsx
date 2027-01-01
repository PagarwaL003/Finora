import { lazy, Suspense, useContext } from "react";
import { BrowserRouter as Router, Navigate, Outlet, Route, Routes } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import UserProvider, { UserContext } from "./context/userContext";
import { ThemeProvider } from "./context/themeContext";
import DashboardLayout from "./components/layouts/DashboardLayout";
import PageLoader from "./components/ui/PageLoader";

const Login = lazy(() => import("./pages/Auth/Login"));
const SignUp = lazy(() => import("./pages/Auth/SignUp"));
const Home = lazy(() => import("./pages/Dashboard/Home"));
const Income = lazy(() => import("./pages/Dashboard/Income"));
const Expense = lazy(() => import("./pages/Dashboard/Expense"));
const Transactions = lazy(() => import("./pages/Dashboard/Transactions"));
const Budgets = lazy(() => import("./pages/Dashboard/Budgets"));
const Reports = lazy(() => import("./pages/Dashboard/Reports"));
const Settings = lazy(() => import("./pages/Dashboard/Settings"));
const NotFound = lazy(() => import("./pages/NotFound"));

/** Only for signed-in users; waits for the session check to finish. */
const ProtectedRoute = () => {
  const { user, loading } = useContext(UserContext);
  if (loading) return <PageLoader />;
  return user ? <Outlet /> : <Navigate to="/login" replace />;
};

/** Auth screens: bounce signed-in users to the dashboard. */
const PublicRoute = () => {
  const { user, loading } = useContext(UserContext);
  if (loading) return <PageLoader />;
  return user ? <Navigate to="/dashboard" replace /> : <Outlet />;
};

const App = () => (
  <ThemeProvider>
  <UserProvider>
    <Router>
      <Suspense fallback={<PageLoader />}>
        <Routes>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route element={<PublicRoute />}>
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<SignUp />} />
          </Route>
          <Route element={<ProtectedRoute />}>
            <Route element={<DashboardLayout />}>
              <Route path="/dashboard" element={<Home />} />
              <Route path="/transactions" element={<Transactions />} />
              <Route path="/income" element={<Income />} />
              <Route path="/expense" element={<Expense />} />
              <Route path="/budgets" element={<Budgets />} />
              <Route path="/reports" element={<Reports />} />
              <Route path="/settings" element={<Settings />} />
            </Route>
          </Route>
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
    </Router>
    <Toaster
      position="top-right"
      toastOptions={{
        duration: 3000,
        style: { fontSize: "14px", borderRadius: "10px", padding: "10px 14px", color: "var(--color-slate-900)", background: "var(--color-panel)", boxShadow: "var(--shadow-pop)", border: "1px solid var(--color-line)" },
        success: { iconTheme: { primary: "#10b981", secondary: "#fff" } },
        error: { iconTheme: { primary: "#e11d48", secondary: "#fff" } },
      }}
    />
  </UserProvider>
  </ThemeProvider>
);

export default App;
