import { useEffect, useRef, useState } from "react";

/** Minimal click-to-open menu. `trigger` receives ({ open, toggle }). */
const Dropdown = ({ trigger, children, align = "right", width = "w-56" }) => {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e) => ref.current && !ref.current.contains(e.target) && setOpen(false);
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div className="relative" ref={ref}>
      {trigger({ open, toggle: () => setOpen((o) => !o) })}
      {open && (
        <div
          className={`absolute z-40 mt-2 ${width} ${align === "right" ? "right-0" : "left-0"} rounded-xl border border-line bg-panel p-1.5 shadow-[var(--shadow-pop)] animate-scale-in`}
          onClick={() => setOpen(false)}
        >
          {children}
        </div>
      )}
    </div>
  );
};

export const DropdownItem = ({ icon: Icon, children, danger, ...props }) => (
  <button
    type="button"
    className={`w-full flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px] font-medium text-left ${
      danger ? "text-rose-600 hover:bg-rose-50" : "text-slate-700 hover:bg-slate-100"
    }`}
    {...props}
  >
    {Icon && <Icon className="size-4 opacity-80" />}
    {children}
  </button>
);

export default Dropdown;
