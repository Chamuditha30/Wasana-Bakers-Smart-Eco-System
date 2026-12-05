import { Inventory } from "../models/inventory.model.js";
import { Product } from "../models/product.model.js";
import { createError } from "../util/error.util.js";

//create new inventory
export const createInventoryService = async (branch, product, session) => {
  //initialize inventory unit
  const stockUnit = product.pricingType === "by_weight" ? "grams" : "pieces";

  //initialize low stock threshold
  const lowStockThreshold = product.pricingType === "by_weight" ? 5000 : 5;

  //create inventory
  const inventory = new Inventory({
    lowStockThreshold,
    stockUnit,
    product: product._id,
    branch,
  });

  //save inventory
  return inventory.save({ session });
};

//get all inventories
export const getAllInventoriesService = async (branch, filters) => {
  //extract filters
  const { search, category, status, page = 1, limit = 20 } = filters;

  //initialize query with branch
  const query = { branch };

  //filter by category
  if (category) {
    const products = await Product.find({ category }).select("_id");

    query.product = { $in: products.map((product) => product._id) };
  }

  //filter by stock status
  if (status) {
    if (!["available", "low_stock", "out_of_stock"].includes(status)) {
      throw createError("Invalid stock status", 400);
    }

    if (status === "out_of_stock") {
      query.$expr = {
        $lte: [{ $subtract: ["$available", "$reserved"] }, 0],
      };
    }

    if (status === "low_stock") {
      query.$expr = {
        $and: [
          { $gt: [{ $subtract: ["$available", "$reserved"] }, 0] },
          {
            $lte: [
              { $subtract: ["$available", "$reserved"] },
              "$lowStockThreshold",
            ],
          },
        ],
      };
    }

    if (status === "available") {
      query.$expr = {
        $gt: [{ $subtract: ["$available", "$reserved"] }, "$lowStockThreshold"],
      };
    }
  }

  //pagination
  const currentPage = Math.max(1, Number(page) || 1);
  const perPage = Math.min(50, Math.max(1, Number(limit) || 20));

  const skip = (currentPage - 1) * perPage;

  //get inventories and total count
  const [inventories, total] = await Promise.all([
    Inventory.find(query)
      .populate({
        path: "product",
        select: "name category pricingType pricePerKg price",
        match: search
          ? {
              name: {
                $regex: search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
                $options: "i",
              },
            }
          : {},
      })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(perPage),

    Inventory.countDocuments(query),
  ]);

  //remove inventories without matching products
  const filteredInventories = inventories.filter(
    (inventory) => inventory.product,
  );

  return {
    inventories: filteredInventories,
    total: search ? filteredInventories.length : total,
    page: currentPage,
    limit: perPage,
    totalPages: Math.ceil(
      (search ? filteredInventories.length : total) / perPage,
    ),
  };
};

//get inventory by product
export const getInventoryByProductService = async (product, branch) => {
  const inventory = await Inventory.findOne({ product, branch }).populate(
    "product",
    "name category pricingType pricePerKg price",
  );

  if (!inventory) createError("Inventory not found", 404);

  return inventory;
};

//add inventory stock
export const addInventoryStockService = async (product, branch, amount) => {
  //validate stock amount
  amount = Number(amount);

  if (!Number.isSafeInteger(amount) || amount <= 0)
    throw createError("Invalid stock amount", 400);

  //increase available stock atomically
  const inventory = await Inventory.findOneAndUpdate(
    { product, branch },
    {
      $inc: {
        available: amount,
      },
    },
    {
      new: true,
      runValidators: true,
    },
  );

  if (!inventory) throw createError("Inventory not found", 404);

  return inventory;
};

//adjust inventory stock
export const adjustInventoryStockService = async (
  product,
  branch,
  newAvailable,
) => {
  //validate stock amount
  newAvailable = Number(newAvailable);

  if (!Number.isSafeInteger(newAvailable) || newAvailable < 0)
    throw createError("Invalid stock amount", 400);

  //update stock without affecting reserved inventory
  const inventory = await Inventory.findOneAndUpdate(
    {
      product,
      branch,
      reserved: {
        $lte: newAvailable,
      },
    },
    {
      $set: {
        available: newAvailable,
      },
    },
    {
      new: true,
      runValidators: true,
    },
  );

  if (!inventory) {
    const exists = await Inventory.exists({
      product,
      branch,
    });

    if (!exists) throw createError("Inventory not found", 404);

    throw createError(
      "Available stock cannot be less than reserved stock",
      400,
    );
  }

  return inventory;
};

//update low stock threshold
export const updateLowStockThresholdService = async (
  product,
  branch,
  threshold,
) => {
  //validate threshold
  if (threshold < 0) throw createError("Invalid low stock threshold", 400);

  //find inventory
  const inventory = await Inventory.findOne({ product, branch });

  if (!inventory) throw createError("Inventory not found", 404);

  //update threshold
  inventory.lowStockThreshold = threshold;

  //save inventory
  await inventory.save();

  return inventory;
};

