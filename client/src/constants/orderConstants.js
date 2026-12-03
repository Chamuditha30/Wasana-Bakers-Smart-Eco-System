
//initialize customer details
export const initialCustomerDetails = {
  fullName: "",
  phoneNumber: "",
};

//initialize payment method
export const initialPaymentMethod = "pay_on_pickup";

//initialize pickup slot
export const initialPickupSlot = "";

//initialize payment methods
export const paymentMethods = [
  {
    value: "pay_on_pickup",
    label: "Pay on Pickup",
    description: "Pay when you collect your order at the bakery.",
  },
  {
    value: "bank_transfer",
    label: "Bank Transfer",
    description:
      "Transfer to our bank account. Your order will be confirmed after payment verification.",
  },
];

//initialize pickup date
export const initialPickupDate = "";

//order status labels
export const orderStatusLabels = {
  pending: "Waiting Payment",
  confirmed: "Confirmed",
  preparing: "Preparing",
  ready: "Ready for Pickup",
  completed: "Completed",
  cancelled: "Cancelled",
};

//payment status labels
export const paymentStatusLabels = {
  pending: "Pending",
  confirmed: "Confirmed",
  rejected: "Rejected",
};

//order progress labels
export const orderProgressLabels = {
  pending: "Order Created",
  confirmed: "Order Confirmed",
  preparing: "Preparing Order",
  ready: "Ready for Pickup",
  completed: "Order Completed",
  cancelled: "Order Cancelled",
};

//initialize order progress stages
export const orderStages = [
  { value: "pending", label: "Order Created" },
  { value: "confirmed", label: "Confirmed" },
  { value: "preparing", label: "Preparing" },
  { value: "ready", label: "Ready for Pickup" },
  { value: "completed", label: "Completed" },
];

