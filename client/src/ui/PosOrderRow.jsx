import React from "react";

import {
  getOrderStatusStyle,
  getPaymentStatusStyle,
  formatOrderItems,
  formatPickupSlot,
  getNextOrderStatus,
} from "../util/orderUtils";

import { nextOrderStatusLabels } from "../constants/orderConstants";
import CustomButton from "./CustomButton";

export default function PosOrderRow({ order, onUpdate, onCancel, isUpdating }) {
  // get next status
  const nextStatus = getNextOrderStatus(order.orderStatus);

  // check cancellation
  const canCancel = !["completed", "cancelled"].includes(order.orderStatus);

  return (
    <div className="grid grid-cols-2 gap-3 rounded-xl border border-gray-100 bg-white p-4 shadow-sm md:grid-cols-[1fr_1fr_1.5fr_1.3fr_0.9fr_0.9fr_1.8fr] md:items-center md:rounded-none md:border-0 md:border-b md:shadow-none">
      {/* order reference */}
      <div>
        <p className="text-secondary text-sm font-semibold">{order.orderRef}</p>

        <p className="text-xs text-gray-500 capitalize">{order.source}</p>
      </div>

      {/* customer */}
      <div>
        <p className="mb-1 text-xs text-gray-400 md:hidden">Customer</p>

        <p className="text-secondary text-sm font-medium">
          {order.customer?.name || "N/A"}
        </p>

        <p className="text-xs text-gray-500">
          {order.customer?.phone || "N/A"}
        </p>
      </div>

      {/* order items */}
      <div className="col-span-2 md:col-span-1">
        <p className="mb-1 text-xs text-gray-400 md:hidden">Order Items</p>

        <p className="text-secondary text-sm">
          {formatOrderItems(order.items) || "No items"}
        </p>
      </div>

      {/* pickup slot */}
      <div className="col-span-2 md:col-span-1">
        <p className="mb-1 text-xs text-gray-400 md:hidden">Pickup Slot</p>

        <p className="text-secondary text-sm">
          {formatPickupSlot(order.pickupSlot)}
        </p>
      </div>

      {/* payment status */}
      <div>
        <p className="mb-1 text-xs text-gray-400 md:hidden">Payment</p>

        <span
          className={`rounded-full px-2 py-1 text-xs font-medium capitalize ${getPaymentStatusStyle(order.paymentStatus)}`}
        >
          {order.paymentStatus || "N/A"}
        </span>
      </div>

      {/* order status */}
      <div>
        <p className="mb-1 text-xs text-gray-400 md:hidden">Order Status</p>

        <span
          className={`rounded-full px-2 py-1 text-xs font-medium capitalize ${getOrderStatusStyle(order.orderStatus)}`}
        >
          {order.orderStatus}
        </span>
      </div>

      {/* actions */}
      <div className="col-span-2 flex flex-row gap-2 border-t border-gray-100 pt-3 md:col-span-1 md:border-0 md:pt-0">
        <div className="w-full">
          {nextStatus ? (
            <CustomButton
              onClick={() => onUpdate(order)}
              disabled={isUpdating}
              size="sm"
              className="w-32 shrink-0 whitespace-nowrap"
            >
              {isUpdating
                ? "Updating..."
                : nextOrderStatusLabels[order.orderStatus]}
            </CustomButton>
          ) : (
            <CustomButton
              disabled
              variant="secondary"
              size="sm"
              className="w-32 shrink-0 whitespace-nowrap"
            >
              {order.orderStatus === "pending"
                ? "Awaiting Payment"
                : "Completed"}
            </CustomButton>
          )}
        </div>

        <div>
          {" "}
          <CustomButton
            onClick={() => onCancel(order)}
            disabled={!canCancel || isUpdating}
            variant="outlined"
            size="sm"
            className="w-20 shrink-0 whitespace-nowrap"
          >
            Cancel
          </CustomButton>
        </div>
      </div>
    </div>
  );
}
