import React, { useEffect, useState } from "react";

import { useAuth } from "../../hooks/useAuth";

import {
  getDashboardData,
} from "../../services/dashboardService";

import {
  initialDashboardData,
} from "../../constants/dashboardConstants";

import {
  getDashboardGreeting,
  formatDashboardDate,
  formatDashboardAmount,
} from "../../util/dashboardUtils";

export default function DashboardPage() {
  //initialize auth
  const { user } = useAuth();

  //initialize dashboard data
  const [data, setData] = useState(
    initialDashboardData,
  );

  //initialize loading and error
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  //retrieve dashboard information
  useEffect(() => {
    let ignore = false;

    const fetchDashboard = async () => {
      setLoading(true);
      setError("");

      try {
        const result = await getDashboardData();

        if (!ignore) {
          setData(result);

          //temporary development log
          console.log("Dashboard data:", result);
        }
      } catch (error) {
        if (!ignore) {
          setError(
            error.response?.data?.message ||
              "Unable to retrieve dashboard data.",
          );

          console.error(
            "Dashboard retrieval failed:",
            error,
          );
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    fetchDashboard();

    return () => {
      ignore = true;
    };
  }, []);

  return (
    <div className="bg-surface min-h-screen w-full p-2 md:p-4">
      {/* dashboard greeting */}
      <h1 className="text-secondary mb-1 text-2xl font-semibold md:text-3xl">
        {getDashboardGreeting()}, {user?.name || "User"}
      </h1>

      <p className="text-muted mb-6 text-sm">
        {formatDashboardDate()}
      </p>

      {/* loading state */}
      {loading && (
        <p>Loading dashboard...</p>
      )}

      {/* error state */}
      {error && (
        <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
          {error}
        </p>
      )}

      {/* temporary dashboard data */}
      {!loading && !error && (
        <div className="border-border space-y-3 rounded-xl border bg-white p-4">
          <p>
            Today's Sales:{" "}
            {formatDashboardAmount(data.todaySales)}
          </p>

          <p>
            Today's Expenses:{" "}
            {formatDashboardAmount(data.todayExpenses)}
          </p>

          <p>
            Net Amount:{" "}
            {formatDashboardAmount(data.netAmount)}
          </p>

          <p>Today's Orders: {data.todayOrders}</p>

          <p>Online Orders: {data.onlineOrders}</p>

          <p>POS Orders: {data.posOrders}</p>

          <p>Pending Orders: {data.pendingOrders}</p>

          <p>Ready Orders: {data.readyOrders}</p>

          <p>
            Recent Orders: {data.recentOrders.length}
          </p>

          <p>
            Low Stock Alerts: {data.lowStockItems.length}
          </p>

          <p>
            Pending Payments: {data.pendingPaymentCount}
          </p>
        </div>
      )}
    </div>
  );
}
