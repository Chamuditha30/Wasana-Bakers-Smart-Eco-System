import React, { useState } from "react";
import { useLocation } from "react-router-dom";

import TrackOrderSearch from "../../components/web/tracking/TrackOrderSearchSection";
import OrderTrackingDetails from "../../components/web/tracking/OrderTrackingDetailsSection";

import { trackOrderByRef } from "../../services/orderService";
import { prepareTrackedOrderData } from "../../util/orderUtils";

export default function TrackOrderPage() {
  const location = useLocation();

  //initialize order reference
  const [orderReference, setOrderReference] = useState(
    location.state?.orderReference || "",
  );

  //initialize tracked order
  const [trackedOrder, setTrackedOrder] = useState(null);

  //initialize loading and error states
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  //handle order tracking
  const handleSearch = async (e) => {
    e.preventDefault();

    //prevent duplicate requests
    if (loading) return;

    //reset previous results
    setError("");
    setTrackedOrder(null);

    //validate order reference
    if (!orderReference.trim()) {
      setError("Please enter your order reference.");
      return;
    }

    //start loading
    setLoading(true);

    try {
      //retrieve actual order details
      const data = await trackOrderByRef(orderReference);

      //prepare order details
      const orderDetails = prepareTrackedOrderData(data);

      //set tracked order
      setTrackedOrder(orderDetails);
    } catch (error) {
      setError(
        error.response?.data?.message ||
          "Unable to track your order. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="bg-surface min-h-screen px-4 py-12 md:px-8">
      <div className="mx-auto max-w-xl">
        {/* Page Heading */}
        <div className="mb-8 text-center">
          <h1 className="text-secondary text-3xl font-bold">
            Your Order
          </h1>

          <p className="text-tertiary mt-2 text-sm">
            Enter your order reference to check your order status.
          </p>
        </div>

        {/* Search Form */}
        <TrackOrderSearch
          orderReference={orderReference}
          setOrderReference={setOrderReference}
          onSearch={handleSearch}
          loading={loading}
        />

        {/* Tracking Error */}
        {error && (
          <p
            role="alert"
            className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-600"
          >
            {error}
          </p>
        )}

        {/* Tracking Details */}
        {trackedOrder && (
          <div className="mt-8">
            <OrderTrackingDetails order={trackedOrder} />
          </div>
        )}
      </div>
    </main>
  );
}