//delete inventory
export const deleteInventoryService = async (product, branch, session) => {
  //find inventory
  const inventory = await Inventory.findOne({
    product,
    branch,
  }).session(session);

  if (!inventory) throw createError("Inventory not found", 404);

  //check available and reserved stock
  if (inventory.available > 0 || inventory.reserved > 0)
    throw createError(
      "Cannot delete inventory because stock is remaining",
      400,
    );

  //delete inventory
  await Inventory.deleteOne({ _id: inventory._id }, { session });

  return inventory;
};

//calculate combined stock required for order items
const calculateOrderStock = (items) => {
  if (!Array.isArray(items) || items.length === 0)
    throw createError("Order items are required", 400);

  const stockMap = new Map();

  for (const item of items) {
    const product = String(item.product || "");
    const quantity = Number(item.quantity);

    if (!product) throw createError("Product is required", 400);

    if (!Number.isSafeInteger(quantity) || quantity <= 0)
      throw createError("Invalid product quantity", 400);

    let amount;
    let stockUnit;

    if (item.pricingType === "by_weight") {
      const weight = Number(item.weight);
      const grams = weight * 1000;

      if (
        !Number.isFinite(grams) ||
        grams <= 0 ||
        Math.abs(grams - Math.round(grams)) > 0.000001
      )
        throw createError("Invalid product weight", 400);

      amount = Math.round(grams) * quantity;
      stockUnit = "grams";
    } else if (item.pricingType === "fixed") {
      amount = quantity;
      stockUnit = "pieces";
    } else {
      throw createError("Invalid pricing type", 400);
    }

    const existing = stockMap.get(product);

    if (existing && existing.stockUnit !== stockUnit)
      throw createError("Inconsistent product pricing type", 400);

    const totalAmount = (existing?.amount || 0) + amount;

    if (!Number.isSafeInteger(totalAmount))
      throw createError("Invalid stock quantity", 400);

    stockMap.set(product, {
      product,
      productName: item.productName,
      amount: totalAmount,
      stockUnit,
    });
  }

  return Array.from(stockMap.values());
};

//reserve inventory for online orders
export const reserveOrderInventoryService = async (items, branch, session) => {
  const stockItems = calculateOrderStock(items);

  for (const item of stockItems) {
    //reserve only when sufficient sellable stock exists
    const inventory = await Inventory.findOneAndUpdate(
      {
        product: item.product,
        branch,
        stockUnit: item.stockUnit,
        $expr: {
          $gte: [
            {
              $subtract: ["$available", "$reserved"],
            },
            item.amount,
          ],
        },
      },
      {
        $inc: {
          reserved: item.amount,
        },
      },
      {
        new: true,
        session,
      },
    );

    if (!inventory)
      throw createError(`Insufficient stock for ${item.productName}`, 400);
  }
};

//deduct inventory for completed POS sales
export const deductPosInventoryService = async (items, branch, session) => {
  const stockItems = calculateOrderStock(items);

  for (const item of stockItems) {
    //prevent selling inventory reserved for online orders
    const inventory = await Inventory.findOneAndUpdate(
      {
        product: item.product,
        branch,
        stockUnit: item.stockUnit,
        $expr: {
          $gte: [
            {
              $subtract: ["$available", "$reserved"],
            },
            item.amount,
          ],
        },
      },
      {
        $inc: {
          available: -item.amount,
        },
      },
      {
        new: true,
        session,
      },
    );

    if (!inventory)
      throw createError(`Insufficient stock for ${item.productName}`, 400);
  }
};

//release reserved inventory for cancelled orders
export const releaseOrderInventoryService = async (items, branch, session) => {
  const stockItems = calculateOrderStock(items);

  for (const item of stockItems) {
    const inventory = await Inventory.findOneAndUpdate(
      {
        product: item.product,
        branch,
        stockUnit: item.stockUnit,
        reserved: {
          $gte: item.amount,
        },
      },
      {
        $inc: {
          reserved: -item.amount,
        },
      },
      {
        new: true,
        session,
      },
    );

    if (!inventory)
      throw createError(
        `Unable to release reserved stock for ${item.productName}`,
        400,
      );
  }
};

//deduct reserved inventory for completed online orders
export const completeOrderInventoryService = async (items, branch, session) => {
  const stockItems = calculateOrderStock(items);

  for (const item of stockItems) {
    const inventory = await Inventory.findOneAndUpdate(
      {
        product: item.product,
        branch,
        stockUnit: item.stockUnit,

        available: {
          $gte: item.amount,
        },

        reserved: {
          $gte: item.amount,
        },
      },
      {
        $inc: {
          available: -item.amount,
          reserved: -item.amount,
        },
      },
      {
        new: true,
        session,
      },
    );

    if (!inventory)
      throw createError(
        `Unable to complete inventory deduction for ${item.productName}`,
        400,
      );
  }
};
