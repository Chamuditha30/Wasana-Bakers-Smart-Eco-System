import React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

export default function CakePagination({
  currentPage,
  totalPages,
  totalProducts,
  limit,
  onPageChange,
}) {
  //hide pagination when no products exist
  if (totalProducts === 0) return null;

  //calculate displayed product range
  const firstProduct = (currentPage - 1) * limit + 1;

  const lastProduct = Math.min(
    currentPage * limit,
    totalProducts,
  );

  //calculate visible page numbers
  const startPage = Math.max(
    1,
    Math.min(currentPage - 2, totalPages - 4),
  );

  const endPage = Math.min(totalPages, startPage + 4);

  const pages = Array.from(
    { length: endPage - startPage + 1 },
    (_, index) => startPage + index,
  );

  return (
    <div className="mt-10 flex flex-col items-center gap-4 border-t border-gray-200 pt-6">
      {/* product count */}
      <p className="text-tertiary text-center text-sm">
        Showing {firstProduct}–{lastProduct} of{" "}
        {totalProducts} products
      </p>

      {/* pagination controls */}
      {totalPages > 1 && (
        <nav
          aria-label="Cake catalogue pagination"
          className="flex flex-wrap items-center justify-center gap-2"
        >
          {/* previous page */}
          <button
            type="button"
            disabled={currentPage === 1}
            onClick={() => onPageChange(currentPage - 1)}
            className="flex cursor-pointer items-center gap-1 rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronLeft className="h-4 w-4" />
            <span className="hidden sm:inline">
              Previous
            </span>
          </button>

          {/* first page */}
          {startPage > 1 && (
            <>
              <button
                type="button"
                onClick={() => onPageChange(1)}
                className="cursor-pointer rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm hover:bg-gray-100"
              >
                1
              </button>

              {startPage > 2 && (
                <span className="text-gray-500">...</span>
              )}
            </>
          )}

          {/* page numbers */}
          {pages.map((page) => (
            <button
              key={page}
              type="button"
              aria-current={
                currentPage === page ? "page" : undefined
              }
              onClick={() => onPageChange(page)}
              className={`min-w-9 cursor-pointer rounded-lg border px-3 py-2 text-sm font-medium transition-colors ${
                currentPage === page
                  ? "bg-primary border-primary text-white"
                  : "border-gray-300 bg-white text-gray-700 hover:bg-gray-100"
              }`}
            >
              {page}
            </button>
          ))}

          {/* last page */}
          {endPage < totalPages && (
            <>
              {endPage < totalPages - 1 && (
                <span className="text-gray-500">...</span>
              )}

              <button
                type="button"
                onClick={() => onPageChange(totalPages)}
                className="cursor-pointer rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm hover:bg-gray-100"
              >
                {totalPages}
              </button>
            </>
          )}

          {/* next page */}
          <button
            type="button"
            disabled={currentPage === totalPages}
            onClick={() => onPageChange(currentPage + 1)}
            className="flex cursor-pointer items-center gap-1 rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <span className="hidden sm:inline">
              Next
            </span>

            <ChevronRight className="h-4 w-4" />
          </button>
        </nav>
      )}
    </div>
  );
}
