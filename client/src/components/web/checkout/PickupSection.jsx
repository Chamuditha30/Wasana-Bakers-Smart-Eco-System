import React from "react";
import { MapPin, Clock3 } from "lucide-react";
import CustomInput from "../../../ui/CustomInput";
import { getSriLankaDateTime } from "../../../util/orderUtils";
import { useParams } from "react-router-dom";
import useBranch from "../../../hooks/useBranch";

export default function PickupSection({
  pickupDate,
  setPickupDate,
  pickupSlot,
  setPickupSlot,
  pickupSlots,
  loading,
  fetchError,
  error,
  branch
}) {

  return (
    <section className="rounded-2xl border border-gray-200 bg-white p-6">
      {/* Section heading */}
      <div className="mb-6 flex items-center gap-4">
        <span className="bg-primary flex h-8 w-8 items-center justify-center rounded-full font-bold text-white">
          3
        </span>

        <h2 className="text-secondary text-xl font-semibold">
          Pickup Information
        </h2>
      </div>

      {/* pickup date */}
      <div className="mb-6">
        <CustomInput
          label="Pickup Date"
          type="date"
          name="pickupDate"
          min={getSriLankaDateTime().date}
          value={pickupDate}
          onChange={(e) => setPickupDate(e.target.value)}
          required
        />
      </div>

      {/* pickup time */}
      <div className="mb-6">
        <h3 className="text-secondary mb-3 font-semibold">
          <Clock3 className="mr-2 inline h-5 w-5" />
          Pickup Time <span className="text-primary">*</span>
        </h3>

        {!pickupDate ? (
          <p className="text-sm text-gray-500">
            Please select a pickup date first.
          </p>
        ) : loading ? (
          <p className="text-sm text-gray-500">Loading pickup slots...</p>
        ) : fetchError ? (
          <p className="text-sm text-red-600" role="alert">
            {fetchError}
          </p>
        ) : pickupSlots.length === 0 ? (
          <p className="text-sm text-gray-500">
            No available pickup slots for this date.
          </p>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {pickupSlots.map((slot) => (
              <button
                key={slot._id}
                type="button"
                onClick={() => setPickupSlot(slot._id)}
                aria-pressed={pickupSlot === slot._id}
                className={`rounded-lg border px-3 py-3 text-sm font-medium transition-colors ${
                  pickupSlot === slot._id
                    ? "border-red-500 bg-red-50 text-red-600"
                    : "border-gray-200 bg-white text-gray-600 hover:border-red-300"
                }`}
              >
                {slot.startTime} - {slot.endTime}
              </button>
            ))}
          </div>
        )}

        {error && (
          <p className="mt-2 text-sm text-red-600" role="alert">
            {error}
          </p>
        )}
      </div>

      {/* Pickup location */}
      <div>
        <h3 className="text-secondary mb-3 font-semibold">
          <MapPin className="mr-2 inline h-5 w-5" />
          Pickup Location
        </h3>
        {branch && (
          <div className="rounded-xl border border-green-200 bg-green-50 p-4">
            <p className="font-semibold text-gray-800">{branch?.name || "Branch name unavailable"}</p>

            <p className="mt-1 text-sm text-gray-600">{branch?.address || "Address unavailable"}</p>
          </div>
        )}
        
      </div>
    </section>
  );
}
