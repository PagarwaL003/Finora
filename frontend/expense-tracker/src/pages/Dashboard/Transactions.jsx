import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import moment from "moment";
import { LuDownload, LuPlus, LuSearch, LuX } from "react-icons/lu";
import PageHeader from "../../components/ui/PageHeader";
import Button from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import EmptyState from "../../components/ui/EmptyState";
import SegmentedControl from "../../components/ui/SegmentedControl";
import TransactionTable from "../../components/transactions/TransactionTable";
import { useTransactionActions } from "../../components/transactions/useTransactionActions";
import { useApi } from "../../hooks/useApi";
import { useDocumentTitle } from "../../hooks/useDocumentTitle";
import { useQuickAdd } from "../../context/quickAddContext";
import { API_PATHS } from "../../utils/apiPaths";
import { downloadCSV, formatCurrency, formatDate, isInRange, sumBy, toInputDate, txnLabel } from "../../utils/helper";

const RANGES = {
  all: { label: "All time" },
  month: { label: "This month", from: () => moment().startOf("month") },
  "30d": { label: "Last 30 days", from: () => moment().subtract(29, "days") },
  "90d": { label: "Last 90 days", from: () => moment().subtract(89, "days") },
  year: { label: "This year", from: () => moment().startOf("year") },
  custom: { label: "Custom range" },
};

const SORTS = {
  "date-desc": (a, b) => new Date(b.date) - new Date(a.date),
  "date-asc": (a, b) => new Date(a.date) - new Date(b.date),
  "amount-desc": (a, b) => b.amount - a.amount,
  "amount-asc": (a, b) => a.amount - b.amount,
};

const Summary = ({ label, value, tone }) => (
  <div className="px-3 sm:px-5 py-3 sm:py-4 min-w-0">
    <p className="text-xs font-medium text-slate-500">{label}</p>
    <p className={`num mt-1 text-sm sm:text-lg font-semibold whitespace-nowrap truncate ${tone}`}>{value}</p>
  </div>
);

