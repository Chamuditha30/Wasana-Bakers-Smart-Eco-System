import React, { useState } from "react";
import logo from "../../images/logo.webp";
import CustomInput from "../../ui/CustomInput";
import CustomButton from "../../ui/CustomButton";
import { useNavigate } from "react-router-dom";
import { changeUserPassword } from "../../services/authService";
import { useAuth } from "../../hooks/useAuth";

export default function ChangePasswordPage() {
  //initialize auth
  const { checkAuth } = useAuth();

  //initialize navigate
  const navigate = useNavigate();

  //initialize data
  const [data, setData] = useState({
    currentPassword: "",
    newPassword: "",
  });

  //initialize error and loading
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  //handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    setData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setError("");
  };

  //handle password change
  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setLoading(true);

    try {
      await changeUserPassword(data);

      //refresh authentication state
      await checkAuth();

      //navigate to dashboard
      navigate("/dashboard", { replace: true });
    } catch (error) {
      setError(
        error.response?.data?.message ||
          "Unable to change password. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-secondary flex min-h-screen w-full flex-col items-center justify-center gap-2 p-6">
      {/* logo */}
      <img src={logo} alt="logo" className="size-16" />

      {/* headers */}
      <h1 className="text-2xl font-bold text-white">Wasana Bakers</h1>
      <p className="font-semibold text-white/50">POS & Management System</p>

      {/* change password form */}
      <form
        onSubmit={handleSubmit}
        className="mt-2 flex w-full flex-col items-center justify-center gap-4 rounded-xl bg-white p-6 md:w-1/2"
      >
        {/* title */}
        <h1 className="text-muted text-2xl font-semibold">
          Change Your Password
        </h1>

        <p className="text-tertiary text-center text-sm">
          Please change your temporary password before continuing.
        </p>

        {/* inputs */}
        <CustomInput
          label="Current Password"
          name="currentPassword"
          type="password"
          placeholder="Enter your current password"
          value={data.currentPassword}
          onChange={handleChange}
          required
          disabled={loading}
        />

        <CustomInput
          label="New Password"
          name="newPassword"
          type="password"
          placeholder="Enter your new password"
          value={data.newPassword}
          onChange={handleChange}
          required
          disabled={loading}
        />

        {/* error message */}
        {error && (
          <p className="w-full text-sm text-red-600" role="alert">
            {error}
          </p>
        )}

        <CustomButton type="submit" disabled={loading}>
          {loading ? "Changing Password..." : "Change Password"}
        </CustomButton>
      </form>
    </div>
  );
}
