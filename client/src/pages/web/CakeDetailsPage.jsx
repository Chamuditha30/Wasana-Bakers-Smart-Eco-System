import React, { useState, useEffect } from "react";
import { useLocation, Link, useNavigate, useParams } from "react-router-dom";
import CakeInformationSection from "../../components/web/cakeDetails/CakeInformationSection";
import CakeSizeSection from "../../components/web/cakeDetails/CakeSizeSection";
import CakeQuantitySection from "../../components/web/cakeDetails/CakeQuantitySection";
import CakeMessageSection from "../../components/web/cakeDetails/CakeMessageSection";
import CakePurchaseSection from "../../components/web/cakeDetails/CakePurchaseSection";
import Carousel from "../../ui/Carousel";
import { cakeWeights } from "../../constants/cakeConstants";
import { getPayOnPickupError } from "../../util/orderUtils";
import { getPublicProductById } from "../../services/productService";
import {
  getPublicProductStatus,
  getSellableStock,
  getRequiredStock,
  canOrderProduct,
  getCartRequiredStock,
} from "../../util/productUtils";

import { formatInventoryAmount } from "../../util/inventoryUtils";

export default function CakeDetailsPage() {
  //initialize navigation
  const location = useLocation();
  const navigate = useNavigate();

  //get branch slug and product id
  const { branchSlug, cakeId } = useParams();

  //initialize branch path
  const branchPath = `/home/${branchSlug}`;

  //get product from navigation state
  const initialCake =
    location.state?.cake?._id === cakeId ? location.state.cake : null;

  //initialize product states
  const [cake, setCake] = useState(initialCake);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  //retrieve latest product details
  useEffect(() => {
    let ignore = false;

    const fetchCake = async () => {
      setLoading(true);
      setError("");
      setCake(null);

      try {
        //retrieve product using URL parameters
        const product = await getPublicProductById(branchSlug, cakeId);

        if (ignore) return;

        //check product availability in database
        if (!product) {
          setError("Cake details not found.");
          return;
        }

        //set latest product data
        setCake(product);
      } catch (error) {
        if (!ignore) {
          setError(
            error.response?.data?.message || "Unable to retrieve cake details.",
          );
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    fetchCake();

    //ignore outdated responses
    return () => {
      ignore = true;
    };
  }, [branchSlug, cakeId]);

  //get actual product stock status
  const productStatus = getPublicProductStatus(cake);

  //check product availability
  const isAvailable = ["Available", "Limited"].includes(productStatus);

  //get remaining sellable stock
  const sellableStock = getSellableStock(cake);

  //initialize selected size
  const [selectedSize, setSelectedSize] = useState("500g");

  //check product pricing type
  const isByWeight = cake?.pricingType === "by_weight";

  //calculate available cake size prices
  const cakeSizes = isByWeight
    ? cakeWeights.map((size) => ({
        ...size,
        price: cake.pricePerKg * size.weight,
      }))
    : [];

  //get selected cake size
  const selectedCakeSize = cakeSizes.find((size) => size.name === selectedSize);

  //calculate selected price
  const selectedPrice = isByWeight
    ? (selectedCakeSize?.price ?? 0)
    : (cake?.price ?? 0);

  //initialize quantity
  const [quantity, setQuantity] = useState(1);

  //initialize stock validation error
  const [stockError, setStockError] = useState("");

  //get existing cart items
  const existingCartItems = JSON.parse(localStorage.getItem("cart") || "[]");

  //calculate product stock already in cart
  const existingRequiredStock = cake?._id
    ? getCartRequiredStock(existingCartItems, cake._id)
    : 0;

  //calculate newly requested stock
  const requestedStock = getRequiredStock(
    cake?.pricingType,
    quantity,
    selectedCakeSize?.weight,
  );

  //calculate stock remaining after cart
  const remainingStock = Math.max(0, sellableStock - existingRequiredStock);

  //calculate stock required for one cake
  const stockPerCake = getRequiredStock(
    cake?.pricingType,
    1,
    selectedCakeSize?.weight,
  );

  //calculate maximum selectable quantity
  const maxQuantity =
    isAvailable && Number.isFinite(stockPerCake) && stockPerCake > 0
      ? Math.floor(remainingStock / stockPerCake)
      : 0;

  //adjust quantity when selected size changes
  useEffect(() => {
    setQuantity((previous) => Math.min(previous, Math.max(1, maxQuantity)));
  }, [maxQuantity]);

  //check selected weight and quantity
  const canPurchase =
    isAvailable &&
    canOrderProduct(cake, quantity, selectedCakeSize?.weight) &&
    requestedStock <= remainingStock;

  //calculate total price
  const totalPrice = selectedPrice * quantity;

  //check pay on pickup eligibility
  const payOnPickupError = getPayOnPickupError([
    {
      name: cake?.name,
      pricingType: cake?.pricingType,
      quantity,
      weight: selectedCakeSize?.weight,
    },
  ]);

  const [cakeMessage, setCakeMessage] = useState("");

  //handle add to cart
  const handleAddToCart = () => {
    setStockError("");

    //prevent unavailable products
    if (!canPurchase || !cake?._id) {
      setStockError("Insufficient stock for your selected quantity or weight.");

      return;
    }

    //retrieve latest local cart
    const existingCart = JSON.parse(localStorage.getItem("cart") || "[]");

    //check combined cart stock again
    const existingStock = getCartRequiredStock(existingCart, cake._id);

    if (existingStock + requestedStock > sellableStock) {
      setStockError("Not enough stock, including items already in your cart.");

      return;
    }

    //prepare cart item
    const cartItem = {
      cakeId: cake._id,
      name: cake.name,
      image: cake.images?.[0]?.url || "",
      pricingType: cake.pricingType,

      size: isByWeight ? selectedSize : cake.weight || "",
      weight: isByWeight ? selectedCakeSize?.weight : undefined,
      basePrice: isByWeight ? cake.pricePerKg : cake.price,
      unitPrice: selectedPrice,
      quantity,
      message: cakeMessage.trim(),
      totalPrice,
    };

    //update cart
    const existingIndex = existingCart.findIndex(
      (item) =>
        item.cakeId === cartItem.cakeId &&
        item.size === cartItem.size &&
        item.message === cartItem.message &&
        item.unitPrice === cartItem.unitPrice,
    );

    const updatedCart =
      existingIndex !== -1
        ? existingCart.map((item, index) => {
            if (index !== existingIndex) return item;

            const newQuantity = item.quantity + cartItem.quantity;

            return {
              ...item,
              quantity: newQuantity,
              totalPrice: item.unitPrice * newQuantity,
            };
          })
        : [...existingCart, cartItem];

    //save cart
    localStorage.setItem("cart", JSON.stringify(updatedCart));

    //navigate to cart
    navigate(`${branchPath}/cart`);
  };

  //handle product loading
  if (loading) {
    return (
      <div className="bg-surface flex min-h-96 items-center justify-center p-8">
        <p className="text-tertiary">Loading cake details...</p>
      </div>
    );
  }

  //handle product error
  if (error || !cake) {
    return (
      <div className="bg-surface flex min-h-96 flex-col items-center justify-center gap-4 p-8 text-center">
        <h2 className="text-secondary text-xl font-semibold">
          Cake Unavailable
        </h2>

        <p className="text-tertiary">{error || "Cake details not found."}</p>

        <Link
          to={`${branchPath}/cakes`}
          className="text-primary font-medium hover:underline"
        >
          Back to Cakes
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-surface px-4 py-10 md:px-8">
      {/* Breadcrumb */}
      <nav className="text-tertiary text-sm">
        <Link to={branchPath}>Home</Link>
        <span className="mx-2">/</span>
        <Link to={branchPath + "/cakes"}>Cakes</Link>
        <span className="mx-2">/</span>
        <span className="text-secondary font-medium">{cake.name}</span>
      </nav>

      {/* Cake details grid */}
      <div className="bg-surface grid grid-cols-1 gap-8 py-5 md:grid-cols-2">
        {/* Left side */}
        <div>
          <Carousel images={cake.images || []} />
        </div>

        {/* Right side */}
        <div className="space-y-4">
          <CakeInformationSection cake={cake} selectedPrice={selectedPrice} />

          {/* product availability */}
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`rounded-full border px-3 py-1 text-sm font-medium ${
                productStatus === "Available"
                  ? "border-green-600 bg-green-100 text-green-700"
                  : productStatus === "Limited"
                    ? "border-yellow-600 bg-yellow-100 text-yellow-700"
                    : "border-red-600 bg-red-100 text-red-700"
              }`}
            >
              {productStatus}
            </span>

            {isAvailable && (
              <span className="text-tertiary text-sm">
                {formatInventoryAmount(
                  remainingStock,
                  cake.inventory?.stockUnit,
                )}{" "}
                remaining
              </span>
            )}
          </div>

          {/* size selection for by-weight cakes */}
          {isByWeight && (
            <CakeSizeSection
              cakeSizes={cakeSizes}
              selectedSize={selectedSize}
              setSelectedSize={setSelectedSize}
              remainingStock={remainingStock}
              isAvailable={isAvailable}
            />
          )}

          {/* Quantity */}
          <CakeQuantitySection
            quantity={quantity}
            setQuantity={setQuantity}
            maxQuantity={maxQuantity}
            disabled={!isAvailable || maxQuantity === 0}
          />

          {/* payment restriction notice */}
          {isAvailable && payOnPickupError && (
            <div className="rounded-lg border border-orange-200 bg-orange-50 p-3">
              <p className="text-sm font-semibold text-orange-700">
                Bank Transfer Required
              </p>

              <p className="mt-1 text-xs text-orange-600">
                Your selected quantity or weight is not eligible for Pay on
                Pickup. You can continue using Bank Transfer.
              </p>
            </div>
          )}

          {/* optional cake message */}
          <CakeMessageSection
            cakeMessage={cakeMessage}
            setCakeMessage={setCakeMessage}
          />

          {/* stock restriction notice */}
          {isAvailable && !canPurchase && (
            <div className="rounded-lg border border-red-200 bg-red-50 p-3">
              <p className="text-sm font-semibold text-red-700">
                Insufficient Stock
              </p>

              <p className="mt-1 text-xs text-red-600">
                Please reduce your quantity or selected weight. Items already in
                your cart are included in the stock calculation.
              </p>
            </div>
          )}

          {/* stock validation error */}
          {stockError && (
            <p
              role="alert"
              className="rounded-lg bg-red-50 p-3 text-sm text-red-600"
            >
              {stockError}
            </p>
          )}

          {/* Total Price and Action Buttons */}
          <CakePurchaseSection
            totalPrice={totalPrice}
            isAvailable={isAvailable}
            canPurchase={canPurchase}
            productStatus={productStatus}
            onBackToCakes={() => navigate(`${branchPath}/cakes`)}
            onAddToCart={handleAddToCart}
          />
        </div>
      </div>
    </div>
  );
}
