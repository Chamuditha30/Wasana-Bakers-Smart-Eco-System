import React from "react";
import CustomButton from "../../../ui/CustomButton";
import CustomInput from "../../../ui/CustomInput";

export default function TrackOrderSearchSection({
  orderReference,
  setOrderReference,
  onSearch,
  loading,
}) {
  return (
    <section className="rounded-2xl border border-gray-200 bg-white p-6">
      <form onSubmit={onSearch} className="space-y-4">
        {/* Order Reference */}
        <CustomInput
          label="Order Reference"
          type="text"
          placeholder="Enter your order reference"
          value={orderReference}
          onChange={(e) =>
            setOrderReference(e.target.value)
          }
          required
          disabled={loading}
        />

        {/* Track Order Button */}
        <div className="flex justify-center pt-2">
          <CustomButton
            type="submit"
            variant="primary"
            disabled={loading}
          >
            {loading ? "Tracking Order..." : "Track Order"}
          </CustomButton>
        </div>
      </form>
    </section>
  );
}
