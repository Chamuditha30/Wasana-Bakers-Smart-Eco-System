import React, { useState } from "react";
import Carousel from "./Carousel";
import CustomButton from "./CustomButton";
import CustomInput from "./CustomInput";
import {
  getSellableStock,
  getRequiredStock,
} from "../util/productUtils";
import {
  formatInventoryAmount,
} from "../util/inventoryUtils";

export default function SaleCakeCard({
  product,
  onAdd,
  cartRequiredStock = 0,
}) {
  //check pricing type
  const isByWeight =
    product.pricingType === "by_weight";

  //initialize input
  const [amount, setAmount] = useState("1");

  //get unit price
  const unitPrice = isByWeight
    ? product.pricePerKg
    : product.price;

  //get product status
  const status = product.status;

  //calculate remaining stock after current cart
  const remainingStock = Math.max(
    0,
    getSellableStock(product) - cartRequiredStock,
  );

  //check whether product can be sold
  //POS minimum weight is 100 grams
  const minimumStock = isByWeight ? 100 : 1;

  const isOrderable =
    product.isAvailable === true &&
    remainingStock >= minimumStock;

  //calculate maximum input value
  const maximumAmount = isByWeight
    ? remainingStock / 1000
    : remainingStock;

  //calculate required stock
  const requiredStock = getRequiredStock(
    product.pricingType,
    isByWeight ? 1 : Number(amount),
    isByWeight ? Number(amount) : undefined,
  );

  //validate selected amount
  const numericAmount = Number(amount);

  const isValidAmount =
    Number.isFinite(requiredStock) &&
    requiredStock >= minimumStock &&
    requiredStock <= remainingStock &&
    (!isByWeight ||
      Math.abs(
        numericAmount * 10 -
          Math.round(numericAmount * 10),
      ) < 0.000001);

  //calculate line total
  const lineTotal =
    unitPrice *
    (Number.isFinite(numericAmount)
      ? Math.max(0, numericAmount)
      : 0);

  //add product
  const handleAdd = () => {
    if (!isOrderable || !isValidAmount) return;

    const added = onAdd(amount);

    if (added !== false) {
      setAmount("1");
    }
  };

  return (
    <div className="group relative flex h-full cursor-pointer flex-col overflow-hidden rounded-xl bg-white transition-shadow duration-300 ease-out hover:shadow-lg">
      {/* stock status */}
      <p
        className={`absolute top-2 left-2 z-10 rounded-full border px-4 py-1 font-semibold ${
          status === "Available"
            ? "border-green-600 bg-green-100 text-green-600"
            : status === "Limited"
              ? "border-yellow-600 bg-yellow-100 text-yellow-600"
              : "border-red-600 bg-red-100 text-red-600"
        }`}
      >
        {status}
      </p>

      {/* product images */}
      <div className="transition-transform duration-500 ease-out group-hover:scale-110">
        <Carousel images={product.images} />
      </div>

      {/* product details */}
      <div className="flex flex-1 flex-col bg-white p-3">
        <p className="text-secondary text-lg font-semibold">
          {product.name}
        </p>

        <p className="mt-1 text-sm font-medium">
          Rs. {unitPrice.toLocaleString("en-LK")}

          <span className="text-tertiary text-xs">
            {isByWeight ? " / kg" : " / cake"}
          </span>
        </p>

        {/* remaining stock */}
        <p
          className={`mt-2 mb-3 text-xs font-medium ${
            isOrderable
              ? "text-green-700"
              : "text-red-600"
          }`}
        >
          {formatInventoryAmount(
            remainingStock,
            product.inventory?.stockUnit ||
              (isByWeight ? "grams" : "pieces"),
          )}{" "}
          remaining
        </p>

        {/* weight or quantity */}
        <CustomInput
          label={
            isByWeight ? "Weight (kg)" : "Quantity"
          }
          type="number"
          value={amount}
          onChange={(e) =>
            setAmount(e.target.value)
          }
          className="mt-1"
          min={isByWeight ? "0.1" : "1"}
          max={maximumAmount}
          step={isByWeight ? "0.1" : "1"}
          disabled={!isOrderable}
        />

        {/* stock validation notice */}
        {isOrderable && !isValidAmount && (
          <p className="mt-2 text-xs text-red-600">
            Enter a valid amount within remaining stock.
          </p>
        )}

        {/* line total */}
        <div className="my-3 flex items-center justify-between">
          <span className="text-tertiary text-sm">
            Subtotal
          </span>

          <span className="text-secondary font-semibold">
            Rs. {lineTotal.toLocaleString("en-LK")}
          </span>
        </div>

        {/* add button */}
        <CustomButton
          onClick={handleAdd}
          className="mt-auto"
          disabled={!isOrderable || !isValidAmount}
        >
          {product.isAvailable !== true
            ? "Unavailable"
            : getSellableStock(product) === 0
              ? "Sold Out"
              : !isOrderable
                ? "Insufficient Stock"
                : "Add to Sale"}
        </CustomButton>
      </div>
    </div>
  );
}
