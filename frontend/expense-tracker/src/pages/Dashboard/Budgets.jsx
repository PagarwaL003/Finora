import { useMemo, useState } from "react";
import moment from "moment";
import toast from "react-hot-toast";
import { LuChevronLeft, LuChevronRight, LuCircleAlert, LuPencil, LuPiggyBank, LuPlus, LuTarget, LuTrash2, LuWallet } from "react-icons/lu";
import PageHeader from "../../components/ui/PageHeader";
import StatCard from "../../components/ui/StatCard";
import Button from "../../components/ui/Button";
import Badge from "../../components/ui/Badge";
import Modal from "../../components/ui/Modal";
import ConfirmDialog from "../../components/ui/ConfirmDialog";
import ProgressBar from "../../components/ui/ProgressBar";
import EmptyState from "../../components/ui/EmptyState";
import { Card, CardHeader } from "../../components/ui/Card";
import { Skeleton } from "../../components/ui/Skeleton";
import { TextField } from "../../components/ui/Field";
import TxnIcon from "../../components/transactions/TxnIcon";
import { useApi } from "../../hooks/useApi";
import { useDocumentTitle } from "../../hooks/useDocumentTitle";
import { useQuickAdd } from "../../context/quickAddContext";
import axiosInstance, { getErrorMessage } from "../../utils/axiosInstance";
import { API_PATHS } from "../../utils/apiPaths";
import { EXPENSE_CATEGORIES } from "../../utils/data";
import { formatCurrency, groupByLabel } from "../../utils/helper";

const statusOf = (pct) => {
  if (pct >= 100) return { tone: "danger", label: "Over budget" };
  if (pct >= 80) return { tone: "warning", label: "Near limit" };
  return { tone: "success", label: "On track" };
};

const BudgetModal = ({ isOpen, onClose, initial, categories, avgSpend, onSaved }) => {
  const [category, setCategory] = useState(initial?.category || "");
  const [limit, setLimit] = useState(initial?.limit ? String(initial.limit) : "");
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const isEdit = !!initial?._id;
  const hint = avgSpend(category);

  const submit = async (e) => {
    e.preventDefault();
    const next = {};
    if (!category.trim()) next.category = "Choose a category";
    if (!(Number(limit) > 0)) next.limit = "Enter a monthly limit greater than 0";
    setErrors(next);
    if (Object.keys(next).length) return;
    setSaving(true);
    try {
      await axiosInstance.post(API_PATHS.BUDGET.UPSERT, { category: category.trim(), limit: Number(limit) });
      toast.success(isEdit ? "Budget updated" : "Budget created");
      onSaved();
      onClose();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      size="sm"
      title={isEdit ? "Edit budget" : "New budget"}
      description="Set a monthly spending limit for a category."
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={saving}>
            Cancel
          </Button>
          <Button type="submit" form="budget-form" loading={saving}>
            {isEdit ? "Save changes" : "Create budget"}
          </Button>
        </>
      }
    >
      <form id="budget-form" onSubmit={submit} noValidate className="space-y-4">
        <div>
          <TextField
            label="Category"
            list="budget-cats"
            placeholder="e.g. Groceries"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            error={errors.category}
            disabled={isEdit}
            autoFocus={!isEdit}
            maxLength={60}
          />
          <datalist id="budget-cats">
            {categories.map((c) => (
              <option key={c} value={c} />
            ))}
          </datalist>
        </div>
        <TextField
          label="Monthly limit"
          type="number"
          min="1"
          inputMode="decimal"
          prefix="₹"
          placeholder="0"
          value={limit}
          onChange={(e) => setLimit(e.target.value)}
          error={errors.limit}
          hint={hint ? `You spent about ${formatCurrency(hint)} per month on this over the last 3 months.` : undefined}
          inputClassName="num"
          autoFocus={isEdit}
        />
      </form>
    </Modal>
  );
};