const Transactions = () => {
  useDocumentTitle("Transactions");
  const [params, setParams] = useSearchParams();
  const { openQuickAdd, dataVersion } = useQuickAdd();
  const { data, loading, error, refetch } = useApi([API_PATHS.INCOME.GET_ALL_INCOME, API_PATHS.EXPENSE.GET_ALL_EXPENSE], {
    deps: [dataVersion],
    initial: [[], []],
  });

  const [search, setSearch] = useState(params.get("q") || "");
  const [type, setType] = useState("all");
  const [range, setRange] = useState("all");
  const [from, setFrom] = useState(toInputDate(moment().subtract(1, "month")));
  const [to, setTo] = useState(toInputDate());
  const [sort, setSort] = useState("date-desc");

  // keep the search box in sync when arriving from the global search bar
  useEffect(() => {
    setSearch(params.get("q") || "");
  }, [params]);

  const all = useMemo(() => {
    const [income = [], expense = []] = data || [];
    return [...income.map((t) => ({ ...t, type: "income" })), ...expense.map((t) => ({ ...t, type: "expense" }))];
  }, [data]);

  const suggestions = useMemo(() => [...new Set(all.map(txnLabel))], [all]);
  const { onEdit, onDelete, dialogs } = useTransactionActions({ suggestions });

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const r = RANGES[range];
    const f = range === "custom" ? from : r.from?.();
    const t = range === "custom" ? to : null;
    return all
      .filter((x) => type === "all" || x.type === type)
      .filter((x) => (f || t ? isInRange(x.date, f, t) : true))
      .filter((x) => !q || txnLabel(x).toLowerCase().includes(q) || (x.note || "").toLowerCase().includes(q) || String(x.amount).includes(q))
      .sort(SORTS[sort]);
  }, [all, search, type, range, from, to, sort]);

  const totals = useMemo(() => {
    const inc = sumBy(filtered.filter((t) => t.type === "income"));
    const exp = sumBy(filtered.filter((t) => t.type === "expense"));
    return { inc, exp, net: inc - exp };
  }, [filtered]);

  const hasFilters = search || type !== "all" || range !== "all";
  const clearFilters = () => {
    setSearch("");
    setType("all");
    setRange("all");
    if (params.get("q")) setParams({});
  };

  const exportCSV = () =>
    downloadCSV(
      filtered.map((t) => ({
        Date: formatDate(t.date, "YYYY-MM-DD"),
        Type: t.type === "income" ? "Income" : "Expense",
        Description: txnLabel(t),
        Amount: t.type === "income" ? t.amount : -t.amount,
        Note: t.note || "",
      })),
      `transactions_${moment().format("YYYY-MM-DD")}.csv`
    );

  return (
    <>
      <PageHeader
        title="Transactions"
        description="Every income and expense in one place. Filter, search and export."
        actions={
          <>
            <Button variant="secondary" icon={LuDownload} onClick={exportCSV} disabled={!filtered.length}>
              Export CSV
            </Button>
            <Button icon={LuPlus} onClick={() => openQuickAdd("expense")}>
              Add transaction
            </Button>
          </>
        }
      />

      <Card className="overflow-hidden">
        <div className="grid grid-cols-3 divide-x divide-line border-b border-line bg-slate-50/50">
          <Summary label="Money in" value={`+${formatCurrency(totals.inc)}`} tone="text-emerald-600" />
          <Summary label="Money out" value={`−${formatCurrency(totals.exp)}`} tone="text-rose-600" />
          <Summary label="Net" value={`${totals.net < 0 ? "−" : ""}${formatCurrency(Math.abs(totals.net))}`} tone={totals.net < 0 ? "text-rose-600" : "text-slate-900"} />
        </div>

        <div className="flex flex-col xl:flex-row xl:items-center gap-3 px-5 py-4 border-b border-line">
          <SegmentedControl
            value={type}
            onChange={setType}
            options={[
              { value: "all", label: "All" },
              { value: "income", label: "Income" },
              { value: "expense", label: "Expenses" },
            ]}
          />
          <div className="flex flex-col sm:flex-row flex-wrap gap-2 xl:ml-auto">
            <div className="relative">
              <LuSearch className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-slate-400" />
              <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search description, note, amount…" className="field h-9 pl-9 sm:w-64" aria-label="Search" />
            </div>
            <select value={range} onChange={(e) => setRange(e.target.value)} className="field h-9 sm:w-40" aria-label="Date range">
              {Object.entries(RANGES).map(([k, r]) => (
                <option key={k} value={k}>
                  {r.label}
                </option>
              ))}
            </select>
            {range === "custom" && (
              <div className="flex items-center gap-2">
                <input type="date" value={from} max={to} onChange={(e) => setFrom(e.target.value)} className="field h-9 w-36" aria-label="From date" />
                <span className="text-slate-400 text-sm">to</span>
                <input type="date" value={to} min={from} onChange={(e) => setTo(e.target.value)} className="field h-9 w-36" aria-label="To date" />
              </div>
            )}
            <select value={sort} onChange={(e) => setSort(e.target.value)} className="field h-9 sm:w-40" aria-label="Sort">
              <option value="date-desc">Newest first</option>
              <option value="date-asc">Oldest first</option>
              <option value="amount-desc">Highest amount</option>
              <option value="amount-asc">Lowest amount</option>
            </select>
            {hasFilters && (
              <Button variant="ghost" size="sm" icon={LuX} onClick={clearFilters} className="h-9">
                Clear
              </Button>
            )}
          </div>
        </div>

        <TransactionTable
          rows={filtered}
          loading={loading}
          showType
          pageSize={15}
          onEdit={onEdit}
          onDelete={onDelete}
          empty={
            error ? (
              <EmptyState title="Couldn’t load transactions" description={error} action={<Button size="sm" onClick={() => refetch()}>Retry</Button>} />
            ) : all.length ? (
              <EmptyState icon={LuSearch} title="No matching transactions" description="Try adjusting your filters." action={<Button size="sm" variant="secondary" onClick={clearFilters}>Clear filters</Button>} />
            ) : (
              <EmptyState title="No transactions yet" description="Record your first income or expense." action={<Button size="sm" icon={LuPlus} onClick={() => openQuickAdd("expense")}>Add transaction</Button>} />
            )
          }
        />
      </Card>

      {dialogs}
    </>
  );
};

export default Transactions;
