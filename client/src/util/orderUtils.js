import {
  orderStatusLabels,
  paymentStatusLabels,
  orderProgressLabels,
  initialOrderFilters,
  nextOrderStatuses,
} from "../constants/orderConstants";

//validate online order details
export const validateOnlineOrder = (
  customerDetails,
  paymentMethod,
  pickupSlot,
  cartItems,
) => {
  const errors = {};

  //validate full name
  if (!customerDetails.fullName.trim()) {
    errors.fullName = "Full name is required";
  }

  //validate Sri Lankan mobile number
  const phoneRegex = /^(?:0|\+94)7[0-9]{8}$/;

  const phone = customerDetails.phoneNumber.replace(/[\s-]/g, "");

  if (!phone) {
    errors.phoneNumber = "Phone number is required";
  } else if (!phoneRegex.test(phone)) {
    errors.phoneNumber = "Enter a valid Sri Lankan mobile number";
  }

  //validate payment method
  if (!["bank_transfer", "pay_on_pickup"].includes(paymentMethod)) {
    errors.paymentMethod = "Please select a payment method";
  }

  //validate pickup slot
  if (!pickupSlot) {
    errors.pickupSlot = "Please select a pickup time";
  }

  //validate cart
  if (cartItems.length === 0) {
    errors.cart = "Your cart is empty";
  }

  //validate pay on pickup restrictions
  if (paymentMethod === "pay_on_pickup") {
    const restrictionError = getPayOnPickupError(cartItems);

    if (restrictionError) {
      errors.cart = restrictionError;
    }
  }

  return errors;
};

//prepare online order data for backend
export const prepareOnlineOrderData = (
  customerDetails,
  paymentMethod,
  pickupSlot,
  cartItems,
) => {
  //prepare order items
  const items = cartItems.map((item) => ({
    product: item.cakeId,
    productName: item.name,
    pricingType: item.pricingType,
    unitPrice: item.basePrice,
    weight: item.pricingType === "by_weight" ? item.weight : undefined,
    quantity: item.quantity,
    lineTotal: item.unitPrice * item.quantity,
    message: item.message || "",
  }));

  //calculate total amount
  const totalAmount = items.reduce((total, item) => total + item.lineTotal, 0);

  //normalize customer phone number
  const phone = customerDetails.phoneNumber
    .replace(/[\s-]/g, "")
    .replace(/^\+94/, "0");

  //return order data
  return {
    customer: {
      name: customerDetails.fullName.trim(),
      phone,
    },
    items,
    totalAmount,
    paymentMethod,
    pickupSlot,
  };
};

//prepare tracked order details for display
export const prepareTrackedOrderData = (data) => {
  const { order, payment } = data;

  //get actual statuses
  const orderStatus = order.orderStatus;
  const paymentStatus = payment?.status ?? payment?.paymentStatus;

  //prepare tracked order data
  return {
    reference: order.orderRef,
    customerName: order.customer?.name,
    customerPhone: order.customer?.phone,

    pickupDate: order.pickupSlot?.date || "Not available",

    pickupTime: order.pickupSlot
      ? `${order.pickupSlot.startTime} - ${order.pickupSlot.endTime}`
      : "Not available",

    total: order.totalAmount,
    items: order.items || [],
    paymentMethod: order.paymentMethod,

    orderStatus,

    status: orderStatusLabels[orderStatus] || orderStatus || "Unknown",

    paymentStatus:
      paymentStatusLabels[paymentStatus] || paymentStatus || "Unknown",

    progressStatus: orderProgressLabels[orderStatus] || "Unknown",

    createdAt: order.createdAt,
    confirmedAt: payment?.confirmedAt,
  };
};

//check pay on pickup eligibility
export const getPayOnPickupError = (cartItems) => {
  for (const item of cartItems) {
    if (item.pricingType === "fixed" && item.quantity > 1) {
      return `${item.name}: Pay on Pickup allows only one fixed-price cake per item.`;
    }

    if (item.pricingType === "by_weight" && item.weight > 1) {
      return `${item.name}: Pay on Pickup allows a maximum weight of 1kg per cake.`;
    }
  }

  return "";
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
