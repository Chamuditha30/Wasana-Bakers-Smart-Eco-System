
import React from "react";
import { paymentMethods } from "../../../constants/orderConstants";

export default function PaymentMethodSection({
  paymentMethod,
  setPaymentMethod,
  error,
}) {
  return (
    <section className="rounded-2xl border border-gray-200 bg-white p-6">
      {/* section heading */}
      <div className="mb-6 flex flex-row items-center space-x-4">
        <span className="bg-primary flex h-8 w-8 items-center justify-center rounded-full font-bold text-white">
          2
        </span>

        <h2 className="text-secondary text-xl font-semibold">
          Payment Method
        </h2>
      </div>

      {/* payment options */}
      <div className="space-y-4">
        {paymentMethods.map((method) => (
          <label
            key={method.value}
            className={`flex cursor-pointer items-center gap-4 rounded-xl border p-4 transition-colors ${
              paymentMethod === method.value
                ? "border-red-500 bg-red-50"
                : error
                  ? "border-red-500 bg-white"
                  : "border-gray-200 bg-white"
            }`}
          >
            <input
              type="radio"
              name="paymentMethod"
              value={method.value}
              checked={paymentMethod === method.value}
              onChange={(e) => setPaymentMethod(e.target.value)}
              className="accent-primary mt-1 size-5"
            />

            <div>
              <h3 className="text-secondary font-semibold">
                {method.label}
              </h3>

              <p className="mt-1 text-sm text-gray-500">
                {method.description}
              </p>
            </div>
          </label>
        ))}
      </div>

      {/* validation error */}
      {error && (
        <p className="mt-2 text-sm text-red-600" role="alert">
          {error}
        </p>
      )}
    </section>
  );
}
