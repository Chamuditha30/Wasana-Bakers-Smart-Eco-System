import React from "react";
import { paymentMethods } from "../../../constants/orderConstants";

export default function PaymentMethodSection({
  paymentMethod,
  setPaymentMethod,
  error,
  disabledPaymentMethods = {},
  disabled = false,
}) {
  return (
    <section className="rounded-2xl border border-gray-200 bg-white p-6">
      {/* section heading */}
      <div className="mb-6 flex items-center gap-4">
        <span className="bg-primary flex h-8 w-8 items-center justify-center rounded-full font-bold text-white">
          2
        </span>

        <h2 className="text-secondary text-xl font-semibold">
          Payment Method
        </h2>
      </div>

      {/* payment options */}
      <div className="space-y-4">
        {paymentMethods.map((method) => {
          //check payment method availability
          const disabledReason =
            disabledPaymentMethods[method.value];

          const isDisabled =
            disabled || Boolean(disabledReason);

          return (
            <label
              key={method.value}
              className={`flex items-start gap-4 rounded-xl border p-4 transition-colors ${
                isDisabled
                  ? "cursor-not-allowed border-gray-200 bg-gray-50"
                  : paymentMethod === method.value
                    ? "cursor-pointer border-red-500 bg-red-50"
                    : "cursor-pointer border-gray-200 bg-white hover:border-red-300"
              }`}
            >
              <input
                type="radio"
                name="paymentMethod"
                value={method.value}
                checked={paymentMethod === method.value}
                disabled={isDisabled}
                onChange={(e) =>
                  setPaymentMethod(e.target.value)
                }
                className="accent-primary mt-1 size-5 shrink-0"
              />

              <div>
                <h3
                  className={`font-semibold ${
                    isDisabled
                      ? "text-gray-500"
                      : "text-secondary"
                  }`}
                >
                  {method.label}
                </h3>

                <p className="mt-1 text-sm text-gray-500">
                  {method.description}
                </p>

                {disabledReason && (
                  <p className="mt-2 text-sm font-medium text-orange-700">
                    {disabledReason}
                  </p>
                )}
              </div>
            </label>
          );
        })}
      </div>

      {/* validation error */}
      {error && (
        <p
          className="mt-3 text-sm text-red-600"
          role="alert"
        >
          {error}
        </p>
      )}
    </section>
  );
}
