import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import CustomButton from "../../ui/CustomButton";
import OrderSummary from "../../components/web/OrderSummarySection";
import CartItem from "../../components/web/cart/CartItem";

import { getPublicProductById } from "../../services/productService";

import { validateCartStock } from "../../util/productUtils";

export default function CartPage() {
  //initialize navigation
  const navigate = useNavigate();

  //retrieve branch slug
  const { branchSlug } = useParams();
  const branchPath = `/home/${branchSlug}`;

  //initialize cart
  const [cartItems, setCartItems] = useState(() => {
    return JSON.parse(localStorage.getItem("cart") || "[]");
  });

  //initialize latest product information
  const [products, setProducts] = useState([]);

  //initialize stock states
  const [stockLoading, setStockLoading] = useState(true);
  const [stockFetchError, setStockFetchError] = useState("");
  const [stockError, setStockError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  //retrieve unique product ids
  const productIdsKey = JSON.stringify(
    [...new Set(cartItems.map((item) => item.cakeId))].sort(),
  );

  //retrieve latest product stock
  useEffect(() => {
    let ignore = false;

    const fetchProducts = async () => {
      setStockLoading(true);
      setStockFetchError("");

      try {
        const productIds = JSON.parse(productIdsKey);

        const results = await Promise.all(
          productIds.map((productId) =>
            getPublicProductById(branchSlug, productId),
          ),
        );

        if (!ignore) {
          setProducts(results.filter(Boolean));
        }
      } catch (error) {
        if (!ignore) {
          setStockFetchError(
            error.response?.data?.message ||
              "Unable to verify current stock. Please try again.",
          );
        }
      } finally {
        if (!ignore) {
          setStockLoading(false);
        }
      }
    };

    fetchProducts();

    return () => {
      ignore = true;
    };
  }, [branchSlug, productIdsKey, refreshKey]);

  //save updated cart
  const saveCart = (updatedCart) => {
    setCartItems(updatedCart);

    localStorage.setItem("cart", JSON.stringify(updatedCart));

    setStockError("");
  };

  const clearCart = () => {
    if (window.confirm("Are you sure you want to clear your cart?")) {
      saveCart([]);
    }
  };

  //update item quantity
  const updateQuantity = (index, change) => {
    const updatedCart = cartItems.map((item, i) => {
      if (i !== index) return item;

      const newQuantity = Math.max(1, item.quantity + change);

      return {
        ...item,
        quantity: newQuantity,
        totalPrice: item.unitPrice * newQuantity,
      };
    });

    //validate only quantity increases
    if (change > 0) {
      if (stockLoading || stockFetchError) {
        setStockError("Please verify stock before increasing quantities.");

        return;
      }

      //validate selected product and repeated entries
      const productId = cartItems[index].cakeId;

      const relatedItems = updatedCart.filter(
        (item) => item.cakeId === productId,
      );

      const error = validateCartStock(relatedItems, products);

      if (error) {
        setStockError(error);

        return;
      }
    }

    saveCart(updatedCart);
  };

  //update cake weight
  const updateWeight = (index, weight) => {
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

    if (stockLoading || stockFetchError) {
      setStockError("Please verify stock before changing weight.");
      return;
    }

    const productId = cartItems[index].cakeId;

    const relatedItems = updatedCart.filter(
      (item) => item.cakeId === productId,
    );

    const error = validateCartStock(relatedItems, products);

    if (error) {
      setStockError(error);
      return;
    }

    saveCart(updatedCart);
  };

  //remove item
  const removeItem = (index) => {
    const updatedCart = cartItems.filter((_, i) => i !== index);

    saveCart(updatedCart);
  };

  //calculate subtotal
  const subtotal = cartItems.reduce(
    (total, item) => total + item.unitPrice * item.quantity,
    0,
  );

  //calculate item count
  const itemCount = cartItems.reduce((total, item) => total + item.quantity, 0);

  //validate entire cart
  const cartValidationError =
    !stockLoading && !stockFetchError
      ? validateCartStock(cartItems, products)
      : "";

  //proceed to checkout
  const handleCheckout = () => {
    if (
      cartItems.length === 0 ||
      stockLoading ||
      stockFetchError ||
      cartValidationError
    ) {
      return;
    }

    navigate(`${branchPath}/checkout`);
  };

  return (
    <section className="bg-surface min-h-screen px-4 py-10 md:px-8">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-secondary text-3xl font-bold">Cart</h1>

        {cartItems.length > 0 && (
          <CustomButton
            size="sm"
            variant="outlined"
            onClick={clearCart}
            className="w-auto border-red-500 text-red-600 hover:bg-red-50"
          >
            Clear Cart
          </CustomButton>
        )}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* selected cart items */}
        <div className="space-y-4 lg:col-span-2">
          {cartItems.length === 0 ? (
            <p className="text-tertiary">Your cart is empty.</p>
          ) : (
            cartItems.map((item, index) => (
              <CartItem
                key={index}
                item={item}
                index={index}
                updateQuantity={updateQuantity}
                removeItem={removeItem}
                updateWeight={updateWeight}
              />
            ))
          )}

          {/* stock loading */}
          {cartItems.length > 0 && stockLoading && (
            <p className="text-tertiary text-sm">Checking current stock...</p>
          )}

          {/* stock retrieval error */}
          {cartItems.length > 0 && stockFetchError && (
            <div
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-600"
            >
              <p>{stockFetchError}</p>

              <button
                type="button"
                onClick={() => setRefreshKey((previous) => previous + 1)}
                className="mt-2 font-semibold underline"
              >
                Retry
              </button>
            </div>
          )}

          {/* stock validation errors */}
          {(stockError || cartValidationError) && (
            <p
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-600"
            >
              {stockError || cartValidationError}
            </p>
          )}
        </div>

        {/* order summary */}
        <OrderSummary
          subtotal={subtotal}
          itemCount={itemCount}
          buttonText={
            stockLoading && cartItems.length > 0
              ? "Checking Stock..."
              : "Proceed to Checkout"
          }
          onButtonClick={handleCheckout}
          disabled={
            cartItems.length === 0 ||
            stockLoading ||
            Boolean(stockFetchError) ||
            Boolean(cartValidationError)
          }
        >
          <CustomButton
            variant="outlined"
            onClick={() => navigate(`${branchPath}/cakes`)}
          >
            Continue Shopping
          </CustomButton>
        </OrderSummary>
      </div>
    </section>
  );
}
