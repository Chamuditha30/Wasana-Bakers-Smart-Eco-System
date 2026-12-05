import React from "react";

export default function CakeQuantitySection({
  quantity,
  setQuantity,
  maxQuantity = Infinity,
  disabled = false,
}) {
  return (
    <div>
      <h3 className="mb-3 font-semibold">
        Quantity
      </h3>

      <div className="flex items-center gap-4">
        {/* decrease quantity */}
        <button
          type="button"
          onClick={() =>
            setQuantity((prev) => Math.max(1, prev - 1))
          }
          disabled={disabled || quantity <= 1}
          className="rounded-lg border border-gray-300 px-4 py-2 disabled:cursor-not-allowed disabled:opacity-40"
        >
          −
        </button>

        <span className="text-lg font-semibold">
          {quantity}
        </span>

        {/* increase quantity */}
        <button
          type="button"
          onClick={() =>
            setQuantity((prev) =>
              Math.min(maxQuantity, prev + 1),
            )
          }
          disabled={
            disabled ||
            quantity >= maxQuantity
          }
          className="rounded-lg border border-gray-300 px-4 py-2 disabled:cursor-not-allowed disabled:opacity-40"
        >
          +
        </button>
      </div>

      {/* maximum quantity notice */}
      {!disabled &&
        Number.isFinite(maxQuantity) &&
        maxQuantity > 0 && (
          <p className="text-tertiary mt-2 text-xs">
            Maximum available quantity: {maxQuantity}
          </p>
        )}
    </div>
  );
}
