
import { jsPDF } from "jspdf";
import { autoTable } from "jspdf-autotable";

//format currency
const formatAmount = (amount) =>
  `Rs. ${Number(amount).toLocaleString("en-LK", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

//generate order confirmation PDF
export const downloadOrderPDF = (order) => {
  //initialize PDF document
  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });

  //initialize document width
  const pageWidth = doc.internal.pageSize.getWidth();

  //display business heading
  doc.setFont("helvetica", "bold");
  doc.setFontSize(23);
  doc.setTextColor(185, 28, 28);

  doc.text("WASANA BAKERS", pageWidth / 2, 20, {
    align: "center",
  });

  doc.setFontSize(10);
  doc.setTextColor(80, 80, 80);

  doc.text("SMART ECO SYSTEM", pageWidth / 2, 27, {
    align: "center",
  });

  doc.setFontSize(15);

  doc.text("ORDER CONFIRMATION", pageWidth / 2, 37, {
    align: "center",
  });

  //display order information
  autoTable(doc, {
    startY: 45,
    theme: "grid",
    head: [["Order Information", "Details"]],
    body: [
      ["Order Reference", order.reference],
      ["Customer Name", order.customerName],
      ["Phone Number", order.customerPhone || "Not available"],
      ["Branch", order.branchName || "Not available"],
      ["Branch Address", order.branchAddress || "Not available"],
      ["Branch Contact", order.branchPhone || "Not available"],
      ["Pickup Date", order.pickupDate || "Not available"],
      ["Pickup Time", order.pickupTime],
      ["Order Status", order.status || "Unknown"],
    ],
    headStyles: {
      fillColor: [120, 59, 50],
    },
    styles: {
      fontSize: 10,
      cellPadding: 3,
      overflow: "linebreak",
    },
  });

  //display ordered products
  autoTable(doc, {
    startY: doc.lastAutoTable.finalY + 8,
    theme: "grid",
    head: [
      ["Product / Message", "Weight", "Qty", "Amount"],
    ],
    body: (order.items || []).map((item) => [
      item.message
        ? `${item.productName}\nMessage: ${item.message}`
        : item.productName,
      item.pricingType === "by_weight"
        ? `${item.weight} kg`
        : "-",
      item.quantity,
      formatAmount(item.lineTotal),
    ]),
    headStyles: {
      fillColor: [120, 59, 50],
    },
    styles: {
      fontSize: 10,
      cellPadding: 3,
      overflow: "linebreak",
    },
  });

  //display payment summary
  autoTable(doc, {
    startY: doc.lastAutoTable.finalY + 8,
    theme: "grid",
    head: [["Payment Information", "Details"]],
    body: [
      ["Total Amount", formatAmount(order.total)],
      [
        "Payment Method",
        order.paymentMethod === "bank_transfer"
          ? "Bank Transfer"
          : "Pay on Pickup",
      ],
      ["Payment Status", order.paymentStatus || "Pending"],
    ],
    headStyles: {
      fillColor: [120, 59, 50],
    },
    styles: {
      fontSize: 10,
      cellPadding: 3,
    },
  });

  //display bank details for bank transfer orders
  if (order.paymentMethod === "bank_transfer") {
    const bank = order.bankDetails;

    autoTable(doc, {
      startY: doc.lastAutoTable.finalY + 8,
      theme: "grid",
      head: [["Bank Information", "Details"]],
      body: bank
        ? [
            ["Bank Name", bank.bankName],
            ["Account Name", bank.accountName],
            ["Account Number", bank.accountNumber],
            ["Bank Branch", bank.bankBranch],
            ["Payment Reference", order.reference],
          ]
        : [
            ["Bank Details", "Contact bakery for verified details"],
            ["Payment Reference", order.reference],
          ],
      headStyles: {
        fillColor: [120, 59, 50],
      },
      styles: {
        fontSize: 10,
        cellPadding: 3,
      },
    });
  }

  //initialize footer position
  let footerY = doc.lastAutoTable.finalY + 12;

  //prevent footer from overflowing
  if (footerY + 20 > doc.internal.pageSize.getHeight() - 15) {
    doc.addPage();
    footerY = 20;
  }

  //display footer
  doc.setFontSize(10);
  doc.setTextColor(80, 80, 80);

  doc.text(
    "Please present your order reference when collecting your order.",
    pageWidth / 2,
    footerY,
    { align: "center" },
  );

  doc.text(
    "Thank you for choosing Wasana Bakers!",
    pageWidth / 2,
    footerY + 7,
    { align: "center" },
  );

  doc.setFontSize(9);

  doc.text(
    "Order confirmation - not proof of payment",
    pageWidth / 2,
    footerY + 14,
    { align: "center" },
  );

  //download PDF document
  doc.save(`Wasana-Bakers-${order.reference}.pdf`);
};
