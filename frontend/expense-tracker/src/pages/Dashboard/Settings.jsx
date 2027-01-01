import { useContext, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import moment from "moment";
import toast from "react-hot-toast";
import { LuCamera, LuDownload, LuLock, LuLogOut, LuMail, LuMonitor, LuMoon, LuSun, LuTrash2, LuUser } from "react-icons/lu";
import { useTheme } from "../../context/themeContext";
import PageHeader from "../../components/ui/PageHeader";
import Button from "../../components/ui/Button";
import Avatar from "../../components/ui/Avatar";
import { Card } from "../../components/ui/Card";
import { TextField } from "../../components/ui/Field";
import { UserContext } from "../../context/userContext";
import { useDocumentTitle } from "../../hooks/useDocumentTitle";
import axiosInstance, { getErrorMessage } from "../../utils/axiosInstance";
import { API_PATHS, TXN_API } from "../../utils/apiPaths";
import uploadImage from "../../utils/uploadImage";
import { downloadBlob } from "../../utils/helper";

const Section = ({ title, description, children }) => (
  <div className="grid grid-cols-1 lg:grid-cols-[280px_minmax(0,1fr)] gap-4 lg:gap-8 py-8 first:pt-0 border-b border-line last:border-0">
    <div>
      <h2 className="text-[15px] font-semibold text-slate-900">{title}</h2>
      <p className="text-[13px] text-slate-500 mt-1 leading-relaxed">{description}</p>
    </div>
    <div>{children}</div>
  </div>
);

const ProfileCard = ({ user, updateUser }) => {
  const [fullName, setFullName] = useState(user?.fullName || "");
  const [photoUrl, setPhotoUrl] = useState(user?.profileImageUrl || "");
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const inputRef = useRef(null);
  const dirty = fullName.trim() !== (user?.fullName || "") || (photoUrl || "") !== (user?.profileImageUrl || "");

  const onFile = async (file) => {
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) return toast.error("Photo must be 2 MB or smaller");
    setUploading(true);
    try {
      const { imageUrl } = await uploadImage(file);
      setPhotoUrl(imageUrl);
    } catch (err) {
      toast.error(getErrorMessage(err, "Upload failed"));
    } finally {
      setUploading(false);
    }
  };

  const save = async (e) => {
    e.preventDefault();
    if (!fullName.trim()) return toast.error("Full name cannot be empty");
    setSaving(true);
    try {
      const { data } = await axiosInstance.put(API_PATHS.AUTH.UPDATE_PROFILE, { fullName: fullName.trim(), profileImageUrl: photoUrl || null });
      updateUser(data.user);
      toast.success("Profile updated");
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card>
      <form onSubmit={save}>
        <div className="p-6 space-y-6">
          <div className="flex items-center gap-5">
            <Avatar src={photoUrl} name={fullName || user?.fullName} size="xl" />
            <div>
              <input ref={inputRef} type="file" accept="image/png,image/jpeg,image/webp" className="hidden" onChange={(e) => { onFile(e.target.files?.[0]); e.target.value = ""; }} />
              <div className="flex flex-wrap gap-2">
                <Button size="sm" variant="secondary" icon={LuCamera} loading={uploading} onClick={() => inputRef.current?.click()}>
                  {photoUrl ? "Change photo" : "Upload photo"}
                </Button>
                {photoUrl && <Button size="sm" variant="danger-ghost" icon={LuTrash2} onClick={() => setPhotoUrl("")}>Remove</Button>}
              </div>
              <p className="text-xs text-slate-500 mt-2">JPG, PNG or WEBP. Max 2 MB.</p>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <TextField label="Full name" icon={LuUser} value={fullName} onChange={(e) => setFullName(e.target.value)} maxLength={80} />
            <TextField label="Email address" icon={LuMail} value={user?.email || ""} disabled hint="Email can’t be changed." />
          </div>
        </div>
        <div className="px-6 py-4 border-t border-line bg-slate-50/60 rounded-b-xl flex items-center justify-between gap-3">
          <p className="text-xs text-slate-500">Member since {moment(user?.createdAt).format("MMMM YYYY")}</p>
          <Button type="submit" loading={saving} disabled={!dirty || uploading}>
            Save changes
          </Button>
        </div>
      </form>
    </Card>
  );
};

const PasswordCard = () => {
  const [form, setForm] = useState({ current: "", next: "", confirm: "" });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    const next = {};
    if (!form.current) next.current = "Enter your current password";
    if (form.next.length < 8) next.next = "Use at least 8 characters";
    if (form.next !== form.confirm) next.confirm = "Passwords don’t match";
    setErrors(next);
    if (Object.keys(next).length) return;
    setSaving(true);
    try {
      await axiosInstance.put(API_PATHS.AUTH.CHANGE_PASSWORD, { currentPassword: form.current, newPassword: form.next });
      toast.success("Password updated");
      setForm({ current: "", next: "", confirm: "" });
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card>
      <form onSubmit={submit} noValidate>
        <div className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <TextField className="sm:col-span-2" label="Current password" type="password" icon={LuLock} autoComplete="current-password" value={form.current} onChange={set("current")} error={errors.current} />
          <TextField label="New password" type="password" icon={LuLock} autoComplete="new-password" value={form.next} onChange={set("next")} error={errors.next} />
          <TextField label="Confirm new password" type="password" icon={LuLock} autoComplete="new-password" value={form.confirm} onChange={set("confirm")} error={errors.confirm} />
        </div>
        <div className="px-6 py-4 border-t border-line bg-slate-50/60 rounded-b-xl flex justify-end">
          <Button type="submit" loading={saving}>
            Update password
          </Button>
        </div>
      </form>
    </Card>
  );
};

const THEMES = [
  { value: "light", label: "Light", icon: LuSun, preview: "bg-[#f5f7fb]", bar: "bg-white", line: "bg-slate-200" },
  { value: "dark", label: "Dark", icon: LuMoon, preview: "bg-[#0a0f1c]", bar: "bg-[#111827]", line: "bg-[#273247]" },
  { value: "system", label: "System", icon: LuMonitor, preview: "bg-gradient-to-r from-[#f5f7fb] from-50% to-[#0a0f1c] to-50%", bar: "bg-white/70", line: "bg-slate-300/60" },
];

const AppearanceCard = () => {
  const { theme, setTheme } = useTheme();
  return (
    <Card className="p-6">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3" role="radiogroup" aria-label="Theme">
        {THEMES.map((t) => {
          const active = theme === t.value;
          return (
            <button
              key={t.value}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => setTheme(t.value)}
              className={`text-left rounded-xl border p-2.5 transition ${active ? "border-brand-500 ring-4 ring-brand-500/15" : "border-line hover:border-slate-300"}`}
            >
              <div className={`h-20 rounded-lg ${t.preview} p-2.5 flex flex-col gap-1.5 border border-black/5`}>
                <div className={`h-3 w-1/2 rounded ${t.bar}`} />
                <div className={`h-2 w-3/4 rounded ${t.line}`} />
                <div className={`h-2 w-2/3 rounded ${t.line}`} />
                <div className="mt-auto h-3 w-8 rounded bg-[#2552eb]" />
              </div>
              <div className="flex items-center gap-2 mt-2.5 px-0.5">
                <t.icon className="size-4 text-slate-500" />
                <span className="text-sm font-medium text-slate-900">{t.label}</span>
              </div>
            </button>
          );
        })}
      </div>
    </Card>
  );
};

