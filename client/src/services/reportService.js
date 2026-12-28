import { api } from "../api/axios";
import { getAllPayments } from "./paymentService";
import { getAllExpenses } from "./expenseService";
import { expenseCategories } from "../constants/expenseConstants";

import {
  buildReport,
  getPaymentDay,
  isInPeriod,
  isSalesPayment,
} from "../util/reportUtils";

async function fetchAllConfirmedPayments(endDate) {
  const filters = {
    status: "confirmed",
    endDate,
    limit: 50,
  };

  const first = await getAllPayments({
    ...filters,
    page: 1,
  });

  const records = [...first.payments];

  for (let page = 2; page <= first.totalPages; page++) {
    const result = await getAllPayments({
      ...filters,
      page,
    });

    records.push(...result.payments);
  }

  return [
    ...new Map(
      records.map((payment) => [payment._id, payment])
    ).values(),
  ];
}

async function getPaidOrders(payments, period) {
  const ids = [
    ...new Set(
      payments
        .filter(
          (payment) =>
            isSalesPayment(payment) &&
            isInPeriod(
              getPaymentDay(payment),
              period.start,
              period.through
            )
        )
        .map((payment) => payment.order._id)
        .filter(Boolean)
    ),
  ];

  const orders = [];

  for (let offset = 0; offset < ids.length; offset += 6) {
    const batch = await Promise.all(
      ids.slice(offset, offset + 6).map(async (id) => {
        const response = await api.get(
          "/order/" + encodeURIComponent(id)
        );

        return response.data.data.order;
      })
    );

    orders.push(...batch);
  }

  return orders;
}

export async function getReportData(period) {
  const [payments, expenses] = await Promise.all([
    fetchAllConfirmedPayments(period.through),
    getAllExpenses(),
  ]);

  const orders = await getPaidOrders(payments, period);

  return buildReport(
    payments,
    expenses,
    orders,
    period,
    expenseCategories
  );
}