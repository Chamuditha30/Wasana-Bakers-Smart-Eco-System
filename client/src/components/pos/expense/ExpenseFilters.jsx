import React from "react";
import { Plus } from "lucide-react";
import Searchbar from "../../../ui/Searchbar";
import FilterGroup from "../../../ui/FilterGroup";
import CustomButton from "../../../ui/CustomButton";
import { expenseCategories } from "../../../constants/expenseConstants";

export default function ExpenseFilters({
  filters,
  onFilterChange,
  onReset,
  onAddExpense,
}) {
  return (
    <div className="mb-4 flex flex-col gap-3">
      {/* search and add expense */}
      <div className="flex items-center justify-between gap-2">
        <Searchbar
          value={filters.search}
          onChange={(value) =>
            onFilterChange("search", value)
          }
          placeholder="expenses"
        />

        <div>
          <CustomButton onClick={onAddExpense}>
            <Plus size={18} />

            <span className="hidden whitespace-nowrap md:block">
              Add Expense
            </span>

            <span className="block md:hidden">Add</span>
          </CustomButton>
        </div>
      </div>

      {/* category filters */}
      <FilterGroup
        options={[
          { value: "", label: "All Categories" },
          ...expenseCategories,
        ]}
        value={filters.category}
        onChange={(value) =>
          onFilterChange("category", value)
        }
      />

      {/* date filters */}
      <div className="flex flex-wrap items-center gap-3">
        {/* start date */}
        <div className="flex items-center gap-2">
          <label
            htmlFor="expense-from"
            className="text-secondary text-xs font-medium"
          >
            Start Date
          </label>

          <input
            id="expense-from"
            type="date"
            value={filters.from}
            max={filters.to || undefined}
            onChange={(e) =>
              onFilterChange("from", e.target.value)
            }
            className="border-border focus:border-primary rounded-lg border bg-white px-3 py-2 text-sm outline-none"
          />
        </div>

        {/* end date */}
        <div className="flex items-center gap-2">
          <label
            htmlFor="expense-to"
            className="text-secondary text-xs font-medium"
          >
            End Date
          </label>

          <input
            id="expense-to"
            type="date"
            value={filters.to}
            min={filters.from || undefined}
            onChange={(e) =>
              onFilterChange("to", e.target.value)
            }
            className="border-border focus:border-primary rounded-lg border bg-white px-3 py-2 text-sm outline-none"
          />
        </div>

        {/* reset filters */}
        <button
          type="button"
          onClick={onReset}
          className="text-primary cursor-pointer text-sm"
        >
          Reset Filters
        </button>
      </div>
    </div>
  );
}
