import React from "react";
import { Plus } from "lucide-react";
import { useNavigate } from "react-router-dom";
import CustomButton from "../../../ui/CustomButton";
import {
  getDashboardGreeting,
  formatDashboardDate,
} from "../../../util/dashboardUtils";

export default function DashboardHeader({
  user,
  branchName,
  onAddProduct,
}) {
  //initialize navigation
  const navigate = useNavigate();

  return (
    <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
      {/* greeting and date */}
      <div>
        <h1 className="text-secondary mb-1 text-2xl font-semibold md:text-3xl">
          {getDashboardGreeting()}, {user?.name || "User"}
        </h1>

        <p className="text-muted text-sm">
          {formatDashboardDate()}
          {branchName && ` · ${branchName}`}
        </p>
      </div>

      {/* quick actions */}
      <div className="flex items-center gap-2">
        <div>
          <CustomButton
            onClick={() => navigate("/sales")}
          >
            <Plus size={18} />
            <span className="whitespace-nowrap">
              New Sale
            </span>
          </CustomButton>
        </div>

        <div>
          <CustomButton
            variant="outlined"
            onClick={onAddProduct}
          >
            <span className="whitespace-nowrap">
              Add Product
            </span>
          </CustomButton>
        </div>
      </div>
    </div>
  );
}
