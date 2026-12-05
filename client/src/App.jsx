import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import WebLayout from "./layouts/WebLayout";
import HomePage from "./pages/web/HomePage";
import CakesPage from "./pages/web/CakesPage";
import POSLayout from "./layouts/POSLayout";
import LoginPage from "./pages/pos/LoginPage";
import ChangePasswordPage from "./pages/pos/ChangePasswordPage";
import DashboardPage from "./pages/pos/DashboardPage";
import SalesPage from "./pages/pos/SalesPage";
import OrdersPage from "./pages/pos/OrdersPage";
import ProductsPage from "./pages/pos/ProductsPage";
import InventoryPage from "./pages/pos/InventoryPage";
import PaymentsPage from "./pages/pos/PaymentsPage";
import PickupSlotsPage from "./pages/pos/PickupSlotsPage";
import CustomersPage from "./pages/pos/CustomersPage";
import ExpensesPage from "./pages/pos/ExpensesPage";
import ReportsPage from "./pages/pos/ReportsPage";
import NotificationsPage from "./pages/pos/NotificationsPage";
import SettingsPage from "./pages/pos/SettingsPage";

import CakeDetailsPage from "./pages/web/CakeDetailsPage";
import CartPage from "./pages/web/CartPage";
import CheckoutPage from "./pages/web/CheckoutPage";
import OrderConfirmationPage from "./pages/web/OrderConfirmationPage";
import TrackOrderPage from "./pages/web/TrackOrderPage";

import { useAuth } from "./hooks/useAuth";
import ProtectedRoute from "./components/auth/ProtectedRoute";
import { LoaderCircle } from "lucide-react";

//initialize default branch slug
const DEFAULT_BRANCH_SLUG = "wasana-bakers-anuradhapura";

function App() {
  //initialize auth
  const { user, loading } = useAuth();

  //wait for initial authentication check
  if (loading)
    return (
      <div className="flex h-screen w-full items-center justify-center bg-white">
        <LoaderCircle size={40} className="text-primary animate-spin" />
      </div>
    );

  return (
    <BrowserRouter>
      <Routes>
        {/* Public */}
        <Route
          path="/"
          element={<Navigate to={`/home/${DEFAULT_BRANCH_SLUG}`} replace />}
        />

        <Route path="/home/:branchSlug" element={<WebLayout />}>
          <Route index element={<HomePage />} />
          <Route path="cakes" element={<CakesPage />} />
          <Route path="cakes/:cakeId" element={<CakeDetailsPage />} />
          <Route path="cart" element={<CartPage />} />
          <Route path="checkout" element={<CheckoutPage />} />
          <Route
            path="order-confirmation"
            element={<OrderConfirmationPage />}
          />
          <Route path="track-order" element={<TrackOrderPage />} />
        </Route>

        {/* POS Login */}
        <Route
          path="/login"
          element={
            user ? (
              <Navigate
                to={user.mustChangePassword ? "/change-password" : "/dashboard"}
                replace
              />
            ) : (
              <LoginPage />
            )
          }
        />

        {/* Change Password */}
        <Route
          path="/change-password"
          element={
            user ? (
              user.mustChangePassword ? (
                <ChangePasswordPage />
              ) : (
                <Navigate to="/dashboard" replace />
              )
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />

        {/* Protected POS Pages */}
        <Route element={<ProtectedRoute />}>
          <Route element={<POSLayout />}>
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/sales" element={<SalesPage />} />
            <Route path="/orders" element={<OrdersPage />} />
            <Route path="/products" element={<ProductsPage />} />
            <Route path="/inventory" element={<InventoryPage />} />
            <Route path="/payments" element={<PaymentsPage />} />
            <Route path="/pickup-slots" element={<PickupSlotsPage />} />
            <Route path="/customers" element={<CustomersPage />} />
            <Route path="/expenses" element={<ExpensesPage />} />
            <Route path="/reports" element={<ReportsPage />} />
            <Route path="/notifications" element={<NotificationsPage />} />
          </Route>
        </Route>

        {/* Admin Only Pages */}
        <Route element={<ProtectedRoute allowedRoles={["admin"]} />}>
          <Route element={<POSLayout />}>
            <Route path="/settings" element={<SettingsPage />} />
          </Route>
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
