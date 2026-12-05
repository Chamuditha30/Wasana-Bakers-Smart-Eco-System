import { isValidObjectId } from "mongoose";
import { Product } from "../models/product.model.js";
import { createError } from "./error.util.js";

//validate order items against actual database products
export const validateOrderItems = async (
  items,
  branch,
  session,
) => {
  if (!Array.isArray(items) || items.length === 0)
    throw createError("Order items are required", 400);

  const validatedItems = [];

  for (const item of items) {
    //validate product reference
    if (!isValidObjectId(item.product))
      throw createError("Invalid product reference", 400);

    //retrieve actual product
    const product = await Product.findOne({
      _id: item.product,
      branch,
    }).session(session);

    if (!product)
      throw createError("Product not found", 404);

    if (!product.isAvailable)
      throw createError(
        `${product.name} is currently unavailable`,
        400,
      );

    //prevent incorrect pricing type
    if (item.pricingType !== product.pricingType)
      throw createError("Invalid product pricing type", 400);

    //validate quantity
    const quantity = Number(item.quantity);

    if (
      !Number.isSafeInteger(quantity) ||
      quantity <= 0
    )
      throw createError("Invalid product quantity", 400);

    const isByWeight =
      product.pricingType === "by_weight";

    const unitPrice = Number(
      isByWeight
        ? product.pricePerKg
        : product.price,
    );

    if (!Number.isFinite(unitPrice) || unitPrice <= 0)
      throw createError("Invalid product price", 400);

    let weight;

    if (isByWeight) {
      weight = Number(item.weight);

      const grams = weight * 1000;

      if (
        !Number.isFinite(grams) ||
        grams <= 0 ||
        Math.abs(grams - Math.round(grams)) > 0.000001
      )
        throw createError("Invalid product weight", 400);
    }

    //calculate actual line total
    const lineTotal = Number(
      (
        unitPrice *
        quantity *
        (isByWeight ? weight : 1)
      ).toFixed(2),
    );

    if (!Number.isFinite(lineTotal) || lineTotal <= 0)
      throw createError("Invalid order amount", 400);

    //reject outdated or incorrect prices
    if (
      !Number.isFinite(Number(item.unitPrice)) ||
      Number(item.unitPrice) !== unitPrice ||
      !Number.isFinite(Number(item.lineTotal)) ||
      Math.abs(Number(item.lineTotal) - lineTotal) > 0.005
    )
      throw createError(
        `Price has changed for ${product.name}. Please refresh and try again.`,
        400,
      );

    validatedItems.push({
      product: product._id,
      productName: product.name,
      pricingType: product.pricingType,
      unitPrice,
      ...(isByWeight && { weight }),
      quantity,
      lineTotal,
      message:
        typeof item.message === "string"
          ? item.message.trim()
          : "",
    });
  }

  return validatedItems;
};
