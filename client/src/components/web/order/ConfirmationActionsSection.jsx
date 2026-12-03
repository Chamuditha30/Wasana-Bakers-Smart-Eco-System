import React, { useState } from "react";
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

  //initialize PDF generation state
  const [downloading, setDownloading] = useState(false);
  const [pdfError, setPdfError] = useState("");

  //handle PDF download
  const handleDownloadPDF = async () => {
    if (downloading || pdfDisabled) return;

    setDownloading(true);
    setPdfError("");

    try {
      await downloadOrderPDF(order);
    } catch {
      setPdfError("Unable to generate PDF. Please try again.");
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="flex flex-col gap-3">
      {/* Download PDF */}
      <CustomButton
        variant="primary"
        disabled={pdfDisabled || downloading}
        onClick={handleDownloadPDF}
      >
        <Download className="h-5 w-5" />

        {downloading ? "Generating PDF..." : "Download PDF"}
      </CustomButton>

      {pdfError && (
        <p className="text-center text-sm text-red-600" role="alert">
          {pdfError}
        </p>
      )}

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
