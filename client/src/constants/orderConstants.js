export const initialOrderFilters = {
  search: "",
  status: "",
  source: "",
  startDate: "",
  endDate: "",
  page: 1,
  limit: 20,
};

export const orderStatuses = [
  { label: "All Statuses", value: "" },
  { label: "Pending", value: "pending" },
  { label: "Confirmed", value: "confirmed" },
  { label: "Preparing", value: "preparing" },
  { label: "Ready", value: "ready" },
  { label: "Completed", value: "completed" },
  { label: "Cancelled", value: "cancelled" },
];

export const orderSources = [
  { label: "All Sources", value: "" },
  { label: "Online", value: "online" },
  { label: "POS", value: "pos" },
];

export const nextOrderStatuses = {
  confirmed: "preparing",
  preparing: "ready",
  ready: "completed",
};

export const nextOrderStatusLabels = {
  confirmed: "Start Preparing",
  preparing: "Mark as Ready",
  ready: "Complete Order",
};
