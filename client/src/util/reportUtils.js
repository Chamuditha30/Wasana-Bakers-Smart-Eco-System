const DAY_MS = 86400000;

export const REPORT_TIME_ZONE = "Asia/Colombo";

export const REPORT_PERIODS = [
  { value: "thisWeek", label: "This Week" },
  { value: "lastWeek", label: "Last Week" },
  { value: "thisMonth", label: "This Month" },
  { value: "lastMonth", label: "Last Month" },
];

export const EXPENSE_COLORS = {
  ingredients: "#7a4b35",
  packaging: "#d6a63a",
  utilities: "#c8102e",
  transport: "#32834b",
  equipment: "#557aa8",
  other: "#85817e",
};

export const dateKey = (value = new Date()) => {
  if (value == null) return "";

  const date = new Date(value);

  if (!Number.isFinite(date.getTime())) return "";

  return new Intl.DateTimeFormat("en-CA", {
    timeZone: REPORT_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
};

const fromKey = (key) => new Date(key + "T00:00:00Z");

const keyOf = (date) => date.toISOString().slice(0, 10);

const addDays = (key, days) =>
  keyOf(new Date(fromKey(key).getTime() + days * DAY_MS));

const daysBetween = (start, end) =>
  Math.round((fromKey(end) - fromKey(start)) / DAY_MS);

const monthStart = (date, offset = 0) =>
  keyOf(
    new Date(Date.UTC(
      date.getUTCFullYear(),
      date.getUTCMonth() + offset,
      1
    ))
  );

export const getReportPeriod = (selection, now = new Date()) => {
  const today = dateKey(now);
  const date = fromKey(today);

  let start, end, previousStart, previousFullEnd;

  const week =
    selection === "thisWeek" || selection === "lastWeek";

  if (week) {
    const monday = addDays(
      today,
      -((date.getUTCDay() + 6) % 7)
    );

    start = addDays(
      monday,
      selection === "lastWeek" ? -7 : 0
    );

    end = addDays(start, 6);
    previousStart = addDays(start, -7);
    previousFullEnd = addDays(start, -1);
  } else {
    const offset = selection === "lastMonth" ? -1 : 0;

    start = monthStart(date, offset);
    end = addDays(monthStart(date, offset + 1), -1);
    previousStart = monthStart(date, offset - 1);
    previousFullEnd = addDays(start, -1);
  }

  const through = today < end ? today : end;
  const elapsed = daysBetween(start, through);
  const sameLengthEnd = addDays(previousStart, elapsed);

  const previousEnd =
    sameLengthEnd < previousFullEnd
      ? sameLengthEnd
      : previousFullEnd;

  return {
    start,
    end,
    through,
    previousStart,
    previousEnd,

    chartTitle:
      selection === "lastWeek"
        ? "Sales Last Week"
        : selection === "lastMonth"
          ? "Sales Last Month"
          : week
            ? "Sales This Week"
            : "Sales This Month",

    comparisonLabel:
      today < end
        ? "vs prior period to date"
        : "vs previous period",
  };
};

export const formatMoney = (value) =>
  "Rs. " +
  Number(value || 0).toLocaleString("en-LK", {
    maximumFractionDigits: 2,
    minimumFractionDigits: Number(value || 0) % 1 ? 2 : 0,
  });

export const formatCompactMoney = (value) => {
  const amount = Number(value || 0);

  if (Math.abs(amount) < 1000) return formatMoney(amount);

  return (
    "Rs. " +
    new Intl.NumberFormat("en", {
      notation: "compact",
      maximumFractionDigits: 1,
    })
      .format(amount)
      .toLowerCase()
  );
};

export const formatPeriod = ({ start, end }) => {
  const formatter = new Intl.DateTimeFormat("en-GB", {
    timeZone: "UTC",
    day: "numeric",
    month: "short",
    year: "numeric",
  });

  return (
    formatter.format(fromKey(start)) +
    " – " +
    formatter.format(fromKey(end))
  );
};

export const getPaymentDay = (payment) =>
  dateKey(
    payment.confirmedAt ||
      (payment.order?.source === "pos"
        ? payment.createdAt
        : null)
  );

export const isSalesPayment = (payment) =>
  payment.paymentStatus === "confirmed" &&
  ["online", "pos"].includes(payment.order?.source) &&
  payment.order?.orderStatus !== "cancelled" &&
  !!getPaymentDay(payment);

export const isInPeriod = (day, start, end) =>
  Boolean(day && day >= start && day <= end);

export const percentageChange = (current, previous) =>
  previous > 0
    ? ((current - previous) / previous) * 100
    : null;

const numeric = (value) =>
  Number.isFinite(Number(value)) ? Number(value) : 0;

const round = (value) =>
  Math.round(value * 100) / 100;

export function buildReport(
  payments,
  expenses,
  orders,
  period,
  categories
) {
  const valid = payments.filter(isSalesPayment);

  const current = valid.filter((payment) =>
    isInPeriod(
      getPaymentDay(payment),
      period.start,
      period.through
    )
  );

  const previous = valid.filter((payment) =>
    isInPeriod(
      getPaymentDay(payment),
      period.previousStart,
      period.previousEnd
    )
  );

  const totals = (records) =>
    records.reduce(
      (sum, payment) => {
        sum[payment.order.source] += numeric(payment.amount);
        return sum;
      },
      { online: 0, pos: 0 }
    );

  const sales = totals(current);
  const previousSales = totals(previous);

  const revenue = round(sales.online + sales.pos);

  const previousRevenue = round(
    previousSales.online + previousSales.pos
  );

  const daily = Array.from(
    { length: daysBetween(period.start, period.end) + 1 },
    (_, i) => ({
      day: addDays(period.start, i),
      online: 0,
      pos: 0,
    })
  );

  const dayMap = new Map(
    daily.map((entry) => [entry.day, entry])
  );

  current.forEach((payment) => {
    const entry = dayMap.get(getPaymentDay(payment));

    if (entry) {
      entry[payment.order.source] += numeric(payment.amount);
    }
  });

  daily.forEach((entry) => {
    entry.online = round(entry.online);
    entry.pos = round(entry.pos);
    entry.future = entry.day > period.through;
  });

  const expenseMap = new Map();

  for (const expense of expenses) {
    if (
      !isInPeriod(
        dateKey(expense.date),
        period.start,
        period.through
      )
    ) {
      continue;
    }

    const key = expense.category || "other";

    expenseMap.set(
      key,
      (expenseMap.get(key) || 0) + numeric(expense.amount)
    );
  }

  const names = new Map(
    categories.map(({ value, label }) => [value, label])
  );

  const expenseBreakdown = [...expenseMap]
    .map(([key, amount]) => ({
      key,
      label: names.get(key) || key,
      amount: round(amount),
      color: EXPENSE_COLORS[key] || EXPENSE_COLORS.other,
    }))
    .filter((entry) => entry.amount > 0)
    .sort((a, b) => b.amount - a.amount);

  const totalExpenses = round(
    expenseBreakdown.reduce(
      (sum, entry) => sum + entry.amount,
      0
    )
  );

  const paidOrderIds = new Set(
    current.map((payment) => String(payment.order._id))
  );

  const products = new Map();

  for (const order of orders) {
    if (
      !paidOrderIds.has(String(order._id)) ||
      order.orderStatus === "cancelled"
    ) {
      continue;
    }

    for (const item of order.items || []) {
      const key = String(
        item.product?._id ||
          item.product ||
          item.productName
      );

      const existing = products.get(key) || {
        key,
        name: item.productName || "Product",
        quantity: 0,
      };

      existing.quantity += numeric(item.quantity);

      products.set(key, existing);
    }
  }

  const topProducts = [...products.values()]
    .sort(
      (a, b) =>
        b.quantity - a.quantity ||
        a.name.localeCompare(b.name)
    )
    .slice(0, 5);

  return {
    revenue,
    onlineRevenue: round(sales.online),
    posRevenue: round(sales.pos),
    totalExpenses,
    netAmount: round(revenue - totalExpenses),

    revenueChange: percentageChange(
      revenue,
      previousRevenue
    ),

    onlineChange: percentageChange(
      sales.online,
      previousSales.online
    ),

    posChange: percentageChange(
      sales.pos,
      previousSales.pos
    ),

    onlineShare:
      revenue > 0 ? (sales.online / revenue) * 100 : 0,

    posShare:
      revenue > 0 ? (sales.pos / revenue) * 100 : 0,

    daily,
    expenseBreakdown,
    topProducts,
  };
}