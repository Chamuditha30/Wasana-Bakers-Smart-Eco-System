import React from "react";
import PosExpenseRow from "../../../ui/PosExpenseRow";
import LoadingSkeleton from "../../../ui/LoadingSkeleton";
import EmptyState from "../../../ui/EmptyState";

export default function ExpenseTable({
  expenses = [],
  loading,
  onAddExpense,
  onEdit,
  onDelete,
  canDelete,
  updatingExpenseId,
}) {
  //handle loading state
  if (loading) {
    return <LoadingSkeleton type="lines" count={6} />;
  }

  //handle empty state
  if (expenses.length === 0) {
    return (
      <EmptyState
        message="No expenses found."
        actionLabel="Add Expense"
        onAction={onAddExpense}
      />
    );
  }

  return (
    <div className="space-y-3">
      {/* expense table */}
      <div className="overflow-hidden rounded-xl border border-gray-100 bg-white">
        {/* desktop column headings */}
        <div className="hidden grid-cols-[1fr_1.2fr_2fr_1.2fr_0.8fr] gap-3 border-b border-gray-100 bg-gray-50 px-4 py-4 text-xs font-semibold text-gray-500 md:grid">
          <p>Date</p>
          <p>Category</p>
          <p>Description</p>
          <p>Amount</p>
          <p className="text-right">Actions</p>
        </div>

        {/* expense records */}
        {expenses.map((expense) => (
          <PosExpenseRow
            key={expense._id}
            expense={expense}
            onEdit={onEdit}
            onDelete={onDelete}
            canDelete={canDelete}
            isUpdating={updatingExpenseId === expense._id}
          />
        ))}
      </div>

      {/* record count */}
      <p className="text-muted text-sm">
        Showing {expenses.length} expense{" "}
        {expenses.length === 1 ? "record" : "records"}
      </p>
    </div>
  );
}
