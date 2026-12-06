import React, { useEffect, useState } from "react";

import Searchbar from "../../ui/Searchbar";
import FilterGroup from "../../ui/FilterGroup";
import Pagination from "../../ui/Pagination";
import LoadingSkeleton from "../../ui/LoadingSkeleton";
import EmptyState from "../../ui/EmptyState";
import PosPaymentCard from "../../ui/PosPaymentCard";

import {
  getAllPayments,
  confirmPayment,
  rejectPayment,
} from "../../services/paymentService";

import {
  updatePaymentFilters,
  resetPaymentFilters,
} from "../../util/paymentUtils";

import {
  initialPaymentFilters,
  paymentStatuses,
} from "../../constants/paymentConstants";

export default function PaymentsPage() {
  //initialize filters
  const [filters, setFilters] = useState(initialPaymentFilters);

  //initialize data
  const [data, setData] = useState([]);

  //initialize pagination
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalPayments: 0,
  });

  //initialize loading
  const [loading, setLoading] = useState(false);

  //initialize updating payment
  const [updatingPaymentId, setUpdatingPaymentId] = useState(null);

  //initialize error
  const [error, setError] = useState("");

  //update filters
  const handleFilterChange = (name, value) => {
    setFilters((prev) => updatePaymentFilters(prev, name, value));
  };

  //get all payments
  const getPayments = async () => {
    try {
      setLoading(true);
      setError("");

      //call api
      const result = await getAllPayments(filters);

      console.log("Payment pagination:", {
        total: result.total,
        page: result.page,
        totalPages: result.totalPages,
        limit: result.limit,
      });

      setData(result.payments);

      setPagination({
        currentPage: result.page,
        totalPages: result.totalPages,
        totalPayments: result.total,
      });
    } catch (error) {
      console.error(
        "Payments retrieved failed:",
        error.response?.data?.message || error.message,
      );

      setError(error.response?.data?.message || "Failed to retrieve payments");
    } finally {
      setLoading(false);
    }
  };

  //retrieve payments when filters change
  useEffect(() => {
    getPayments();
  }, [filters]);

  //confirm payment
  const handleConfirmPayment = async (payment) => {
    try {
      setUpdatingPaymentId(payment._id);
      setError("");

      //call api
      await confirmPayment(payment._id);

      //refresh payments
      await getPayments();
    } catch (error) {
      console.error(
        "Payment confirmation failed:",
        error.response?.data?.message || error.message,
      );

      setError(error.response?.data?.message || "Failed to confirm payment");
    } finally {
      setUpdatingPaymentId(null);
    }
  };

  //reject payment
  const handleRejectPayment = async (payment) => {
    try {
      setUpdatingPaymentId(payment._id);
      setError("");

      //call api
      await rejectPayment(payment._id);

      //refresh payments
      await getPayments();
    } catch (error) {
      console.error(
        "Payment rejection failed:",
        error.response?.data?.message || error.message,
      );

      setError(error.response?.data?.message || "Failed to reject payment");
    } finally {
      setUpdatingPaymentId(null);
    }
  };

  return (
    <div className="bg-surface min-h-screen w-full p-2 md:p-4">
      {/* page title */}
      <h1 className="text-secondary mb-4 text-2xl font-semibold md:text-3xl">
        Payments
      </h1>

      {/* search */}
      <div className="mb-3">
        <Searchbar
          value={filters.search}
          onChange={(value) => handleFilterChange("search", value)}
          placeholder="payments"
        />
      </div>

      {/* payment filters */}
      <div className="mb-4 flex flex-wrap items-center gap-3">
        {/* status filter */}
        <FilterGroup
          options={paymentStatuses}
          value={filters.status}
          onChange={(value) => handleFilterChange("status", value)}
        />

        {/* reset filters */}
        <button
          type="button"
          onClick={() => setFilters(resetPaymentFilters())}
          className="text-primary cursor-pointer pb-2 text-sm"
        >
          Reset Filters
        </button>

        {/* start date */}
        <div className="flex items-center gap-1">
          <label className="text-secondary text-xs font-medium">
            Start Date
          </label>

          <input
            type="date"
            value={filters.startDate}
            max={filters.endDate || undefined}
            onChange={(e) => handleFilterChange("startDate", e.target.value)}
            className="border-border focus:border-primary rounded-lg border bg-white px-3 py-2 text-sm outline-none"
          />
        </div>

        {/* end date */}
        <div className="flex items-center gap-1">
          <label className="text-secondary text-xs font-medium">End Date</label>

          <input
            type="date"
            value={filters.endDate}
            min={filters.startDate || undefined}
            onChange={(e) => handleFilterChange("endDate", e.target.value)}
            className="border-border focus:border-primary rounded-lg border bg-white px-3 py-2 text-sm outline-none"
          />
        </div>
      </div>

      {/* error message */}
      {error && (
        <div className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-600">
          {error}
        </div>
      )}

      {/* payments section */}
      <div className="space-y-3 pb-20 md:pb-0">
        {loading ? (
          <LoadingSkeleton type="lines" count={8} />
        ) : data.length === 0 ? (
          <EmptyState />
        ) : (
          data.map((payment) => (
            <PosPaymentCard
              key={payment._id}
              payment={payment}
              onConfirm={() => handleConfirmPayment(payment)}
              onReject={() => handleRejectPayment(payment)}
              isUpdating={updatingPaymentId === payment._id}
            />
          ))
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
