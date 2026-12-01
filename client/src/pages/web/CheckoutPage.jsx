import React, { useState, useEffect } from "react";
import CustomerDetailsSection from "../../components/web/checkout/CustomerDetailsSection";
import PaymentMethodSection from "../../components/web/checkout/PaymentMethodSection";
import PickupSection from "../../components/web/checkout/PickupSection";
import OrderSummary from "../../components/web/OrderSummarySection";
import {
  initialCustomerDetails,
  initialPaymentMethod,
  initialPickupSlot,
  initialPickupDate,
} from "../../constants/orderConstants";

import { validateOnlineOrder } from "../../util/orderUtils";
import { useParams } from "react-router-dom";
import { getPublicPickupSlotsByDate } from "../../services/pickupSlotService";

export default function CheckoutPage() {
  const [customerDetails, setCustomerDetails] = useState(
    initialCustomerDetails,
  );

  const [paymentMethod, setPaymentMethod] = useState(initialPaymentMethod);

  const [pickupSlot, setPickupSlot] = useState(initialPickupSlot);

  const [errors, setErrors] = useState({});

  const [cartItems] = useState(() => {
    return JSON.parse(localStorage.getItem("cart") || "[]");
  });

  const subtotal = cartItems.reduce(
    (total, item) => total + item.unitPrice * item.quantity,
    0,
  );
  const itemCount = cartItems.reduce((total, item) => total + item.quantity, 0);

  //get branch slug from URL
  const { branchSlug } = useParams();

  //initialize pickup date
  const [pickupDate, setPickupDate] = useState(initialPickupDate);

  //initialize available pickup slots
  const [pickupSlots, setPickupSlots] = useState([]);

  //initialize pickup loading state
  const [pickupLoading, setPickupLoading] = useState(false);

  //initialize pickup API error
  const [pickupFetchError, setPickupFetchError] = useState("");

  //retrieve available pickup slots
  useEffect(() => {
    //reset previous pickup selection
    setPickupSlot("");
    setPickupSlots([]);
    setPickupFetchError("");

    //check required values
    if (!branchSlug || !pickupDate) {
      setPickupLoading(false);
      return;
    }

    let ignore = false;

    //fetch pickup slots
    const fetchPickupSlots = async () => {
      setPickupLoading(true);

      try {
        const slots = await getPublicPickupSlotsByDate(branchSlug, pickupDate);

        if (!ignore) {
          setPickupSlots(slots);
        }
      } catch (error) {
        if (!ignore) {
          setPickupFetchError(
            error.response?.data?.message || "Unable to retrieve pickup slots",
          );
        }
      } finally {
        if (!ignore) {
          setPickupLoading(false);
        }
      }
    };

    fetchPickupSlots();

    //ignore outdated responses
    return () => {
      ignore = true;
    };
  }, [branchSlug, pickupDate]);

  //handle place order
  const handlePlaceOrder = () => {
    //validate order details
    const newErrors = validateOnlineOrder(
      customerDetails,
      paymentMethod,
      pickupSlot,
      cartItems,
    );

    //set validation errors
    setErrors(newErrors);

    //stop if validation failed
    if (Object.keys(newErrors).length > 0) {
      return;
    }

    //frontend testing only
    console.log("Validated checkout data:", {
      customerDetails,
      paymentMethod,
      pickupSlot,
      cartItems,
      subtotal,
    });
  };

  return (
    <main className="bg-surface min-h-screen px-4 py-10 md:px-8">
      <h1 className="text-secondary mb-6 text-3xl font-bold">Checkout</h1>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Left: input details */}
        <div className="space-y-6 lg:col-span-2">
          {/* customer details */}
          <CustomerDetailsSection
            customerDetails={customerDetails}
            setCustomerDetails={setCustomerDetails}
            errors={errors}
          />

          {/* payment method */}
          <PaymentMethodSection
            paymentMethod={paymentMethod}
            setPaymentMethod={setPaymentMethod}
            error={errors.paymentMethod}
          />

          {/* pickup */}
          <PickupSection
            pickupDate={pickupDate}
            setPickupDate={setPickupDate}
            pickupSlot={pickupSlot}
            setPickupSlot={setPickupSlot}
            pickupSlots={pickupSlots}
            loading={pickupLoading}
            fetchError={pickupFetchError}
            error={errors.pickupSlot}
          />
        </div>

        {/* Right: order summary */}
        <div>
          <OrderSummary
            subtotal={subtotal}
            itemCount={itemCount}
            buttonText="Place Order"
            onButtonClick={handlePlaceOrder}
            disabled={cartItems.length === 0}
          />
          <p className="mt-3 text-center text-sm text-gray-500">
            No account required.
          </p>
        </div>
      </div>
    </main>
  );
}
