//validate branch info form
export const validateBranchInfo = (data) => {
  const errors = {};

  //validate name
  if (!data.name.trim()) errors.name = "Branch name is required.";

  //validate address
  if (!data.address.trim()) errors.address = "Branch address is required.";

  //validate phone
  if (!data.phone.trim()) {
    errors.phone = "Branch phone number is required.";
  } else if (!/^[0-9]{10}$/.test(data.phone)) {
    errors.phone = "Please enter a valid 10 digit phone number.";
  }

  return errors;
};

const days = [
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
  "saturday",
  "sunday",
];

//validate opening hours
export const validateOpeningHours = (openingHours) => {
  const errors = {};

  days.forEach((day) => {
    const { open, close } = openingHours[day] || {};

    //validate opening time
    if (!open) {
      errors[day] = {
        ...errors[day],
        open: "Opening time is required.",
      };
    }

    //validate closing time
    if (!close) {
      errors[day] = {
        ...errors[day],
        close: "Closing time is required.",
      };
    }

    //validate time range
    if (open && close && open >= close) {
      errors[day] = {
        ...errors[day],
        close: "Closing time must be after opening time.",
      };
    }
  });

  return errors;
};

export const validatePickupSettings = (data) => {
  const errors = {};

  //validate slot duration
  if (
    data.slotDurationMinutes === "" ||
    !Number.isInteger(Number(data.slotDurationMinutes)) ||
    Number(data.slotDurationMinutes) <= 0
  )
    errors.slotDurationMinutes =
      "Slot duration must be a positive whole number.";

  //validate default capacity
  if (
    data.defaultCapacity === "" ||
    !Number.isInteger(Number(data.defaultCapacity)) ||
    Number(data.defaultCapacity) <= 0
  )
    errors.defaultCapacity =
      "Default capacity must be a positive whole number.";

  return errors;
};

export const validatePaymentSettings = (data) => {
  const errors = {};

  const { bankDetails, paymentMethods } = data;

  //validate bank name
  if (!bankDetails.bankName.trim()) errors.bankName = "Bank name is required.";

  //validate account name
  if (!bankDetails.accountName.trim())
    errors.accountName = "Account name is required.";

  //validate account number
  if (!bankDetails.accountNumber.trim())
    errors.accountNumber = "Account number is required.";

  //validate bank branch
  if (!bankDetails.branch.trim()) errors.branch = "Bank branch is required.";

  //require at least one payment method
  if (!paymentMethods.bankTransfer && !paymentMethods.payOnPickup)
    errors.paymentMethods = "At least one payment method must be enabled.";

  return errors;
};

//validate user profile
export const validateUserProfile = (data) => {
  const errors = {};

  if (!data.name.trim()) {
    errors.name = "Name is required.";
  } else if (data.name.trim().length < 3) {
    errors.name = "Name must contain at least 3 characters.";
  }

  return errors;
};

// Validate admin password
export const validateUserPassword = (data) => {
  const errors = {};

  if (!data.currentPassword) {
    errors.currentPassword = "Current password is required.";
  }

  if (!data.newPassword) {
    errors.newPassword = "New password is required.";
  } else if (data.newPassword.length < 8) {
    errors.newPassword = "Password must contain at least 8 characters.";
  }

  if (
    data.currentPassword &&
    data.newPassword &&
    data.currentPassword === data.newPassword
  ) {
    errors.newPassword = "New password must be different.";
  }

  return errors;
};
