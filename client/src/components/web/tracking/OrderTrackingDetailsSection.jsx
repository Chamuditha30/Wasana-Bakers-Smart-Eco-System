import React from "react";
import OrderStatusTimeline from "./OrderStatusSection";
import OrderItemsSection from "../order/OrderItemsSection";

export default function OrderTrackingDetailsSection({ order }) {
  //initialize order status styles
  const orderStatusStyles = {
    pending: "bg-orange-50 text-orange-700",
    confirmed: "bg-blue-50 text-blue-700",
    preparing: "bg-yellow-50 text-yellow-700",
    ready: "bg-green-50 text-green-700",
    completed: "bg-green-50 text-green-700",
    cancelled: "bg-red-50 text-red-700",
  };

  //initialize payment status styles
  const paymentStatusStyles = {
    Pending: "bg-orange-50 text-orange-700",
    Confirmed: "bg-green-50 text-green-700",
    Rejected: "bg-red-50 text-red-700",
  };

  return (
    <div className="space-y-5">
      <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white">
        {/* reference and status */}

        {/* reference and status */}
        <div className="bg-secondary flex flex-wrap items-center justify-between gap-4 p-5 text-white">
          <div className="min-w-0 flex-1">
            <p className="mb-2 text-xs opacity-80">Order Reference</p>

            <h2 className="text-lg font-bold break-all md:text-xl">
              {order.reference}
            </h2>
          </div>

          <span
            className={`shrink-0 rounded-full px-3 py-1 text-xs font-medium ${
              orderStatusStyles[order.orderStatus] || "bg-gray-50 text-gray-700"
            }`}
          >
            {order.status}
          </span>
        </div>

        <div className="space-y-5 p-5">
          {/* order information */}
          <div className="grid grid-cols-2 gap-5 text-sm">
            <div>
              <p className="text-gray-500">Customer</p>
              <p className="font-medium">{order.customerName}</p>
            </div>

            <div>
              <p className="text-gray-500">Pickup Date</p>
              <p className="font-medium">{order.pickupDate}</p>
            </div>

            <div>
              <p className="text-gray-500">Pickup Time</p>
              <p className="font-medium">{order.pickupTime}</p>
            </div>

            <div>
              <p className="text-gray-500">Total Amount</p>
              <p className="font-medium">Rs. {order.total.toLocaleString()}</p>
            </div>

            <div>
              <p className="text-gray-500">Payment Method</p>

              <p className="font-medium">
                {order.paymentMethod === "bank_transfer"
                  ? "Bank Transfer"
                  : order.paymentMethod === "pay_on_pickup"
                    ? "Pay on Pickup"
                    : order.paymentMethod || "Unknown"}
              </p>
            </div>

            <div>
              <p className="mb-1 text-gray-500">Payment Status</p>

              <span
                className={`rounded-full px-3 py-1 text-xs font-medium ${
                  paymentStatusStyles[order.paymentStatus] ||
                  "bg-gray-50 text-gray-700"
                }`}
              >
                {order.paymentStatus}
              </span>
            </div>
          </div>

          {/* order progress */}
          {order.orderStatus === "cancelled" ? (
            <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-600">
              This order has been cancelled.
            </div>
          ) : (
            <OrderStatusTimeline currentStatus={order.orderStatus} />
          )}
        </div>
      </section>

      {/* ordered products */}
      <OrderItemsSection items={order.items || []} />
    </div>
  );
}
