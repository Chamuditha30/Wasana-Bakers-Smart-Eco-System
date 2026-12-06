import React from "react";
import { Link } from "react-router-dom";
import {
  TriangleAlert,
  CheckCircle,
} from "lucide-react";
import {
  getRemainingStock,
  formatRemainingStock,
} from "../../../util/dashboardUtils";

export default function DashboardLowStock({
  items = [],
}) {
  return (
    <div className="border-border overflow-hidden rounded-xl border bg-white shadow-sm">
      {/* section heading */}
      <div className="flex items-center justify-between gap-2 border-b border-gray-100 p-4">
        <div className="flex items-center gap-2">
          <TriangleAlert
            size={18}
            className="text-yellow-600"
          />

          <h2 className="text-secondary font-semibold">
            Low Stock Alert
          </h2>
        </div>

        <Link
          to="/inventory"
          className="text-primary text-sm font-medium hover:underline"
        >
          Manage
        </Link>
      </div>

      {/* empty alert state */}
      {items.length === 0 ? (
        <div className="flex items-center justify-center gap-2 p-5 text-sm text-green-700">
          <CheckCircle size={18} />

          <p>No low-stock alerts.</p>
        </div>
      ) : (
        <div className="divide-y divide-gray-100">
          {items.map((inventory) => {
            const soldOut =
              getRemainingStock(inventory) === 0;

            return (
              <div
                key={inventory._id}
                className="flex items-center justify-between gap-2 px-4 py-3"
              >
                {/* product name */}
                <p className="text-secondary min-w-0 break-words text-sm font-medium">
                  {inventory.product?.name ||
                    "Unknown Product"}
                </p>

                {/* remaining stock */}
                <span
                  className={`shrink-0 rounded-full px-2 py-1 text-xs font-medium ${
                    soldOut
                      ? "bg-red-100 text-red-700"
                      : "bg-yellow-50 text-yellow-700"
                  }`}
                >
                  {formatRemainingStock(inventory)}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
