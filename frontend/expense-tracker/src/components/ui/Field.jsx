import { useId, useState } from "react";
import { LuEye, LuEyeOff } from "react-icons/lu";

const FieldShell = ({ id, label, error, hint, children, className = "" }) => (
  <div className={className}>
    {label && (
      <label htmlFor={id} className="field-label">
        {label}
      </label>
    )}
    {children}
    {error ? (
      <p className="mt-1.5 text-xs text-rose-600">{error}</p>
    ) : hint ? (
      <p className="mt-1.5 text-xs text-slate-500">{hint}</p>
    ) : null}
  </div>
);

export const TextField = ({ label, error, hint, icon: Icon, prefix, type = "text", className = "", inputClassName = "", ...props }) => {
  const id = useId();
  const [show, setShow] = useState(false);
  const isPassword = type === "password";

  return (
    <FieldShell id={id} label={label} error={error} hint={hint} className={className}>
      <div className="relative">
        {Icon && <Icon className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-slate-400 pointer-events-none" />}
        {prefix && (
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-slate-500 pointer-events-none">{prefix}</span>
        )}
        <input
          id={id}
          type={isPassword && show ? "text" : type}
          aria-invalid={!!error}
          className={`field ${Icon || prefix ? "pl-9" : ""} ${isPassword ? "pr-10" : ""} ${
            error ? "border-rose-400 focus:border-rose-500 focus:ring-rose-500/10" : ""
          } ${inputClassName}`}
          {...props}
        />
        {isPassword && (
          <button
            type="button"
            tabIndex={-1}
            onClick={() => setShow((s) => !s)}
            className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-slate-400 hover:text-slate-600"
            aria-label={show ? "Hide password" : "Show password"}
          >
            {show ? <LuEyeOff className="size-4" /> : <LuEye className="size-4" />}
          </button>
        )}
      </div>
    </FieldShell>
  );
};

export const SelectField = ({ label, error, hint, className = "", children, ...props }) => {
  const id = useId();
  return (
    <FieldShell id={id} label={label} error={error} hint={hint} className={className}>
      <select id={id} className="field pr-8 appearance-none bg-[url('data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 20 20%22 fill=%22%2394a3b8%22><path d=%22M5.3 7.3a1 1 0 0 1 1.4 0L10 10.6l3.3-3.3a1 1 0 1 1 1.4 1.4l-4 4a1 1 0 0 1-1.4 0l-4-4a1 1 0 0 1 0-1.4z%22/></svg>')] bg-[length:18px] bg-[right_0.6rem_center] bg-no-repeat" {...props}>
        {children}
      </select>
    </FieldShell>
  );
};

export const TextArea = ({ label, error, hint, className = "", ...props }) => {
  const id = useId();
  return (
    <FieldShell id={id} label={label} error={error} hint={hint} className={className}>
      <textarea id={id} className="field h-auto py-2 min-h-[72px] resize-none" {...props} />
    </FieldShell>
  );
};
