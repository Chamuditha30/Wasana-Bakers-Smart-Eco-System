import { jsPDF } from "jspdf";
import { autoTable } from "jspdf-autotable";
import logo from "../images/logo.webp";

//initialize brand colors
const colors = {
  red: [190, 25, 45],
  brown: [73, 49, 38],
  gray: [105, 105, 105],
  black: [35, 35, 35],
  cream: [247, 243, 238],
  white: [255, 255, 255],
};

//format amount
const formatAmount = (amount) =>
  Number(amount).toLocaleString("en-LK", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

//format status
const formatStatus = (status) => {
  if (!status) return "Unknown";

  return status
    .replaceAll("_", " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());
};

//load logo
const loadLogo = () =>
  new Promise((resolve, reject) => {
    const image = new Image();

    image.onload = () => resolve(image);
    image.onerror = reject;
    image.src = logo;
  });

//generate order confirmation PDF
export const downloadOrderPDF = async (order) => {
  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });

  //initialize page measurements
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();

  const margin = 15;
  const contentWidth = pageWidth - margin * 2;

  let y = 15;

  //prevent page overflow
  const ensureSpace = (height) => {
    if (y + height > pageHeight - 20) {
      doc.addPage();
      y = 15;
    }
  };

  //display text
  const writeText = (
    value,
    x,
    positionY,
    size = 10,
    color = colors.black,
    bold = false,
  ) => {
    doc.setFont("helvetica", bold ? "bold" : "normal");
    doc.setFontSize(size);
    doc.setTextColor(...color);
    doc.text(String(value ?? "Not available"), x, positionY);
  };

  //display logo
  let brandX = margin;

  try {
    const image = await loadLogo();

    doc.addImage(image, "WEBP", margin, y, 22, 22);

    brandX = margin + 26;
  } catch {
    //continue without logo if loading fails
  }

  //business heading
  writeText("HORANA", brandX, y + 5, 9, colors.brown, true);

  writeText("Wasana Bakers", brandX, y + 13, 21, colors.red, true);

  writeText("Order Confirmation", brandX, y + 20, 11, colors.gray);

  y += 30;

  //brand divider
  doc.setDrawColor(...colors.red);
  doc.setLineWidth(0.8);
  doc.line(margin, y, pageWidth - margin, y);

  y += 10;

  //order reference
  writeText("ORDER REFERENCE", margin, y, 9, colors.gray);

  writeText(order.reference, margin, y + 8, 20, colors.brown, true);

  //order creation date
  if (order.createdAt) {
    const createdDate = new Date(order.createdAt).toLocaleDateString("en-GB", {
      timeZone: "Asia/Colombo",
      day: "2-digit",
      month: "long",
      year: "numeric",
    });

    doc.setFontSize(10);
    doc.setTextColor(...colors.gray);

    doc.text(createdDate, pageWidth - margin, y + 8, {
      align: "right",
    });
  }

  y += 20;

  //customer and pickup details
  autoTable(doc, {
    startY: y,
    margin: { left: margin, right: margin },
    theme: "plain",

    body: [
      ["CUSTOMER", "PICKUP SCHEDULE"],
      [
        order.customerName || "Not available",
        order.pickupDate || "Not available",
      ],
      [
        order.customerPhone || "Not available",
        order.pickupTime || "Not available",
      ],
    ],

    styles: {
      font: "helvetica",
      fontSize: 10,
      cellPadding: 2,
      textColor: colors.black,
    },

    didParseCell: (data) => {
      if (data.row.index === 0) {
        data.cell.styles.fontStyle = "bold";
        data.cell.styles.fontSize = 9;
        data.cell.styles.textColor = colors.gray;
      }
    },
  });

  y = doc.lastAutoTable.finalY + 6;

  //prepare branch details
  doc.setFont("helvetica", "bold");
  doc.setFontSize(13);

  const branchNameLines = doc.splitTextToSize(
    order.branchName || "Branch not available",
    contentWidth - 12,
  );

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);

  const addressLines = doc.splitTextToSize(
    order.branchAddress || "Address not available",
    contentWidth - 12,
  );

  const branchHeight =
    25 + branchNameLines.length * 6 + addressLines.length * 5;

  ensureSpace(branchHeight + 12);

  //highlight pickup branch
  doc.setFillColor(...colors.cream);
  doc.roundedRect(margin, y, contentWidth, branchHeight, 2, 2, "F");

  writeText("COLLECT YOUR ORDER AT", margin + 6, y + 7, 9, colors.gray, true);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(13);
  doc.setTextColor(...colors.brown);
  doc.text(branchNameLines, margin + 6, y + 15);

  let branchTextY = y + 15 + branchNameLines.length * 6;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(...colors.black);
  doc.text(addressLines, margin + 6, branchTextY);

  branchTextY += addressLines.length * 5 + 3;

  writeText(
    `Tel: ${order.branchPhone || "Not available"}`,
    margin + 6,
    branchTextY,
  );

  y += branchHeight + 10;

  //order items heading
  ensureSpace(30);

  writeText("Order Summary", margin, y, 13, colors.brown, true);

  y += 5;

  //display ordered products
  autoTable(doc, {
    startY: y,
    margin: {
      left: margin,
      right: margin,
      bottom: 20,
    },

    theme: "plain",

    head: [["Product", "Weight", "Qty", "Amount (Rs.)"]],

    body: (order.items || []).map((item) => [
      item.message
        ? `${item.productName}\nMessage: ${item.message}`
        : item.productName,

      item.pricingType === "by_weight" ? `${item.weight} kg` : "-",

      item.quantity,

      formatAmount(item.lineTotal),
    ]),

    headStyles: {
      fillColor: colors.brown,
      textColor: colors.white,
      fontStyle: "bold",
    },

    styles: {
      fontSize: 10,
      cellPadding: 3,
      overflow: "linebreak",
    },

    alternateRowStyles: {
      fillColor: [250, 248, 246],
    },

    columnStyles: {
      0: { cellWidth: 80 },
      1: { cellWidth: 25 },
      2: { cellWidth: 15, halign: "center" },
      3: { cellWidth: 60, halign: "right" },
    },

    rowPageBreak: "avoid",
  });

  y = doc.lastAutoTable.finalY + 8;

  //payment summary
  ensureSpace(38);

  writeText("Payment Method", margin, y + 5, 9, colors.gray);

  writeText(
    order.paymentMethod === "bank_transfer" ? "Bank Transfer" : "Pay on Pickup",
    margin,
    y + 10,
    11,
    colors.brown,
    true,
  );

  writeText(`Order: ${formatStatus(order.status)}`, margin, y + 17, 10);

  writeText(
    `Payment: ${formatStatus(order.paymentStatus)}`,
    margin,
    y + 23,
    10,
  );

  //highlight total amount
  const totalBoxWidth = 85;
  const totalBoxX = pageWidth - margin - totalBoxWidth;

  doc.setFillColor(...colors.red);

  doc.roundedRect(totalBoxX, y, totalBoxWidth, 29, 2, 2, "F");

  writeText("TOTAL AMOUNT", totalBoxX + 6, y + 9, 9, colors.white, true);

  const totalText = `Rs. ${formatAmount(order.total)}`;

  let totalFontSize = 19;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(totalFontSize);

  while (
    doc.getTextWidth(totalText) > totalBoxWidth - 12 &&
    totalFontSize > 9
  ) {
    totalFontSize--;
    doc.setFontSize(totalFontSize);
  }

  writeText(
    totalText,
    totalBoxX + 6,
    y + 22,
    totalFontSize,
    colors.white,
    true,
  );

  y += 39;

  //display bank transfer instructions
  if (order.paymentMethod === "bank_transfer") {
    const bank = order.bankDetails;

    ensureSpace(45);

    autoTable(doc, {
      startY: y,
      margin: {
        left: margin,
        right: margin,
        bottom: 20,
      },

      theme: "plain",

      head: [
        [
          {
            content: "BANK TRANSFER DETAILS",
            colSpan: 2,
          },
        ],
      ],

      body: bank
        ? [
            ["Bank", bank.bankName],
            ["Account Holder", bank.accountName],
            ["Bank Branch", bank.bankBranch],
            ["Account Number", bank.accountNumber],
            ["Payment Reference", order.reference],
            ["Amount to Pay", `Rs. ${formatAmount(order.total)}`],
          ]
        : [
            ["Bank Details", "Contact bakery for verified details"],
            ["Payment Reference", order.reference],
          ],

      headStyles: {
        fillColor: colors.brown,
        textColor: colors.white,
        fontStyle: "bold",
      },

      styles: {
        fontSize: 11,
        cellPadding: 4,
        overflow: "linebreak",
      },

      columnStyles: {
        0: {
          cellWidth: 55,
          textColor: colors.gray,
        },
        1: {
          fontStyle: "bold",
          textColor: colors.brown,
        },
      },

      didParseCell: (data) => {
        if (data.section === "body" && bank && data.row.index === 3) {
          data.cell.styles.fillColor = colors.cream;

          if (data.column.index === 1) {
            data.cell.styles.fontSize = 15;
          }
        }
      },

      rowPageBreak: "avoid",
    });

    y = doc.lastAutoTable.finalY + 7;

    ensureSpace(22);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(...colors.gray);

    const paymentNote = doc.splitTextToSize(
      "Please use your order reference when making the bank transfer. Your order will be confirmed after payment verification.",
      contentWidth,
    );

    doc.text(paymentNote, margin, y);

    y += paymentNote.length * 5 + 8;
  }

  //thank you message

  //display pay on pickup instructions
  if (order.paymentMethod === "pay_on_pickup") {
    ensureSpace(43);

    autoTable(doc, {
      startY: y,
      margin: {
        left: margin,
        right: margin,
        bottom: 20,
      },

      theme: "plain",

      head: [
        [
          {
            content: "PAYMENT ON PICKUP",
            colSpan: 2,
          },
        ],
      ],

      body: [
        ["Amount Payable", `Rs. ${formatAmount(order.total)}`],
        [
          {
            content:
              "Please complete your payment at the selected Wasana Bakers branch when collecting your order.",
            colSpan: 2,
          },
        ],
        [
          {
            content: "Present your order reference to the cashier.",
            colSpan: 2,
          },
        ],
      ],

      headStyles: {
        fillColor: colors.brown,
        textColor: colors.white,
        fontStyle: "bold",
      },

      styles: {
        fontSize: 10,
        cellPadding: 3,
        overflow: "linebreak",
      },

      didParseCell: (data) => {
        if (data.section === "body" && data.row.index === 0) {
          data.cell.styles.fillColor = colors.cream;
          data.cell.styles.fontStyle = "bold";

          if (data.column.index === 1) {
            data.cell.styles.textColor = colors.red;
            data.cell.styles.fontSize = 16;
            data.cell.styles.halign = "right";
          }
        }
      },

      pageBreak: "avoid",
      rowPageBreak: "avoid",
    });

    y = doc.lastAutoTable.finalY + 10;
  }

  ensureSpace(25);

  doc.setDrawColor(220, 215, 210);
  doc.setLineWidth(0.3);

  doc.line(margin, y, pageWidth - margin, y);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(...colors.brown);

  doc.text("Thank you for choosing Wasana Bakers.", pageWidth / 2, y + 9, {
    align: "center",
  });

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(...colors.gray);

  doc.text(
    "Present your order reference when collecting your order.",
    pageWidth / 2,
    y + 15,
    { align: "center" },
  );

  //add footer to every page
  const pageCount = doc.getNumberOfPages();

  for (let page = 1; page <= pageCount; page++) {
    doc.setPage(page);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(...colors.gray);

    doc.text(
      "Order confirmation - not proof of payment",
      margin,
      pageHeight - 9,
    );

    doc.text(`${page} / ${pageCount}`, pageWidth - margin, pageHeight - 9, {
      align: "right",
    });
  }

  //download PDF
  doc.save(`Wasana-Bakers-${order.reference}.pdf`);
};
