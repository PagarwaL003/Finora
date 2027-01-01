import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import Modal from "../ui/Modal";
import Button from "../ui/Button";
import SegmentedControl from "../ui/SegmentedControl";
import TransactionForm from "./TransactionForm";
import axiosInstance, { getErrorMessage } from "../../utils/axiosInstance";
import { TXN_API } from "../../utils/apiPaths";
import { TXN_META } from "../../utils/data";

/**
 * Handles create + edit for income/expense, including the API call.
 * Pass `transaction` to edit; `allowTypeSwitch` lets users flip income/expense when creating.
 */
const TransactionFormModal = ({ isOpen, onClose, type: initialType = "expense", transaction, allowTypeSwitch = false, suggestions, onSaved }) => {
  const [type, setType] = useState(initialType);
  const [saving, setSaving] = useState(false);
  const isEdit = !!transaction;

  useEffect(() => {
    if (isOpen) setType(initialType);
  }, [isOpen, initialType]);

  const meta = TXN_META[type];
  const formId = `txn-form-${type}`;

  const handleSubmit = async (payload) => {
    setSaving(true);
    try {
      const api = TXN_API[type];
      const res = isEdit
        ? await axiosInstance.put(api.update(transaction._id), payload)
        : await axiosInstance.post(api.add, payload);
      toast.success(isEdit ? `${meta.label} updated` : `${meta.label} added`);
      onSaved?.(res.data, type);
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
      onClose={saving ? undefined : onClose}
      title={isEdit ? `Edit ${meta.singular}` : `Add ${meta.singular}`}
      description={isEdit ? "Update the details of this transaction." : `Record a new ${meta.singular} transaction.`}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={saving}>
            Cancel
          </Button>
          <Button type="submit" form={formId} loading={saving} variant={type === "income" ? "success" : "primary"}>
            {isEdit ? "Save changes" : `Add ${meta.singular}`}
          </Button>
        </>
      }
    >
      {allowTypeSwitch && !isEdit && (
        <div className="mb-5">
          <SegmentedControl
            value={type}
            onChange={setType}
            options={[
              { value: "expense", label: "Expense" },
              { value: "income", label: "Income" },
            ]}
          />
        </div>
      )}
      {/* key remounts the form when switching type or target */}
      <TransactionForm key={`${type}-${transaction?._id || "new"}`} formId={formId} type={type} transaction={transaction} suggestions={suggestions} onSubmit={handleSubmit} />
    </Modal>
  );
};

export default TransactionFormModal;
