import React from "react";
import { useLocation, useParams, Link } from "react-router-dom";

import OrderSuccessHeaderSection from "../../components/web/order/OrderSuccessHeaderSection";
import OrderDetailsSection from "../../components/web/order/OrderDetailsSection";
import BankPaymentSection from "../../components/web/order/BankPaymentSection";
import ConfirmationActionsSection from "../../components/web/order/ConfirmationActionsSection";
import BranchDetailsSection from "../../components/web/order/BranchDetailsSection";
import OrderItemsSection from "../../components/web/order/OrderItemsSection";

export default function OrderConfirmationPage() {
  const location = useLocation();

  //get branch slug
  const { branchSlug } = useParams();

  //initialize branch path
  const branchPath = `/home/${branchSlug}`;

  //retrieve order confirmation data
  const {
    order: receivedOrder,
    branch: receivedBranch,
    pickupDate,
    selectedPickupSlot,
  } = location.state || {};

  //retrieve order and branch details
  const order = receivedOrder?.order ?? receivedOrder;
  const branch = receivedBranch ?? receivedOrder?.branch;

  //handle missing or invalid order details
  if (
    !order?.orderRef ||
    typeof order.totalAmount !== "number" ||
    !Number.isFinite(order.totalAmount)
  ) {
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

  //verify branch details
  const hasBranchDetails = Boolean(
    branch?.name &&
    branch?.address &&
    branch?.phone
  );

  //verify PDF requirements
  const pdfDisabled =
    !hasBranchDetails ||
    (orderDetails.paymentMethod === "bank_transfer" &&
      !bankDetails);

  return (
    <main className="bg-surface min-h-screen px-4 py-10 md:px-8">
      <div className="mx-auto max-w-xl space-y-6">
        {/* order success header */}
        <OrderSuccessHeaderSection />

        {/* order details */}
        <OrderDetailsSection order={orderDetails} />

        {/* branch details unavailable */}
        {!hasBranchDetails && (
          <p
            role="alert"
            className="rounded-lg bg-red-50 p-3 text-sm text-red-600"
          >
            Branch details are unavailable.
          </p>
        )}

        {/* pickup branch details */}
        {hasBranchDetails && (
          <BranchDetailsSection branch={branch} />
        )}

        {/* order items */}
        <OrderItemsSection items={orderDetails.items} />

        {/* bank payment instructions */}
        {orderDetails.paymentMethod === "bank_transfer" && (
          <BankPaymentSection order={orderDetails} />
        )}

        {/* confirmation actions */}
        <ConfirmationActionsSection
          order={orderDetails}
          pdfDisabled={pdfDisabled}
        />
      </div>
    </main>
  );
}
