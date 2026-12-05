import React from "react";
import { Pencil, Trash2 } from "lucide-react";
import {
  formatExpenseAmount,
  formatExpenseDate,
  getExpenseCategoryLabel,
} from "../util/expenseUtils";
import { expenseCategoryStyles } from "../constants/expenseConstants";

export default function PosExpenseRow({
  expense,
  onEdit,
  onDelete,
  canDelete = false,
  isUpdating = false,
}) {
  return (
    <div className="grid grid-cols-2 gap-3 rounded-xl border border-gray-100 bg-white p-4 shadow-sm md:grid-cols-[1fr_1.2fr_2fr_1.2fr_0.8fr] md:items-center md:rounded-none md:border-0 md:border-b md:shadow-none">
      {/* expense date */}
      <div>
        <p className="mb-1 text-xs text-gray-400 md:hidden">
          Date
        </p>

        <p className="text-secondary text-sm">
          {formatExpenseDate(expense.date)}
        </p>
      </div>

      {/* expense category */}
      <div>
        <p className="mb-1 text-xs text-gray-400 md:hidden">
          Category
        </p>

        <span
          className={`inline-block rounded-full px-3 py-1 text-xs font-medium ${
            expenseCategoryStyles[expense.category] ||
            "bg-gray-100 text-gray-600"
          }`}
        >
          {getExpenseCategoryLabel(expense.category)}
        </span>
      </div>

      {/* expense description */}
      <div className="col-span-2 min-w-0 md:col-span-1">
        <p className="mb-1 text-xs text-gray-400 md:hidden">
          Description
        </p>

        <p className="text-secondary text-sm break-words">
          {expense.description}
        </p>
      </div>

      {/* expense amount */}
      <div>
        <p className="mb-1 text-xs text-gray-400 md:hidden">
          Amount
        </p>

        <p className="text-secondary text-sm font-semibold">
          {formatExpenseAmount(expense.amount)}
        </p>
      </div>

      {/* expense actions */}
      <div className="flex items-center justify-end gap-2">
        {/* edit expense */}
        <button
          type="button"
          onClick={() => onEdit(expense)}
          disabled={isUpdating}
          title="Edit expense"
          aria-label="Edit expense"
          className="text-secondary cursor-pointer rounded-lg p-2 transition-colors hover:bg-gray-100 disabled:opacity-50"
        >
          <Pencil size={17} />
        </button>

        {/* admin-only delete */}
        {canDelete && (
          <button
            type="button"
            onClick={() => onDelete(expense)}
            disabled={isUpdating}
            title="Delete expense"
            aria-label="Delete expense"
            className="text-primary cursor-pointer rounded-lg p-2 transition-colors hover:bg-red-50 disabled:opacity-50"
          >
            <Trash2 size={17} />
          </button>
        )}
      </div>
    </div>
  );
}
