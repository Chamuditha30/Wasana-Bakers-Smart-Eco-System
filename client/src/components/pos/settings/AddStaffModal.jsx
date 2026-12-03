import {
  Dialog,
  DialogPanel,
  DialogTitle,
  Listbox,
  ListboxButton,
  ListboxOption,
  ListboxOptions,
} from "@headlessui/react";

import React, { useState } from "react";
import { Copy, Check, ChevronDown } from "lucide-react";

import CustomInput from "../../../ui/CustomInput";
import CustomButton from "../../../ui/CustomButton";
import { createStaff } from "../../../services/settingsService";

const initialStaffData = {
  name: "",
  email: "",
  role: "staff",
};

const roles = [
  { value: "staff", label: "Staff" },
  { value: "admin", label: "Admin" },
];

export default function AddStaffModal({ isOpen, onClose, onCreate }) {
  const [data, setData] = useState(initialStaffData);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [createdStaff, setCreatedStaff] = useState(null);
  const [copied, setCopied] = useState(false);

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

  //validate form
  const validateForm = () => {
    const newErrors = {};

    if (!data.name.trim()) {
      newErrors.name = "Name is required";
    }

    if (!data.email.trim()) {
      newErrors.email = "Email is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
      newErrors.email = "Enter a valid email address";
    }

    return newErrors;
  };

  //reset form
  const resetForm = () => {
    setData(initialStaffData);
    setErrors({});
    setCreatedStaff(null);
    setCopied(false);
  };

  //handle modal close
  const handleClose = () => {
    if (loading) return;

    resetForm();
    onClose();
  };

  //copy temporary password
  const handleCopyPassword = async () => {
    try {
      await navigator.clipboard.writeText(createdStaff.temporaryPassword);

      setCopied(true);
    } catch (error) {
      console.error("Failed to copy password.");
    }
  };

  //handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();

    const validationErrors = validateForm();
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) return;

    try {
      setLoading(true);

      //create staff account
      const response = await createStaff({
        name: data.name.trim(),
        email: data.email.trim(),
        role: data.role,
      });

      //show created account details
      setCreatedStaff(response);

      //refresh staff profiles
      await onCreate();
    } catch (error) {
      const message = error.response?.data?.message;

      if (message?.toLowerCase().includes("email")) {
        setErrors({ email: message });
      } else {
        console.error(message || "Failed to create account.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onClose={handleClose} className="relative z-50">
      <div className="fixed inset-0 bg-black/40" aria-hidden="true" />

      <div className="fixed inset-0 flex items-center justify-center overflow-y-auto p-4">
        <DialogPanel className="w-full max-w-lg rounded-xl bg-white p-4 shadow-xl">
          {createdStaff ? (
            <>
              <div className="mb-6 flex flex-col items-center gap-2 text-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-green-100 text-green-600">
                  <Check size={24} />
                </div>

                <DialogTitle className="text-xl font-semibold">
                  Account Created Successfully!
                </DialogTitle>

                <p className="text-sm text-gray-500">
                  Share these login credentials with the user.
                </p>
              </div>

              <div className="mb-6 flex flex-col gap-4">
                <CustomInput
                  label="Name"
                  value={createdStaff.user.name}
                  disabled
                />

                <CustomInput
                  label="Email Address"
                  value={createdStaff.user.email}
                  disabled
                />

                <CustomInput
                  label="Role"
                  value={createdStaff.user.role}
                  disabled
                />

                <CustomInput
                  label="Temporary Password"
                  value={createdStaff.temporaryPassword}
                  disabled
                />
              </div>

              <div className="flex w-full items-center justify-center gap-2">
                <CustomButton onClick={handleCopyPassword}>
                  {copied ? <>Copied</> : <>Copy Password</>}
                </CustomButton>

                <CustomButton variant="outlined" onClick={handleClose}>
                  Close
                </CustomButton>
              </div>
            </>
          ) : (
            <>
              <DialogTitle className="mb-6 text-xl font-semibold">
                Add New User
              </DialogTitle>

              <form
                onSubmit={handleSubmit}
                noValidate
                className="flex flex-col gap-3"
              >
                <CustomInput
                  label="Name"
                  name="name"
                  value={data.name}
                  onChange={handleInputChange}
                  placeholder="Enter name"
                  required
                  error={errors.name}
                />

                <CustomInput
                  label="Email Address"
                  name="email"
                  type="email"
                  value={data.email}
                  onChange={handleInputChange}
                  placeholder="Enter email address"
                  required
                  error={errors.email}
                />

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
                          {
                            roles.find((role) => role.value === data.role)
                              ?.label
                          }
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

                <div className="flex w-full items-center justify-center gap-2">
                  <CustomButton type="submit" disabled={loading}>
                    {loading ? "Creating..." : "Create Account"}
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
            </>
          )}
        </DialogPanel>
      </div>
    </Dialog>
  );
}