const Budgets = () => {
  useDocumentTitle("Budgets");
  const { dataVersion } = useQuickAdd();
  const { data, loading, refetch } = useApi([API_PATHS.BUDGET.LIST, API_PATHS.EXPENSE.GET_ALL_EXPENSE], { deps: [dataVersion], initial: [[], []] });
  const [budgets = [], expenses = []] = data || [];
  const [month, setMonth] = useState(() => moment().startOf("month"));
  const [modal, setModal] = useState(null); // null | {} | budget
  const [deleting, setDeleting] = useState(null);
  const [busy, setBusy] = useState(false);

  const isCurrentMonth = month.isSame(moment(), "month");

  const view = useMemo(() => {
    const monthExpenses = expenses.filter((e) => moment(e.date).isSame(month, "month"));
    const spentBy = new Map(groupByLabel(monthExpenses).map((g) => [g.name.toLowerCase(), g]));
    const rows = budgets
      .map((b) => {
        const g = spentBy.get(b.category.toLowerCase());
        const spent = g?.total || 0;
        return { ...b, spent, icon: b.icon || g?.icon, pct: (spent / b.limit) * 100, remaining: b.limit - spent };
      })
      .sort((a, b) => b.pct - a.pct);
    const budgeted = new Set(budgets.map((b) => b.category.toLowerCase()));
    const unbudgeted = [...spentBy.values()].filter((g) => !budgeted.has(g.name.toLowerCase()));
    const totalLimit = rows.reduce((s, r) => s + r.limit, 0);
    const totalSpent = rows.reduce((s, r) => s + r.spent, 0);

    // elapsed share of the month, to compare pace against
    const daysInMonth = month.daysInMonth();
    const dayPct = isCurrentMonth ? (moment().date() / daysInMonth) * 100 : 100;

    return { rows, unbudgeted, totalLimit, totalSpent, over: rows.filter((r) => r.pct >= 100).length, dayPct };
  }, [budgets, expenses, month, isCurrentMonth]);

  const categories = useMemo(() => {
    const names = [...EXPENSE_CATEGORIES.map((c) => c.name), ...groupByLabel(expenses).map((g) => g.name)];
    const seen = new Set();
    return names.filter((n) => !seen.has(n.toLowerCase()) && seen.add(n.toLowerCase()));
  }, [expenses]);

  const avgSpend = (category) => {
    if (!category.trim()) return 0;
    const since = moment().startOf("month").subtract(3, "months");
    const until = moment().startOf("month");
    const total = expenses
      .filter((e) => e.category.toLowerCase() === category.trim().toLowerCase() && moment(e.date).isBetween(since, until, undefined, "[)"))
      .reduce((s, e) => s + e.amount, 0);
    return Math.round(total / 3);
  };

  const confirmDelete = async () => {
    setBusy(true);
    try {
      await axiosInstance.delete(API_PATHS.BUDGET.DELETE(deleting._id));
      toast.success("Budget deleted");
      setDeleting(null);
      refetch({ silent: true });
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const remaining = view.totalLimit - view.totalSpent;

  return (
    <>
      <PageHeader
        title="Budgets"
        description="Plan monthly limits per category and track how you’re pacing."
        actions={
          <>
            <div className="flex items-center rounded-lg border border-line bg-panel shadow-[var(--shadow-card)]">
              <button className="p-2.5 text-slate-500 hover:text-slate-900" onClick={() => setMonth((m) => moment(m).subtract(1, "month"))} aria-label="Previous month">
                <LuChevronLeft className="size-4" />
              </button>
              <span className="px-2 text-sm font-medium text-slate-800 min-w-28 text-center">{month.format("MMMM YYYY")}</span>
              <button
                className="p-2.5 text-slate-500 hover:text-slate-900 disabled:opacity-30"
                onClick={() => setMonth((m) => moment(m).add(1, "month"))}
                disabled={isCurrentMonth}
                aria-label="Next month"
              >
                <LuChevronRight className="size-4" />
              </button>
            </div>
            <Button icon={LuPlus} onClick={() => setModal({})}>
              New budget
            </Button>
          </>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard label="Total budgeted" icon={LuTarget} tone="brand" loading={loading} value={formatCurrency(view.totalLimit)} footer={`${budgets.length} categor${budgets.length === 1 ? "y" : "ies"}`} />
        <StatCard label="Spent in budgets" icon={LuWallet} tone="danger" loading={loading} value={formatCurrency(view.totalSpent)} footer={view.totalLimit ? `${Math.round((view.totalSpent / view.totalLimit) * 100)}% of total budget` : "No budgets yet"} />
        <StatCard
          label={remaining >= 0 ? "Remaining" : "Over budget"}
          icon={LuPiggyBank}
          tone={remaining >= 0 ? "success" : "danger"}
          loading={loading}
          value={formatCurrency(Math.abs(remaining))}
          footer={isCurrentMonth ? `${month.daysInMonth() - moment().date()} days left in ${month.format("MMMM")}` : "Month closed"}
        />
        <StatCard label="Over-limit categories" icon={LuCircleAlert} tone="warning" loading={loading} value={String(view.over)} footer={view.over ? "Review these categories" : "Everything within limits"} />
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 mt-4">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="h-44 rounded-xl" />
          ))}
        </div>
      ) : view.rows.length ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 mt-4">
          {view.rows.map((b) => {
            const status = statusOf(b.pct);
            return (
              <Card key={b._id} className="p-5 group">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <TxnIcon icon={b.icon} label={b.category} />
                    <div className="min-w-0">
                      <p className="font-semibold text-slate-900 truncate">{b.category}</p>
                      <p className="text-xs text-slate-500 num">{formatCurrency(b.limit)} / month</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-0.5 opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-opacity">
                    <button className="p-2 rounded-md text-slate-400 hover:text-brand-600 hover:bg-brand-50" onClick={() => setModal(b)} aria-label={`Edit ${b.category} budget`}>
                      <LuPencil className="size-4" />
                    </button>
                    <button className="p-2 rounded-md text-slate-400 hover:text-rose-600 hover:bg-rose-50" onClick={() => setDeleting(b)} aria-label={`Delete ${b.category} budget`}>
                      <LuTrash2 className="size-4" />
                    </button>
                  </div>
                </div>

                <div className="mt-5 flex items-end justify-between">
                  <p className="num text-xl font-semibold text-slate-900">{formatCurrency(b.spent)}</p>
                  <Badge tone={status.tone}>{status.label}</Badge>
                </div>
                <div className="relative mt-2.5">
                  <ProgressBar value={b.pct} className="h-2" />
                  {isCurrentMonth && (
                    <div className="absolute -top-1 h-4 w-0.5 bg-slate-400/70 rounded" style={{ left: `${view.dayPct}%` }} title="Today" />
                  )}
                </div>
                <div className="mt-2 flex justify-between text-xs text-slate-500">
                  <span className="num">{Math.round(b.pct)}% used</span>
                  <span className="num">
                    {b.remaining >= 0 ? (
                      <>{formatCurrency(b.remaining)} left</>
                    ) : (
                      <span className="text-rose-600 font-medium">{formatCurrency(-b.remaining)} over</span>
                    )}
                  </span>
                </div>
              </Card>
            );
          })}
        </div>
      ) : (
        <Card className="mt-4">
          <EmptyState
            icon={LuPiggyBank}
            title="Create your first budget"
            description="Budgets help you cap spending per category each month. We’ll track progress automatically from your expenses."
            action={<Button icon={LuPlus} onClick={() => setModal({})}>New budget</Button>}
          />
        </Card>
      )}

      {!loading && view.unbudgeted.length > 0 && (
        <Card className="mt-4 overflow-hidden">
          <CardHeader title="Spending without a budget" subtitle={`Categories with expenses in ${month.format("MMMM")} but no limit set`} className="pb-4" />
          <ul className="divide-y divide-line border-t border-line">
            {view.unbudgeted.map((g) => (
              <li key={g.name} className="flex items-center gap-3 px-5 py-3">
                <TxnIcon icon={g.icon} label={g.name} size="sm" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-slate-900 truncate">{g.name}</p>
                  <p className="text-xs text-slate-500">
                    {g.count} transaction{g.count === 1 ? "" : "s"}
                  </p>
                </div>
                <span className="num text-sm font-semibold text-slate-900">{formatCurrency(g.total)}</span>
                <Button size="xs" variant="secondary" icon={LuPlus} onClick={() => setModal({ category: g.name, limit: Math.ceil(g.total / 500) * 500 })}>
                  Set budget
                </Button>
              </li>
            ))}
          </ul>
        </Card>
      )}

      {modal && (
        <BudgetModal
          key={modal._id || modal.category || "new"}
          isOpen
          initial={modal}
          categories={categories}
          avgSpend={avgSpend}
          onClose={() => setModal(null)}
          onSaved={() => refetch({ silent: true })}
        />
      )}
      <ConfirmDialog
        isOpen={!!deleting}
        onClose={() => !busy && setDeleting(null)}
        onConfirm={confirmDelete}
        loading={busy}
        title="Delete budget"
        message={deleting && <>Remove the <span className="font-semibold text-slate-900">{deleting.category}</span> budget? Your expenses are not affected.</>}
      />
    </>
  );
};

export default Budgets;
