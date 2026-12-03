import React, { useState, useEffect } from "react";
import { useLocation, useParams, Link } from "react-router-dom";

import OrderSuccessHeaderSection from "../../components/web/order/OrderSuccessHeaderSection";
import OrderDetailsSection from "../../components/web/order/OrderDetailsSection";
import BankPaymentSection from "../../components/web/order/BankPaymentSection";
import ConfirmationActionsSection from "../../components/web/order/ConfirmationActionsSection";
import BranchDetailsSection from "../../components/web/order/BranchDetailsSection";
import OrderItemsSection from "../../components/web/order/OrderItemsSection";

import {
  getBranchById,
  getBranchBySlug,
} from "../../services/branchService";

export default function OrderConfirmationPage() {
  const location = useLocation();

  //get branch slug
  const { branchSlug } = useParams();

  //initialize branch path
  const branchPath = `/home/${branchSlug}`;

  //retrieve order confirmation data
  const { order, pickupDate, selectedPickupSlot } =
    location.state || {};

  //initialize branch states
  const [branch, setBranch] = useState(null);
  const [branchLoading, setBranchLoading] = useState(true);
  const [branchError, setBranchError] = useState("");

  //get branch id from created order
  const branchId =
    typeof order?.branch === "string"
      ? order.branch
      : order?.branch?._id;

  //retrieve branch information
  useEffect(() => {
    if (!order || !branchSlug) {
      setBranchLoading(false);
      return;
    }

    let ignore = false;

    const fetchBranch = async () => {
      setBranchLoading(true);
      setBranchError("");
      setBranch(null);

      try {
        //prefer actual order branch id
        const data = branchId
          ? await getBranchById(branchId)
          : await getBranchBySlug(branchSlug);

        if (!ignore) {
          setBranch(data);
        }
      } catch (error) {
        if (!ignore) {
          setBranchError(
            error.response?.data?.message ||
              "Unable to retrieve branch details",
          );
        }
      } finally {
        if (!ignore) {
          setBranchLoading(false);
        }
      }
    };

    fetchBranch();

    //ignore outdated responses
    return () => {
      ignore = true;
    };
  }, [order, branchId, branchSlug]);

  //handle missing order details
  if (!order) {
    return (
      <main className="bg-surface min-h-screen px-4 py-10">
        <div className="mx-auto max-w-xl space-y-4 text-center">
          <h1 className="text-secondary text-2xl font-bold">
            Order details not found
          </h1>

          <Link
            to={`${branchPath}/track-order`}
            className="font-medium text-red-600"
          >
            Track Your Order
          </Link>
        </div>
      </main>
    );
  }

  //retrieve bank details
  const bank = branch?.bankDetails;

  //prepare bank details for display and PDF
  const bankDetails =
    bank?.bankName &&
    bank?.accountName &&
    bank?.accountNumber &&
    bank?.branch
      ? {
          bankName: bank.bankName,
          accountName: bank.accountName,
          accountNumber: bank.accountNumber,
          bankBranch: bank.branch,
        }
      : null;

  //prepare complete order confirmation data
  const orderDetails = {
    reference: order.orderRef,

    customerName: order.customer?.name,
    customerPhone: order.customer?.phone,

    branchName: branch?.name,
    branchAddress: branch?.address,
    branchPhone: branch?.phone,

    pickupDate,
    pickupTime: selectedPickupSlot
      ? `${selectedPickupSlot.startTime} - ${selectedPickupSlot.endTime}`
      : "Not available",

    items: order.items || [],

    total: order.totalAmount,
    paymentMethod: order.paymentMethod,
    paymentStatus: "pending",
    status: order.orderStatus ?? order.status,

    bankDetails,
    createdAt: order.createdAt,
  };

  return (
    <main className="bg-surface min-h-screen px-4 py-10 md:px-8">
      <div className="mx-auto max-w-xl space-y-6">
        {/* order success header */}
        <OrderSuccessHeaderSection />

        {/* order details */}
        <OrderDetailsSection order={orderDetails} />

        {/* branch loading */}
        {branchLoading && (
          <p className="text-center text-sm text-gray-500">
            Loading branch details...
          </p>
        )}

        {/* branch error */}
        {branchError && (
          <p
            role="alert"
            className="rounded-lg bg-red-50 p-3 text-sm text-red-600"
          >
            {branchError}
          </p>
        )}

        {/* pickup branch details */}
        {branch && (
          <BranchDetailsSection branch={branch} />
        )}

        {/* order items */}
        <OrderItemsSection items={orderDetails.items} />

        {/* bank payment instructions */}
        {orderDetails.paymentMethod === "bank_transfer" &&
          !branchLoading && (
            <BankPaymentSection order={orderDetails} />
          )}

        {/* confirmation actions */}
        <ConfirmationActionsSection
          order={orderDetails}
          pdfDisabled={branchLoading || !branch}
        />
      </div>
    </main>
  );
}
