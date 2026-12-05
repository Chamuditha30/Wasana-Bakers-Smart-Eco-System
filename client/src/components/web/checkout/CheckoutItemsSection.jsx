import React from "react";
import { ShoppingBag } from "lucide-react";
import CartItem from "../cart/CartItem";

export default function CheckoutItemsSection({
  cartItems,
  updateQuantity,
  updateWeight,
  removeItem,
  payOnPickupError,
  disabled = false,
}) {
  return (
    <section className="rounded-2xl border border-gray-200 bg-white p-6">
      {/* section heading */}
      <div className="mb-5 flex items-center gap-3">
        <ShoppingBag className="text-primary h-6 w-6" />

        <h2 className="text-secondary text-xl font-semibold">
          Your Order Items
        </h2>
      </div>

      <p className="text-tertiary mb-4 text-sm">
        Review and adjust your items before placing your order.
      </p>

      {/* cart items */}
      <div className="space-y-3">
        {cartItems.length === 0 ? (
          <p className="py-4 text-center text-sm text-gray-500">
            Your cart is empty.
          </p>
        ) : (
          cartItems.map((item, index) => (
            <CartItem
              key={index}
              item={item}
              index={index}
              updateQuantity={updateQuantity}
              updateWeight={updateWeight}
              removeItem={removeItem}
              disabled={disabled}
            />
          ))
        )}
      </div>

      {/* payment restriction notice */}
      {payOnPickupError && (
        <div className="mt-4 rounded-lg border border-orange-200 bg-orange-50 p-4">
          <p className="font-semibold text-orange-700">
            Pay on Pickup Restriction
          </p>

          <p className="mt-1 text-sm text-orange-700">
            {payOnPickupError}
          </p>

          <p className="mt-2 text-sm text-orange-600">
            Adjust your cake quantity or weight above,
            or select Bank Transfer.
          </p>
        </div>
      )}
    </section>
  );
}
