import React from "react";
import CustomButton from "./CustomButton";

export default function Pagination({ page, totalPages, onPageChange }) {
  return (
    <div className="mb-40 flex items-center justify-center gap-4 pt-6">
      <div>
        <CustomButton
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
        >
          Previous
        </CustomButton>
      </div>

      <span className="flex text-sm font-medium">
        {page} / {totalPages}
      </span>

      <div>
        {" "}
        <CustomButton
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
        >
          Next
        </CustomButton>
      </div>
    </div>
  );
}
