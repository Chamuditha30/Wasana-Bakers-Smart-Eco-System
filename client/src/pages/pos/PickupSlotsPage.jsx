import React, { useEffect, useState } from "react";

import CustomButton from "../../ui/CustomButton";

import {
  activatePickupSlotService,
  deactivatePickupSlotService,
  getPickupSlotsByDateService,
} from "../../services/pickupSlotService";
import PickupSlotItem from "../../components/pos/pickupSlot/PickupSlotItem";
import LoadingSkeleton from "../../ui/LoadingSkeleton";
import EmptyState from "../../ui/EmptyState";
import AddPickupSlotModal from "../../components/pos/pickupSlot/AddPickupSlotModal";

// get today's date in YYYY-MM-DD format
const getToday = () => {
  const today = new Date();

  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

export default function PickupSlotsPage() {
  const [selectedDate, setSelectedDate] = useState(getToday());

  const [pickupSlots, setPickupSlots] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);

  //get pickup slots
  const fetchPickupSlots = async (date = selectedDate) => {
    try {
      setLoading(true);
      setError("");

      const data = await getPickupSlotsByDateService(date);

      const slots = data.flatMap((item) => item.pickupSlots);

      setPickupSlots(slots);
    } catch (error) {
      setError(
        error.response?.data?.message || "Failed to retrieve pickup slots",
      );
    } finally {
      setLoading(false);
    }
  };

  //fetch when selected date changes
  useEffect(() => {
    fetchPickupSlots();
  }, [selectedDate]);

  //activate / deactivate pickup slot
  const handleToggle = async (id, isActive) => {
    try {
      setUpdatingId(id);
      setError("");

      if (isActive) {
        await activatePickupSlotService(id);
      } else {
        await deactivatePickupSlotService(id);
      }

      //update local state
      setPickupSlots((prev) =>
        prev.map((slot) => (slot._id === id ? { ...slot, isActive } : slot)),
      );
    } catch (error) {
      setError(error.response?.data?.message || "Failed to update pickup slot");
    } finally {
      setUpdatingId(null);
    }
  };

  //handle successfully created pickup slots
  const handleSlotsCreated = async (date) => {
    setSelectedDate(date);

    //refresh directly if the selected date is unchanged
    if (date === selectedDate) {
      await fetchPickupSlots(date);
    }
  };

  return (
    <div className="bg-surface min-h-screen w-full p-2 pb-40 md:p-4">
      {/* page heading */}
      <h1 className="text-secondary mb-4 text-2xl font-semibold md:text-3xl">
        Pickup Slots
      </h1>

      {/* date filter and add button */}
      <div className="mb-5 flex items-end justify-between gap-3">
        {/* date picker */}
        <input
          type="date"
          value={selectedDate}
          onChange={(e) => setSelectedDate(e.target.value)}
          className="text-secondary focus:ring-primary rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm outline-none focus:ring-2"
        />

        <div>
          <CustomButton onClick={() => setShowAddModal(true)}>
            <span className="hidden md:block">Add Pickup Slots</span>
            <span className="block md:hidden">Add</span>
          </CustomButton>
        </div>
      </div>

      {/* error message */}
      {error && (
        <div className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-600">
          {error}
        </div>
      )}

      {/* pickup slots */}
      {loading ? (
        <LoadingSkeleton type="lines" count={8} />
      ) : pickupSlots.length === 0 ? (
        <EmptyState
          actionLabel="Add Pickup Slot"
          onAction={() => setShowAddModal(true)}
        />
      ) : (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
          {pickupSlots.map((slot) => (
            <PickupSlotItem
              key={slot._id}
              slot={slot}
              onToggle={handleToggle}
              isUpdating={updatingId === slot._id}
            />
          ))}
        </div>
      )}

      <AddPickupSlotModal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        onCreate={handleSlotsCreated}
        initialDate={selectedDate}
      />
    </div>
  );
}
