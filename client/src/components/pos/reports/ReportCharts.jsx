import React, { useId } from "react";
import { formatMoney } from "../../../util/reportUtils";

const ONLINE = "#c8102e";
const POS = "#7a4b35";

const axisAmount = (amount) =>
  amount >= 1000
    ? (amount / 1000).toLocaleString("en", {
        maximumFractionDigits: 2,
      }) + "k"
    : amount.toLocaleString("en", {
        maximumFractionDigits: 2,
      });

function niceStep(maximum, divisions = 4) {
  if (maximum <= 0) return 1;

  const raw = maximum / divisions;
  const scale = 10 ** Math.floor(Math.log10(raw));
  const unit = raw / scale;

  return (
    ([1, 2, 2.5, 5, 10].find((value) => value >= unit) ||
      10) * scale
  );
}

const smoothPath = (points) => {
  if (!points.length) return "";

  return points.slice(1).reduce((path, point, i) => {
    const last = points[i];
    const center = (last.x + point.x) / 2;

    return (
      path +
      ` C ${center} ${last.y}, ${center} ${point.y}, ${point.x} ${point.y}`
    );
  }, `M ${points[0].x} ${points[0].y}`);
};

function EmptyChart({ children }) {
  return (
    <div className="text-muted flex min-h-48 items-center justify-center text-center text-sm">
      {children}
    </div>
  );
}

export function SalesChart({ daily }) {
  const gradient = useId();

  const width = 600;
  const height = 280;
  const left = 58;
  const right = 18;
  const top = 15;
  const bottom = 39;

  const plotWidth = width - left - right;
  const plotHeight = height - top - bottom;
  const base = height - bottom;

  const actualDays = daily.filter((entry) => !entry.future);

  const maximum = Math.max(
    0,
    ...daily.map((entry) => Math.max(entry.online, entry.pos))
  );

  const step = niceStep(maximum);
  const ceiling = step * 4;

  const x = (i) =>
    left + (i / Math.max(1, daily.length - 1)) * plotWidth;

  const y = (value) =>
    base - (value / ceiling) * plotHeight;

  const series = [
    { key: "online", name: "Online", color: ONLINE },
    { key: "pos", name: "Walk-in", color: POS },
  ];

  const interval =
    daily.length <= 7 ? 1 : Math.ceil(daily.length / 7);

  const labelDate = (day) =>
    new Intl.DateTimeFormat("en-GB", {
      timeZone: "UTC",
      ...(daily.length <= 7
        ? { weekday: "short" }
        : { day: "numeric", month: "short" }),
    }).format(new Date(day + "T00:00:00Z"));

  if (!maximum) {
    return (
      <EmptyChart>
        No confirmed sales in this period.
      </EmptyChart>
    );
  }

  return (
    <>
      <svg
        className="block w-full overflow-visible"
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-label="Daily confirmed online and walk-in revenue"
      >
        <defs>
          {series.map(({ key, color }) => (
            <linearGradient
              key={key}
              id={gradient + key}
              x1="0"
              x2="0"
              y1="0"
              y2="1"
            >
              <stop
                offset="0%"
                stopColor={color}
                stopOpacity=".13"
              />

              <stop
                offset="100%"
                stopColor={color}
                stopOpacity="0"
              />
            </linearGradient>
          ))}
        </defs>

        {Array.from({ length: 5 }, (_, i) => {
          const value = step * i;

          return (
            <g key={i}>
              <line
                x1={left}
                y1={y(value)}
                x2={width - right}
                y2={y(value)}
                stroke="#e6e1dc"
                strokeDasharray="4 4"
              />

              <text
                x={left - 9}
                y={y(value) + 4}
                textAnchor="end"
                fill="#777"
                fontSize="11"
              >
                {axisAmount(value)}
              </text>
            </g>
          );
        })}

        {daily.map((entry, i) => {
          if (i % interval !== 0) return null;

          return (
            <g key={entry.day}>
              <line
                x1={x(i)}
                x2={x(i)}
                y1={top}
                y2={base}
                stroke="#eae5e0"
                strokeDasharray="4 4"
              />

              <text
                x={x(i)}
                y={base + 20}
                textAnchor="middle"
                fontSize="10.5"
                fill="#666"
              >
                {labelDate(entry.day)}
              </text>
            </g>
          );
        })}

        {series.map(({ key, name, color }) => {
          const points = actualDays.map((entry, i) => ({
            x: x(i),
            y: y(entry[key]),
            entry,
          }));

          const line = smoothPath(points);
          const last = points[points.length - 1];

          if (!last) return null;

          const area =
            line +
            ` L ${last.x} ${base} L ${points[0].x} ${base} Z`;

          return (
            <g key={key}>
              <path
                d={area}
                fill={`url(#${gradient + key})`}
              />

              <path
                d={line}
                fill="none"
                stroke={color}
                strokeWidth="2.8"
                strokeLinecap="round"
              />

              {points.map(({ x: cx, y: cy, entry }) => (
                <circle
                  key={entry.day}
                  cx={cx}
                  cy={cy}
                  r="2.7"
                  fill={color}
                >
                  <title>
                    {
                      entry.day +
                      " · " +
                      name +
                      ": " +
                      formatMoney(entry[key])
                    }
                  </title>
                </circle>
              ))}
            </g>
          );
        })}
      </svg>

      <div className="text-muted mt-3 flex flex-wrap items-center justify-center gap-5 text-xs">
        {series.map(({ key, name, color }) => (
          <span key={key} className="flex items-center gap-2">
            <i
              className="h-1 w-4 shrink-0 rounded-full"
              style={{ background: color }}
            />

            {name}
          </span>
        ))}
      </div>
    </>
  );
}

