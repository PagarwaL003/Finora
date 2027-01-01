import { useContext, useMemo } from "react";
import { Link } from "react-router-dom";
import moment from "moment";
import { LuArrowRight, LuLandmark, LuPiggyBank, LuPlus, LuReceipt, LuTrendingDown, LuTrendingUp, LuWalletMinimal } from "react-icons/lu";
import PageHeader from "../../components/ui/PageHeader";
import StatCard from "../../components/ui/StatCard";
import Button from "../../components/ui/Button";
import { Card, CardHeader } from "../../components/ui/Card";
import EmptyState from "../../components/ui/EmptyState";
import ProgressBar from "../../components/ui/ProgressBar";
import { Skeleton } from "../../components/ui/Skeleton";
import CashFlowChart from "../../components/charts/CashFlowChart";
import DonutChart from "../../components/charts/DonutChart";
import BarSeriesChart from "../../components/charts/BarSeriesChart";
import TransactionTable from "../../components/transactions/TransactionTable";
import TxnIcon from "../../components/transactions/TxnIcon";
import { useTransactionActions } from "../../components/transactions/useTransactionActions";
import { useApi } from "../../hooks/useApi";
import { useDocumentTitle } from "../../hooks/useDocumentTitle";
import { useQuickAdd } from "../../context/quickAddContext";
import { UserContext } from "../../context/userContext";
import { API_PATHS } from "../../utils/apiPaths";
import { EXPENSE_COLOR } from "../../utils/data";
import { buildDailySeries, formatCurrency, formatPercent, greeting, groupByLabel, percentChange } from "../../utils/helper";

const TZ = Intl.DateTimeFormat().resolvedOptions().timeZone;

const ViewAll = ({ to, children = "View all" }) => (
  <Link to={to} className="inline-flex items-center gap-1 text-[13px] font-medium text-brand-600 hover:text-brand-700">
    {children} <LuArrowRight className="size-3.5" />
  </Link>
);

