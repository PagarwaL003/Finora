import { useMemo, useState } from "react";
import moment from "moment";
import toast from "react-hot-toast";
import { LuCalendarRange, LuDownload, LuHash, LuPlus, LuSearch, LuSigma } from "react-icons/lu";
import PageHeader from "../../components/ui/PageHeader";
import StatCard from "../../components/ui/StatCard";
import Button from "../../components/ui/Button";
import { Card, CardHeader } from "../../components/ui/Card";
import EmptyState from "../../components/ui/EmptyState";
import SegmentedControl from "../../components/ui/SegmentedControl";
import { Skeleton } from "../../components/ui/Skeleton";
import BarSeriesChart from "../../components/charts/BarSeriesChart";
import DonutChart from "../../components/charts/DonutChart";
import TransactionTable from "../../components/transactions/TransactionTable";
import { useTransactionActions } from "../../components/transactions/useTransactionActions";
import { useApi } from "../../hooks/useApi";
import { useDocumentTitle } from "../../hooks/useDocumentTitle";
import { useQuickAdd } from "../../context/quickAddContext";
import axiosInstance, { getErrorMessage } from "../../utils/axiosInstance";
import { TXN_API } from "../../utils/apiPaths";
import { EXPENSE_COLOR, INCOME_COLOR, TXN_META } from "../../utils/data";
import { buildMonthlySeries, downloadBlob, formatCurrency, groupByLabel, percentChange, sumBy, txnLabel } from "../../utils/helper";

const PERIODS = [
  { value: 3, label: "3M" },
  { value: 6, label: "6M" },
  { value: 12, label: "12M" },
];

const SORTS = {
  "date-desc": (a, b) => new Date(b.date) - new Date(a.date),
  "date-asc": (a, b) => new Date(a.date) - new Date(b.date),
  "amount-desc": (a, b) => b.amount - a.amount,
  "amount-asc": (a, b) => a.amount - b.amount,
};

