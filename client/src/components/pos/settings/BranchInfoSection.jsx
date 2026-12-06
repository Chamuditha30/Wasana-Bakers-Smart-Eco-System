import React, { useState } from "react";
import CustomInput from "../../../ui/CustomInput";
import CustomButton from "../../../ui/CustomButton";
import { validateBranchInfo } from "../../../util/settingsUtils";

export default function BranchInfoSection({ branch, onUpdateBranch }) {
  //initialize form data
  const [formData, setFormData] = useState({
    name: branch.name,
    address: branch.address,
    phone: branch.phone,
  });

  //initialize loading
  const [loading, setLoading] = useState(false);

  //initialize errors
  const [errors, setErrors] = useState({});

  //handle input changes
  const handleInputChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setErrors((prev) => ({
      ...prev,
      [name]: "",
    }));
  };

  //handle submit
  const handleSubmit = async (e) => {
    e.preventDefault();

    //validate form
    const validationErrors = validateBranchInfo(formData);

    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) return;

    try {
      setLoading(true);

      //update branch
      await onUpdateBranch(formData);
    } catch (error) {
      console.error(
        error.response?.data?.message || "Failed to update branch.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col items-start justify-start">
      {/* section title */}
      <h1 className="text-secondary mb-6 text-2xl font-semibold">
        Branch Information
      </h1>

      <form
        onSubmit={handleSubmit}
        noValidate
        className="flex w-full flex-col items-start justify-start gap-2"
      >
        <p className="text-muted font-semibold">{branch.name}</p>

        <CustomInput
          label="Branch Address"
          name="address"
          value={formData.address}
          onChange={handleInputChange}
          placeholder="Enter branch address"
          required
          error={errors.address}
        />

        <CustomInput
          label="Branch Phone"
          name="phone"
          value={formData.phone}
          onChange={handleInputChange}
          placeholder="Enter branch phone"
          required
          error={errors.phone}
        />

        <CustomButton type="submit" disabled={loading}>
          {loading ? "Saving..." : "Save Changes"}
        </CustomButton>
      </form>
    </div>
  );
}
