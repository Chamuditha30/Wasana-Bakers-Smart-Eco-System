import React from "react";
import { Switch } from "@headlessui/react";
import { Clock } from "lucide-react";

import CustomButton from "../../../ui/CustomButton";

export default function PickupSlotItem({ slot, onToggle, isUpdating }) {
  // calculate booking percentage
  const percentage =
    slot.capacity > 0 ? (slot.bookedCount / slot.capacity) * 100 : 0;

  // determine progress color
  const progressColor =
    percentage <= 33
      ? "bg-green-500"
      : percentage <= 66
        ? "bg-yellow-500"
        : "bg-red-500";

  // format time
  const formatTime = (time) => {
    const [hour, minute] = time.split(":");
    const date = new Date();
    date.setHours(Number(hour), Number(minute));

    return date.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-4">
      {/* time and status */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Clock size={18} className="text-primary" />

          <h3 className="text-secondary font-semibold">
            {formatTime(slot.startTime)} - {formatTime(slot.endTime)}
          </h3>
        </div>

        <span
          className={`rounded-full px-2 py-1 text-xs font-medium ${
            slot.isActive
              ? "bg-green-100 text-green-700"
              : "bg-red-100 text-red-700"
          }`}
        >
          {slot.isActive ? "Active" : "Inactive"}
        </span>
      </div>

      {/* capacity details */}
      <div className="mt-4">
        <div className="mb-2 flex items-center justify-between text-sm">
          <span className="text-gray-600">
            {slot.bookedCount} / {slot.capacity} booked
          </span>

          <span className="text-gray-500">
            {slot.availableCapacity} available
          </span>
        </div>

        {/* progress bar */}
        <div className="h-2.5 w-full overflow-hidden rounded-full bg-gray-100">
          <div
            className={`h-full rounded-full transition-all duration-300 ${progressColor}`}
            style={{
              width: `${Math.min(percentage, 100)}%`,
            }}
          />
        </div>
      </div>

      {/* activation toggle */}
      <div className="mt-4 flex items-center justify-between border-t border-gray-100 pt-3">
        <span className="text-sm text-gray-600">Allow customer bookings</span>

        <Switch
          checked={slot.isActive}
          onChange={(checked) => onToggle(slot._id, checked)}
          disabled={isUpdating}
          className={`${
            slot.isActive ? "bg-primary" : "bg-gray-300"
          } relative inline-flex h-6 w-11 items-center rounded-full transition disabled:opacity-50`}
        >
          <span
            className={`${
              slot.isActive ? "translate-x-6" : "translate-x-1"
            } inline-block h-4 w-4 transform rounded-full bg-white transition`}
          />
        </Switch>
      </div>
    </div>
  );
}
