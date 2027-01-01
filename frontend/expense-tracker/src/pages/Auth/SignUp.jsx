import { useContext, useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { LuCamera, LuLock, LuMail, LuTrash2, LuUser } from "react-icons/lu";
import AuthLayout from "../../components/layouts/AuthLayout";
import { TextField } from "../../components/ui/Field";
import Button from "../../components/ui/Button";
import { validateEmail } from "../../utils/helper";
import axiosInstance, { getErrorMessage } from "../../utils/axiosInstance";
import { API_PATHS } from "../../utils/apiPaths";
import { UserContext } from "../../context/userContext";
import uploadImage from "../../utils/uploadImage";
import { useDocumentTitle } from "../../hooks/useDocumentTitle";
import { useSlowNotice } from "../../hooks/useSlowNotice";

const passwordStrength = (pw) => {
  let score = 0;
  if (pw.length >= 8) score++;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score++;
  if (/\d/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw)) score++;
  return score;
};
const STRENGTH = [
  { label: "Too weak", color: "bg-rose-500" },
  { label: "Weak", color: "bg-rose-500" },
  { label: "Fair", color: "bg-amber-500" },
  { label: "Good", color: "bg-emerald-500" },
  { label: "Strong", color: "bg-emerald-600" },
];

const PhotoPicker = ({ file, onChange }) => {
  const inputRef = useRef(null);
  const [preview, setPreview] = useState(null);

  useEffect(() => {
    if (!file) return setPreview(null);
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  return (
    <div className="flex items-center gap-4">
      <input
        ref={inputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) onChange(f);
          e.target.value = "";
        }}
      />
      <div className="size-14 rounded-full bg-slate-100 border border-line flex items-center justify-center overflow-hidden">
        {preview ? <img src={preview} alt="Profile preview" className="size-full object-cover" /> : <LuUser className="size-6 text-slate-400" />}
      </div>
      <div className="flex gap-2">
        <Button size="sm" variant="secondary" icon={LuCamera} onClick={() => inputRef.current?.click()}>
          {file ? "Change photo" : "Upload photo"}
        </Button>
        {file && <Button size="icon-sm" variant="danger-ghost" icon={LuTrash2} onClick={() => onChange(null)} aria-label="Remove photo" />}
      </div>
    </div>
  );
};

const SignUp = () => {
  useDocumentTitle("Create account");
  const [profilePic, setProfilePic] = useState(null);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [loading, setLoading] = useState(false);
  const slow = useSlowNotice(loading);
  const { login } = useContext(UserContext);
  const navigate = useNavigate();
  const strength = passwordStrength(password);

  const handleSignUp = async (e) => {
    e.preventDefault();
    const next = {};
    if (!fullName.trim()) next.fullName = "Enter your full name";
    if (!validateEmail(email.trim())) next.email = "Enter a valid email address";
    if (password.length < 8) next.password = "Use at least 8 characters";
    if (profilePic && profilePic.size > 2 * 1024 * 1024) next.photo = "Photo must be 2 MB or smaller";
    setErrors(next);
    setFormError("");
    if (Object.keys(next).length) return;

    setLoading(true);
    try {
      let profileImageUrl = "";
      if (profilePic) {
        const img = await uploadImage(profilePic);
        profileImageUrl = img.imageUrl || "";
      }
      const { data } = await axiosInstance.post(API_PATHS.AUTH.REGISTER, {
        fullName: fullName.trim(),
        email: email.trim(),
        password,
        profileImageUrl,
      });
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
      <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Create your account</h1>
      <p className="text-sm text-slate-500 mt-1.5">Start tracking your finances in under a minute.</p>

      <form onSubmit={handleSignUp} noValidate className="mt-8 space-y-4">
        {formError && <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2.5 text-sm text-rose-700">{formError}</div>}
        <div>
          <PhotoPicker file={profilePic} onChange={setProfilePic} />
          {errors.photo && <p className="mt-1.5 text-xs text-rose-600">{errors.photo}</p>}
        </div>
        <TextField label="Full name" icon={LuUser} autoComplete="name" placeholder="Jane Doe" value={fullName} onChange={(e) => setFullName(e.target.value)} error={errors.fullName} />
        <TextField
          label="Email address"
          type="email"
          icon={LuMail}
          autoComplete="email"
          placeholder="you@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          error={errors.email}
        />
        <div>
          <TextField
            label="Password"
            type="password"
            icon={LuLock}
            autoComplete="new-password"
            placeholder="At least 8 characters"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            error={errors.password}
          />
          {password && (
            <div className="mt-2 flex items-center gap-3">
              <div className="flex-1 grid grid-cols-4 gap-1">
                {[0, 1, 2, 3].map((i) => (
                  <div key={i} className={`h-1 rounded-full ${i < strength ? STRENGTH[strength].color : "bg-slate-200"}`} />
                ))}
              </div>
              <span className="text-xs text-slate-500 w-14 text-right">{STRENGTH[strength].label}</span>
            </div>
          )}
        </div>
        <Button type="submit" size="lg" className="w-full !mt-6" loading={loading}>
          Create account
        </Button>
        {slow && <p className="text-xs text-slate-500 text-center">Waking up the server — this can take up to a minute on first visit.</p>}
      </form>

      <p className="text-sm text-slate-500 mt-6 text-center">
        Already have an account?{" "}
        <Link className="font-semibold text-brand-600 hover:text-brand-700" to="/login">
          Sign in
        </Link>
      </p>
    </AuthLayout>
  );
};

export default SignUp;
