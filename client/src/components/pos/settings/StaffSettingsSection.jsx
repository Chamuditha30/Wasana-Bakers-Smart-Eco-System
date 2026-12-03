import React, { useEffect, useState } from "react";
import CustomInput from "../../../ui/CustomInput";
import CustomButton from "../../../ui/CustomButton";
import {
  validateUserPassword,
  validateUserProfile,
} from "../../../util/settingsUtils";
import {
  activateStaff,
  changeAdminPassword,
  deactivateStaff,
  getAllStaff,
  updateAdminProfile,
} from "../../../services/settingsService";
import LoadingSkeleton from "../../../ui/LoadingSkeleton";
import EmptyState from "../../../ui/EmptyState";
import AddStaffModal from "./AddStaffModal";
import EditStaffModal from "./EditStaffModal";

export default function StaffSettingsSection({ user, updateUser }) {
  //initialize name
  const [profileData, setProfileData] = useState({
    name: user.name,
  });

  //initialize oassword form data
  const [passwordData, setPasswordData] = useState({
    currentPassword: "",
    newPassword: "",
  });

  //initialize staff data
  const [staffData, setStaffData] = useState([]);

  //initialize profile loading
  const [profileLoading, setProfileLoading] = useState(false);

  //initialize profile errors
  const [profileErrors, setProfileErrors] = useState({});

  //initialize password loading
  const [passwordLoading, setPasswordLoading] = useState(false);

  //initialize password errors
  const [passwordErrors, setPasswordErrors] = useState({});

  //initialize staff loading
  const [staffLoading, setStaffLoading] = useState(false);

  //initialize add staff modal
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  //initialize edit staff modal
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [selectedStaff, setSelectedStaff] = useState(null);

  //handle profile input changes
  const handleProfileChange = (e) => {
    const { name, value } = e.target;

    setProfileData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setProfileErrors((prev) => ({
      ...prev,
      [name]: "",
    }));
  };

  //handle password input changes
  const handlePasswordChange = (e) => {
    const { name, value } = e.target;

    setPasswordData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setPasswordErrors((prev) => ({
      ...prev,
      [name]: "",
    }));
  };

  //update admin profile
  const handleProfileSubmit = async (e) => {
    e.preventDefault();

    const validationErrors = validateUserProfile(profileData);
    setProfileErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) return;

    try {
      setProfileLoading(true);

      const response = await updateAdminProfile(user._id, {
        name: profileData.name.trim(),
      });

      //update authentication context
      updateUser(response);
    } catch (error) {
      console.error(
        error.response?.data?.message || "Failed to update admin profile.",
      );
    } finally {
      setProfileLoading(false);
    }
  };

  //change admin password
  const handlePasswordSubmit = async (e) => {
    e.preventDefault();

    const validationErrors = validateUserPassword(passwordData);
    setPasswordErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) return;

    try {
      setPasswordLoading(true);

      await changeAdminPassword({
        currentPassword: passwordData.currentPassword,
        newPassword: passwordData.newPassword,
      });

      //clear password fields after success
      setPasswordData({
        currentPassword: "",
        newPassword: "",
      });

      setPasswordErrors({});
    } catch (error) {
      const message = error.response?.data?.message;

      if (message === "Current password is incorrect") {
        setPasswordErrors({
          currentPassword: message,
        });
      } else {
        console.error(message || "Failed to change password.");
      }
    } finally {
      setPasswordLoading(false);
    }
  };

  //get all staff profiles
  const getStaff = async () => {
    try {
      setStaffLoading(true);

      const response = await getAllStaff();

      setStaffData(response);
    } catch (error) {
      console.error(
        error.response?.data?.message || "Failed to fetch staff profiles.",
      );
    } finally {
      setStaffLoading(false);
    }
  };

  useEffect(() => {
    getStaff();
  }, []);

  //exclude logged in user
  const filteredStaff = staffData.filter((staff) => staff._id !== user._id);

  //toggle staff account status
  const handleToggleStaff = async (staff) => {
    try {
      if (staff.isActive) {
        await deactivateStaff(staff._id);
      } else {
        await activateStaff(staff._id);
      }

      //refresh staff profiles
      await getStaff();
    } catch (error) {
      console.error(
        error.response?.data?.message || "Failed to update staff status.",
      );
    }
  };

  return (
    <div className="flex flex-col items-start justify-start pb-40">
      {/* section title */}
      <h1 className="text-secondary mb-6 text-2xl font-semibold">
        Staff Settings
      </h1>

      {/* admin settings */}
      <div className="mb-6 w-full">
        <p className="text-secondary mb-4 text-xl font-semibold">
          Admin Profile
        </p>

        <form
          onSubmit={handleProfileSubmit}
          noValidate
          className="mb-6 flex w-full items-end justify-between gap-3"
        >
          <CustomInput
            label="Admin Name"
            name="name"
            value={profileData.name}
            onChange={handleProfileChange}
            placeholder="Enter admin name"
            required
            error={profileErrors.name}
          />

          <div>
            <CustomButton type="submit" disabled={profileLoading}>
              {profileLoading ? "Saving..." : "Save"}
            </CustomButton>
          </div>
        </form>

        <p className="text-secondary mb-4 text-xl font-semibold">
          Change Password
        </p>

        <form
          onSubmit={handlePasswordSubmit}
          noValidate
          className="flex w-full flex-col items-start gap-3"
        >
          <CustomInput
            label="Current Password"
            name="currentPassword"
            type="password"
            value={passwordData.currentPassword}
            onChange={handlePasswordChange}
            placeholder="Enter current password"
            required
            error={passwordErrors.currentPassword}
          />

          <CustomInput
            label="New Password"
            name="newPassword"
            type="password"
            value={passwordData.newPassword}
            onChange={handlePasswordChange}
            placeholder="Enter new password"
            required
            error={passwordErrors.newPassword}
          />

          <CustomButton type="submit" disabled={passwordLoading}>
            {passwordLoading ? "Saving..." : "Change Password"}
          </CustomButton>
        </form>
      </div>

      <div className="w-full">
        <div className="flex justify-between">
          <p className="text-secondary mb-6 text-xl font-semibold">
            Staff Profiles
          </p>

          <div>
            <CustomButton onClick={() => setIsAddModalOpen(true)}>
              Add <span className="hidden md:block">Staff</span>
            </CustomButton>
          </div>
        </div>

        {staffLoading ? (
          <LoadingSkeleton type="lines" count={8} />
        ) : staffData.length === 0 ? (
          <EmptyState
            actionLabel="Add Staff"
            onAction={() => setIsAddModalOpen(true)}
          />
        ) : (
          <div className="flex flex-col gap-2">
            {staffLoading ? (
              <LoadingSkeleton type="lines" count={8} />
            ) : filteredStaff.length === 0 ? (
              <EmptyState
                actionLabel="Add Staff"
                onAction={() => setIsAddModalOpen(true)}
              />
            ) : (
              <div className="flex flex-col gap-2">
                {filteredStaff.map((staff) => (
                  <div
                    key={staff._id}
                    className="border-border flex cursor-pointer items-center justify-between gap-4 rounded-lg border bg-white p-4 transition-colors duration-300 ease-out hover:bg-slate-100"
                  >
                    <p>
                      {staff.name} - {staff.role}
                    </p>

                    <div className="flex gap-2">
                      <CustomButton
                        variant="secondary"
                        onClick={() => {
                          setSelectedStaff(staff);
                          setIsEditModalOpen(true);
                        }}
                      >
                        Edit
                      </CustomButton>
                      <CustomButton
                        onClick={() => handleToggleStaff(staff)}
                        variant={staff.isActive ? "primary" : "secondary"}
                      >
                        {staff.isActive ? "Deactivate" : "Activate"}
                      </CustomButton>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      <AddStaffModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onCreate={getStaff}
      />

      <EditStaffModal
        isOpen={isEditModalOpen}
        onClose={() => {
          setIsEditModalOpen(false);
          setSelectedStaff(null);
        }}
        staff={selectedStaff}
        onUpdate={getStaff}
      />
    </div>
  );
}
