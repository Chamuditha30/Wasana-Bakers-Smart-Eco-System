import React, { useState } from "react";
import { validateOpeningHours } from "../../../util/settingsUtils";
import CustomButton from "../../../ui/CustomButton";
import { Input } from "@headlessui/react";

//initialize days
const days = [
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
  "saturday",
  "sunday",
];

export default function OpeningHoursSection({ branch, onUpdateBranch }) {
  //initialize form data
  const [formData, setFormData] = useState(branch.openingHours);

  //initialize loading
  const [loading, setLoading] = useState(false);

  //initialize errors
  const [errors, setErrors] = useState({});

  //handle time changes
  const handleTimeChange = (day, field, value) => {
    setFormData((prev) => ({
      ...prev,
      [day]: {
        ...prev[day],
        [field]: value,
      },
    }));

    // clear day errors
    setErrors((prev) => ({
      ...prev,
      [day]: {
        ...prev[day],
        [field]: "",
      },
    }));
  };

  //handle submit
  const handleSubmit = async (e) => {
    e.preventDefault();

    //validate form
    const validationErrors = validateOpeningHours(formData);
    setErrors(validationErrors);

    //stop if validation fails
    if (Object.keys(validationErrors).length > 0) return;

    try {
      setLoading(true);

      await onUpdateBranch({
        openingHours: formData,
      });
    } catch (error) {
      console.error(
        error.response?.data?.message || "Failed to update opening hours.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col items-start justify-start pb-40">
      {/* section title */}
      <h1 className="text-secondary mb-6 text-2xl font-semibold">
        Opening Hours
      </h1>

      <p className="text-muted mb-4 font-semibold">
        Manage your branch's weekly opening and closing times
      </p>

      <form
        onSubmit={handleSubmit}
        noValidate
        className="flex w-full flex-col items-start justify-start gap-2"
      >
        {/* days */}
        {days.map((day) => (
          <div
            key={day}
            className="border-border w-full rounded-lg border p-2 md:p-4"
          >
            {/* day name */}
            <p className="text-secondary mb-3 capitalize">{day}</p>

            {/* time inputs */}
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {/* opening time */}
              <div className="flex flex-col gap-1">
                <label htmlFor={`${day}-open`} className="text-muted">
                  Opening Time
                </label>

                <Input
                  id={`${day}-open`}
                  type="time"
                  value={formData[day].open}
                  onChange={(e) =>
                    handleTimeChange(day, "open", e.target.value)
                  }
                  className="focus:border-primary rounded-lg border border-gray-300 p-3 text-sm focus:outline-none"
                />

                {errors[day]?.open && (
                  <p className="text-xs text-red-600">{errors[day].open}</p>
                )}
              </div>

              {/* closing time */}
              <div className="flex flex-col gap-1">
                <label htmlFor={`${day}-close`} className="text-muted">
                  Closing Time
                </label>

                <Input
                  id={`${day}-close`}
                  type="time"
                  value={formData[day].close}
                  onChange={(e) =>
                    handleTimeChange(day, "close", e.target.value)
                  }
                  className="focus:border-primary rounded-lg border border-gray-300 p-3 text-sm focus:outline-none"
                />

                {errors[day]?.close && (
                  <p className="text-xs text-red-600">{errors[day].close}</p>
                )}
              </div>
            </div>
          </div>
        ))}

        <CustomButton type="submit" disabled={loading}>
          {loading ? "Saving..." : "Save Changes"}
        </CustomButton>
      </form>
    </div>
  );
}
