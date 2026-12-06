import {
  DASHBOARD_TIME_ZONE,
} from "../constants/dashboardConstants";

//get date key in Sri Lankan timezone
export const getDashboardDateKey = (value = new Date()) => {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "";

  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: DASHBOARD_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);

  const getPart = (type) =>
    parts.find((part) => part.type === type)?.value;

  return `${getPart("year")}-${getPart("month")}-${getPart("day")}`;
};

//get dashboard greeting
export const getDashboardGreeting = () => {
  const hour = Number(
    new Intl.DateTimeFormat("en-GB", {
      timeZone: DASHBOARD_TIME_ZONE,
      hour: "2-digit",
      hourCycle: "h23",
    }).format(new Date()),
  );

  if (hour < 12) return "Good Morning";

  if (hour < 18) return "Good Afternoon";

  return "Good Evening";
};

//format dashboard date
export const formatDashboardDate = (
  value = new Date(),
) =>
  new Date(value).toLocaleDateString("en-GB", {
    timeZone: DASHBOARD_TIME_ZONE,
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

//format dashboard currency
export const formatDashboardAmount = (amount) =>
  `Rs. ${Number(amount).toLocaleString("en-LK", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

//calculate today's confirmed sales
export const calculateTodaySales = (
  payments = [],
  today = getDashboardDateKey(),
) => {
  return payments
    .filter((payment) => {
      if (payment.paymentStatus !== "confirmed") {
        return false;
      }

      //use actual confirmation date
      //POS cash payments may be confirmed at creation
      const paymentDate =
        payment.confirmedAt ||
        (payment.order?.source === "pos"
          ? payment.createdAt
          : null);

      if (!paymentDate) return false;

      return getDashboardDateKey(paymentDate) === today;
    })
    .reduce(
      (total, payment) =>
        total + Number(payment.amount || 0),
      0,
    );
};

//calculate remaining sellable stock
export const getRemainingStock = (inventory) =>
  Math.max(
    0,
    Number(inventory.available ?? 0) -
      Number(inventory.reserved ?? 0),
  );

//format remaining stock
export const formatRemainingStock = (inventory) => {
  const remaining = getRemainingStock(inventory);

  if (remaining === 0) return "Sold out";

  if (inventory.stockUnit === "grams") {
    if (remaining >= 1000) {
      return `${Number(
        (remaining / 1000).toFixed(3),
      )} kg left`;
    }

    return `${remaining} g left`;
  }

  return `${remaining} ${
    remaining === 1 ? "piece" : "pieces"
  } left`;
};

//calculate financial bar percentages
export const calculateFinancialPercentages = (
  revenue,
  expenses,
) => {
  const maximum = Math.max(revenue, expenses, 0);

  if (maximum === 0) {
    return {
      revenuePercentage: 0,
      expensePercentage: 0,
    };
  }

  return {
    revenuePercentage: (revenue / maximum) * 100,
    expensePercentage: (expenses / maximum) * 100,
  };
};
