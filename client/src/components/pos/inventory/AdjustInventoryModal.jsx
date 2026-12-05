import {
  Dialog,
  DialogPanel,
  DialogTitle,
} from "@headlessui/react";

import React, { useState } from "react";
import CustomInput from "../../../ui/CustomInput";
import CustomButton from "../../../ui/CustomButton";

import {
  validateInventoryForm,
  formatInventoryAmount,
} from "../../../util/inventoryUtils";

import {
  adjustInventoryStock,
} from "../../../services/inventoryService";

export default function AdjustInventoryModal({
  isOpen,
  onClose,
  onCreate,
  inventory,
}) {
  //initialize amount
  const [amount, setAmount] = useState("");

  //initialize errors
  const [errors, setErrors] = useState({});

  //initialize loading
  const [loading, setLoading] = useState(false);

  //initialize stock unit
  const unit =
    inventory?.stockUnit === "grams"
      ? "grams"
      : "pieces";

  //get reserved stock
  const reservedStock = Number(
    inventory?.reserved ?? 0,
  );

  //get physical stock
  const physicalStock = Number(
    inventory?.available ?? 0,
  );

  //reset form
  const resetForm = () => {
    setAmount("");
    setErrors({});
  };

  //handle modal close
  const handleClose = () => {
    if (loading) return;

    resetForm();
    onClose();
  };

  //handle input changes
  const handleInputChange = (e) => {
    setAmount(e.target.value);

    setErrors((prev) => ({
      ...prev,
      amount: "",
    }));
  };

  //handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (loading || !inventory?.product?._id) return;

    //validate form
    const validationErrors =
      validateInventoryForm(amount, true);

    //protect reserved inventory
    if (
      !validationErrors.amount &&
      Number(amount) < reservedStock
    ) {
      validationErrors.amount =
        `Total stock cannot be less than reserved stock (${reservedStock} ${unit}).`;
    }

    setErrors(validationErrors);

    //stop if validation fails
    if (Object.keys(validationErrors).length > 0)
      return;

    try {
      setLoading(true);

      //adjust total physical stock
      await adjustInventoryStock(
        inventory.product._id,
        Number(amount),
      );

      //refresh inventory
      await onCreate();

      //reset and close modal
      resetForm();
      onClose();
    } catch (error) {
      setErrors({
        amount:
          error.response?.data?.message ||
          "Unable to adjust inventory stock.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog
      open={isOpen}
      onClose={handleClose}
      className="relative z-50"
    >
      {/* background overlay */}
      <div
        className="fixed inset-0 bg-black/40"
        aria-hidden="true"
      />

      {/* modal container */}
      <div className="fixed inset-0 flex items-center justify-center overflow-y-auto p-4">
        <DialogPanel className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl bg-white p-4 shadow-xl">
          <DialogTitle className="mb-4 text-xl font-semibold">
            Adjust Inventory Stock
          </DialogTitle>

          {/* current stock information */}
          <div className="mb-4 space-y-2 rounded-lg bg-gray-50 p-3 text-sm">
            <div className="flex justify-between">
              <span>Current Total Stock</span>

              <span className="font-semibold">
                {formatInventoryAmount(
                  physicalStock,
                  inventory?.stockUnit,
                )}
              </span>
            </div>

            <div className="flex justify-between">
              <span>Reserved Stock</span>

              <span className="font-semibold">
                {formatInventoryAmount(
                  reservedStock,
                  inventory?.stockUnit,
                )}
              </span>
            </div>
          </div>

          {/* adjustment explanation */}
          <p className="text-tertiary mb-4 text-sm">
            Enter the new total physical stock.
            Reserved stock cannot be removed.
          </p>

          <form
            onSubmit={handleSubmit}
            noValidate
            className="flex flex-col gap-2"
          >
            <CustomInput
              label={`New Total Stock (${unit})`}
              type="number"
              name="amount"
              min={reservedStock}
              step={1}
              value={amount}
              onChange={handleInputChange}
              placeholder={`Enter total in ${unit}`}
              disabled={loading}
              required
              error={errors.amount}
            />

            <div className="flex w-full items-center justify-center gap-2">
              <CustomButton
                type="submit"
                disabled={loading}
                className="md:w-full"
              >
                {loading ? "Adjusting..." : "Adjust"}
              </CustomButton>

              <CustomButton
                type="button"
                variant="outlined"
                disabled={loading}
                onClick={handleClose}
                className="md:w-full"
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
