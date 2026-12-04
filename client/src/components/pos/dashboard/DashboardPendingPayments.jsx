import React from "react";
import { Link } from "react-router-dom";
import {
  CreditCard,
  CheckCircle,
} from "lucide-react";
import {
  formatDashboardAmount,
} from "../../../util/dashboardUtils";

export default function DashboardPendingPayments({
  payments = [],
  total = 0,
}) {
  return (
    <div className="border-border overflow-hidden rounded-xl border bg-white shadow-sm">
      {/* section heading */}
      <div className="flex items-center justify-between gap-2 border-b border-gray-100 p-4">
        <div className="flex items-center gap-2">
          <CreditCard
            size={18}
            className="text-secondary"
          />

          <h2 className="text-secondary font-semibold">
            Pending Payments ({total})
          </h2>
        </div>

        <Link
          to="/payments"
          className="text-primary text-sm font-medium hover:underline"
        >
          Review
        </Link>
      </div>

      {/* empty state */}
      {payments.length === 0 ? (
        <div className="flex items-center justify-center gap-2 p-5 text-sm text-green-700">
          <CheckCircle size={18} />

          <p>No pending payments.</p>
        </div>
      ) : (
        <div className="divide-y divide-gray-100">
          {payments.map((payment) => (
            <div
              key={payment._id}
              className="flex items-center justify-between gap-3 px-4 py-3"
            >
              {/* payment reference */}
              <div className="min-w-0">
                <p className="text-primary text-sm font-semibold">
                  {payment.order?.orderRef ||
                    "Unknown Order"}
                </p>

                <p className="text-muted mt-1 text-xs">
                  {payment.order?.paymentMethod ===
                  "bank_transfer"
                    ? "Bank Transfer"
                    : payment.order?.paymentMethod ===
                        "pay_on_pickup"
                      ? "Pay on Pickup"
                      : "Payment"}
                </p>
              </div>

              {/* payment amount */}
              <p className="text-secondary shrink-0 text-sm font-semibold">
                {formatDashboardAmount(payment.amount)}
              </p>
            </div>
          ))}
        </div>
      )}

      {/* additional pending payments */}
      {total > payments.length && (
        <div className="border-t border-gray-100 p-3 text-center">
          <Link
            to="/payments"
            className="text-primary text-xs font-medium hover:underline"
          >
            View all {total} pending payments
          </Link>
        </div>
      )}
    </div>
  );
}
