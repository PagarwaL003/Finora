// Shared request validation helpers for transaction-like payloads.
exports.parseAmount = (value) => {
  const n = Number(value);
  return Number.isFinite(n) && n > 0 ? Math.round(n * 100) / 100 : null;
};

exports.parseDate = (value) => {
  if (!value) return null;
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? null : d;
};

exports.cleanText = (value, max = 60) =>
  typeof value === "string" ? value.trim().slice(0, max) : "";