const Home = () => {
  useDocumentTitle("Dashboard");
  const { user } = useContext(UserContext);
  const { openQuickAdd, dataVersion } = useQuickAdd();
  const { data, loading, error, refetch } = useApi([API_PATHS.DASHBOARD.GET_DATA, API_PATHS.BUDGET.LIST], {
    deps: [dataVersion],
    params: { tz: TZ },
  });
  const [dash, budgets = []] = data || [];
  const { onEdit, onDelete, dialogs } = useTransactionActions();

  const view = useMemo(() => {
    if (!dash) return null;
    const cur = dash.currentMonth || { income: 0, expense: 0, expenseByCategory: [] };
    const prev = dash.previousMonth || { income: 0, expense: 0 };
    const savingsRate = cur.income > 0 ? ((cur.income - cur.expense) / cur.income) * 100 : null;
    const spentByCat = new Map();
    for (const c of cur.expenseByCategory) {
      const k = c.category.toLowerCase();
      spentByCat.set(k, (spentByCat.get(k) || 0) + c.total);
    }
    const budgetRows = budgets
      .map((b) => {
        const spent = spentByCat.get(b.category.toLowerCase()) || 0;
        return { ...b, spent, pct: (spent / b.limit) * 100 };
      })
      .sort((a, b) => b.pct - a.pct)
      .slice(0, 4);

    return {
      cur,
      savingsRate,
      incomeDelta: percentChange(cur.income, prev.income),
      expenseDelta: percentChange(cur.expense, prev.expense),
      trend: (dash.monthlyTrend || []).map((m) => ({ ...m, label: moment(m.month, "YYYY-MM").format("MMM") })),
      categories: cur.expenseByCategory.map((c) => ({ name: c.category, value: c.total })),
      daily: buildDailySeries(dash.last30DaysExpense?.transactions, 30),
      incomeSources: groupByLabel(dash.last60DaysIncome?.transactions).slice(0, 5),
      budgetRows,
    };
  }, [dash, budgets]);

  const firstName = user?.fullName?.split(" ")[0] || "there";
  const monthName = moment().format("MMMM");

  if (error && !dash) {
    return (
      <Card>
        <EmptyState title="Couldn’t load your dashboard" description={error} action={<Button onClick={() => refetch()}>Try again</Button>} />
      </Card>
    );
  }

  return (
    <>
      <PageHeader
        title={`${greeting()}, ${firstName}`}
        description={`Here’s your financial summary for ${moment().format("dddd, D MMMM YYYY")}.`}
        actions={
          <>
            <Button variant="secondary" icon={LuWalletMinimal} onClick={() => openQuickAdd("income")}>
              Add income
            </Button>
            <Button icon={LuPlus} onClick={() => openQuickAdd("expense")}>
              Add expense
            </Button>
          </>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard label="Total balance" icon={LuLandmark} tone="brand" loading={loading} value={formatCurrency(dash?.totalBalance)} footer="Net of all income and expenses" />
        <StatCard label={`Income · ${monthName}`} icon={LuTrendingUp} tone="success" loading={loading} value={formatCurrency(view?.cur.income)} delta={view?.incomeDelta} footer="No income last month" />
        <StatCard
          label={`Expenses · ${monthName}`}
          icon={LuTrendingDown}
          tone="danger"
          loading={loading}
          value={formatCurrency(view?.cur.expense)}
          delta={view?.expenseDelta}
          positiveIsGood={false}
          footer="No spending last month"
        />
        <StatCard
          label="Savings rate"
          icon={LuPiggyBank}
          tone="violet"
          loading={loading}
          value={view?.savingsRate == null ? "—" : formatPercent(view.savingsRate, 1)}
          footer={view?.savingsRate == null ? "Add income to calculate" : `${formatCurrency(view.cur.income - view.cur.expense)} saved this month`}
        />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4 mt-4">
        <Card className="xl:col-span-2">
          <CardHeader title="Cash flow" subtitle="Income vs expenses over the last 6 months" action={<ViewAll to="/reports">Reports</ViewAll>} />
          <div className="px-3 pb-4 pt-2">{loading ? <Skeleton className="h-[300px] mx-2" /> : <CashFlowChart data={view.trend} />}</div>
        </Card>

        <Card>
          <CardHeader title="Spending by category" subtitle={`${monthName} to date`} />
          <div className="p-5">
            {loading ? (
              <Skeleton className="h-[220px]" />
            ) : view.categories.length ? (
              <DonutChart data={view.categories} centerLabel="Spent" legend maxLegend={5} height={200} />
            ) : (
              <EmptyState compact icon={LuReceipt} title="No spending yet" description={`Expenses you add in ${monthName} appear here.`} />
            )}
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4 mt-4">
        <Card className="xl:col-span-2 overflow-hidden">
          <CardHeader title="Recent transactions" subtitle="Your latest activity" action={<ViewAll to="/transactions" />} className="pb-4" />
          <div className="border-t border-line">
            <TransactionTable
              rows={dash?.recentTransactions || []}
              loading={loading}
              showType
              compact
              pageSize={8}
              onEdit={onEdit}
              onDelete={onDelete}
              empty={
                <EmptyState
                  title="No transactions yet"
                  description="Add your first income or expense to get started."
                  action={<Button icon={LuPlus} size="sm" onClick={() => openQuickAdd("expense")}>Add transaction</Button>}
                />
              }
            />
          </div>
        </Card>

        <Card>
          <CardHeader title="Budgets" subtitle={`${monthName} progress`} action={<ViewAll to="/budgets">Manage</ViewAll>} />
          <div className="p-5 space-y-5">
            {loading ? (
              [0, 1, 2].map((i) => <Skeleton key={i} className="h-10" />)
            ) : view.budgetRows.length ? (
              view.budgetRows.map((b) => (
                <div key={b._id}>
                  <div className="flex items-center justify-between text-[13px] mb-1.5">
                    <span className="font-medium text-slate-800 truncate">{b.category}</span>
                    <span className="num text-slate-500">
                      <span className={`font-semibold ${b.pct >= 100 ? "text-rose-600" : "text-slate-900"}`}>{formatCurrency(b.spent)}</span> / {formatCurrency(b.limit)}
                    </span>
                  </div>
                  <ProgressBar value={b.pct} />
                </div>
              ))
            ) : (
              <EmptyState compact icon={LuPiggyBank} title="No budgets set" description="Set monthly limits per category to stay on track." action={<Link to="/budgets" className="text-sm font-medium text-brand-600">Create a budget</Link>} />
            )}
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4 mt-4">
        <Card className="xl:col-span-2">
          <CardHeader
            title="Daily spending"
            subtitle="Last 30 days"
            action={!loading && <span className="num text-sm font-semibold text-slate-900">{formatCurrency(dash?.last30DaysExpense?.total)}</span>}
          />
          <div className="px-3 pb-4 pt-2">
            {loading ? <Skeleton className="h-[240px] mx-2" /> : <BarSeriesChart data={view.daily} name="Spent" color={EXPENSE_COLOR} height={240} />}
          </div>
        </Card>

        <Card>
          <CardHeader
            title="Income sources"
            subtitle="Last 60 days"
            action={!loading && <span className="num text-sm font-semibold text-emerald-600">{formatCurrency(dash?.last60DaysIncome?.total)}</span>}
          />
          <div className="p-5 space-y-4">
            {loading ? (
              [0, 1, 2].map((i) => <Skeleton key={i} className="h-10" />)
            ) : view.incomeSources.length ? (
              view.incomeSources.map((s) => (
                <div key={s.name} className="flex items-center gap-3">
                  <TxnIcon icon={s.icon} label={s.name} type="income" size="sm" />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between text-[13px]">
                      <span className="font-medium text-slate-800 truncate">{s.name}</span>
                      <span className="num font-semibold text-slate-900">{formatCurrency(s.total)}</span>
                    </div>
                    <ProgressBar className="h-1.5 mt-1.5" tone="bg-emerald-500" value={(s.total / (dash.last60DaysIncome.total || 1)) * 100} />
                  </div>
                </div>
              ))
            ) : (
              <EmptyState compact icon={LuWalletMinimal} title="No recent income" description="Income from the last 60 days appears here." />
            )}
          </div>
        </Card>
      </div>

      {dialogs}
    </>
  );
};

export default Home;
