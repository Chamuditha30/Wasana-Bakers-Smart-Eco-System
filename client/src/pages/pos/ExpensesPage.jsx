import React, { useEffect, useState } from "react";
import { useAuth } from "../../hooks/useAuth";

import ExpenseSummary from "../../components/pos/expense/ExpenseSummary";
import ExpenseFilters from "../../components/pos/expense/ExpenseFilters";
import ExpenseTable from "../../components/pos/expense/ExpenseTable";
import ExpenseFormModal from "../../components/pos/expense/ExpenseFormModal";
import DeleteExpenseModal from "../../components/pos/expense/DeleteExpenseModal";

import {
  getAllExpenses,
  deleteExpense,
} from "../../services/expenseService";

import { initialExpenseFilters } from "../../constants/expenseConstants";

import {
  updateExpenseFilters,
  resetExpenseFilters,
} from "../../util/expenseUtils";

export default function ExpensesPage() {
  //initialize authentication
  const { user } = useAuth();

  //check admin permission
  const canDelete = user?.role === "admin";

  //initialize expense filters
  const [filters, setFilters] = useState(
    initialExpenseFilters,
  );

  //initialize expense records
  const [expenses, setExpenses] = useState([]);

  //initialize loading and error
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  //initialize refresh state
  const [refreshKey, setRefreshKey] = useState(0);

  //initialize form modal
  const [isFormModalOpen, setIsFormModalOpen] =
    useState(false);

  //initialize selected expense
  const [selectedExpense, setSelectedExpense] =
    useState(null);

  //initialize delete modal
  const [expenseToDelete, setExpenseToDelete] =
    useState(null);

  //initialize deletion state
  const [deletingExpenseId, setDeletingExpenseId] =
    useState(null);

  const [deleteError, setDeleteError] = useState("");

  //handle filter changes
  const handleFilterChange = (name, value) => {
    setFilters((prev) =>
      updateExpenseFilters(prev, name, value),
    );
  };

  //reset filters
  const handleResetFilters = () => {
    setFilters(resetExpenseFilters());
  };

  //refresh expense records
  const refreshExpenses = () => {
    setRefreshKey((prev) => prev + 1);
  };

  //retrieve expenses
  useEffect(() => {
    let ignore = false;

    const fetchExpenses = async () => {
      setLoading(true);
      setError("");

      //validate date range
      if (
        filters.from &&
        filters.to &&
        filters.from > filters.to
      ) {
        setExpenses([]);
        setError("Start date must be before or equal to end date.");
        setLoading(false);
        return;
      }

      try {
        //retrieve filtered expense records
        const data = await getAllExpenses(filters);

        if (!ignore) {
          setExpenses(data);
        }
      } catch (error) {
        if (!ignore) {
          setExpenses([]);

          setError(
            error.response?.data?.message ||
              "Failed to retrieve expenses.",
          );
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    fetchExpenses();

    //ignore outdated responses
    return () => {
      ignore = true;
    };
  }, [filters, refreshKey]);

  //open add expense modal
  const handleAddExpense = () => {
    setSelectedExpense(null);
    setIsFormModalOpen(true);
  };

  //open edit expense modal
  const handleEditExpense = (expense) => {
    setSelectedExpense(expense);
    setIsFormModalOpen(true);
  };

  //close add/edit modal
  const handleCloseForm = () => {
    setIsFormModalOpen(false);
    setSelectedExpense(null);
  };

  //open delete confirmation
  const handleDeleteExpense = (expense) => {
    if (!canDelete || deletingExpenseId) return;

    setDeleteError("");
    setExpenseToDelete(expense);
  };

  //close delete confirmation
  const handleCloseDelete = () => {
    if (deletingExpenseId) return;

    setExpenseToDelete(null);
    setDeleteError("");
  };

  //confirm expense deletion
  const handleConfirmDelete = async () => {
    if (
      !canDelete ||
      !expenseToDelete?._id ||
      deletingExpenseId
    ) {
      return;
    }

    try {
      setDeletingExpenseId(expenseToDelete._id);
      setDeleteError("");

      //delete expense
      await deleteExpense(expenseToDelete._id);

      //close confirmation modal
      setExpenseToDelete(null);

      //refresh expense records
      refreshExpenses();
    } catch (error) {
      setDeleteError(
        error.response?.data?.message ||
          "Failed to delete expense.",
      );
    } finally {
      setDeletingExpenseId(null);
    }
  };

  return (
    <div className="bg-surface min-h-screen w-full p-2 md:p-4">
      {/* page heading */}
      <h1 className="text-secondary mb-4 text-2xl font-semibold md:text-3xl">
        Expenses
      </h1>

      {/* expense summary */}
      {loading ? (
        <div className="border-border mb-4 animate-pulse rounded-xl border bg-white p-4">
          <div className="mb-4 h-6 w-40 rounded bg-gray-200" />

          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-6">
            {Array.from({ length: 6 }).map((_, index) => (
              <div
                key={index}
                className="h-16 rounded-lg bg-gray-100"
              />
            ))}
          </div>
        </div>
      ) : !error ? (
        <ExpenseSummary expenses={expenses} />
      ) : null}

      {/* expense filters */}
      <ExpenseFilters
        filters={filters}
        onFilterChange={handleFilterChange}
        onReset={handleResetFilters}
        onAddExpense={handleAddExpense}
      />

      {/* error message */}
      {error && (
        <div
          role="alert"
          className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-600"
        >
          {error}

          <button
            type="button"
            onClick={refreshExpenses}
            className="ml-2 cursor-pointer font-semibold underline"
          >
            Retry
          </button>
        </div>
      )}

      {/* expense records */}
      <div className="pb-20 md:pb-0">
        {!error && (
          <ExpenseTable
            expenses={expenses}
            loading={loading}
            onAddExpense={handleAddExpense}
            onEdit={handleEditExpense}
            onDelete={handleDeleteExpense}
            canDelete={canDelete}
            updatingExpenseId={deletingExpenseId}
          />
        )}
      </div>

      {/* add/edit expense modal */}
      <ExpenseFormModal
        isOpen={isFormModalOpen}
        onClose={handleCloseForm}
        onSuccess={refreshExpenses}
        expense={selectedExpense}
      />

      {/* admin-only delete confirmation */}
      {canDelete && (
        <DeleteExpenseModal
          isOpen={Boolean(expenseToDelete)}
          onClose={handleCloseDelete}
          onConfirm={handleConfirmDelete}
          expense={expenseToDelete}
          loading={Boolean(deletingExpenseId)}
          error={deleteError}
        />
      )}
    </div>
  );
}
