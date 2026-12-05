import React from "react";
import CustomButton from "../../../ui/CustomButton";

export default function CakePurchaseSection({
  totalPrice,
  isAvailable,
  canPurchase = isAvailable,
  productStatus,
  onBackToCakes,
  onAddToCart,
}) {
  return (
    <>
      {/* total price */}
      <div className="flex items-center justify-between border-t border-gray-200 pt-4">
        <span className="text-lg font-medium">
          Total Price
        </span>

        <span className="text-2xl font-bold text-red-600">
          Rs. {totalPrice.toLocaleString("en-LK")}
        </span>
      </div>

      {/* unavailable product notice */}
      {!isAvailable && (
        <p className="text-sm text-gray-500">
          This cake is currently unavailable
          for ordering. Please browse our other
          available cakes.
        </p>
      )}

      {/* action buttons */}
      <div className="flex flex-col gap-3 sm:flex-row">
        <CustomButton
          variant="outlined"
          onClick={onBackToCakes}
        >
          Back to Cakes
        </CustomButton>

        <CustomButton
          variant="primary"
          onClick={onAddToCart}
          disabled={!isAvailable || !canPurchase}
        >
          {!isAvailable
            ? productStatus === "Out of Stock"
              ? "Out of Stock"
              : "Currently Unavailable"
            : !canPurchase
              ? "Insufficient Stock"
              : "Add to Cart"}
        </CustomButton>
      </div>
    </>
  );
}
