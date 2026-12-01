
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
