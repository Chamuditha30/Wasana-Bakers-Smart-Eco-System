import React from "react";
import { Link } from "react-router-dom";
import {
  getOrderStatusStyle,
  getPaymentStatusStyle,
  formatPickupSlot,
} from "../../../util/orderUtils";
import {
  formatDashboardAmount,
} from "../../../util/dashboardUtils";

export default function DashboardRecentOrders({
  orders = [],
}) {
  return (
    <div className="border-border overflow-hidden rounded-xl border bg-white shadow-sm">
      {/* section heading */}
      <div className="flex items-center justify-between border-b border-gray-100 p-4">
        <h2 className="text-secondary font-semibold">
          Recent Orders
        </h2>

        <Link
          to="/orders"
          className="text-primary text-sm font-medium hover:underline"
        >
          View All
        </Link>
      </div>

      {/* empty state */}
      {orders.length === 0 ? (
        <p className="text-muted p-6 text-center text-sm">
          No recent orders found.
        </p>
      ) : (
        <div className="divide-y divide-gray-100">
          {orders.map((order) => (
            <div
              key={order._id}
              className="flex flex-wrap items-center justify-between gap-3 p-4"
            >
              {/* order details */}
              <div className="min-w-0 flex-1">
                <div className="mb-1 flex flex-wrap items-center gap-2">
                  <p className="text-primary text-sm font-semibold">
                    {order.orderRef}
                  </p>

                  <span
                    className={`rounded-full px-2 py-1 text-xs font-medium capitalize ${getOrderStatusStyle(
                      order.orderStatus,
                    )}`}
                  >
                    {order.orderStatus === "pending"
                      ? "Waiting Payment"
                      : order.orderStatus}
                  </span>
                </div>

                <p className="text-muted text-xs">
                  {order.customer?.name ||
                    (order.source === "pos"
                      ? "Walk-in Customer"
                      : "Customer")}
                </p>

                <p className="text-muted mt-1 text-xs">
                  {order.source === "pos"
                    ? "POS Sale"
                    : formatPickupSlot(order.pickupSlot)}
                </p>
              </div>

              {/* amount and payment status */}
              <div className="flex shrink-0 flex-col items-end gap-1">
                <p className="text-secondary text-sm font-semibold">
                  {formatDashboardAmount(order.totalAmount)}
                </p>

                <span
                  className={`rounded-full px-2 py-1 text-xs font-medium capitalize ${getPaymentStatusStyle(
                    order.paymentStatus,
                  )}`}
                >
                  {order.paymentStatus || "Unknown"}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
