import { useContext, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { LuArrowRight, LuLock, LuMail } from "react-icons/lu";
import AuthLayout from "../../components/layouts/AuthLayout";
import { TextField } from "../../components/ui/Field";
import Button from "../../components/ui/Button";
import { validateEmail } from "../../utils/helper";
import { API_PATHS } from "../../utils/apiPaths";
import axiosInstance, { getErrorMessage } from "../../utils/axiosInstance";
import { UserContext } from "../../context/userContext";
import { useDocumentTitle } from "../../hooks/useDocumentTitle";
import { useSlowNotice } from "../../hooks/useSlowNotice";

const Login = () => {
  useDocumentTitle("Sign in");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [loading, setLoading] = useState(false);
  const slow = useSlowNotice(loading);
  const { login } = useContext(UserContext);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    const next = {};
    if (!validateEmail(email.trim())) next.email = "Enter a valid email address";
    if (!password) next.password = "Enter your password";
    setErrors(next);
    setFormError("");
    if (Object.keys(next).length) return;

    setLoading(true);
    try {
      const { data } = await axiosInstance.post(API_PATHS.AUTH.LOGIN, { email: email.trim(), password });
      if (data.token) {
        login(data.token, data.user);
        navigate("/dashboard", { replace: true });
      }
    } catch (error) {
      setFormError(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout>
      <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Welcome back</h1>
      <p className="text-sm text-slate-500 mt-1.5">Sign in to your account to continue.</p>

      <form onSubmit={handleLogin} noValidate className="mt-8 space-y-4">
        {formError && <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2.5 text-sm text-rose-700">{formError}</div>}
        <TextField
          label="Email address"
          type="email"
          icon={LuMail}
          autoComplete="email"
          placeholder="you@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          error={errors.email}
          autoFocus
        />
        <TextField
          label="Password"
          type="password"
          icon={LuLock}
          autoComplete="current-password"
          placeholder="Enter your password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          error={errors.password}
        />
        <Button type="submit" size="lg" className="w-full !mt-6" loading={loading} iconRight={loading ? undefined : LuArrowRight}>
          Sign in
        </Button>
        {slow && <p className="text-xs text-slate-500 text-center">Waking up the server — this can take up to a minute on first visit.</p>}
      </form>

      <p className="text-sm text-slate-500 mt-6 text-center">
        Don’t have an account?{" "}
        <Link className="font-semibold text-brand-600 hover:text-brand-700" to="/signup">
          Create one
        </Link>
      </p>
    </AuthLayout>
  );
};

export default Login;
