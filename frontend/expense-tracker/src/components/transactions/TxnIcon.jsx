import { EXPENSE_CATEGORIES, INCOME_SOURCES } from "../../utils/data";

const PRESET_ICONS = new Map([...EXPENSE_CATEGORIES, ...INCOME_SOURCES].map((p) => [p.name.toLowerCase(), p.icon]));

const SIZES = { sm: "size-8 text-base", md: "size-10 text-lg", lg: "size-12 text-xl" };

/** Renders a transaction icon: stored image URL, stored emoji, preset emoji, or initial. */
const TxnIcon = ({ icon, label = "", type = "expense", size = "md" }) => {
  const fallback = PRESET_ICONS.get(label.toLowerCase());
  const tone = type === "income" ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-700";
  const base = `${SIZES[size]} shrink-0 rounded-xl flex items-center justify-center ${tone}`;

  if (icon && /^(https?:|data:)/.test(icon)) {
    return (
      <div className={base}>
        <img src={icon} alt="" className="size-1/2" loading="lazy" />
      </div>
    );
  }
  const glyph = icon || fallback;
  return <div className={base}>{glyph ? <span className="leading-none">{glyph}</span> : <span className="text-sm font-semibold">{label.charAt(0).toUpperCase() || "?"}</span>}</div>;
};

export default TxnIcon;
