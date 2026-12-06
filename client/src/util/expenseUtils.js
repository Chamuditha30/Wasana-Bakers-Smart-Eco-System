import {
  expenseCategories,
  initialExpenseFilters,
} from "../constants/expenseConstants";

//update expense filters
export const updateExpenseFilters = (prev, name, value) => ({
  ...prev,
  [name]: value,
});

//reset expense filters
export const resetExpenseFilters = () => ({
  ...initialExpenseFilters,
});

//validate expense form
export const validateExpense = (data) => {
  const errors = {};

  if (
    !expenseCategories.some(
      (category) => category.value === data.category,
    )
  ) {
    errors.category = "Please select a category.";
  }

  if (!data.description.trim()) {
    errors.description = "Description is required.";
  }

  const amount = Number(data.amount);

  if (
    data.amount === "" ||
    !Number.isFinite(amount) ||
    amount <= 0
  ) {
    errors.amount = "Enter an amount greater than zero.";
  }

  if (
    !data.date ||
    Number.isNaN(new Date(data.date).getTime())
  ) {
    errors.date = "Please select a valid date.";
  }

  return errors;
};

//prepare expense data
export const prepareExpenseData = (data) => ({
  category: data.category,
  description: data.description.trim(),
  amount: Number(data.amount),
  date: data.date,
});

//format expense amount
export const formatExpenseAmount = (amount) =>
  `Rs. ${Number(amount).toLocaleString("en-LK", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

//format expense date
export const formatExpenseDate = (date) => {
  if (!date) return "N/A";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return "N/A";

  return parsedDate.toLocaleDateString("en-GB", {
    timeZone: "Asia/Colombo",
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

//get expense category label
export const getExpenseCategoryLabel = (value) =>
  expenseCategories.find(
    (category) => category.value === value,
  )?.label || value;

//calculate total expenses
export const calculateTotalExpenses = (expenses = []) =>
  expenses.reduce(
    (total, expense) => total + Number(expense.amount),
    0,
  );

//calculate category-wise expenses
export const calculateCategoryExpenses = (expenses = []) =>
  expenseCategories.map((category) => ({
    ...category,
    total: expenses
      .filter((expense) => expense.category === category.value)
      .reduce(
        (total, expense) => total + Number(expense.amount),
        0,
      ),
  }));