export function ExpensesChart({ expenses, total }) {
  const radius = 55;
  const circumference = 2 * Math.PI * radius;

  let cumulative = 0;

  if (!total) {
    return (
      <EmptyChart>
        No recorded expenses in this period.
      </EmptyChart>
    );
  }

  return (
    <>
      <svg
        className="mx-auto mb-5 block w-44 max-w-full"
        viewBox="0 0 160 160"
        role="img"
        aria-label={"Expense categories. Total " + formatMoney(total)}
      >
        <circle
          cx="80"
          cy="80"
          r={radius}
          stroke="#eeeae3"
          strokeWidth="24"
          fill="none"
        />

        {expenses.map((entry) => {
          const length =
            (entry.amount / total) * circumference;

          const offset = cumulative;

          cumulative += length;

          const gap =
            expenses.length > 1
              ? Math.min(3, length * 0.18)
              : 0;

          const visibleLength = Math.max(0, length - gap);

          return (
            <circle
              key={entry.key}
              cx="80"
              cy="80"
              r={radius}
              fill="none"
              stroke={entry.color}
              strokeWidth="24"
              strokeDasharray={`${visibleLength} ${
                circumference - visibleLength
              }`}
              strokeDashoffset={-offset}
              transform="rotate(-90 80 80)"
            >
              <title>
                {entry.label + ": " + formatMoney(entry.amount)}
              </title>
            </circle>
          );
        })}
      </svg>

      <ul className="space-y-3 text-xs">
        {expenses.map((entry) => (
          <li
            key={entry.key}
            className="flex items-start justify-between gap-2"
          >
            <span className="text-muted flex min-w-0 items-center gap-2 break-words">
              <i
                className="size-2.5 shrink-0 rounded-full"
                style={{ background: entry.color }}
              />

              {entry.label}
            </span>

            <strong className="text-secondary shrink-0 text-right font-semibold">
              {formatMoney(entry.amount)}
            </strong>
          </li>
        ))}
      </ul>
    </>
  );
}

export function TopProductsChart({ products }) {
  if (products.length === 0) {
    return (
      <EmptyChart>
        No paid cake orders in this period.
      </EmptyChart>
    );
  }

  const step = Math.max(
    1,
    Math.ceil(
      niceStep(
        Math.max(...products.map((item) => item.quantity))
      )
    )
  );

  const maximum = Math.max(1, step * 4);

  return (
    <div
      className="mt-4 space-y-2"
      aria-label="Top five products by purchased quantity"
    >
      {products.map((product) => (
        <div
          key={product.key}
          className="grid grid-cols-[minmax(0,100px)_minmax(0,1fr)_36px] items-center gap-2"
        >
          <span
            className="text-muted break-words text-right text-xs"
            title={product.name}
          >
            {product.name}
          </span>

          <div className="bg-surface h-7 min-w-0 rounded-r-md">
            <div
              className="bg-primary h-full rounded-r-md"
              style={{
                width: `${(product.quantity / maximum) * 100}%`,
              }}
              title={product.name + ": " + product.quantity}
            />
          </div>

          <strong className="text-secondary text-right text-xs font-semibold">
            {product.quantity}
          </strong>
        </div>
      ))}

      <div className="text-muted grid grid-cols-[minmax(0,100px)_minmax(0,1fr)_36px] gap-2 text-[10px]">
        <span />

        <div className="flex justify-between">
          {Array.from({ length: 5 }, (_, i) => (
            <span key={i}>
              {axisAmount((maximum * i) / 4)}
            </span>
          ))}
        </div>
      </div>

      <p className="text-muted mt-4 text-xs">
        Purchased quantities · each by-weight cake counts as one item
      </p>
    </div>
  );
}