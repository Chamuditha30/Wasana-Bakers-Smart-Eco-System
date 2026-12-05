import React, { useEffect, useState } from "react";
import {
  Dialog,
  DialogPanel,
  DialogTitle,
  Listbox,
  ListboxButton,
  ListboxOption,
  ListboxOptions,
} from "@headlessui/react";
import { ChevronDown, X } from "lucide-react";
import CustomInput from "../../../ui/CustomInput";
import CustomButton from "../../../ui/CustomButton";
import {
  expenseCategories,
  getInitialExpenseData,
} from "../../../constants/expenseConstants";
import {
  validateExpense,
  prepareExpenseData,
  getExpenseCategoryLabel,
} from "../../../util/expenseUtils";
import {
  createExpense,
  updateExpense,
} from "../../../services/expenseService";

export default function ExpenseFormModal({
  isOpen,
  onClose,
  onSuccess,
  expense = null,
}) {
  //check edit mode
  const isEditing = Boolean(expense?._id);

  //initialize form data
  const [data, setData] = useState(getInitialExpenseData);

  //initialize errors
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState("");

  //initialize loading
  const [loading, setLoading] = useState(false);

  //initialize form when modal opens
  useEffect(() => {
    if (!isOpen) return;

    if (expense) {
      setData({
        category: expense.category,
        description: expense.description,
        amount: String(expense.amount),
        date: expense.date?.slice(0, 10) || "",
      });
    } else {
      setData(getInitialExpenseData());
    }

    setErrors({});
    setSubmitError("");
  }, [isOpen, expense]);

  //handle field changes
  const handleFieldChange = (name, value) => {
    setData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setErrors((prev) => ({
      ...prev,
      [name]: "",
    }));

    setSubmitError("");
  };

  //handle input changes
  const handleInputChange = (e) => {
    const { name, value } = e.target;

    handleFieldChange(name, value);
  };

  //handle modal close
  const handleClose = () => {
    if (loading) return;

    onClose();
  };

  //handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (loading) return;

    //validate expense
    const validationErrors = validateExpense(data);

    setErrors(validationErrors);
    setSubmitError("");

    if (Object.keys(validationErrors).length > 0) return;

    //prepare backend data
    const expenseData = prepareExpenseData(data);

    try {
      setLoading(true);

      if (isEditing) {
        //update existing expense
        await updateExpense(expense._id, expenseData);
      } else {
        //create new expense
        await createExpense(expenseData);
      }
    } catch (error) {
      setSubmitError(
        error.response?.data?.message ||
          "Unable to save expense. Please try again.",
      );

      return;
    } finally {
      setLoading(false);
    }

    //close modal after successful save
    onClose();

    //refresh expense records
    await onSuccess();
  };

  return (
    <Dialog
      open={isOpen}
      onClose={handleClose}
      className="relative z-50"
    >
      {/* modal backdrop */}
      <div
        className="fixed inset-0 bg-black/40"
        aria-hidden="true"
      />

      {/* modal container */}
      <div className="fixed inset-0 flex items-center justify-center overflow-y-auto p-4">
        <DialogPanel className="w-full max-w-md rounded-xl bg-white p-5 shadow-xl">
          {/* modal heading */}
          <div className="mb-5 flex items-center justify-between">
            <DialogTitle className="text-secondary text-xl font-semibold">
              {isEditing ? "Edit Expense" : "Add Expense"}
            </DialogTitle>

            <button
              type="button"
              onClick={handleClose}
              disabled={loading}
              aria-label="Close modal"
              className="text-secondary cursor-pointer rounded-lg p-1 hover:bg-gray-100 disabled:opacity-50"
            >
              <X size={20} />
            </button>
          </div>

          {/* expense form */}
          <form
            onSubmit={handleSubmit}
            noValidate
            className="flex flex-col gap-4"
          >
            {/* expense category */}
            <div className="flex flex-col gap-1.5">
              <label className="text-muted font-semibold">
                Category
                <span className="text-red-600"> *</span>
              </label>

              <Listbox
                value={data.category}
                onChange={(value) =>
                  handleFieldChange("category", value)
                }
                disabled={loading}
              >
                <div className="relative">
                  <ListboxButton
                    className={`flex w-full items-center justify-between rounded-lg border bg-white px-4 py-2 text-left ${
                      errors.category
                        ? "border-red-600"
                        : "border-border"
                    }`}
                  >
                    <span>
                      {data.category
                        ? getExpenseCategoryLabel(data.category)
                        : "Select category"}
                    </span>

                    <ChevronDown size={18} />
                  </ListboxButton>

                  <ListboxOptions className="absolute z-10 mt-1 max-h-56 w-full overflow-y-auto rounded-lg border border-gray-200 bg-white p-1 shadow-lg">
                    {expenseCategories.map((category) => (
                      <ListboxOption
                        key={category.value}
                        value={category.value}
                        className="cursor-pointer rounded-md px-3 py-2 text-sm data-focus:bg-gray-100 data-selected:font-semibold"
                      >
                        {category.label}
                      </ListboxOption>
                    ))}
                  </ListboxOptions>
                </div>
              </Listbox>

              {errors.category && (
                <p className="text-sm text-red-600">
                  {errors.category}
                </p>
              )}
            </div>

            {/* expense description */}
            <CustomInput
              label="Description"
              name="description"
              value={data.description}
              onChange={handleInputChange}
              placeholder="e.g. Flour and sugar purchase"
              error={errors.description}
              disabled={loading}
              required
            />

            {/* amount and date */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <CustomInput
                label="Amount (Rs.)"
                name="amount"
                type="number"
                min="0.01"
                step="0.01"
                placeholder="0.00"
                value={data.amount}
                onChange={handleInputChange}
                error={errors.amount}
                disabled={loading}
                required
              />

              <CustomInput
                label="Date"
                name="date"
                type="date"
                value={data.date}
                onChange={handleInputChange}
                error={errors.date}
                disabled={loading}
                required
              />
            </div>

            {/* backend error */}
            {submitError && (
              <p
                role="alert"
                className="rounded-lg bg-red-50 p-3 text-sm text-red-600"
              >
                {submitError}
              </p>
            )}

            {/* action buttons */}
            <div className="flex items-center justify-center gap-2">
              <CustomButton
                type="submit"
                disabled={loading}
              >
                {loading
                  ? "Saving..."
                  : isEditing
                    ? "Save Changes"
                    : "Add Expense"}
              </CustomButton>

              <CustomButton
                type="button"
                variant="outlined"
                onClick={handleClose}
                disabled={loading}
              >
                Cancel
              </CustomButton>
            </div>
          </form>
        </DialogPanel>
      </div>
    </Dialog>
  );
}
