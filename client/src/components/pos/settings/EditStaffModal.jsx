import {
  Dialog,
  DialogPanel,
  DialogTitle,
  Listbox,
  ListboxButton,
  ListboxOption,
  ListboxOptions,
} from "@headlessui/react";

import React, { useEffect, useState } from "react";
import { ChevronDown, Check } from "lucide-react";

import CustomInput from "../../../ui/CustomInput";
import CustomButton from "../../../ui/CustomButton";
import {
  updateStaff,
  resetStaffPassword,
} from "../../../services/settingsService";

const roles = [
  { value: "staff", label: "Staff" },
  { value: "admin", label: "Admin" },
];

export default function EditStaffModal({ isOpen, onClose, staff, onUpdate }) {
  const [data, setData] = useState({
    name: "",
    role: "staff",
  });

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [resetLoading, setResetLoading] = useState(false);
  const [temporaryPassword, setTemporaryPassword] = useState("");
  const [copied, setCopied] = useState(false);

  //set selected staff data
  useEffect(() => {
    if (staff) {
      setData({
        name: staff.name,
        role: staff.role,
      });

      setErrors({});
      setTemporaryPassword("");
      setCopied(false);
    }
  }, [staff]);

  //handle input changes
  const handleInputChange = (e) => {
    const { name, value } = e.target;

    setData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setErrors((prev) => ({
      ...prev,
      [name]: "",
    }));
  };

  //reset modal
  const handleClose = () => {
    if (loading || resetLoading) return;

    setErrors({});
    setTemporaryPassword("");
    setCopied(false);

    onClose();
  };

  //update staff profile
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!data.name.trim()) {
      setErrors({ name: "Name is required" });
      return;
    }

    try {
      setLoading(true);

      await updateStaff(staff._id, {
        name: data.name.trim(),
        role: data.role,
      });

      await onUpdate();

      onClose();
    } catch (error) {
      console.error(
        error.response?.data?.message || "Failed to update staff profile.",
      );
    } finally {
      setLoading(false);
    }
  };

  //reset staff password
  const handleResetPassword = async () => {
    try {
      setResetLoading(true);

      const temporaryPassword = await resetStaffPassword(staff._id);

      //save temporary password
      setTemporaryPassword(temporaryPassword);

      //copy temporary password automatically
      await navigator.clipboard.writeText(temporaryPassword);

      setCopied(true);
    } catch (error) {
      setCopied(false);

      console.error(
        error.response?.data?.message || "Failed to reset staff password.",
      );
    } finally {
      setResetLoading(false);
    }
  };

  //copy temporary password again
  const handleCopyPassword = async () => {
    try {
      await navigator.clipboard.writeText(temporaryPassword);
      setCopied(true);
    } catch (error) {
      console.error("Failed to copy password.");
    }
  };

  return (
    <Dialog open={isOpen} onClose={handleClose} className="relative z-50">
      <div className="fixed inset-0 bg-black/40" aria-hidden="true" />

      <div className="fixed inset-0 flex items-center justify-center overflow-y-auto p-4">
        <DialogPanel className="w-full max-w-lg rounded-xl bg-white p-4 shadow-xl">
          <DialogTitle className="mb-6 text-xl font-semibold">
            Edit Staff Profile
          </DialogTitle>

          <form
            onSubmit={handleSubmit}
            noValidate
            className="flex flex-col gap-4"
          >
            {/* staff name */}
            <CustomInput
              label="Name"
              name="name"
              value={data.name}
              onChange={handleInputChange}
              placeholder="Enter staff name"
              required
              error={errors.name}
            />

            {/* staff role */}
            <div className="flex flex-col gap-1">
              <label className="text-sm font-medium text-gray-700">
                User Role
              </label>

              <Listbox
                value={data.role}
                onChange={(value) =>
                  setData((prev) => ({
                    ...prev,
                    role: value,
                  }))
                }
              >
                <div className="relative">
                  <ListboxButton className="flex w-full items-center justify-between rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-left text-sm">
                    <span>
                      {roles.find((role) => role.value === data.role)?.label}
                    </span>

                    <ChevronDown size={18} />
                  </ListboxButton>

                  <ListboxOptions className="absolute z-10 mt-1 w-full rounded-lg border border-gray-200 bg-white p-1 shadow-lg">
                    {roles.map((role) => (
                      <ListboxOption
                        key={role.value}
                        value={role.value}
                        className="cursor-pointer rounded-md px-3 py-2 text-sm data-[focus]:bg-gray-100"
                      >
                        {role.label}
                      </ListboxOption>
                    ))}
                  </ListboxOptions>
                </div>
              </Listbox>
            </div>

            {/* save changes */}
            <CustomButton type="submit" disabled={loading}>
              {loading ? "Saving..." : "Save Changes"}
            </CustomButton>
          </form>

          {/* password reset section */}
          <div className="my-5 border-t border-gray-200 pt-5">
            <p className="mb-2 font-medium text-gray-800">Reset Password</p>

            <p className="mb-3 text-sm text-gray-500">
              Generate a new temporary password for this staff member.
            </p>

            <CustomButton
              onClick={handleResetPassword}
              disabled={resetLoading}
              variant="secondary"
            >
              {resetLoading ? "Resetting..." : "Reset Password"}
            </CustomButton>

            {/* temporary password */}
            {temporaryPassword && (
              <div className="mt-4 rounded-lg border border-green-200 bg-green-50 p-3">
                <div className="mb-2 flex items-center gap-2 text-sm font-medium text-green-700">
                  <Check size={18} />
                  Password reset successfully
                </div>

                <CustomInput
                  label="Temporary Password"
                  value={temporaryPassword}
                  disabled
                />

                <div className="mt-3">
                  <CustomButton
                    onClick={handleCopyPassword}
                    variant="secondary"
                  >
                    {copied ? "Copied!" : "Copy Password"}
                  </CustomButton>
                </div>
              </div>
            )}
          </div>

          {/* close button */}
          <div className="flex justify-end">
            <CustomButton
              variant="outlined"
              onClick={handleClose}
              disabled={loading || resetLoading}
            >
              Close
            </CustomButton>
          </div>
        </DialogPanel>
      </div>
    </Dialog>
  );
}
