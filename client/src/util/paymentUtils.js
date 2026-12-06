import { initialPaymentFilters } from "../constants/paymentConstants";

//update payment filters
export const updatePaymentFilters = (prev, name, value) => ({
  ...prev,
  [name]: value,
  ...(name !== "page" && { page: 1 }),
});

//reset payment filters
export const resetPaymentFilters = () => ({
  ...initialPaymentFilters,
});

//get payment status styles
export const getPaymentStatusStyles = (status) => {
  const styles = {
    pending: "bg-yellow-100 text-yellow-700",
    confirmed: "bg-green-100 text-green-700",
    rejected: "bg-red-100 text-red-700",
  };

  return styles[status] || "bg-gray-100 text-gray-700";
};
