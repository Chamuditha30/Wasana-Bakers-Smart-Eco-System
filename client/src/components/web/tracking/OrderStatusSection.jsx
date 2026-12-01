import React from "react";
import { Check } from "lucide-react";
import { orderStages } from "../../../constants/orderConstants";

export default function OrderStatusSection({ currentStatus }) {
  //get current order stage
  const currentIndex = orderStages.findIndex(
    (stage) => stage.value === currentStatus,
  );

  return (
    <div className="border-t border-gray-200 pt-5">
      <h3 className="text-secondary mb-5 font-semibold">
        Order Progress
      </h3>

      <div className="space-y-4">
        {orderStages.map((stage, index) => {
          //check progress stage
          const isCompleted =
            currentIndex >= 0 && index < currentIndex;

          const isCurrent = index === currentIndex;

          return (
            <div
              key={stage.value}
              className="flex items-center gap-3"
            >
              <span
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-semibold ${
                  isCompleted || isCurrent
                    ? "bg-primary text-white"
                    : "bg-gray-200 text-gray-500"
                }`}
              >
                {isCompleted ? (
                  <Check className="h-4 w-4" />
                ) : (
                  index + 1
                )}
              </span>

              <div>
                <p
                  className={`text-sm ${
                    isCurrent
                      ? "text-primary font-semibold"
                      : "text-gray-600"
                  }`}
                >
                  {stage.label}
                </p>

                {isCurrent && (
                  <p className="text-primary text-xs">
                    Current status
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* unknown status */}
      {currentIndex === -1 && (
        <p className="mt-4 text-sm text-gray-500">
          Order progress is currently unavailable.
        </p>
      )}
    </div>
  );
}
