//validate inventory form
export const validateInventoryForm = (
  amount,
  canZero = false,
) => {
  const errors = {};

  if (
    amount === "" ||
    amount === null ||
    amount === undefined ||
    String(amount).trim() === ""
  ) {
    errors.amount =
      "Please enter an inventory amount.";
  } else if (
    !Number.isSafeInteger(Number(amount))
  ) {
    errors.amount =
      "Please enter a valid whole number.";
  } else if (
    Number(amount) < 0 ||
    (!canZero && Number(amount) === 0)
  ) {
    errors.amount = canZero
      ? "Amount cannot be negative."
      : "Amount must be greater than zero.";
  }

  return errors;
};

//validate status and return it
export const validateInventoryStatus = (available, lowStockThreshold) => {
  //check stock
  if (available <= 0) return "Out of Stock";

  //check low stock
  if (available <= lowStockThreshold) return "Low Stock";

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


//calculate remaining sellable inventory
export const getSellableInventory = (inventory) => {
  return Math.max(
    0,
    Number(inventory.available ?? 0) -
      Number(inventory.reserved ?? 0),
  );
};

//format inventory amount with correct unit
export const formatInventoryAmount = (
  amount,
  stockUnit,
) => {
  const value = Number(amount);

  if (!Number.isFinite(value)) return "N/A";

  if (stockUnit === "grams") {
    if (value >= 1000) {
      return `${(value / 1000).toLocaleString(
        "en-LK",
        {
          maximumFractionDigits: 3,
        },
      )} kg`;
    }

    return `${value.toLocaleString("en-LK")} g`;
  }

  return `${value.toLocaleString("en-LK")} pcs`;
};

