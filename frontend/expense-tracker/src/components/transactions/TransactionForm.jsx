import { useMemo, useState } from "react";
import { TextArea, TextField } from "../ui/Field";
import IconPicker from "./IconPicker";
import { TXN_META } from "../../utils/data";
import { toInputDate } from "../../utils/helper";

const initialState = (type, txn) => ({
  label: txn ? (type === "income" ? txn.source : txn.category) || "" : "",
  amount: txn?.amount != null ? String(txn.amount) : "",
  date: txn?.date ? toInputDate(txn.date) : toInputDate(),
  note: txn?.note || "",
  icon: txn?.icon || "",
});

/**
 * Create/edit form for income or expense. Renders no buttons: the surrounding
 * modal submits it through the `form` attribute using `formId`.
 */
const TransactionForm = ({ formId, type, transaction, suggestions = [], onSubmit }) => {
  const meta = TXN_META[type];
  const [values, setValues] = useState(() => initialState(type, transaction));
  const [errors, setErrors] = useState({});

  const set = (key, value) => {
    setValues((v) => ({ ...v, [key]: value }));
    if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }));
  };

  const listId = `${formId}-suggestions`;
  const allSuggestions = useMemo(() => {
    const seen = new Set();
    return [...meta.presets.map((p) => p.name), ...suggestions].filter((s) => {
      const k = s.toLowerCase();
      if (seen.has(k)) return false;
      seen.add(k);
      return true;
    });
  }, [meta.presets, suggestions]);

  const validate = () => {
    const e = {};
    if (!values.label.trim()) e.label = `${meta.labelName} is required`;
    const amt = Number(values.amount);
    if (!values.amount || !Number.isFinite(amt) || amt <= 0) e.amount = "Enter an amount greater than 0";
    if (!values.date) e.date = "Pick a date";
    else if (new Date(values.date) > new Date(Date.now() + 366 * 864e5)) e.date = "Date is too far in the future";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = (ev) => {
    ev.preventDefault();
    if (!validate()) return;
    onSubmit({
      [type === "income" ? "source" : "category"]: values.label.trim(),
      amount: Number(values.amount),
      date: values.date,
      note: values.note.trim(),
      icon: values.icon,
    });
  };

  return (
    <form id={formId} onSubmit={handleSubmit} noValidate className="space-y-5">
      <div>
        <p className="field-label">Quick pick</p>
        <div className="flex flex-wrap gap-1.5">
          {meta.presets.map((p) => {
            const active = values.label.toLowerCase() === p.name.toLowerCase();
            return (
              <button
                key={p.name}
                type="button"
                onClick={() => set("label", p.name)}
                className={`inline-flex items-center gap-1.5 h-8 px-2.5 rounded-full border text-[13px] transition ${
                  active ? "border-brand-500 bg-brand-50 text-brand-700" : "border-line bg-panel text-slate-600 hover:border-slate-300 hover:bg-slate-50"
                }`}
              >
                <span>{p.icon}</span>
                {p.name}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="sm:col-span-2">
          <TextField
            label={meta.labelName}
            placeholder={meta.placeholder}
            value={values.label}
            onChange={(e) => set("label", e.target.value)}
            list={listId}
            maxLength={60}
            error={errors.label}
            autoFocus
          />
          <datalist id={listId}>
            {allSuggestions.map((s) => (
              <option key={s} value={s} />
            ))}
          </datalist>
        </div>
        <TextField
          label="Amount"
          type="number"
          inputMode="decimal"
          min="0"
          step="0.01"
          prefix="₹"
          placeholder="0.00"
          value={values.amount}
          onChange={(e) => set("amount", e.target.value)}
          error={errors.amount}
          inputClassName="num"
        />
        <TextField label="Date" type="date" value={values.date} onChange={(e) => set("date", e.target.value)} error={errors.date} />
        <TextArea
          className="sm:col-span-2"
          label="Note (optional)"
          placeholder="Add a short description"
          maxLength={200}
          value={values.note}
          onChange={(e) => set("note", e.target.value)}
        />
      </div>

      <div>
        <p className="field-label">Icon</p>
        <IconPicker value={values.icon} onChange={(v) => set("icon", v)} label={values.label} type={type} />
      </div>
    </form>
  );
};

export default TransactionForm;
