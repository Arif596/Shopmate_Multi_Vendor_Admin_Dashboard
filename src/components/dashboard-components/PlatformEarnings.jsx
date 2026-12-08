import { useState } from "react";
import { useSelector } from "react-redux";
import { Landmark, CreditCard, Percent, Loader2, Info } from "lucide-react";

/*
  Platform earnings for the last 12 months:
  subscription fees + commission on vendor sales, stacked per month.
  Data: state.admin.earnings (fetchPlatformEarnings)
*/

// validated categorical pair (light surface); identity also carried by legend + tooltip
const SERIES = [
  { key: "subscriptions", label: "Subscription fees", color: "#257de0", icon: CreditCard },
  { key: "commission", label: "Commission", color: "#f47230", icon: Percent },
];

const formatRs = (n) => `Rs ${Math.round(Number(n) || 0).toLocaleString("en-PK")}`;
const compact = (n) =>
  n >= 1e6 ? `${(n / 1e6).toFixed(1)}M` : n >= 1e3 ? `${(n / 1e3).toFixed(n >= 1e4 ? 0 : 1)}k` : `${Math.round(n)}`;
const monthLabel = (key, long = false) =>
  new Date(`${key}-01T00:00:00`).toLocaleDateString("en-GB", {
    month: long ? "long" : "short",
    ...(long ? { year: "numeric" } : {}),
  });

const niceMax = (v) => {
  if (v <= 0) return 1;
  const exp = Math.pow(10, Math.floor(Math.log10(v)));
  const n = v / exp;
  return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10) * exp;
};

const PlatformEarnings = () => {
  const { earnings, earningsLoading } = useSelector((state) => state.admin);
  const [hover, setHover] = useState(null);

  if (!earnings) {
    return (
      <div className="flex h-80 items-center justify-center rounded-2xl border border-slate-200 bg-white shadow-sm">
        {earningsLoading ? (
          <Loader2 className="h-6 w-6 animate-spin text-slate-400" />
        ) : (
          <p className="text-sm text-slate-500">Platform earnings are not available yet.</p>
        )}
      </div>
    );
  }

  const { months, summary } = earnings;
  const max = niceMax(Math.max(...months.map((m) => m.total), 0));
  const ticks = [max, max / 2, 0];
  const shown = hover !== null ? months[hover] : null;

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
            <Landmark className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-slate-900">Platform earnings</h2>
            <p className="text-sm text-slate-500">What Shop Mate earns: plan fees + commission on sales</p>
          </div>
        </div>
        <div className="grid grid-cols-3 gap-6 text-right">
          <div>
            <p className="text-xs text-slate-500">All time</p>
            <p className="text-lg font-semibold text-slate-900">{formatRs(summary.allTime.total)}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Fees</p>
            <p className="text-lg font-semibold text-slate-900">{formatRs(summary.allTime.subscriptions)}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Commission</p>
            <p className="text-lg font-semibold text-slate-900">{formatRs(summary.allTime.commission)}</p>
          </div>
        </div>
      </div>

      {/* Legend + hover readout */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-4">
          {SERIES.map((s) => (
            <span key={s.key} className="flex items-center gap-1.5 text-xs text-slate-600">
              <span className="h-2.5 w-2.5 rounded-sm" style={{ background: s.color }} aria-hidden="true" />
              {s.label}
            </span>
          ))}
        </div>
        <p className="text-xs text-slate-500">
          {shown ? (
            <>
              <span className="font-medium text-slate-900">{monthLabel(shown.month, true)}</span> ·{" "}
              {formatRs(shown.subscriptions)} fees + {formatRs(shown.commission)} commission ={" "}
              <span className="font-semibold text-slate-900">{formatRs(shown.total)}</span>
            </>
          ) : (
            "Hover a month for details"
          )}
        </p>
      </div>

      {/* Chart */}
      <div className="relative mt-3 h-56">
        {ticks.map((t) => (
          <div
            key={t}
            className="absolute left-0 right-0 flex items-center"
            style={{ bottom: `${(t / max) * 100}%`, transform: "translateY(50%)" }}
          >
            <span className="w-12 pr-2 text-right text-[11px] text-slate-400">{compact(t)}</span>
            <div className={`h-px flex-1 ${t === 0 ? "bg-slate-300" : "bg-slate-100"}`} />
          </div>
        ))}
        <div
          className="absolute bottom-0 left-12 right-0 top-0 flex items-end gap-1.5"
          onMouseLeave={() => setHover(null)}
        >
          {months.map((m, i) => (
            <div
              key={m.month}
              className="flex h-full flex-1 cursor-default items-end justify-center"
              onMouseEnter={() => setHover(i)}
              aria-label={`${monthLabel(m.month, true)}: ${formatRs(m.total)}`}
            >
              <div
                className={`flex w-full max-w-[34px] flex-col-reverse gap-[2px] transition-opacity ${
                  hover !== null && hover !== i ? "opacity-50" : ""
                }`}
                style={{ height: `${(m.total / max) * 100}%` }}
              >
                {SERIES.map((s, si) => {
                  const v = m[s.key];
                  if (!v) return null;
                  const isTop = si === SERIES.length - 1 || !m[SERIES[si + 1].key];
                  return (
                    <div
                      key={s.key}
                      className={isTop ? "rounded-t" : ""}
                      style={{ background: s.color, flexGrow: v, minHeight: 2 }}
                    />
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className="ml-12 mt-2 flex gap-1.5">
        {months.map((m) => (
          <span key={m.month} className="flex-1 text-center text-[11px] text-slate-400">
            {monthLabel(m.month)}
          </span>
        ))}
      </div>

      <p className="mt-4 flex items-center gap-1.5 text-xs text-slate-400">
        <Info className="h-3.5 w-3.5" aria-hidden="true" />
        Commission uses the rate saved on each order when it was placed (Starter 5%, Growth 3%, Pro 1%).
        Orders from before rates were saved use the vendor's current plan. Cancelled orders are excluded.
      </p>
    </section>
  );
};

export default PlatformEarnings;