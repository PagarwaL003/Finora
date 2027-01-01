import { LuMoon, LuSun } from "react-icons/lu";
import { useTheme } from "../../context/themeContext";

const ThemeToggle = ({ className = "" }) => {
  const { resolved, toggle } = useTheme();
  const dark = resolved === "dark";
  return (
    <button
      type="button"
      onClick={toggle}
      className={`size-9 inline-flex items-center justify-center rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition ${className}`}
      aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
      title={dark ? "Light mode" : "Dark mode"}
    >
      {dark ? <LuSun className="size-[18px]" /> : <LuMoon className="size-[18px]" />}
    </button>
  );
};

export default ThemeToggle;
