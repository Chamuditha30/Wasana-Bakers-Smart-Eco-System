import React, { useEffect, useState } from "react";
import {
  Tab,
  TabGroup,
  TabList,
  TabPanel,
  TabPanels,
  Listbox,
  ListboxButton,
  ListboxOption,
  ListboxOptions,
} from "@headlessui/react";

import { ChevronDown } from "lucide-react";

import BranchInfoSection from "../../components/pos/settings/BranchInfoSection";
import OpeningHoursSection from "../../components/pos/settings/OpeningHoursSection";
import PaymentSettingsSection from "../../components/pos/settings/PaymentSettingsSection";
import PickupSettingsSection from "../../components/pos/settings/PickupSettingsSection";
import StaffSettingsSection from "../../components/pos/settings/StaffSettingsSection";
import { initialBranchInfoData } from "../../constants/settingsConstants";
import { useAuth } from "../../hooks/useAuth";
import {
  getBranchById,
  updateBranchById,
} from "../../services/settingsService";
import LoadingSkeleton from "../../ui/LoadingSkeleton";

// initialize settings sections
const settingsSections = [
  {
    id: "branchInfo",
    name: "Branch Information",
    component: BranchInfoSection,
  },
  {
    id: "openingHours",
    name: "Opening Hours",
    component: OpeningHoursSection,
  },
  {
    id: "paymentInfo",
    name: "Pickup Settings",
    component: PickupSettingsSection,
  },
  {
    id: "pickupSettings",
    name: "Payment Settings",
    component: PaymentSettingsSection,
  },
  {
    id: "staffSettings",
    name: "Staff Settings",
    component: StaffSettingsSection,
  },
];

export default function SettingsPage() {
  //initialize auth
  const { user, updateUser } = useAuth();

  //initialize selected tab
  const [selectedIndex, setSelectedIndex] = useState(0);

  //get selected section
  const selectedSection = settingsSections[selectedIndex];

  //initialize data
  const [data, setData] = useState(initialBranchInfoData);
  const [loading, setLoading] = useState(false);

  //get branch
  const getBranch = async () => {
    try {
      setLoading(true);

      //call api
      const result = await getBranchById(user.branch);

      setData(result);
    } catch (error) {
      console.error(
        "Failed to load branch information.",
        error.response?.data?.message || error.message,
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getBranch();
  }, []);

  //update branch
  const handleBranchUpdate = async (updateData) => {
    try {
      //call api
      const result = await updateBranchById(user.branch, updateData);

      //update parent state
      setData(result);

      return result;
    } catch (error) {
      console.error(
        "Failed to update branch.",
        error.response?.data?.message || error.message,
      );
    }
  };

  return (
    <div className="bg-surface min-h-screen w-full p-2 md:p-4">
      {/* page title */}
      <h1 className="text-secondary mb-4 text-2xl font-semibold md:text-3xl">
        Settings
      </h1>

      <TabGroup
        vertical
        selectedIndex={selectedIndex}
        onChange={setSelectedIndex}
      >
        <div className="flex flex-col gap-4 md:flex-row md:items-start">
          {/* desktop sidebar */}
          <div className="hidden w-56 shrink-0 rounded-xl bg-white shadow-lg md:block">
            <TabList className="flex flex-col gap-1 p-2">
              {settingsSections.map((section) => (
                <Tab
                  key={section.id}
                  className="text-secondary data-selected:bg-primary cursor-pointer rounded-lg px-4 py-3 text-left text-sm font-medium transition-colors hover:bg-slate-100 focus:outline-none data-selected:text-white"
                >
                  {section.name}
                </Tab>
              ))}
            </TabList>
          </div>

          {/* mobile dropdown */}
          <div className="md:hidden">
            <Listbox value={selectedIndex} onChange={setSelectedIndex}>
              <div className="relative">
                <ListboxButton className="text-secondary flex w-full items-center justify-between rounded-lg bg-white px-4 py-3 text-sm font-medium shadow-md">
                  {selectedSection.name}
                  <ChevronDown size={18} />
                </ListboxButton>

                <ListboxOptions className="absolute z-10 mt-2 w-full rounded-lg bg-white p-1 shadow-lg ring-1 ring-black/5 focus:outline-none">
                  {settingsSections.map((section, index) => (
                    <ListboxOption
                      key={section.id}
                      value={index}
                      className="text-secondary data-selected:bg-primary flex cursor-pointer items-center justify-between rounded-md px-4 py-3 text-sm data-focus:bg-slate-100 data-selected:text-white"
                    >
                      {section.name}
                      {selectedIndex === index}
                    </ListboxOption>
                  ))}
                </ListboxOptions>
              </div>
            </Listbox>
          </div>

          {/* content area */}
          <div className="min-w-0 flex-1 rounded-lg bg-white p-2 shadow-sm md:p-4">
            {loading ? (
              <LoadingSkeleton type="line" />
            ) : (
              <TabPanels>
                {settingsSections.map((section) => {
                  const SectionComponent = section.component;

                  const needsBranch = section.id !== "staffSettings";

                  return (
                    <TabPanel key={section.id}>
                      <SectionComponent
                        {...(needsBranch && {
                          branch: data,
                          onUpdateBranch: handleBranchUpdate,
                        })}
                        {...(section.id === "staffSettings" && {
                          user,
                          updateUser,
                        })}
                      />
                    </TabPanel>
                  );
                })}
              </TabPanels>
            )}
          </div>
        </div>
      </TabGroup>
    </div>
  );
}
