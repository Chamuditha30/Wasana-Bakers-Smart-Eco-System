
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

  return errors;
};
