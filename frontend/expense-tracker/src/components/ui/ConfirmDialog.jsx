import { LuTriangleAlert } from "react-icons/lu";
import Modal from "./Modal";
import Button from "./Button";

const ConfirmDialog = ({ isOpen, onClose, onConfirm, title = "Are you sure?", message, confirmLabel = "Delete", loading }) => (
  <Modal
    isOpen={isOpen}
    onClose={onClose}
    title={title}
    size="sm"
    footer={
      <>
        <Button variant="secondary" onClick={onClose} disabled={loading}>
          Cancel
        </Button>
        <Button variant="danger" onClick={onConfirm} loading={loading}>
          {confirmLabel}
        </Button>
      </>
    }
  >
    <div className="flex gap-4">
      <div className="size-10 shrink-0 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center">
        <LuTriangleAlert className="size-5" />
      </div>
      <p className="text-sm text-slate-600 leading-relaxed pt-1">{message}</p>
    </div>
  </Modal>
);

export default ConfirmDialog;
