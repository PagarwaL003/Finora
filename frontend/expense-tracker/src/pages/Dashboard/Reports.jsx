import { useMemo, useState } from "react";
import moment from "moment";
import { LuDownload, LuLightbulb, LuPiggyBank, LuScale, LuTrendingDown, LuTrendingUp } from "react-icons/lu";
import PageHeader from "../../components/ui/PageHeader";
import StatCard from "../../components/ui/StatCard";
import Button from "../../components/ui/Button";
import SegmentedControl from "../../components/ui/SegmentedControl";
import EmptyState from "../../components/ui/EmptyState";
import { Card, CardHeader } from "../../components/ui/Card";
import { Skeleton } from "../../components/ui/Skeleton";
import CashFlowChart from "../../components/charts/CashFlowChart";
import AreaTrendChart from "../../components/charts/AreaTrendChart";
import DonutChart from "../../components/charts/DonutChart";
import TxnIcon from "../../components/transactions/TxnIcon";
import { useApi } from "../../hooks/useApi";
import { useDocumentTitle } from "../../hooks/useDocumentTitle";
import { useQuickAdd } from "../../context/quickAddContext";
import { API_PATHS } from "../../utils/apiPaths";
import { CHART_COLORS } from "../../utils/data";
import { buildMonthlySeries, downloadCSV, formatCurrency, formatPercent, groupByLabel, sumBy } from "../../utils/helper";

const PERIODS = [
  { value: "6", label: "6 months" },
  { value: "12", label: "12 months" },
  { value: "ytd", label: "This year" },
  { value: "all", label: "All time" },
];

const monthsFor = (period, all) => {
  if (period === "ytd") return moment().month() + 1;
  if (period === "all") {
    if (!all.length) return 6;
    const first = all.reduce((min, t) => (moment(t.date).isBefore(min) ? moment(t.date) : min), moment());
    return Math.max(1, moment().startOf("month").diff(moment(first).startOf("month"), "months") + 1);
  }
  return Number(period);
};

