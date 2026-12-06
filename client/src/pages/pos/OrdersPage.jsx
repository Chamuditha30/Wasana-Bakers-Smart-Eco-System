import React, { useEffect, useState } from "react";

import Searchbar from "../../ui/Searchbar";
import FilterGroup from "../../ui/FilterGroup";
import Pagination from "../../ui/Pagination";
import LoadingSkeleton from "../../ui/LoadingSkeleton";
import EmptyState from "../../ui/EmptyState";

import {
  getAllOrders,
  updateOrderStatus,
  cancelOrder,
} from "../../services/orderService";

import {
  updateOrderFilters,
  resetOrderFilters,
  getNextOrderStatus,
} from "../../util/orderUtils";

import {
  initialOrderFilters,
  orderStatuses,
  orderSources,
} from "../../constants/orderConstants";
import PosOrderRow from "../../ui/PosOrderRow";

export default function OrdersPage() {
  // initialize filters
  const [filters, setFilters] = useState(initialOrderFilters);

  // initialize data
  const [data, setData] = useState([]);

  // initialize pagination
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalOrders: 0,
  });

  // initialize loading
  const [loading, setLoading] = useState(false);

  // initialize updating order
  const [updatingOrderId, setUpdatingOrderId] = useState(null);

  // initialize error
  const [error, setError] = useState("");

  // update filters
  const handleFilterChange = (name, value) => {
    setFilters((prev) => updateOrderFilters(prev, name, value));
  };

  // get all orders
  const getOrders = async () => {
    try {
      setLoading(true);
      setError("");

      // call api
      const result = await getAllOrders(filters);

      setData(result.orders);

      setPagination({
        currentPage: result.page,
        totalPages: result.totalPages,
        totalOrders: result.total,
      });
    } catch (error) {
      console.error(
        "Orders retrieval failed:",
        error.response?.data?.message || error.message,
      );

      setError(error.response?.data?.message || "Failed to retrieve orders");
    } finally {
      setLoading(false);
    }
  };

  // retrieve orders when filters change
  useEffect(() => {
    getOrders();
  }, [filters]);

  // update order status
  const handleUpdateOrder = async (order) => {
    try {
      // get next status
      const nextStatus = getNextOrderStatus(order.orderStatus);

      if (!nextStatus) return;

      setUpdatingOrderId(order._id);
      setError("");

      // call api
      await updateOrderStatus(order._id, nextStatus);

      // refresh orders
      await getOrders();
    } catch (error) {
      console.error(
        "Order update failed:",
        error.response?.data?.message || error.message,
      );

      setError(error.response?.data?.message || "Failed to update order");
    } finally {
      setUpdatingOrderId(null);
    }
  };

  // cancel order
  const handleCancelOrder = async (order) => {
    try {
      setUpdatingOrderId(order._id);
      setError("");

      // call api
      await cancelOrder(order._id);

      // refresh orders
      await getOrders();
    } catch (error) {
      console.error(
        "Order cancellation failed:",
        error.response?.data?.message || error.message,
      );

      setError(error.response?.data?.message || "Failed to cancel order");
    } finally {
      setUpdatingOrderId(null);
    }
  };

  return (
    <div className="bg-surface min-h-screen w-full p-2 md:p-4">
      {/* page title */}
      <h1 className="text-secondary mb-4 text-2xl font-semibold md:text-3xl">
        Orders
      </h1>

      {/* search */}
      <div className="mb-3">
        <Searchbar
          value={filters.search}
          onChange={(value) => handleFilterChange("search", value)}
          placeholder="orders"
        />
      </div>

      {/* filters */}
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <FilterGroup
          options={orderStatuses}
          value={filters.status}
          onChange={(value) => handleFilterChange("status", value)}
        />

        <FilterGroup
          options={orderSources}
          value={filters.source}
          onChange={(value) => handleFilterChange("source", value)}
        />

        <button
          type="button"
          onClick={() => setFilters(resetOrderFilters())}
          className="text-primary cursor-pointer text-sm"
        >
          Reset Filters
        </button>
      </div>

      {/* date filters */}
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <label className="text-secondary text-xs font-medium">Start Date</label>

        <input
          type="date"
          value={filters.startDate}
          onChange={(e) => handleFilterChange("startDate", e.target.value)}
          className="focus:border-primary rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm outline-none"
        />

        <label className="text-secondary text-xs font-medium">End Date</label>

        <input
          type="date"
          value={filters.endDate}
          min={filters.startDate || undefined}
          onChange={(e) => handleFilterChange("endDate", e.target.value)}
          className="focus:border-primary rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm outline-none"
        />
      </div>

      {/* error message */}
      {error && (
        <div className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-600">
          {error}
        </div>
      )}

      {/* orders section */}
      <div className="space-y-3 pb-20 md:pb-0">
        {loading ? (
          <LoadingSkeleton type="lines" count={8} />
        ) : data.length === 0 ? (
          <EmptyState />
        ) : (
          <div className="overflow-hidden rounded-xl border border-gray-100 bg-white">
            {/* column headings */}
            <div className="hidden grid-cols-[1fr_1fr_1.5fr_1.3fr_0.9fr_0.9fr_1.8fr] gap-3 border-b border-gray-100 bg-gray-50 px-4 py-4 text-xs font-semibold text-gray-500 md:grid">
              <p>Order Ref</p>
              <p>Customer</p>
              <p>Order Items</p>
              <p>Pickup Slot</p>
              <p>Payment</p>
              <p>Order Status</p>
              <p>Actions</p>
            </div>

            {/* order rows */}
            {data.map((order) => (
              <PosOrderRow
                key={order._id}
                order={order}
                onUpdate={handleUpdateOrder}
                onCancel={handleCancelOrder}
                isUpdating={updatingOrderId === order._id}
              />
            ))}
          </div>
        )}
      </div>

      {/* pagination */}
      {!loading && pagination.totalPages > 1 && (
        <Pagination
          page={pagination.currentPage}
          totalPages={pagination.totalPages}
          onPageChange={(page) => handleFilterChange("page", page)}
        />
      )}
    </div>
  );
}
