import React, { useEffect, useState } from "react";
import { useAuth } from "../../hooks/useAuth";

import DashboardHeader from "../../components/pos/dashboard/DashboardHeader";
import DashboardStats from "../../components/pos/dashboard/DashboardStats";
import DashboardRecentOrders from "../../components/pos/dashboard/DashboardRecentOrders";
import DashboardLowStock from "../../components/pos/dashboard/DashboardLowStock";
import DashboardPendingPayments from "../../components/pos/dashboard/DashboardPendingPayments";
import DashboardFinancialSummary from "../../components/pos/dashboard/DashboardFinancialSummary";

import AddProductModal from "../../components/pos/product/AddProductModal";
import LoadingSkeleton from "../../ui/LoadingSkeleton";

import {
  getDashboardData,
} from "../../services/dashboardService";

import {
  initialDashboardData,
} from "../../constants/dashboardConstants";

export default function DashboardPage() {
  //initialize authentication
  const { user } = useAuth();

  //initialize dashboard data
  const [data, setData] = useState(
    initialDashboardData,
  );

  //initialize loading and error states
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  //initialize refresh state
  const [refreshKey, setRefreshKey] = useState(0);

  //initialize add product modal
  const [
    isAddProductModalOpen,
    setIsAddProductModalOpen,
  ] = useState(false);

  //refresh dashboard information
  const refreshDashboard = () => {
    setRefreshKey((prev) => prev + 1);
  };

  //retrieve dashboard data
  useEffect(() => {
    let ignore = false;

    const fetchDashboard = async () => {
      setLoading(true);
      setError("");

      try {
        const result = await getDashboardData();

        if (!ignore) {
          setData(result);
        }
      } catch (error) {
        if (!ignore) {
          setError(
            error.response?.data?.message ||
              "Unable to retrieve dashboard data.",
          );
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    fetchDashboard();

    //ignore outdated responses
    return () => {
      ignore = true;
    };
  }, [refreshKey]);

  return (
    <div className="bg-surface min-h-screen w-full p-2 pb-20 md:p-4">
      {/* dashboard header */}
      <DashboardHeader
        user={user}
        branchName={
          user?.branch?.name || user?.branchName
        }
        onAddProduct={() =>
          setIsAddProductModalOpen(true)
        }
      />

      {/* loading state */}
      {loading && (
        <div className="space-y-4">
          {/* statistics skeleton */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {Array.from({ length: 4 }).map(
              (_, index) => (
                <div
                  key={index}
                  className="border-border h-32 animate-pulse rounded-xl border bg-white p-4"
                >
                  <div className="mb-4 h-4 w-24 rounded bg-gray-200" />

                  <div className="mb-3 h-7 w-32 rounded bg-gray-200" />

                  <div className="h-3 w-28 rounded bg-gray-100" />
                </div>
              ),
            )}
          </div>

          {/* content skeleton */}
          <LoadingSkeleton type="lines" count={6} />
        </div>
      )}

      {/* error state */}
      {!loading && error && (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-600"
        >
          {error}

          <button
            type="button"
            onClick={refreshDashboard}
            className="ml-2 cursor-pointer font-semibold underline"
          >
            Retry
          </button>
        </div>
      )}

      {/* dashboard content */}
      {!loading && !error && (
        <>
          {/* main statistics */}
          <DashboardStats data={data} />

          {/* operational overview */}
          <div className="mb-6 grid grid-cols-1 items-start gap-4 xl:grid-cols-3">
            {/* recent orders */}
            <div className="min-w-0 xl:col-span-2">
              <DashboardRecentOrders
                orders={data.recentOrders}
              />
            </div>

            {/* inventory and payment alerts */}
            <div className="min-w-0 space-y-4">
              <DashboardLowStock
                items={data.lowStockItems}
              />

              <DashboardPendingPayments
                payments={data.pendingPayments}
                total={data.pendingPaymentCount}
              />
            </div>
          </div>

          {/* financial overview */}
          <DashboardFinancialSummary
            revenue={data.todaySales}
            expenses={data.todayExpenses}
            netAmount={data.netAmount}
          />
        </>
      )}

      {/* existing add product modal */}
      <AddProductModal
        isOpen={isAddProductModalOpen}
        onClose={() =>
          setIsAddProductModalOpen(false)
        }
        onCreate={refreshDashboard}
      />
    </div>
  );
}
