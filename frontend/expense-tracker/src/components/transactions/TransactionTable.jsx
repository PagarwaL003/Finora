import { useEffect, useMemo, useState } from "react";
import { LuChevronLeft, LuChevronRight, LuPencil, LuTrash2 } from "react-icons/lu";
import TxnIcon from "./TxnIcon";
import Badge from "../ui/Badge";
import Button from "../ui/Button";
import { SkeletonRows } from "../ui/Skeleton";
import { formatCurrency, formatDate, txnLabel } from "../../utils/helper";

/**
 * Responsive transaction list: a table on desktop, stacked rows on mobile.
 * rows: transactions with optional `type`; set `defaultType` for single-type lists.
 */
const TransactionTable = ({ rows = [], loading, defaultType, showType = false, onEdit, onDelete, pageSize = 10, empty, compact = false }) => {
  const [page, setPage] = useState(1);
  const pages = Math.max(1, Math.ceil(rows.length / pageSize));

  // reset to page 1 when the data set changes shape (filters etc.)
  useEffect(() => setPage(1), [rows.length, pageSize]);

  const visible = useMemo(() => rows.slice((page - 1) * pageSize, page * pageSize), [rows, page, pageSize]);
  const hasActions = !!(onEdit || onDelete);

  if (loading) return <SkeletonRows rows={Math.min(pageSize, 6)} />;
  if (!rows.length) return empty || null;

  return (
    <div>
      <table className="w-full text-sm table-fixed">
        <thead className="hidden md:table-header-group">
          <tr className="text-left text-[11px] uppercase tracking-wider text-slate-500 border-b border-line bg-slate-50/70">
            <th className="font-semibold px-5 py-2.5">Description</th>
            {showType && <th className="font-semibold px-3 py-2.5 w-28">Type</th>}
            <th className="font-semibold px-3 py-2.5 w-32">Date</th>
            <th className="font-semibold px-3 py-2.5 text-right w-32">Amount</th>
            {hasActions && <th className="px-5 py-2.5 w-24"><span className="sr-only">Actions</span></th>}
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {visible.map((t) => {
            const type = t.type || defaultType;
            const label = txnLabel(t);
            const income = type === "income";
            return (
              <tr key={t._id} className="group hover:bg-slate-50/70 transition-colors">
                <td className={`pl-4 pr-2 md:px-5 ${compact ? "py-2.5" : "py-3"}`}>
                  <div className="flex items-center gap-3 min-w-0">
                    <TxnIcon icon={t.icon} label={label} type={type} size={compact ? "sm" : "md"} />
                    <div className="min-w-0">
                      <p className="font-medium text-slate-900 truncate">{label}</p>
                      <p className="text-xs text-slate-500 truncate">
                        <span className="md:hidden">{formatDate(t.date)}{t.note ? " · " : ""}</span>
                        {t.note}
                      </p>
                    </div>
                  </div>
                </td>
                {showType && (
                  <td className="px-3 hidden md:table-cell">
                    <Badge tone={income ? "success" : "danger"}>{income ? "Income" : "Expense"}</Badge>
                  </td>
                )}
                <td className="px-3 hidden md:table-cell text-slate-600 whitespace-nowrap">{formatDate(t.date)}</td>
                <td className={`px-2 md:px-3 w-28 md:w-32 text-right whitespace-nowrap num font-semibold ${income ? "text-emerald-600" : "text-slate-900"}`}>
                  {income ? "+" : "−"}
                  {formatCurrency(t.amount)}
                </td>
                {hasActions && (
                  <td className="pr-2 md:pr-5 pl-0 w-[76px] md:w-24 text-right whitespace-nowrap">
                    <div className="inline-flex gap-0.5 md:opacity-0 md:group-hover:opacity-100 md:focus-within:opacity-100 transition-opacity">
                      {onEdit && (
                        <button onClick={() => onEdit({ ...t, type })} className="p-1.5 md:p-2 rounded-md text-slate-400 hover:text-brand-600 hover:bg-brand-50" aria-label={`Edit ${label}`}>
                          <LuPencil className="size-4" />
                        </button>
                      )}
                      {onDelete && (
                        <button onClick={() => onDelete({ ...t, type })} className="p-1.5 md:p-2 rounded-md text-slate-400 hover:text-rose-600 hover:bg-rose-50" aria-label={`Delete ${label}`}>
                          <LuTrash2 className="size-4" />
                        </button>
                      )}
                    </div>
                  </td>
                )}
              </tr>
            );
          })}
        </tbody>
      </table>

      {pages > 1 && (
        <div className="flex items-center justify-between gap-3 px-5 py-3 border-t border-line text-[13px] text-slate-500">
          <span>
            Showing <span className="num font-medium text-slate-700">{(page - 1) * pageSize + 1}–{Math.min(page * pageSize, rows.length)}</span> of{" "}
            <span className="num font-medium text-slate-700">{rows.length}</span>
          </span>
          <div className="flex items-center gap-1.5">
            <Button variant="secondary" size="icon-sm" icon={LuChevronLeft} onClick={() => setPage((p) => p - 1)} disabled={page === 1} aria-label="Previous page" />
            <span className="num px-2">
              {page} / {pages}
            </span>
            <Button variant="secondary" size="icon-sm" icon={LuChevronRight} onClick={() => setPage((p) => p + 1)} disabled={page === pages} aria-label="Next page" />
          </div>
        </div>
      )}
    </div>
  );
};

export default TransactionTable;
