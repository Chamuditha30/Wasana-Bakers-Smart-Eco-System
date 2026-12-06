export const initialPaymentFilters = {
  search: "",
  status: "",
  startDate: "",
  endDate: "",
  page: 1,
  limit: 20,
};

export const paymentStatuses = [
  { value: "", label: "All Payments" },
  { value: "pending", label: "Pending" },
  { value: "confirmed", label: "Confirmed" },
  { value: "rejected", label: "Rejected" },
];
