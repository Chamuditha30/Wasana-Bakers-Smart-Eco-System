import { getSellableInventory } from "./inventoryUtils";

//validate form
export const validateProductForm = (data, images) => {
  const errors = {};

  if (!data.name.trim()) {
    errors.name = "Product name is required";
  }

  if (!data.category) {
    errors.category = "Please select a category";
  }

  if (!data.description.trim()) {
    errors.description = "Description is required";
  }

  if (images.length === 0) {
    errors.images = "At least one image is required";
  }

  if (data.pricingType === "by_weight") {
    if (!data.pricePerKg || Number(data.pricePerKg) <= 0) {
      errors.pricePerKg = "Enter a valid price";
    }
  } else {
    if (!data.price || Number(data.price) <= 0) {
      errors.price = "Enter a valid price";
    }
  }

  return errors;
};

//validate status and return it
export const validateProductStatus = (
  isAvailable,
  available,
  lowStockThreshold,
) => {
  //check product availability
  if (!isAvailable) return "Unavailable";

  //check stock
  if (available <= 0) return "Sold Out";

  //check low stock
  if (available <= lowStockThreshold) return "Limited";

  return "Available";
};

//update filter values
export const updateFilters = (prev, name, value) => ({
  ...prev,
  [name]: value,
  ...(name !== "page" && { page: 1 }),
});

//reset filters
export const resetFilters = (initialFilters) => ({
  ...initialFilters,
});

//get remaining sellable product stock
export const getSellableStock = (product) => {
  if (!product?.inventory) return 0;

  return getSellableInventory(product.inventory);
};

//calculate required stock in grams or pieces
export const getRequiredStock = (pricingType, quantity, weight) => {
  const qty = Number(quantity);

  if (!Number.isSafeInteger(qty) || qty <= 0) {
    return Infinity;
  }

  if (pricingType === "by_weight") {
    const grams = Number(weight) * 1000;

    if (
      !Number.isFinite(grams) ||
      grams <= 0 ||
      Math.abs(grams - Math.round(grams)) > 0.000001
    ) {
      return Infinity;
    }

    const required = Math.round(grams) * qty;

    return Number.isSafeInteger(required) ? required : Infinity;
  }

  if (pricingType === "fixed") {
    return qty;
  }

  return Infinity;
};

//check whether requested stock is available
export const canOrderProduct = (product, quantity = 1, weight) => {
  if (product?.isAvailable !== true) return false;

  const requiredStock = getRequiredStock(product.pricingType, quantity, weight);

  return (
    Number.isFinite(requiredStock) && requiredStock <= getSellableStock(product)
  );
};

//calculate stock already requested in cart
export const getCartRequiredStock = (cartItems, productId) => {
  return cartItems
    .filter((item) => String(item.product ?? item.cakeId) === String(productId))
    .reduce(
      (total, item) =>
        total + getRequiredStock(item.pricingType, item.quantity, item.weight),
      0,
    );
};

//get customer-facing product status
export const getPublicProductStatus = (product) => {
  //check product activation
  if (product?.isAvailable !== true) {
    return "Unavailable";
  }

  //get remaining sellable stock
  const stock = getSellableStock(product);

  //website minimum order requirement
  const minimumStock = product.pricingType === "by_weight" ? 500 : 1;

  //check insufficient stock
  if (stock < minimumStock) {
    return "Out of Stock";
  }

  //check low stock
  const threshold = Number(product.inventory?.lowStockThreshold ?? 0);

  if (stock <= threshold) {
    return "Limited";
  }

  return "Available";
};

//validate cart stock against latest products
export const validateCartStock = (cartItems, products) => {
  const requestedStock = new Map();

  for (const item of cartItems) {
    //get product id
    const productId = String(item.cakeId ?? item.product);

    //find latest product
    const product = products.find(
      (product) => String(product._id) === productId,
    );

    const productName = item.name || item.productName || "Product";

    //check product availability
    if (!product || product.isAvailable !== true) {
      return `${productName} is currently unavailable.`;
    }

    //validate pricing type
    if (item.pricingType !== product.pricingType) {
      return `${productName} has changed. Please remove and add it again.`;
    }

    //validate website minimum weight
    if (product.pricingType === "by_weight" && Number(item.weight) < 0.5) {
      return `${productName} requires a minimum weight of 500g.`;
    }

    //validate current product price
    const latestBasePrice =
      product.pricingType === "by_weight" ? product.pricePerKg : product.price;

    if (Number(item.basePrice) !== Number(latestBasePrice)) {
      return `${productName}: The price has changed. Please remove and re-add this product.`;
    }

    //calculate required stock
    const required = getRequiredStock(
      product.pricingType,
      item.quantity,
      item.weight,
    );

    if (!Number.isFinite(required)) {
      return `${productName} has an invalid quantity or weight.`;
    }

    //calculate combined requested stock
    const totalRequired = (requestedStock.get(productId) || 0) + required;

    requestedStock.set(productId, totalRequired);

    //validate combined inventory
    if (totalRequired > getSellableStock(product)) {
      return `Insufficient stock for ${productName}. Please reduce the quantity or remove this item.`;
    }
  }

  return "";
};
