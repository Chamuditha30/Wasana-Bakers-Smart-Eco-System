import React from "react";
import { useNavigate, useParams } from "react-router-dom";
import CustomButton from "../../../ui/CustomButton";
import { Download } from "lucide-react";
import { downloadOrderPDF } from "../../../util/orderPdfUtils";

export default function ConfirmationActionsSection({
  order,
  pdfDisabled = false,
}) {
  const navigate = useNavigate();

  //get branch slug
  const { branchSlug } = useParams();

  //initialize branch path
  const branchPath = `/home/${branchSlug}`;

  return (
    <div className="flex flex-col gap-3">
      
      {/* Download PDF */}
      <CustomButton
        variant="primary"
        disabled={pdfDisabled}
        onClick={() => {
          if (!pdfDisabled) {
            downloadOrderPDF(order);
          }
        }}
      >
        <span className="flex items-center justify-center gap-2">
          <Download className="h-5 w-5" />
          Download PDF
        </span>
      </CustomButton>

      {/* Track Order */}
      <CustomButton
        variant="outlined"
        onClick={() =>
          navigate(`${branchPath}/track-order`, {
            state: {
              orderReference: order.reference,
            },
          })
        }
      >
        Track Order
      </CustomButton>

      {/* Back to Home */}
      <button
        type="button"
        onClick={() => navigate(branchPath)}
        className="text-tertiary hover:text-primary mt-1 cursor-pointer text-sm transition-colors"
      >
        Back to Home
      </button>
    </div>
  );
}
