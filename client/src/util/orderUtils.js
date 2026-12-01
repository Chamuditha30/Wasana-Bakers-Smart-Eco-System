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
    for (const item of cartItems) {
      if (item.pricingType === "fixed" && item.quantity > 1) {
        errors.cart =
          "Pay on Pickup allows only one fixed-price cake per item.";
        break;
      }

      if (item.pricingType === "by_weight" && item.weight > 1) {
        errors.cart = "Pay on Pickup allows a maximum of 1kg per regular cake.";
        break;
      }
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
