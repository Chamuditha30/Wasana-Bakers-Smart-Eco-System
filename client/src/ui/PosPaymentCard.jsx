import React from "react";
import { Check, X } from "lucide-react";
import CustomButton from "./CustomButton";
import { getPaymentStatusStyles } from "../util/paymentUtils";

export default function PosPaymentCard({
  payment,
  onConfirm,
  onReject,
  isUpdating,
}) {
  const order = payment.order;

  //get payment status
  const status = payment.paymentStatus || payment.status;

  return (
    <div className="border-border rounded-xl border bg-white p-3 shadow-sm md:p-4">
      {/* payment information */}
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        {/* order and customer */}
        <div className="min-w-0 flex-1">
          <p className="text-secondary truncate text-sm font-semibold md:text-base">
            {order?.orderRef || "Unknown Order"}
          </p>

          <p className="text-secondary mt-1 text-sm">
            {order?.customer?.name || "Walking Customer"}
          </p>

          <p className="mt-1 text-xs text-gray-500">
            {order?.customer?.phone || ""}
          </p>
        </div>

        {/* amount and status */}
        <div className="flex items-center justify-between gap-3 md:min-w-40 md:flex-col md:items-start">
          <p className="text-secondary text-base font-bold">
            Rs.{" "}
            {Number(payment.amount || 0).toLocaleString("en-LK", {
              minimumFractionDigits: 2,
            })}
          </p>

          <span
            className={`rounded-full px-3 py-1 text-xs font-medium capitalize ${getPaymentStatusStyles(status)}`}
          >
            {status}
          </span>
        </div>

        {/* payment actions */}
        {status === "pending" && (
          <div className="flex gap-2 md:min-w-48 md:justify-end">
            <CustomButton onClick={onConfirm} disabled={isUpdating}>
              <Check size={16} />
              <span>Confirm</span>
            </CustomButton>

            <button
              type="button"
              onClick={onReject}
              disabled={isUpdating}
              className="flex items-center justify-center gap-1 rounded-lg border border-red-200 px-3 py-2 text-sm font-medium text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <X size={16} />
              Reject
            </button>
          </div>
        )}

        {status !== "pending" && (
          <div className="hidden text-xs text-gray-400 md:block md:min-w-48 md:text-right">
            No actions available
          </div>
        )}
      </div>
    </div>
  );
}
