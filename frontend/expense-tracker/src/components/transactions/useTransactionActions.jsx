import { useCallback, useState } from "react";
import toast from "react-hot-toast";
import ConfirmDialog from "../ui/ConfirmDialog";
import TransactionFormModal from "./TransactionFormModal";
import axiosInstance, { getErrorMessage } from "../../utils/axiosInstance";
import { TXN_API } from "../../utils/apiPaths";
import { formatCurrency, txnLabel } from "../../utils/helper";
import { useQuickAdd } from "../../context/quickAddContext";

/**
 * Edit + delete flows for transaction rows. Returns handlers and the dialogs to render.
 * Rows must carry `type` ("income" | "expense") unless `defaultType` is given.
 */
export const useTransactionActions = ({ defaultType, suggestions } = {}) => {
  const { notifyChange } = useQuickAdd();
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [busy, setBusy] = useState(false);

  const typeOf = useCallback((t) => t?.type || defaultType, [defaultType]);

  const confirmDelete = async () => {
    const type = typeOf(deleting);
    setBusy(true);
    try {
      await axiosInstance.delete(TXN_API[type].remove(deleting._id));
      toast.success("Transaction deleted");
      setDeleting(null);
      notifyChange();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const dialogs = (
    <>
      <TransactionFormModal
        isOpen={!!editing}
        onClose={() => setEditing(null)}
        type={typeOf(editing) || "expense"}
        transaction={editing}
        suggestions={suggestions}
        onSaved={notifyChange}
      />
      <ConfirmDialog
        isOpen={!!deleting}
        onClose={() => !busy && setDeleting(null)}
        onConfirm={confirmDelete}
        loading={busy}
        title="Delete transaction"
        message={
          deleting ? (
            <>
              Delete <span className="font-semibold text-slate-900">{txnLabel(deleting)}</span> of{" "}
              <span className="font-semibold text-slate-900">{formatCurrency(deleting.amount)}</span>? This can’t be undone.
            </>
          ) : null
        }
      />
    </>
  );

  return { onEdit: setEditing, onDelete: setDeleting, dialogs };
};