const Reports = () => {
  useDocumentTitle("Reports");
  const { dataVersion } = useQuickAdd();
  const { data, loading } = useApi([API_PATHS.INCOME.GET_ALL_INCOME, API_PATHS.EXPENSE.GET_ALL_EXPENSE], { deps: [dataVersion], initial: [[], []] });
  const [period, setPeriod] = useState("6");

  const report = useMemo(() => {
    const [income = [], expense = []] = data || [];
    const months = monthsFor(period, [...income, ...expense]);
    const start = moment().startOf("month").subtract(months - 1, "months");
    const inc = income.filter((t) => moment(t.date).isSameOrAfter(start));
    const exp = expense.filter((t) => moment(t.date).isSameOrAfter(start));
    const series = buildMonthlySeries(inc, exp, months);

    // running balance: start from everything before the window
    let running = sumBy(income.filter((t) => moment(t.date).isBefore(start))) - sumBy(expense.filter((t) => moment(t.date).isBefore(start)));
    const balance = series.map((m) => {
      running += m.net;
      return { label: m.label, balance: running };
    });

    const totalIncome = sumBy(inc);
    const totalExpense = sumBy(exp);
    const categories = groupByLabel(exp);
    const sources = groupByLabel(inc);
    const activeMonths = series.filter((m) => m.income || m.expense);
    const topSpendMonth = [...series].sort((a, b) => b.expense - a.expense)[0];
    const bestSaveMonth = [...series].sort((a, b) => b.net - a.net)[0];

    const insights = [];
    if (categories[0]) insights.push(`${categories[0].name} is your largest expense, at ${formatPercent((categories[0].total / (totalExpense || 1)) * 100)} of spending.`);
    if (topSpendMonth?.expense) insights.push(`You spent the most in ${moment(topSpendMonth.key, "YYYY-MM").format("MMMM YYYY")} (${formatCurrency(topSpendMonth.expense)}).`);
    if (bestSaveMonth?.net > 0) insights.push(`Your best month for saving was ${moment(bestSaveMonth.key, "YYYY-MM").format("MMMM YYYY")}, with ${formatCurrency(bestSaveMonth.net)} saved.`);
    if (activeMonths.length) insights.push(`On average you spend ${formatCurrency(Math.round(totalExpense / activeMonths.length))} and earn ${formatCurrency(Math.round(totalIncome / activeMonths.length))} per active month.`);

    return {
      months,
      series,
      balance,
      totalIncome,
      totalExpense,
      net: totalIncome - totalExpense,
      savingsRate: totalIncome ? ((totalIncome - totalExpense) / totalIncome) * 100 : null,
      categories,
      sources,
      insights,
      empty: !inc.length && !exp.length,
    };
  }, [data, period]);

  const exportCSV = () =>
    downloadCSV(
      report.series.map((m) => ({
        Month: moment(m.key, "YYYY-MM").format("MMM YYYY"),
        Income: m.income,
        Expenses: m.expense,
        Net: m.net,
        "Savings rate %": m.income ? (((m.income - m.expense) / m.income) * 100).toFixed(1) : "",
      })),
      `finora_report_${moment().format("YYYY-MM-DD")}.csv`
    );

  const periodLabel = PERIODS.find((p) => p.value === period)?.label.toLowerCase();

  return (
    <>
      <PageHeader
        title="Reports"
        description="Analyse trends, savings and where your money goes."
        actions={
          <>
            <SegmentedControl options={PERIODS} value={period} onChange={setPeriod} />
            <Button variant="secondary" icon={LuDownload} onClick={exportCSV} disabled={loading || report.empty}>
              Export
            </Button>
          </>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard label="Income" icon={LuTrendingUp} tone="success" loading={loading} value={formatCurrency(report.totalIncome)} footer={`Over the ${periodLabel}`} />
        <StatCard label="Expenses" icon={LuTrendingDown} tone="danger" loading={loading} value={formatCurrency(report.totalExpense)} footer={`Over the ${periodLabel}`} />
        <StatCard label="Net savings" icon={LuScale} tone="brand" loading={loading} value={`${report.net < 0 ? "−" : ""}${formatCurrency(Math.abs(report.net))}`} footer={report.net < 0 ? "Spending exceeded income" : "Income minus expenses"} />
        <StatCard label="Savings rate" icon={LuPiggyBank} tone="violet" loading={loading} value={report.savingsRate == null ? "—" : formatPercent(report.savingsRate, 1)} footer="Share of income saved" />
      </div>

      {!loading && report.empty ? (
        <Card className="mt-4">
          <EmptyState title="No data for this period" description="Add income and expenses, or pick a longer period, to see your reports." />
        </Card>
      ) : (
        <>
          <div className="grid grid-cols-1 xl:grid-cols-5 gap-4 mt-4">
            <Card className="xl:col-span-3">
              <CardHeader title="Income vs expenses" subtitle="Monthly cash flow" />
              <div className="px-3 pb-4 pt-2">{loading ? <Skeleton className="h-[300px] mx-2" /> : <CashFlowChart data={report.series} />}</div>
            </Card>
            <Card className="xl:col-span-2">
              <CardHeader title="Balance trend" subtitle="Cumulative balance at month end" />
              <div className="px-3 pb-4 pt-4">
                {loading ? <Skeleton className="h-[300px] mx-2" /> : <AreaTrendChart data={report.balance} series={[{ key: "balance", name: "Balance", color: "#2552eb" }]} height={300} />}
              </div>
            </Card>
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-5 gap-4 mt-4">
            <Card className="xl:col-span-3 overflow-hidden">
              <CardHeader title="Expense breakdown" subtitle="By category" className="pb-4" />
              {loading ? (
                <div className="p-5"><Skeleton className="h-60" /></div>
              ) : report.categories.length ? (
                <div className="grid md:grid-cols-[220px_minmax(0,1fr)] border-t border-line">
                  <div className="p-5 border-b md:border-b-0 md:border-r border-line flex items-center">
                    <div className="w-full">
                      <DonutChart data={report.categories.map((c) => ({ name: c.name, value: c.total }))} legend={false} height={190} />
                    </div>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="text-left text-[11px] uppercase tracking-wider text-slate-500 border-b border-line bg-slate-50/70">
                          <th className="font-semibold px-5 py-2.5">Category</th>
                          <th className="font-semibold px-3 py-2.5 text-right">Txns</th>
                          <th className="font-semibold px-3 py-2.5 text-right">Amount</th>
                          <th className="font-semibold px-5 py-2.5 text-right">Share</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-line">
                        {report.categories.slice(0, 8).map((c, i) => (
                          <tr key={c.name}>
                            <td className="px-5 py-2.5">
                              <div className="flex items-center gap-2.5">
                                <span className="size-2.5 rounded-sm shrink-0" style={{ background: CHART_COLORS[i % CHART_COLORS.length] }} />
                                <span className="font-medium text-slate-800 truncate">{c.name}</span>
                              </div>
                            </td>
                            <td className="px-3 py-2.5 text-right num text-slate-500">{c.count}</td>
                            <td className="px-3 py-2.5 text-right num font-semibold text-slate-900">{formatCurrency(c.total)}</td>
                            <td className="px-5 py-2.5 text-right num text-slate-600">{formatPercent((c.total / (report.totalExpense || 1)) * 100, 1)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              ) : (
                <EmptyState compact title="No expenses in this period" />
              )}
            </Card>

            <div className="xl:col-span-2 space-y-4">
              <Card>
                <CardHeader title="Top income sources" />
                <div className="p-5 space-y-3.5">
                  {loading ? (
                    <Skeleton className="h-28" />
                  ) : report.sources.length ? (
                    report.sources.slice(0, 5).map((s) => (
                      <div key={s.name} className="flex items-center gap-3">
                        <TxnIcon icon={s.icon} label={s.name} type="income" size="sm" />
                        <span className="flex-1 text-sm font-medium text-slate-800 truncate">{s.name}</span>
                        <span className="text-xs text-slate-500 num">{formatPercent((s.total / (report.totalIncome || 1)) * 100)}</span>
                        <span className="num text-sm font-semibold text-slate-900 w-28 text-right">{formatCurrency(s.total)}</span>
                      </div>
                    ))
                  ) : (
                    <p className="text-sm text-slate-500">No income in this period.</p>
                  )}
                </div>
              </Card>
              <Card className="bg-gradient-to-br from-brand-50 to-panel border-brand-100">
                <CardHeader title={<span className="flex items-center gap-2"><LuLightbulb className="size-4 text-brand-600" />Insights</span>} />
                <ul className="p-5 pt-3 space-y-2.5">
                  {loading ? (
                    <Skeleton className="h-20" />
                  ) : (
                    report.insights.map((text) => (
                      <li key={text} className="flex gap-2.5 text-[13px] text-slate-700 leading-relaxed">
                        <span className="mt-1.5 size-1.5 rounded-full bg-brand-500 shrink-0" />
                        {text}
                      </li>
                    ))
                  )}
                </ul>
              </Card>
            </div>
          </div>

          <Card className="mt-4 overflow-hidden">
            <CardHeader title="Monthly summary" subtitle="Income, spending and savings by month" className="pb-4" />
            <div className="overflow-x-auto border-t border-line">
              <table className="w-full text-sm min-w-[560px]">
                <thead>
                  <tr className="text-left text-[11px] uppercase tracking-wider text-slate-500 border-b border-line bg-slate-50/70">
                    <th className="font-semibold px-5 py-2.5">Month</th>
                    <th className="font-semibold px-3 py-2.5 text-right">Income</th>
                    <th className="font-semibold px-3 py-2.5 text-right">Expenses</th>
                    <th className="font-semibold px-3 py-2.5 text-right">Net</th>
                    <th className="font-semibold px-5 py-2.5 text-right">Savings rate</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {[...report.series].reverse().map((m) => (
                    <tr key={m.key} className="hover:bg-slate-50/70">
                      <td className="px-5 py-2.5 font-medium text-slate-800">{moment(m.key, "YYYY-MM").format("MMMM YYYY")}</td>
                      <td className="px-3 py-2.5 text-right num text-emerald-600">{formatCurrency(m.income)}</td>
                      <td className="px-3 py-2.5 text-right num text-slate-700">{formatCurrency(m.expense)}</td>
                      <td className={`px-3 py-2.5 text-right num font-semibold ${m.net < 0 ? "text-rose-600" : "text-slate-900"}`}>
                        {m.net < 0 ? "−" : ""}
                        {formatCurrency(Math.abs(m.net))}
                      </td>
                      <td className="px-5 py-2.5 text-right num text-slate-600">{m.income ? formatPercent(((m.income - m.expense) / m.income) * 100, 1) : "—"}</td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr className="border-t-2 border-line bg-slate-50/70 font-semibold">
                    <td className="px-5 py-3 text-slate-900">Total</td>
                    <td className="px-3 py-3 text-right num text-emerald-600">{formatCurrency(report.totalIncome)}</td>
                    <td className="px-3 py-3 text-right num text-slate-900">{formatCurrency(report.totalExpense)}</td>
                    <td className={`px-3 py-3 text-right num ${report.net < 0 ? "text-rose-600" : "text-slate-900"}`}>
                      {report.net < 0 ? "−" : ""}
                      {formatCurrency(Math.abs(report.net))}
                    </td>
                    <td className="px-5 py-3 text-right num text-slate-700">{report.savingsRate == null ? "—" : formatPercent(report.savingsRate, 1)}</td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </Card>
        </>
      )}
    </>
  );
};

export default Reports;
