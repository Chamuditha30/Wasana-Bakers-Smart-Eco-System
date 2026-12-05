import React from "react";
import {
  Dialog,
  DialogPanel,
  DialogTitle,
} from "@headlessui/react";
import { Trash2 } from "lucide-react";
import CustomButton from "../../../ui/CustomButton";
import {
  formatExpenseAmount,
  getExpenseCategoryLabel,
} from "../../../util/expenseUtils";

export default function DeleteExpenseModal({
  isOpen,
  onClose,
  onConfirm,
  expense,
  loading = false,
  error = "",
}) {
  //handle close
  const handleClose = () => {
    if (loading) return;

    onClose();
  };

  return (
    <Dialog
      open={isOpen}
      onClose={handleClose}
      className="relative z-50"
    >
      {/* backdrop */}
      <div
        className="fixed inset-0 bg-black/40"
        aria-hidden="true"
      />

      <div className="fixed inset-0 flex items-center justify-center overflow-y-auto p-4">
        <DialogPanel className="w-full max-w-sm rounded-xl bg-white p-5 shadow-xl">
          {/* confirmation heading */}
          <div className="mb-4 flex flex-col items-center gap-3 text-center">
            <div className="flex size-12 items-center justify-center rounded-full bg-red-100 text-red-600">
              <Trash2 size={24} />
            </div>

            <DialogTitle className="text-secondary text-xl font-semibold">
              Delete Expense?
            </DialogTitle>

            <p className="text-sm text-gray-500">
              Are you sure you want to delete this expense?
              This action cannot be undone.
            </p>
          </div>

          {/* selected expense */}
          {expense && (
            <div className="mb-4 space-y-1 rounded-lg bg-gray-50 p-3">
              <p className="text-secondary break-words font-medium">
                {expense.description}
              </p>

              <p className="text-sm text-gray-500">
                {getExpenseCategoryLabel(expense.category)}
              </p>

              <p className="text-secondary font-semibold">
                {formatExpenseAmount(expense.amount)}
              </p>
            </div>
          )}

          {/* deletion error */}
          {error && (
            <p
              role="alert"
              className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-600"
            >
              {error}
            </p>
          )}

          {/* actions */}
          <div className="flex gap-2">
            <CustomButton
              onClick={onConfirm}
              disabled={loading || !expense}
            >
              {loading ? "Deleting..." : "Delete Expense"}
            </CustomButton>

            <CustomButton
              variant="outlined"
              onClick={handleClose}
              disabled={loading}
            >
              Cancel
            </CustomButton>
          </div>
        </DialogPanel>
      </div>
    </Dialog>
  );
}
