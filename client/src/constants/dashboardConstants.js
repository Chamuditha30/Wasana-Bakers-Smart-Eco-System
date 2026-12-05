//initialize dashboard timezone
export const DASHBOARD_TIME_ZONE = "Asia/Colombo";

//initialize dashboard list limits
export const DASHBOARD_LIST_LIMIT = 5;

//initialize API pagination limit
export const DASHBOARD_PAGE_LIMIT = 50;

//initialize empty dashboard data
export const initialDashboardData = {
  todaySales: 0,
  todayExpenses: 0,
  netAmount: 0,

  todayOrders: 0,
  onlineOrders: 0,
  posOrders: 0,

  pendingOrders: 0,
  readyOrders: 0,
  pendingPaymentCount: 0,

  recentOrders: [],
  lowStockItems: [],
  pendingPayments: [],
};
