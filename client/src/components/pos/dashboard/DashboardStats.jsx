import React from "react";
import {
  Banknote,
  ShoppingBag,
  Clock,
  PackageCheck,
} from "lucide-react";
import {
  formatDashboardAmount,
} from "../../../util/dashboardUtils";

export default function DashboardStats({ data }) {
  //prepare dashboard statistics
  const stats = [
    {
      label: "Today's Sales",
      value: formatDashboardAmount(data.todaySales),
      description: "Confirmed payments",
      icon: Banknote,
      iconStyle: "bg-green-50 text-green-700",
    },
    {
      label: "Orders Today",
      value: data.todayOrders,
      description: `${data.onlineOrders} online · ${data.posOrders} walk-in`,
      icon: ShoppingBag,
      iconStyle: "bg-stone-100 text-stone-700",
    },
    {
      label: "Pending Action",
      value: data.pendingOrders,
      description: "Awaiting payment confirmation",
      icon: Clock,
      iconStyle: "bg-yellow-50 text-yellow-700",
    },
    {
      label: "Ready for Pickup",
      value: data.readyOrders,
      description: "Waiting for customer",
      icon: PackageCheck,
      iconStyle: "bg-blue-50 text-blue-700",
    },
  ];

  return (
    <div className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {stats.map((stat) => {
        const Icon = stat.icon;

        return (
          <div
            key={stat.label}
            className="border-border flex min-w-0 flex-col gap-3 rounded-xl border bg-white p-4 shadow-sm"
          >
            {/* label and icon */}
            <div className="flex items-center justify-between gap-2">
              <p className="text-muted text-xs font-semibold uppercase">
                {stat.label}
              </p>

              <div
                className={`flex size-9 shrink-0 items-center justify-center rounded-lg ${stat.iconStyle}`}
              >
                <Icon size={20} />
              </div>
            </div>

            {/* statistic value */}
            <p className="text-secondary break-words text-xl font-bold md:text-2xl">
              {stat.value}
            </p>

            {/* statistic description */}
            <p className="text-muted text-xs">
              {stat.description}
            </p>
          </div>
        );
      })}
    </div>
  );
}
