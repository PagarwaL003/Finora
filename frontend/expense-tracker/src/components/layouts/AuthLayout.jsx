import { LuShieldCheck, LuTrendingUp, LuChartPie } from "react-icons/lu";
import Logo from "./Logo";
import ThemeToggle from "../ui/ThemeToggle";

const FEATURES = [
  { icon: LuTrendingUp, title: "Real-time cash flow", text: "See income and spending trends month over month." },
  { icon: LuChartPie, title: "Budgets that work", text: "Set category limits and get alerted before you overspend." },
  { icon: LuShieldCheck, title: "Private & secure", text: "Your data is encrypted in transit and never shared." },
];

// Decorative product preview drawn with plain markup (no image assets).
const PreviewCard = () => (
  <div className="relative w-full max-w-md">
    <div className="rounded-2xl bg-white/[0.06] border border-white/10 backdrop-blur p-5 shadow-2xl">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs text-[#94a3b8]">Total balance</p>
          <p className="num text-2xl font-semibold text-white mt-1">₹4,30,250</p>
        </div>
        <span className="text-[11px] font-semibold text-emerald-300 bg-emerald-400/10 rounded-full px-2 py-1">+12.4%</span>
      </div>
      <div className="mt-6 flex items-end gap-2 h-28">
        {[40, 62, 48, 75, 58, 88, 70, 95, 80, 100, 86, 92].map((h, i) => (
          <div key={i} className="flex-1 rounded-t bg-gradient-to-t from-brand-600/60 to-brand-400" style={{ height: `${h}%` }} />
        ))}
      </div>
      <div className="mt-5 grid grid-cols-2 gap-3">
        <div className="rounded-xl bg-white/[0.04] border border-white/5 p-3">
          <p className="text-[11px] text-[#94a3b8]">Income</p>
          <p className="num text-sm font-semibold text-emerald-300 mt-0.5">₹1,25,000</p>
        </div>
        <div className="rounded-xl bg-white/[0.04] border border-white/5 p-3">
          <p className="text-[11px] text-[#94a3b8]">Expenses</p>
          <p className="num text-sm font-semibold text-rose-300 mt-0.5">₹68,420</p>
        </div>
      </div>
    </div>
  </div>
);

const AuthLayout = ({ children }) => (
  <div className="min-h-screen lg:h-screen grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] bg-panel">
    <div className="flex flex-col px-6 sm:px-12 py-8 lg:overflow-y-auto">
      <div className="flex items-center justify-between">
        <Logo />
        <ThemeToggle />
      </div>
      <div className="flex-1 flex items-center justify-center py-10">
        <div className="w-full max-w-[400px]">{children}</div>
      </div>
      <p className="text-xs text-[#94a3b8]">© {new Date().getFullYear()} Finora. All rights reserved.</p>
    </div>

    <div className="hidden lg:flex relative overflow-hidden bg-ink-900 text-white flex-col justify-between gap-8 p-10 xl:p-14">
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute -top-40 -right-32 size-[520px] rounded-full bg-brand-600/30 blur-3xl" />
        <div className="absolute -bottom-48 -left-24 size-[460px] rounded-full bg-emerald-500/10 blur-3xl" />
        <div className="absolute inset-0 opacity-[0.07] [background-image:linear-gradient(#fff_1px,transparent_1px),linear-gradient(90deg,#fff_1px,transparent_1px)] [background-size:48px_48px]" />
      </div>

      <div className="relative">
        <h2 className="text-3xl xl:text-4xl font-semibold tracking-tight leading-tight max-w-lg">
          Take control of your money with clarity.
        </h2>
        <p className="mt-4 text-[#94a3b8] max-w-md leading-relaxed">
          Track every rupee, plan monthly budgets and understand where your money goes — all in one dashboard.
        </p>
      </div>

      <div className="relative [@media(max-height:780px)]:hidden">
        <PreviewCard />
      </div>

      <ul className="relative grid gap-5 grid-cols-3">
        {FEATURES.map((f) => (
          <li key={f.title}>
            <f.icon className="size-5 text-brand-400" />
            <p className="mt-2 text-sm font-semibold">{f.title}</p>
            <p className="mt-1 text-xs text-[#94a3b8] leading-relaxed">{f.text}</p>
          </li>
        ))}
      </ul>
    </div>
  </div>
);

export default AuthLayout;
