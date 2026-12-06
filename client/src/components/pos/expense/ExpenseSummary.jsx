import React from "react";
import {
  calculateTotalExpenses,
  calculateCategoryExpenses,
  formatExpenseAmount,
} from "../../../util/expenseUtils";
import { expenseCategoryStyles } from "../../../constants/expenseConstants";

export default function ExpenseSummary({ expenses = [] }) {
  //calculate total expenses
  const totalExpenses = calculateTotalExpenses(expenses);

  //calculate category-wise expenses
  const categoryExpenses = calculateCategoryExpenses(expenses);

  return (
    <div className="border-border mb-4 rounded-xl border bg-white p-3 shadow-sm md:p-4">
      {/* total expense heading */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-secondary font-semibold">
            Total Expenses
          </h2>

          <p className="text-muted text-xs">
            Based on selected filters
          </p>
        </div>

        <p className="text-secondary text-xl font-bold md:text-2xl">
          {formatExpenseAmount(totalExpenses)}
        </p>
      </div>

      {/* category-wise expenses */}
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-6">
        {categoryExpenses.map((category) => (
          <div
            key={category.value}
            className={`flex flex-col items-center justify-center gap-1 rounded-lg p-3 text-center ${
              expenseCategoryStyles[category.value] ||
              "bg-gray-100 text-gray-600"
            }`}
          >
            <p className="text-xs font-medium">
              {category.label}
            </p>

            <p className="text-secondary text-sm font-semibold">
              {formatExpenseAmount(category.total)}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
