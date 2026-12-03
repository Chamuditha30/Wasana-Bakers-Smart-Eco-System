import React from "react";
import { ShoppingBag } from "lucide-react";

export default function OrderItemsSection({ items }) {
  return (
    <section className="rounded-2xl border border-gray-200 bg-white p-5">
      {/* heading */}
      <h2 className="text-secondary mb-4 flex items-center gap-2 text-lg font-semibold">
        <ShoppingBag className="text-primary h-5 w-5" />
        Order Items
      </h2>

      {/* order items */}
      <div className="divide-y divide-gray-200">
        {items.map((item, index) => (
          <div
            key={item._id || index}
            className="flex justify-between gap-4 py-4"
          >
            <div>
              <p className="text-secondary font-medium">
                {item.productName}
              </p>

              {item.pricingType === "by_weight" && (
                <p className="text-sm text-gray-500">
                  Weight: {item.weight} kg
                </p>
              )}

              <p className="text-sm text-gray-500">
                Quantity: {item.quantity}
              </p>

              {item.message && (
                <p className="mt-1 text-sm text-gray-500">
                  Message: {item.message}
                </p>
              )}
            </div>

            <p className="font-medium whitespace-nowrap">
              Rs. {item.lineTotal.toLocaleString()}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
