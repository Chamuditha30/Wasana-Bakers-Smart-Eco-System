import React, { useEffect, useState } from "react";

import {
  SalesChart,
  ExpensesChart,
  TopProductsChart,
} from "../../components/pos/reports/ReportCharts";

import { getReportData } from "../../services/reportService";

import {
  REPORT_PERIODS,
  getReportPeriod,
  formatPeriod,
  formatMoney,
  formatCompactMoney,
} from "../../util/reportUtils";

function ReportCard({ label, amount, change, comparisonLabel }) {
  const hasChange = typeof change === "number";
  const positive = hasChange && change >= 0;

  return (
    <article className="border-border flex min-w-0 flex-col gap-1 rounded-xl border bg-white p-4 xl:p-5">

      <p className="text-muted text-xs font-semibold uppercase tracking-wide">
        {label}
      </p>

      <strong
        className="text-secondary mt-1 break-words font-serif text-2xl font-bold"
        title={formatMoney(amount)}
      >
        {formatCompactMoney(amount)}
      </strong>

      <p className="text-muted mt-1 flex min-h-4 flex-wrap items-center gap-2 text-xs">
        {hasChange && (
          <b
            className={
              positive
                ? "font-semibold text-green-700"
                : "font-semibold text-red-600"
            }
          >
            {(change >= 0 ? "+" : "") + change.toFixed(1) + "%"}
          </b>
        )}

        <span>{comparisonLabel}</span>
      </p>
    </article>
  );
}

function Panel({ title, children }) {
  return (
    <section className="border-border min-w-0 rounded-xl border bg-white p-4 xl:p-5">

      <h2 className="text-secondary mb-5 font-serif text-lg font-bold">
        {title}
      </h2>

      {children}

    </section>
  );
}

function RevenueShare({ label, share, color }) {
  return (
    <div className="mt-3">

      <div className="text-muted mb-2 flex justify-between gap-2 text-xs">
        <span>{label}</span>
        <strong>{share.toFixed(1)}%</strong>
      </div>

      <div className="bg-surface h-2 overflow-hidden rounded-full">

        <div
          className="h-full rounded-full"
          style={{
            width: Math.max(0, Math.min(share, 100)) + "%",
            backgroundColor: color,
          }}
        />

      </div>
    </div>
  );
}

export function ReportContent({ data, period }) {
  const previous = (change) =>
    change == null
      ? "No comparable prior sales"
      : period.comparisonLabel;

  return (
    <>
      <div className="mb-5 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

        <ReportCard
          label="Total Revenue"
          amount={data.revenue}
          change={data.revenueChange}
          comparisonLabel={previous(data.revenueChange)}
        />

        <ReportCard
          label="Online Orders"
          amount={data.onlineRevenue}
          change={data.onlineChange}
          comparisonLabel={previous(data.onlineChange)}
        />

        <ReportCard
          label="Walk-in Sales"
          amount={data.posRevenue}
          change={data.posChange}
          comparisonLabel={previous(data.posChange)}
        />

        <ReportCard
          label="Total Expenses"
          amount={data.totalExpenses}
          comparisonLabel="All recorded categories"
        />

      </div>

      <div className="mb-5 grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">

        <Panel title={period.chartTitle}>
          <SalesChart daily={data.daily} />
        </Panel>

        <Panel title="Expenses">
          <ExpensesChart
            expenses={data.expenseBreakdown}
            total={data.totalExpenses}
          />
        </Panel>

      </div>

      <div className="mb-4 grid grid-cols-1 gap-4 lg:grid-cols-2">

        <Panel title="Top Selling Cakes">
          <TopProductsChart products={data.topProducts} />
        </Panel>

        <Panel title="Financial Summary">

          <dl className="mb-7 space-y-5 text-sm">

            <div className="flex justify-between gap-2">
              <dt className="text-muted">Total Revenue</dt>

              <dd className="font-semibold text-green-700">
                +{formatMoney(data.revenue)}
              </dd>
            </div>

            <div className="flex justify-between gap-2">
              <dt className="text-muted">Total Expenses</dt>

              <dd className="font-semibold text-red-600">
                −{formatMoney(data.totalExpenses)}
              </dd>
            </div>

            <div className="border-border text-secondary flex justify-between gap-2 border-t pt-4 font-bold">
              <dt>Net Amount</dt>

              <dd>{formatMoney(data.netAmount)}</dd>
            </div>

          </dl>

          <h3 className="text-muted mb-3 text-xs font-semibold uppercase tracking-wide">
            Online vs Walk-in
          </h3>

          <RevenueShare
            label="Online Orders"
            share={data.onlineShare}
            color="#c8102e"
          />

          <RevenueShare
            label="Walk-in Sales"
            share={data.posShare}
            color="#7a4b35"
          />

        </Panel>
      </div>

      <p className="text-muted mt-4 text-xs leading-relaxed">
        Revenue is confirmed payments for non-cancelled orders, grouped by
        payment confirmation date in Asia/Colombo. Net amount is revenue
        less recorded expenses, not accounting profit.
      </p>
    </>
  );
}

export default function ReportsPage() {
  const [selection, setSelection] = useState("thisWeek");
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  const period = getReportPeriod(selection);

  useEffect(() => {
    let ignore = false;

    const load = async () => {
      setLoading(true);
      setReport(null);
      setError("");

      try {
        const data = await getReportData(
          getReportPeriod(selection)
        );

        if (!ignore) {
          setReport(data);
        }

      } catch (err) {

        if (!ignore) {
          setError(
            err.response?.data?.message ||
              err.message ||
              "Unable to load reports."
          );
        }

      } finally {

        if (!ignore) {
          setLoading(false);
        }

      }
    };

    load();

    return () => {
      ignore = true;
    };

  }, [selection, refreshKey]);

  return (
    <div className="bg-surface text-secondary min-h-screen w-full min-w-0 p-4 pb-24 md:p-6">

      <header className="mb-6 flex flex-wrap items-start justify-between gap-3">

        <div>
          <h1 className="text-secondary font-serif text-3xl font-bold">
            Reports
          </h1>

          <p className="text-muted mt-1 text-sm">
            {formatPeriod(period)}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">

          <button
            type="button"
            className="bg-primary cursor-pointer rounded-lg px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-rose-800 disabled:opacity-50"
            disabled={loading}
            onClick={() => setRefreshKey((key) => key + 1)}
          >
            Refresh
          </button>

          <select
            className="border-border text-secondary cursor-pointer rounded-lg border bg-white px-4 py-2 text-sm focus-visible:outline-2 focus-visible:outline-primary"
            aria-label="Report period"
            value={selection}
            onChange={(event) => {
              setLoading(true);
              setReport(null);
              setError("");
              setSelection(event.target.value);
            }}
          >
            {REPORT_PERIODS.map(({ value, label }) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>

        </div>
      </header>

      {loading && (
        <div
          className="border-border text-muted rounded-xl border bg-white p-6 text-sm"
          role="status"
        >
          Loading report data...
        </div>
      )}

      {!loading && error && (
        <div
          className="border-border flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-red-50 p-5 text-sm text-red-600"
          role="alert"
        >

          <div>{error}</div>

          <button
            type="button"
            className="border-border text-secondary cursor-pointer rounded-lg border bg-white px-4 py-2 text-sm"
            onClick={() => setRefreshKey((key) => key + 1)}
          >
            Try again
          </button>

        </div>
      )}

      {!loading && !error && report && (
        <ReportContent data={report} period={period} />
      )}

    </div>
  );
}