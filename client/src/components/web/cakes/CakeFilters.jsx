import React from "react";
import {
  categories,
  availabilityFilters,
} from "../../../constants/productConstants";

//initialize public category filters
const categoryOptions = [
  { value: "", label: "All" },
  ...categories,
];

export default function CakeFilters({
  filters,
  onFilterChange,
}) {
  return (
    <div className="mt-4 flex flex-col justify-between gap-4 lg:flex-row">
      {/* Category Filter */}
      <div className="flex flex-wrap items-center gap-2">
        {categoryOptions.map((item) => (
          <button
            key={item.value}
            type="button"
            onClick={() =>
              onFilterChange("category", item.value)
            }
            className={`cursor-pointer rounded-full px-4 py-2 text-sm font-medium ${
              filters.category === item.value
                ? "bg-red-600 text-white"
                : "bg-surface text-tertiary"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* Availability Filter */}
      <div className="flex flex-wrap items-center gap-2">
        {availabilityFilters.map((item) => (
          <button
            key={item.value}
            type="button"
            onClick={() =>
              onFilterChange("isAvailable", item.value)
            }
            className={`cursor-pointer rounded-full px-4 py-2 text-sm font-medium ${
              filters.isAvailable === item.value
                ? "bg-gray-800 text-white"
                : "bg-gray-100 text-gray-600"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>
    </div>
  );
}