/** Shared screen for the Income and Expenses pages. */
const TransactionTypePage = ({ type }) => {
  const meta = TXN_META[type];
  const isIncome = type === "income";
  const title = isIncome ? "Income" : "Expenses";
  useDocumentTitle(title);

  const { openQuickAdd, dataVersion } = useQuickAdd();
  const { data: rows = [], loading, error, refetch } = useApi(TXN_API[type].list, { deps: [dataVersion], initial: [] });
  const [period, setPeriod] = useState(6);
  const [search, setSearch] = useState("");
  const [labelFilter, setLabelFilter] = useState("all");
  const [sort, setSort] = useState("date-desc");
  const [exporting, setExporting] = useState(false);

  const labels = useMemo(() => groupByLabel(rows), [rows]);
  const { onEdit, onDelete, dialogs } = useTransactionActions({ defaultType: type, suggestions: labels.map((l) => l.name) });

  const stats = useMemo(() => {
    const monthStart = moment().startOf("month");
    const prevStart = moment(monthStart).subtract(1, "month");
    const thisMonth = sumBy(rows.filter((r) => moment(r.date).isSameOrAfter(monthStart)));
    const lastMonth = sumBy(rows.filter((r) => moment(r.date).isBetween(prevStart, monthStart, undefined, "[)")));
    const series = buildMonthlySeries(isIncome ? rows : [], isIncome ? [] : rows, period);
    const periodStart = moment().startOf("month").subtract(period - 1, "months");
    const periodRows = rows.filter((r) => moment(r.date).isSameOrAfter(periodStart));
    const periodTotal = sumBy(periodRows);
    return {
      total: sumBy(rows),
      thisMonth,
      delta: percentChange(thisMonth, lastMonth),
      avg: Math.round(periodTotal / period),
      series: series.map((m) => ({ label: m.label, amount: isIncome ? m.income : m.expense })),
      breakdown: groupByLabel(periodRows).map((g) => ({ name: g.name, value: g.total })),
    };
  }, [rows, period, isIncome]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rows
      .filter((r) => labelFilter === "all" || txnLabel(r).toLowerCase() === labelFilter)
      .filter((r) => !q || txnLabel(r).toLowerCase().includes(q) || (r.note || "").toLowerCase().includes(q) || String(r.amount).includes(q))
      .sort(SORTS[sort]);
  }, [rows, search, labelFilter, sort]);

  const handleExport = async () => {
    setExporting(true);
    try {
      const res = await axiosInstance.get(TXN_API[type].download, { responseType: "blob" });
      downloadBlob(res.data, `${type}_details_${moment().format("YYYY-MM-DD")}.xlsx`);
      toast.success("Export downloaded");
    } catch (err) {
      toast.error(getErrorMessage(err, "Export failed. Please try again."));
    } finally {
      setExporting(false);
    }
  };

  const color = isIncome ? INCOME_COLOR : EXPENSE_COLOR;

  return (
    <>
      <PageHeader
        title={title}
        description={isIncome ? "Track every source of income and how it changes over time." : "Understand where your money goes and keep spending in check."}
        actions={
          <>
            <Button variant="secondary" icon={LuDownload} onClick={handleExport} loading={exporting} disabled={!rows.length}>
              Export
            </Button>
            <Button variant={isIncome ? "success" : "primary"} icon={LuPlus} onClick={() => openQuickAdd(type)}>
              Add {meta.singular}
            </Button>
          </>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard label={`${moment().format("MMMM")} total`} icon={LuCalendarRange} tone={isIncome ? "success" : "danger"} loading={loading} value={formatCurrency(stats.thisMonth)} delta={stats.delta} positiveIsGood={isIncome} footer="No data for last month" />
        <StatCard label={`Monthly average · ${period}M`} icon={LuSigma} tone="brand" loading={loading} value={formatCurrency(stats.avg)} footer={`Across the last ${period} months`} />
        <StatCard label="All-time total" icon={LuHash} tone="violet" loading={loading} value={formatCurrency(stats.total)} footer={`${rows.length} transaction${rows.length === 1 ? "" : "s"}`} />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4 mt-4">
        <Card className="xl:col-span-2">
          <CardHeader title={`${title} by month`} subtitle={`Last ${period} months`} action={<SegmentedControl size="sm" options={PERIODS} value={period} onChange={setPeriod} />} />
          <div className="px-3 pb-4 pt-4">{loading ? <Skeleton className="h-[260px] mx-2" /> : <BarSeriesChart data={stats.series} name={title} color={color} />}</div>
        </Card>
        <Card>
          <CardHeader title={isIncome ? "By source" : "By category"} subtitle={`Last ${period} months`} />
          <div className="p-5">
            {loading ? (
              <Skeleton className="h-[220px]" />
            ) : stats.breakdown.length ? (
              <DonutChart data={stats.breakdown} height={190} legend maxLegend={5} />
            ) : (
              <EmptyState compact title="Nothing to show" description={`No ${meta.singular} in this period.`} />
            )}
          </div>
        </Card>
      </div>

      <Card className="mt-4 overflow-hidden">
        <div className="flex flex-col lg:flex-row lg:items-center gap-3 justify-between px-5 py-4 border-b border-line">
          <div>
            <h3 className="text-[15px] font-semibold text-slate-900">All {title.toLowerCase()}</h3>
            <p className="text-[13px] text-slate-500 mt-0.5">
              {filtered.length} of {rows.length} · <span className="num font-medium text-slate-700">{formatCurrency(sumBy(filtered))}</span>
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-2">
            <div className="relative">
              <LuSearch className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-slate-400" />
              <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search…" className="field h-9 pl-9 sm:w-56" aria-label="Search" />
            </div>
            <select value={labelFilter} onChange={(e) => setLabelFilter(e.target.value)} className="field h-9 sm:w-44" aria-label={`Filter by ${meta.labelName}`}>
              <option value="all">All {isIncome ? "sources" : "categories"}</option>
              {labels.map((l) => (
                <option key={l.name} value={l.name.toLowerCase()}>
                  {l.name}
                </option>
              ))}
            </select>
            <select value={sort} onChange={(e) => setSort(e.target.value)} className="field h-9 sm:w-40" aria-label="Sort">
              <option value="date-desc">Newest first</option>
              <option value="date-asc">Oldest first</option>
              <option value="amount-desc">Highest amount</option>
              <option value="amount-asc">Lowest amount</option>
            </select>
          </div>
        </div>
        <TransactionTable
          rows={filtered}
          loading={loading}
          defaultType={type}
          onEdit={onEdit}
          onDelete={onDelete}
          empty={
            error ? (
              <EmptyState title="Couldn’t load data" description={error} action={<Button size="sm" onClick={() => refetch()}>Retry</Button>} />
            ) : rows.length ? (
              <EmptyState compact icon={LuSearch} title="No matches" description="Try a different search or filter." />
            ) : (
              <EmptyState
                title={`No ${meta.singular} recorded`}
                description={`Add your first ${meta.singular} to start tracking.`}
                action={<Button size="sm" icon={LuPlus} onClick={() => openQuickAdd(type)}>Add {meta.singular}</Button>}
              />
            )
          }
        />
      </Card>

      {dialogs}
    </>
  );
};

export default TransactionTypePage;
