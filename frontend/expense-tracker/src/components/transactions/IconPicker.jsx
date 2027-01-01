import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { LuSmilePlus, LuX } from "react-icons/lu";
import Spinner from "../ui/Spinner";
import TxnIcon from "./TxnIcon";
import { useTheme } from "../../context/themeContext";

// the emoji picker is large: only load it when opened
const EmojiPicker = lazy(() => import("emoji-picker-react"));

const IconPicker = ({ value, onChange, label, type }) => {
  const [open, setOpen] = useState(false);
  const { resolved } = useTheme();
  const ref = useRef(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e) => ref.current && !ref.current.contains(e.target) && setOpen(false);
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [open]);

  return (
    <div className="relative" ref={ref}>
      <div className="flex items-center gap-3">
        <TxnIcon icon={value} label={label} type={type} size="lg" />
        <div className="flex flex-col items-start">
          <button type="button" onClick={() => setOpen((o) => !o)} className="inline-flex items-center gap-1.5 text-[13px] font-medium text-brand-600 hover:text-brand-700">
            <LuSmilePlus className="size-4" />
            {value ? "Change icon" : "Choose icon"}
          </button>
          {value && (
            <button type="button" onClick={() => onChange("")} className="text-xs text-slate-500 hover:text-slate-700 mt-0.5">
              Use default
            </button>
          )}
        </div>
      </div>
      {open && (
        <div className="absolute z-30 mt-2 left-0 rounded-xl shadow-[var(--shadow-pop)] bg-panel">
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="absolute -top-2 -right-2 z-10 size-7 flex items-center justify-center rounded-full bg-panel border border-line text-slate-500 hover:text-slate-800"
            aria-label="Close picker"
          >
            <LuX className="size-3.5" />
          </button>
          <Suspense fallback={<div className="w-[320px] h-[380px] flex items-center justify-center text-slate-400"><Spinner className="size-5" /></div>}>
            <EmojiPicker
              theme={resolved}
              width={320}
              height={380}
              previewConfig={{ showPreview: false }}
              skinTonesDisabled
              lazyLoadEmojis
              onEmojiClick={(e) => {
                onChange(e.emoji);
                setOpen(false);
              }}
            />
          </Suspense>
        </div>
      )}
    </div>
  );
};

export default IconPicker;
