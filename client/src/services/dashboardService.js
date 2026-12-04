import { getAllOrders } from "./orderService";
import { getAllPayments } from "./paymentService";
import { getAllInventories } from "./inventoryService";
import { getAllExpenses } from "./expenseService";

import {
  DASHBOARD_LIST_LIMIT,
  DASHBOARD_PAGE_LIMIT,
} from "../constants/dashboardConstants";

import {
  getDashboardDateKey,
  calculateTodaySales,
} from "../util/dashboardUtils";

import {
  calculateTotalExpenses,
} from "../util/expenseUtils";

//retrieve all pages of a paginated API
const fetchAllPages = async (
  fetchService,
  dataKey,
  filters = {},
) => {
  const firstPage = await fetchService({
    ...filters,
    page: 1,
    limit: DASHBOARD_PAGE_LIMIT,
  });

  const records = [...firstPage[dataKey]];

  //retrieve remaining pages
  for (
    let page = 2;
    page <= firstPage.totalPages;
    page++
  ) {
    const response = await fetchService({
      ...filters,
      page,
      limit: DASHBOARD_PAGE_LIMIT,
    });

    records.push(...response[dataKey]);
  }

  //remove duplicate records
  return Array.from(
    new Map(
      records.map((record) => [
        record._id,
        record,
      ]),
    ).values(),
  );
};

//retrieve dashboard data
export const getDashboardData = async () => {
  //initialize today's date
  const today = getDashboardDateKey();

  //initialize today's order filters
  const todayFilters = {
    startDate: today,
    endDate: today,
  };

  //retrieve dashboard data in parallel
  const [
    todayOrders,
    confirmedPayments,
    expenses,
    pendingOrdersResult,
    readyOrdersResult,
    recentOrdersResult,
    lowStockResult,
    outOfStockResult,
    pendingPaymentsResult,
  ] = await Promise.all([
    //retrieve today's orders
    fetchAllPages(
      getAllOrders,
      "orders",
      todayFilters,
    ),

    //retrieve confirmed payments
    fetchAllPages(
      getAllPayments,
      "payments",
      {
        status: "confirmed",
      },
    ),

    //retrieve expense records
    getAllExpenses(),

    //retrieve pending order count
    getAllOrders({
      status: "pending",
      page: 1,
      limit: 1,
    }),

    //retrieve ready online order count
    getAllOrders({
      status: "ready",
      source: "online",
      page: 1,
      limit: 1,
    }),

    //retrieve latest orders
    getAllOrders({
      page: 1,
      limit: DASHBOARD_LIST_LIMIT,
    }),

    //retrieve low-stock items
    getAllInventories({
      status: "low_stock",
      page: 1,
      limit: DASHBOARD_LIST_LIMIT,
    }),

    //retrieve out-of-stock items
    getAllInventories({
      status: "out_of_stock",
      page: 1,
      limit: DASHBOARD_LIST_LIMIT,
    }),

    //retrieve pending payments
    getAllPayments({
      status: "pending",
      page: 1,
      limit: DASHBOARD_LIST_LIMIT,
    }),
  ]);

  //calculate today's sales
  const todaySales = calculateTodaySales(
    confirmedPayments,
    today,
  );

  //filter today's expenses
  const todayExpenseRecords = expenses.filter(
    (expense) =>
      getDashboardDateKey(expense.date) === today,
  );

  //calculate today's expenses
  const todayExpenses = calculateTotalExpenses(
    todayExpenseRecords,
  );

  //calculate today's order sources
  const onlineOrders = todayOrders.filter(
    (order) => order.source === "online",
  ).length;

  const posOrders = todayOrders.filter(
    (order) => order.source === "pos",
  ).length;

  //combine inventory alerts
  //prioritize sold-out products
  const lowStockItems = [
    ...outOfStockResult.inventories,
    ...lowStockResult.inventories,
  ].slice(0, DASHBOARD_LIST_LIMIT);

  //return prepared dashboard data
  return {
    todaySales,
    todayExpenses,

    netAmount: todaySales - todayExpenses,

    todayOrders: todayOrders.length,
    onlineOrders,
    posOrders,

    pendingOrders: pendingOrdersResult.total,
    readyOrders: readyOrdersResult.total,

    pendingPaymentCount:
      pendingPaymentsResult.total,

    recentOrders: recentOrdersResult.orders,
    lowStockItems,

    pendingPayments:
      pendingPaymentsResult.payments,
  };
};
