import { Link } from "react-router-dom";
import { LuArrowLeft } from "react-icons/lu";
import Logo from "../components/layouts/Logo";
import { useDocumentTitle } from "../hooks/useDocumentTitle";

const NotFound = () => {
  useDocumentTitle("Page not found");
  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-6 text-center bg-surface">
      <Logo className="mb-10" />
      <p className="text-sm font-semibold text-brand-600">404</p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-900">Page not found</h1>
      <p className="mt-3 text-slate-500 max-w-sm">The page you’re looking for doesn’t exist or has been moved.</p>
      <Link to="/dashboard" className="mt-8 inline-flex items-center gap-2 h-10 px-4 rounded-lg bg-brand-600 text-white text-sm font-medium hover:bg-brand-700">
        <LuArrowLeft className="size-4" /> Back to dashboard
      </Link>
    </div>
  );
};

export default NotFound;