const Settings = () => {
  useDocumentTitle("Settings");
  const { user, updateUser, logout } = useContext(UserContext);
  const navigate = useNavigate();
  const [exporting, setExporting] = useState(null);

  const exportData = async (type) => {
    setExporting(type);
    try {
      const res = await axiosInstance.get(TXN_API[type].download, { responseType: "blob" });
      downloadBlob(res.data, `${type}_details_${moment().format("YYYY-MM-DD")}.xlsx`);
    } catch (err) {
      toast.error(getErrorMessage(err, "Export failed"));
    } finally {
      setExporting(null);
    }
  };

  return (
    <>
      <PageHeader title="Settings" description="Manage your profile, security and data." />
      <div className="max-w-5xl">
        <Section title="Profile" description="Your name and photo appear across the app.">
          <ProfileCard key={user?._id} user={user} updateUser={updateUser} />
        </Section>
        <Section title="Appearance" description="Choose light or dark mode, or follow your device setting.">
          <AppearanceCard />
        </Section>
        <Section title="Password" description="Use a strong password you don’t reuse on other sites.">
          <PasswordCard />
        </Section>
        <Section title="Your data" description="Download a copy of your transactions as Excel spreadsheets.">
          <Card className="p-6 flex flex-col sm:flex-row gap-3">
            <Button variant="secondary" icon={LuDownload} loading={exporting === "income"} onClick={() => exportData("income")}>
              Export income
            </Button>
            <Button variant="secondary" icon={LuDownload} loading={exporting === "expense"} onClick={() => exportData("expense")}>
              Export expenses
            </Button>
          </Card>
        </Section>
        <Section title="Session" description="Sign out of Finora on this device.">
          <Card className="p-6">
            <Button
              variant="danger-ghost"
              icon={LuLogOut}
              className="border border-rose-200"
              onClick={() => {
                logout();
                navigate("/login", { replace: true });
              }}
            >
              Sign out
            </Button>
          </Card>
        </Section>
      </div>
    </>
  );
};

export default Settings;
