import moment from "moment";

export const validateEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

export const getInitials = (name = "") =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0] || "")
    .join("")
    .toUpperCase();

const inr0 = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });
const inr2 = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", minimumFractionDigits: 2, maximumFractionDigits: 2 });
const inrCompact = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", notation: "compact", maximumFractionDigits: 1 });

/** ₹1,23,456 (decimals only when present). */
export const formatCurrency = (value, { compact = false, decimals } = {}) => {
  const n = Number(value) || 0;
  if (compact && Math.abs(n) >= 1000) return inrCompact.format(n);
  const useDecimals = decimals ?? !Number.isInteger(Math.round(n * 100) / 100);
  return (useDecimals ? inr2 : inr0).format(n);
};

/** Backwards-compatible plain thousands separator (Indian grouping). */
export const addThousandsSeparator = (num) =>
  num == null || isNaN(num) ? "" : Number(num).toLocaleString("en-IN");

export const formatPercent = (value, digits = 0) =>
  `${(Number.isFinite(value) ? value : 0).toFixed(digits)}%`;

export const formatDate = (date, fmt = "DD MMM YYYY") => (date ? moment(date).format(fmt) : "");

/** yyyy-mm-dd for <input type="date">, in local time. */
export const toInputDate = (date = new Date()) => moment(date).format("YYYY-MM-DD");

/** Percentage change from previous to current; null when not meaningful. */
export const percentChange = (current, previous) => {
  if (!previous) return current ? null : 0;
  return ((current - previous) / Math.abs(previous)) * 100;
};

export const sumBy = (list = [], key = "amount") => list.reduce((s, t) => s + (Number(t[key]) || 0), 0);

/** Label of a transaction regardless of type. */
export const txnLabel = (t) => t?.source ?? t?.category ?? "";

/** Groups transactions by label and returns [{ name, total, count }] sorted desc. */
export const groupByLabel = (list = []) => {
  const map = new Map();
  for (const t of list) {
    const raw = txnLabel(t) || "Other";
    const key = raw.toLowerCase();
    const entry = map.get(key) || { name: raw, total: 0, count: 0, icon: t.icon };
    entry.total += Number(t.amount) || 0;
    entry.count += 1;
    if (!entry.icon && t.icon) entry.icon = t.icon;
    map.set(key, entry);
  }
  return [...map.values()].sort((a, b) => b.total - a.total);
};

/** Monthly income/expense series between two months (inclusive), keyed "YYYY-MM". */
export const buildMonthlySeries = (income = [], expense = [], months = 6, end = moment()) => {
  const start = moment(end).startOf("month").subtract(months - 1, "months");
  const buckets = new Map();
  for (let i = 0; i < months; i++) {
    const m = moment(start).add(i, "months");
    buckets.set(m.format("YYYY-MM"), { key: m.format("YYYY-MM"), label: m.format("MMM YY"), income: 0, expense: 0 });
  }
  const add = (list, field) => {
    for (const t of list) {
      const b = buckets.get(moment(t.date).format("YYYY-MM"));
      if (b) b[field] += Number(t.amount) || 0;
    }
  };
  add(income, "income");
  add(expense, "expense");
  return [...buckets.values()].map((b) => ({ ...b, net: b.income - b.expense }));
};

/** Daily totals for the last `days` days, oldest first. */
export const buildDailySeries = (list = [], days = 30) => {
  const today = moment().startOf("day");
  const buckets = new Map();
  for (let i = days - 1; i >= 0; i--) {
    const d = moment(today).subtract(i, "days");
    buckets.set(d.format("YYYY-MM-DD"), { key: d.format("YYYY-MM-DD"), label: d.format("DD MMM"), amount: 0 });
  }
  for (const t of list) {
    const b = buckets.get(moment(t.date).format("YYYY-MM-DD"));
    if (b) b.amount += Number(t.amount) || 0;
  }
  return [...buckets.values()];
};

export const isInRange = (date, from, to) => {
  const d = moment(date);
  if (from && d.isBefore(moment(from).startOf("day"))) return false;
  if (to && d.isAfter(moment(to).endOf("day"))) return false;
  return true;
};

/** Trigger a browser download for a Blob. */
export const downloadBlob = (blob, filename) => {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};

/** Build and download a CSV from an array of flat objects. */
export const downloadCSV = (rows, filename) => {
  if (!rows.length) return;
  const headers = Object.keys(rows[0]);
  const escape = (v) => {
    const s = String(v ?? "");
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const csv = [headers.join(","), ...rows.map((r) => headers.map((h) => escape(r[h])).join(","))].join("\n");
  downloadBlob(new Blob([csv], { type: "text/csv;charset=utf-8" }), filename);
};

export const greeting = () => {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  return "Good evening";
};
