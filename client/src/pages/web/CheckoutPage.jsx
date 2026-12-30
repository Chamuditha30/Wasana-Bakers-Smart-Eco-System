import React, { useState, useEffect } from "react";
import CustomerDetailsSection from "../../components/web/checkout/CustomerDetailsSection";
import PaymentMethodSection from "../../components/web/checkout/PaymentMethodSection";
import PickupSection from "../../components/web/checkout/PickupSection";
import OrderSummary from "../../components/web/OrderSummarySection";
import CheckoutItemsSection from "../../components/web/checkout/CheckoutItemsSection";
import {
  initialCustomerDetails,
  initialPaymentMethod,
  initialPickupSlot,
  initialPickupDate,
} from "../../constants/orderConstants";
import {
  validateOnlineOrder,
  prepareOnlineOrderData,
  getPayOnPickupError,
  isPastPickupDate,
  isPickupSlotBookable,
} from "../../util/orderUtils";
import { validateCartStock } from "../../util/productUtils";
import { getPublicPickupSlotsByDate } from "../../services/pickupSlotService";
import { createOnlineOrder } from "../../services/orderService";
import { getPublicProductById } from "../../services/productService";
import useBranch from "../../hooks/useBranch";
import { useParams, useNavigate } from "react-router-dom";

export default function CheckoutPage() {
  const navigate = useNavigate();
  const [customerDetails, setCustomerDetails] = useState(initialCustomerDetails);

  const [paymentMethod, setPaymentMethod] = useState(initialPaymentMethod);

  const [pickupSlot, setPickupSlot] = useState(initialPickupSlot);

  const [errors, setErrors] = useState({});

  const [cartItems, setCartItems] = useState(() => {
    return JSON.parse(localStorage.getItem("cart") || "[]");
  });

  const subtotal = cartItems.reduce(
    (total, item) => total + item.unitPrice * item.quantity,
    0,
  );
  const itemCount = cartItems.reduce((total, item) => total + item.quantity, 0);

  //get branch slug from URL
  const { branchSlug } = useParams();

  //retrieve branch information
  const {
    branch,
    loading: branchLoading,
    error: branchError,
  } = useBranch(branchSlug);

  //check pay on pickup restrictions
  const payOnPickupError = getPayOnPickupError(cartItems);

  //check branch payment method availability
  const bankTransferAvailable = branch?.paymentMethods?.bankTransfer === true;

  const payOnPickupAvailable =
    branch?.paymentMethods?.payOnPickup === true && !payOnPickupError;

  //prepare payment method restrictions
  const disabledPaymentMethods = {
    pay_on_pickup: branchLoading
      ? "Loading payment methods..."
      : !branch
        ? "Branch payment settings unavailable."
        : !branch.paymentMethods?.payOnPickup
          ? "Pay on Pickup is unavailable at this branch."
          : payOnPickupError,

    bank_transfer: branchLoading
      ? "Loading payment methods..."
      : !branch
        ? "Branch payment settings unavailable."
        : !bankTransferAvailable
          ? "Bank Transfer is unavailable at this branch."
          : "",
  };

  //initialize pickup date
  const [pickupDate, setPickupDate] = useState(initialPickupDate);

  //initialize available pickup slots
  const [pickupSlots, setPickupSlots] = useState([]);

  //initialize pickup loading state
  const [pickupLoading, setPickupLoading] = useState(false);

  //initialize pickup API error
  const [pickupFetchError, setPickupFetchError] = useState("");

  //initialize order submission states
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");

  //clear payment method if it becomes unavailable
  useEffect(() => {
    if (branchLoading) return;

    if (paymentMethod === "pay_on_pickup" && !payOnPickupAvailable) {
      setPaymentMethod("");
    }

    if (paymentMethod === "bank_transfer" && !bankTransferAvailable) {
      setPaymentMethod("");
    }
  }, [
    branchLoading,
    paymentMethod,
    payOnPickupAvailable,
    bankTransferAvailable,
  ]);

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

    //prevent retrieving past pickup dates
    if (isPastPickupDate(pickupDate)) {
      setPickupLoading(false);
      setPickupFetchError("Please select today or a future pickup date.");

      return;
    }

    let ignore = false;

    //fetch pickup slots
    const fetchPickupSlots = async () => {
      setPickupLoading(true);

      try {
        const slots = await getPublicPickupSlotsByDate(branchSlug, pickupDate);

        if (!ignore) {
          //remove expired and unavailable pickup slots
          const availableSlots = slots.filter((slot) =>
            isPickupSlotBookable(pickupDate, slot),
          );

          setPickupSlots(availableSlots);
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

  //save updated cart
  const saveCart = (updatedCart) => {
    setCartItems(updatedCart);
    localStorage.setItem("cart", JSON.stringify(updatedCart));

    //clear previous cart errors
    setErrors((previousErrors) => {
      const updatedErrors = { ...previousErrors };

      delete updatedErrors.cart;
      delete updatedErrors.paymentMethod;

      return updatedErrors;
    });

    setSubmitError("");
  };

  //update item quantity
  const updateQuantity = (index, change) => {
    if (submitting) return;

    const updatedCart = cartItems.map((item, i) => {
      if (i !== index) return item;

      const newQuantity = Math.max(1, item.quantity + change);

      return {
        ...item,
        quantity: newQuantity,
        totalPrice: item.unitPrice * newQuantity,
      };
    });

    saveCart(updatedCart);
  };

  //update cake weight
  const updateWeight = (index, weight) => {
    if (submitting) return;

    const updatedCart = cartItems.map((item, i) => {
      if (i !== index || item.pricingType !== "by_weight") {
        return item;
      }

      const unitPrice = item.basePrice * weight;

      return {
        ...item,
        weight,
        size: weight < 1 ? `${weight * 1000}g` : `${weight}kg`,
        unitPrice,
        totalPrice: unitPrice * item.quantity,
      };
    });

    saveCart(updatedCart);
  };

  //remove item
  const removeItem = (index) => {
    if (submitting) return;

    const updatedCart = cartItems.filter((_, i) => i !== index);

    saveCart(updatedCart);
  };

  //handle place order
  const handlePlaceOrder = async () => {
    if (submitting) return;

    //reset previous submission error
    setSubmitError("");

    //verify payment method availability
    if (
      branchLoading ||
      !branch ||
      !paymentMethod ||
      disabledPaymentMethods[paymentMethod]
    ) {
      setErrors({
        paymentMethod: "Please select an available payment method.",
      });

      return;
    }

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

    //retrieve selected pickup slot
    const selectedSlot = pickupSlots.find((slot) => slot._id === pickupSlot);

    //verify pickup date
    if (!pickupDate || isPastPickupDate(pickupDate)) {
      setErrors({
        pickupSlot: "Please select a valid pickup date.",
      });

      return;
    }

    //verify selected pickup slot
    if (
      pickupLoading ||
      pickupFetchError ||
      !selectedSlot ||
      !isPickupSlotBookable(pickupDate, selectedSlot)
    ) {
      setErrors({
        pickupSlot: "This pickup slot is unavailable. Please select another.",
      });

      return;
    }

    //prepare backend order data
    const orderData = prepareOnlineOrderData(
      customerDetails,
      paymentMethod,
      pickupSlot,
      cartItems,
    );

    //start submission
    setSubmitting(true);

    try {
      //retrieve unique product ids
      const productIds = [...new Set(cartItems.map((item) => item.cakeId))];

      //retrieve latest product information
      const latestProducts = await Promise.all(
        productIds.map((productId) =>
          getPublicProductById(branchSlug, productId),
        ),
      );

      //validate combined cart stock
      const stockError = validateCartStock(
        cartItems,
        latestProducts.filter(Boolean),
      );

      if (stockError) {
        setErrors({
          cart: stockError,
        });

        return;
      }

      //create online order
      const result = await createOnlineOrder(branchSlug, orderData);

      //retrieve order and branch details
      const { order, branch: orderBranch } = result;

      //get selected pickup slot details
      const selectedPickupSlot = pickupSlots.find(
        (slot) => slot._id === pickupSlot,
      );

      //clear cart after successful order
      localStorage.removeItem("cart");

      //navigate to order confirmation
      navigate(`/home/${branchSlug}/order-confirmation`, {
        state: {
          order,
          branch: orderBranch,
          pickupDate,
          selectedPickupSlot,
        },
        replace: true,
      });
    } catch (error) {
      setSubmitError(
        error.response?.data?.message ||
          "Unable to place your order. Please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="bg-surface min-h-screen px-4 py-10 md:px-8">
      <h1 className="text-secondary mb-6 text-3xl font-bold">Checkout</h1>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Left: input details */}
        <div className="space-y-6 lg:col-span-2">
          {/* editable order items */}
          <CheckoutItemsSection
            cartItems={cartItems}
            updateQuantity={updateQuantity}
            updateWeight={updateWeight}
            removeItem={removeItem}
            payOnPickupError={payOnPickupError}
            disabled={submitting}
          />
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
            disabledPaymentMethods={disabledPaymentMethods}
            disabled={submitting}
          />

          {branchError && (
            <p className="text-sm text-red-600" role="alert">
              {branchError}
            </p>
          )}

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
            branch={branch}
          />
        </div>

        {/* Right: order summary */}
        <div>
          <OrderSummary
            subtotal={subtotal}
            itemCount={itemCount}
            buttonText={submitting ? "Placing Order..." : "Place Order"}
            onButtonClick={handlePlaceOrder}
            disabled={
              cartItems.length === 0 ||
              submitting ||
              pickupLoading ||
              branchLoading ||
              !branch ||
              !paymentMethod ||
              Boolean(disabledPaymentMethods[paymentMethod])
            }
          />

          {/* cart validation error */}
          {errors.cart && (
            <p className="mt-3 text-sm text-red-600" role="alert">
              {errors.cart}
            </p>
          )}

          {/* order submission error */}
          {submitError && (
            <p className="mt-3 text-sm text-red-600" role="alert">
              {submitError}
            </p>
          )}

          <p className="mt-3 text-center text-sm text-gray-500">
            No account required.
          </p>
        </div>
      </div>
    </main>
  );
}
