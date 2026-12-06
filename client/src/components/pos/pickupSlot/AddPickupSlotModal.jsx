import { Dialog, DialogPanel, DialogTitle } from "@headlessui/react";

import React, { useEffect, useState } from "react";

import CustomButton from "../../../ui/CustomButton";
import { createPickupSlotsService } from "../../../services/pickupSlotService";

export default function AddPickupSlotModal({
  isOpen,
  onClose,
  onCreate,
  initialDate,
}) {
  const [date, setDate] = useState(initialDate || "");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // update date when modal opens
  useEffect(() => {
    if (isOpen) {
      setDate(initialDate || "");
      setError("");
    }
  }, [isOpen, initialDate]);

  // handle modal close
  const handleClose = () => {
    if (loading) return;

    setDate(initialDate || "");
    setError("");
    onClose();
  };

  // create pickup slots
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!date) {
      setError("Please select a pickup date");
      return;
    }

    try {
      setLoading(true);
      setError("");

      await createPickupSlotsService(date);

      // refresh pickup slots
      await onCreate(date);

      handleClose();
    } catch (error) {
      setError(
        error.response?.data?.message || "Failed to create pickup slots",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onClose={handleClose} className="relative z-50">
      <div className="fixed inset-0 bg-black/40" aria-hidden="true" />

      <div className="fixed inset-0 flex items-center justify-center overflow-y-auto p-4">
        <DialogPanel className="w-full max-w-md rounded-xl bg-white p-5 shadow-xl">
          <DialogTitle className="text-secondary mb-5 text-xl font-semibold">
            Add Pickup Slots
          </DialogTitle>

          <form
            onSubmit={handleSubmit}
            noValidate
            className="flex flex-col gap-4"
          >
            {/* pickup date */}
            <div className="flex flex-col gap-1">
              <label className="text-sm font-medium text-gray-700">
                Pickup Date
              </label>

              <input
                type="date"
                value={date}
                onChange={(e) => {
                  setDate(e.target.value);
                  setError("");
                }}
                className="text-secondary focus:ring-primary w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm outline-none focus:ring-2"
              />

              {error && <p className="text-sm text-red-500">{error}</p>}
            </div>

            {/* buttons */}
            <div className="flex items-center justify-center gap-2">
              <CustomButton type="submit" disabled={loading}>
                {loading ? "Creating..." : "Create Pickup Slots"}
              </CustomButton>

              <CustomButton
                type="button"
                variant="outlined"
                disabled={loading}
                onClick={handleClose}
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
