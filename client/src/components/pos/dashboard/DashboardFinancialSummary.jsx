import React from "react";
import { Link } from "react-router-dom";
import {
  formatDashboardAmount,
  calculateFinancialPercentages,
} from "../../../util/dashboardUtils";

export default function DashboardFinancialSummary({
  revenue = 0,
  expenses = 0,
  netAmount = 0,
}) {
  //calculate financial comparison
  const {
    revenuePercentage,
    expensePercentage,
  } = calculateFinancialPercentages(
    revenue,
    expenses,
  );

  return (
    <div className="border-border rounded-xl border bg-white p-4 shadow-sm">
      {/* section heading */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-secondary font-semibold">
          Today's Financial Overview
        </h2>

        <Link
          to="/expenses"
          className="text-primary text-sm font-medium hover:underline"
        >
          View Expenses
        </Link>
      </div>

      {/* financial amounts */}
      <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
        {/* revenue */}
        <div className="rounded-lg bg-green-50 p-3">
          <p className="text-sm font-medium text-green-700">
            Revenue
          </p>

          <p className="mt-1 break-words text-lg font-bold text-green-700">
            {formatDashboardAmount(revenue)}
          </p>
        </div>

        {/* expenses */}
        <div className="rounded-lg bg-red-50 p-3">
          <p className="text-sm font-medium text-red-700">
            Expenses
          </p>

          <p className="mt-1 break-words text-lg font-bold text-red-700">
            {formatDashboardAmount(expenses)}
          </p>
        </div>

        {/* net amount */}
        <div className="rounded-lg bg-stone-100 p-3">
          <p className="text-muted text-sm font-medium">
            Net Amount
          </p>

          <p
            className={`mt-1 break-words text-lg font-bold ${
              netAmount < 0
                ? "text-red-700"
                : "text-secondary"
            }`}
          >
            {formatDashboardAmount(netAmount)}
          </p>
        </div>
      </div>

      {/* financial comparison bars */}
      <div className="space-y-4">
        {/* revenue bar */}
        <div>
          <div className="mb-2 flex items-center justify-between gap-2 text-sm">
            <span className="text-muted">Revenue</span>

            <span className="text-secondary font-medium">
              {formatDashboardAmount(revenue)}
            </span>
          </div>

          <div className="h-3 overflow-hidden rounded-full bg-gray-100">
            <div
              className="bg-secondary h-full rounded-full transition-all duration-500"
              style={{
                width: `${revenuePercentage}%`,
              }}
            />
          </div>
        </div>

        {/* expense bar */}
        <div>
          <div className="mb-2 flex items-center justify-between gap-2 text-sm">
            <span className="text-muted">Expenses</span>

            <span className="text-secondary font-medium">
              {formatDashboardAmount(expenses)}
            </span>
          </div>

          <div className="h-3 overflow-hidden rounded-full bg-gray-100">
            <div
              className="bg-primary h-full rounded-full transition-all duration-500"
              style={{
                width: `${expensePercentage}%`,
              }}
            />
          </div>
        </div>
      </div>

      {/* financial clarification */}
      <p className="text-muted mt-4 text-xs">
        Net amount represents confirmed revenue minus
        recorded expenses.
      </p>
    </div>
  );
}
