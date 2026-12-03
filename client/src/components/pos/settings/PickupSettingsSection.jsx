import React, { useState } from "react";
import { validatePickupSettings } from "../../../util/settingsUtils";
import CustomInput from "../../../ui/CustomInput";
import CustomButton from "../../../ui/CustomButton";

export default function PickupSettingsSection({ branch, onUpdateBranch }) {
  //initialize form data
  const [formData, setFormData] = useState({
    slotDurationMinutes: branch.pickupSettings.slotDurationMinutes,
    defaultCapacity: branch.pickupSettings.defaultCapacity,
  });

  //initialize loading
  const [loading, setLoading] = useState(false);

  //initialize errors
  const [errors, setErrors] = useState({});

  //handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    //clear field error
    setErrors((prev) => ({
      ...prev,
      [name]: "",
    }));
  };

  //handle submit
  const handleSubmit = async (e) => {
    e.preventDefault();

    //validate form
    const validationErrors = validatePickupSettings(formData);
    setErrors(validationErrors);

    //stop if validation fails
    if (Object.keys(validationErrors).length > 0) return;

    try {
      setLoading(true);

      await onUpdateBranch({
        pickupSettings: {
          slotDurationMinutes: Number(formData.slotDurationMinutes),
          defaultCapacity: Number(formData.defaultCapacity),
        },
      });
    } catch (error) {
      console.error(
        error.response?.data?.message || "Failed to update pickup settings.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col items-start justify-start">
      <h1 className="text-secondary mb-6 text-2xl font-semibold">
        Pickup Settings
      </h1>

      <p className="text-muted mb-4 font-semibold">
        Manage your branch's pickup slot duration and order capacity
      </p>

      <form
        onSubmit={handleSubmit}
        noValidate
        className="flex w-full flex-col items-start justify-start gap-2"
      >
        {/* slot duration */}
        <CustomInput
          label="Slot Duration (Minutes)"
          name="slotDurationMinutes"
          type="number"
          min="1"
          value={formData.slotDurationMinutes}
          onChange={handleChange}
          error={errors.slotDurationMinutes}
          required
        />

        {/* default capacity */}
        <CustomInput
          label="Default Capacity (Orders)"
          name="defaultCapacity"
          type="number"
          min="1"
          value={formData.defaultCapacity}
          onChange={handleChange}
          error={errors.defaultCapacity}
          required
        />

        {/* input descriptions */}
        <div className="text-muted flex flex-col gap-2 text-xs">
          <p>Slot Duration: How long each pickup time slot lasts.</p>
          <p>
            Default Capacity: Maximum number of orders accepted per pickup slot.
          </p>
        </div>

        <CustomButton type="submit" disabled={loading}>
          {loading ? "Saving..." : "Save Changes"}
        </CustomButton>
      </form>
    </div>
  );
}
