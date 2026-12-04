import {
  initialOrderFilters,
  nextOrderStatuses,
} from "../constants/orderConstants";

// update filters
export const updateOrderFilters = (prev, name, value) => ({
  ...prev,
  [name]: value,
  page: name === "page" ? value : 1,
});

// reset filters
export const resetOrderFilters = () => ({
  ...initialOrderFilters,
});

// get next status
export const getNextOrderStatus = (status) => nextOrderStatuses[status] || null;

// format date
export const formatOrderDate = (date) => {
  if (!date) return "N/A";

  return new Date(date).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

// format pickup slot
export const formatPickupSlot = (slot) => {
  if (!slot) return "N/A";

  return `${formatOrderDate(slot.date)}, ${slot.startTime} - ${slot.endTime}`;
};

// format order items
export const formatOrderItems = (items = []) => {
  return items
    .map((item) => {
      const name = item.name || item.productName || "Product";

      const quantity =
        item.pricingType === "by_weight"
          ? `${item.weight} kg`
          : `x ${item.quantity}`;

      return `${name} (${quantity})`;
    })
    .join(", ");
};

// get order status style
export const getOrderStatusStyle = (status) => {
  const styles = {
    pending: "bg-yellow-100 text-yellow-700",
    confirmed: "bg-blue-100 text-blue-700",
    preparing: "bg-purple-100 text-purple-700",
    ready: "bg-green-100 text-green-700",
    completed: "bg-gray-100 text-gray-700",
    cancelled: "bg-red-100 text-red-700",
  };

  return styles[status] || "bg-gray-100 text-gray-700";
};

// get payment status style
export const getPaymentStatusStyle = (status) => {
  const styles = {
    pending: "bg-yellow-100 text-yellow-700",
    confirmed: "bg-green-100 text-green-700",
    rejected: "bg-red-100 text-red-700",
  };

  return styles[status] || "bg-gray-100 text-gray-700";
};
