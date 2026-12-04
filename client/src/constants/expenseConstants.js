//initialize expense categories
export const expenseCategories = [
  { value: "ingredients", label: "Ingredients" },
  { value: "packaging", label: "Packaging" },
  { value: "utilities", label: "Utilities" },
  { value: "transport", label: "Transport" },
  { value: "equipment", label: "Equipment" },
  { value: "other", label: "Other" },
];

//initialize expense filters
export const initialExpenseFilters = {
  search: "",
  category: "",
  from: "",
  to: "",
};

//get current date in Sri Lanka
export const getCurrentDate = () => {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Colombo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());

  const getPart = (type) =>
    parts.find((part) => part.type === type)?.value;

  return `${getPart("year")}-${getPart("month")}-${getPart("day")}`;
};

//initialize expense form data
export const getInitialExpenseData = () => ({
  category: "",
  description: "",
  amount: "",
  date: getCurrentDate(),
});

//expense category styles
export const expenseCategoryStyles = {
  ingredients: "bg-stone-100 text-stone-700",
  packaging: "bg-yellow-50 text-yellow-700",
  utilities: "bg-red-50 text-red-700",
  transport: "bg-green-50 text-green-700",
  equipment: "bg-blue-50 text-blue-700",
  other: "bg-gray-100 text-gray-600",
};
