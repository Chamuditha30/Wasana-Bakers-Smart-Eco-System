import React, { useState } from "react";
import { validatePaymentSettings } from "../../../util/settingsUtils";
import CustomInput from "../../../ui/CustomInput";
import { Switch } from "@headlessui/react";
import CustomButton from "../../../ui/CustomButton";

export default function PaymentSettingsSection({ branch, onUpdateBranch }) {
  //initialize form data
  const [formData, setFormData] = useState({
    bankDetails: {
      bankName: branch.bankDetails.bankName,
      accountName: branch.bankDetails.accountName,
      accountNumber: branch.bankDetails.accountNumber,
      branch: branch.bankDetails.branch,
    },
    paymentMethods: {
      bankTransfer: branch.paymentMethods.bankTransfer,
      payOnPickup: branch.paymentMethods.payOnPickup,
    },
  });

  //initialize loading
  const [loading, setLoading] = useState(false);

  //initialize errors
  const [errors, setErrors] = useState({});

  //handle bank detail changes
  const handleBankChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      bankDetails: {
        ...prev.bankDetails,
        [name]: value,
      },
    }));

    setErrors((prev) => ({
      ...prev,
      [name]: "",
    }));
  };

  //handle payment method changes
  const handlePaymentMethodChange = (name, value) => {
    setFormData((prev) => ({
      ...prev,
      paymentMethods: {
        ...prev.paymentMethods,
        [name]: value,
      },
    }));
  };

  //handle submit
  const handleSubmit = async (e) => {
    e.preventDefault();

    //validate form
    const validationErrors = validatePaymentSettings(formData);
    setErrors(validationErrors);

    //stop if validation fails
    if (Object.keys(validationErrors).length > 0) return;

    try {
      setLoading(true);

      await onUpdateBranch({
        bankDetails: formData.bankDetails,
        paymentMethods: formData.paymentMethods,
      });
    } catch (error) {
      console.error(
        error.response?.data?.message || "Failed to update payment settings.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col items-start justify-start">
      <h1 className="text-secondary mb-6 text-2xl font-semibold">
        Payment Settings
      </h1>

      <p className="text-muted mb-4 font-semibold">
        Manage your bank details and accepted payment methods
      </p>

      <form
        onSubmit={handleSubmit}
        noValidate
        className="flex w-full flex-col items-start justify-start gap-2"
      >
        <div className="flex w-full flex-col gap-4">
          <p className="text-secondary text-lg font-semibold">Bank Details</p>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <CustomInput
              id="bankName"
              label="Bank Name"
              name="bankName"
              value={formData.bankDetails.bankName}
              onChange={handleBankChange}
              error={errors.bankName}
              required
            />

            <CustomInput
              id="accountName"
              label="Account Name"
              name="accountName"
              value={formData.bankDetails.accountName}
              onChange={handleBankChange}
              error={errors.accountName}
              required
            />

            <CustomInput
              id="accountNumber"
              label="Account Number"
              name="accountNumber"
              value={formData.bankDetails.accountNumber}
              onChange={handleBankChange}
              error={errors.accountNumber}
              required
            />

            <CustomInput
              id="bankBranch"
              label="Bank Branch"
              name="branch"
              value={formData.bankDetails.branch}
              onChange={handleBankChange}
              error={errors.branch}
              required
            />
          </div>
        </div>

        <div className="flex w-full flex-col gap-4">
          <p className="text-secondary text-lg font-semibold">
            Accepted Payment Methods
          </p>

          {/* Bank transfer */}
          <div className="border-border flex items-center justify-between gap-4 rounded-lg border p-4">
            <div>
              <p className="text-secondary font-semibold">Bank Transfer</p>
              <p className="text-muted text-sm">
                Customers can pay through a bank transfer.
              </p>
            </div>

            <Switch
              checked={formData.paymentMethods.bankTransfer}
              onChange={(value) =>
                handlePaymentMethodChange("bankTransfer", value)
              }
              className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full transition-colors ${
                formData.paymentMethods.bankTransfer
                  ? "bg-primary"
                  : "bg-gray-300"
              }`}
            >
              <span
                className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ${
                  formData.paymentMethods.bankTransfer
                    ? "translate-x-5"
                    : "translate-x-0.5"
                }`}
              />
            </Switch>
          </div>

          {/* Pay on pickup */}
          <div className="border-border flex items-center justify-between gap-4 rounded-lg border p-4">
            <div>
              <p className="text-secondary font-semibold">Pay on Pickup</p>
              <p className="text-muted text-sm">
                Customers can pay when collecting their orders.
              </p>
            </div>

            <Switch
              checked={formData.paymentMethods.payOnPickup}
              onChange={(value) =>
                handlePaymentMethodChange("payOnPickup", value)
              }
              className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full transition-colors ${
                formData.paymentMethods.payOnPickup
                  ? "bg-primary"
                  : "bg-gray-300"
              }`}
            >
              <span
                className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ${
                  formData.paymentMethods.payOnPickup
                    ? "translate-x-5"
                    : "translate-x-0.5"
                }`}
              />
            </Switch>
          </div>
        </div>

        <CustomButton type="submit" disabled={loading}>
          {loading ? "Saving..." : "Save Changes"}
        </CustomButton>
      </form>
    </div>
  );
}
