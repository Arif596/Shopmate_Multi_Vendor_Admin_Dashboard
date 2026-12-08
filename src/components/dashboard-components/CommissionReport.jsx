import { useMemo, useState } from "react";
import { useSelector } from "react-redux";
import { Receipt, Search, Ban, Gift, Download } from "lucide-react";

/*
  Per-vendor commission report.
  Data: state.admin.earnings.vendors (fetchPlatformEarnings)
*/

const formatRs = (n) => `Rs ${Math.round(Number(n) || 0).toLocaleString("en-PK")}`;

const PLAN_PILL = {
  starter: "bg-slate-100 text-slate-700",
  growth: "bg-indigo-50 text-indigo-700",
  pro: "bg-amber-50 text-amber-700",
};
const PLAN_NAME = { starter: "Starter", growth: "Growth", pro: "Pro" };

const toCsv = (rows) => {
  const head = ["Store", "Vendor", "Email", "Plan", "Orders", "Sales", "Rate %", "Commission", "Plan fees paid", "Platform earned", "Vendor net"];
  const esc = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const lines = rows.map((v) =>
    [v.store_name, v.name, v.email, PLAN_NAME[v.plan], v.orders, v.sales, v.commission_rate, v.commission, v.subscription_paid, v.platform_earned, v.net]
      .map(esc)
      .join(","),
  );
  return [head.map(esc).join(","), ...lines].join("\n");
};

const CommissionReport = () => {
  const vendors = useSelector((state) => state.admin.earnings?.vendors);
  const [query, setQuery] = useState("");

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (vendors || []).filter(
      (v) =>
        !q ||
        v.store_name?.toLowerCase().includes(q) ||
        v.name?.toLowerCase().includes(q) ||
        v.email?.toLowerCase().includes(q),
    );
  }, [vendors, query]);

  const totals = useMemo(
    () =>
      rows.reduce(
        (t, v) => ({
          orders: t.orders + v.orders,
          sales: t.sales + v.sales,
          commission: t.commission + v.commission,
          fees: t.fees + v.subscription_paid,
          earned: t.earned + v.platform_earned,
          net: t.net + v.net,
        }),
        { orders: 0, sales: 0, commission: 0, fees: 0, earned: 0, net: 0 },
      ),
    [rows],
  );

  const download = () => {
    const blob = new Blob([toCsv(rows)], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `shopmate-commission-report-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!vendors) return null;

  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="flex flex-col gap-3 border-b border-slate-100 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-50 text-orange-600">
            <Receipt className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-slate-900">Vendor commission report</h2>
            <p className="text-sm text-slate-500">Sales, commission and earnings per vendor (all time)</p>
          </div>
        </div>
        <div className="flex gap-2">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search vendor"
              aria-label="Search vendors"
              className="w-48 rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
            />
          </div>
          <button
            type="button"
            onClick={download}
            disabled={!rows.length}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            <Download className="h-4 w-4" aria-hidden="true" /> CSV
          </button>
        </div>
      </div>

      {rows.length === 0 ? (
        <p className="p-10 text-center text-sm text-slate-500">No vendors found.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="whitespace-nowrap bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-5 py-3 font-medium">Store</th>
                <th className="px-5 py-3 font-medium">Plan</th>
                <th className="whitespace-nowrap px-5 py-3 text-right font-medium">Orders</th>
                <th className="whitespace-nowrap px-5 py-3 text-right font-medium">Sales</th>
                <th className="whitespace-nowrap px-5 py-3 text-right font-medium">Commission</th>
                <th className="whitespace-nowrap px-5 py-3 text-right font-medium">Plan fees</th>
                <th className="whitespace-nowrap px-5 py-3 text-right font-medium">Platform earned</th>
                <th className="whitespace-nowrap px-5 py-3 text-right font-medium">Vendor net</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.map((v) => (
                <tr key={v.id} className="hover:bg-slate-50/70">
                  <td className="px-5 py-3">
                    <p className="flex items-center gap-1.5 font-medium text-slate-900">
                      {v.store_name}
                      {v.is_suspended && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-red-50 px-2 py-0.5 text-[11px] font-medium text-red-700">
                          <Ban className="h-3 w-3" aria-hidden="true" /> Suspended
                        </span>
                      )}
                    </p>
                    <p className="text-xs text-slate-500">{v.email}</p>
                  </td>
                  <td className="px-5 py-3">
                    <span className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold ${PLAN_PILL[v.plan]}`}>
                      {v.plan_source === "admin" && <Gift className="h-3 w-3" aria-label="Given by admin" />}
                      {PLAN_NAME[v.plan]} · {v.commission_rate}%
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-5 py-3 text-right text-slate-700">{v.orders}</td>
                  <td className="whitespace-nowrap px-5 py-3 text-right text-slate-700">{formatRs(v.sales)}</td>
                  <td className="whitespace-nowrap px-5 py-3 text-right text-slate-700">{formatRs(v.commission)}</td>
                  <td className="whitespace-nowrap px-5 py-3 text-right text-slate-700">{formatRs(v.subscription_paid)}</td>
                  <td className="whitespace-nowrap px-5 py-3 text-right font-semibold text-slate-900">{formatRs(v.platform_earned)}</td>
                  <td className="whitespace-nowrap px-5 py-3 text-right text-slate-700">{formatRs(v.net)}</td>
                </tr>
              ))}
            </tbody>
            <tfoot className="border-t-2 border-slate-200 bg-slate-50 font-semibold text-slate-900">
              <tr>
                <td className="whitespace-nowrap px-5 py-3" colSpan={2}>Total ({rows.length} vendors)</td>
                <td className="whitespace-nowrap px-5 py-3 text-right">{totals.orders}</td>
                <td className="whitespace-nowrap px-5 py-3 text-right">{formatRs(totals.sales)}</td>
                <td className="whitespace-nowrap px-5 py-3 text-right">{formatRs(totals.commission)}</td>
                <td className="whitespace-nowrap px-5 py-3 text-right">{formatRs(totals.fees)}</td>
                <td className="whitespace-nowrap px-5 py-3 text-right">{formatRs(totals.earned)}</td>
                <td className="whitespace-nowrap px-5 py-3 text-right">{formatRs(totals.net)}</td>
              </tr>
            </tfoot>
          </table>
        </div>
      )}
    </section>
  );
};

export default CommissionReport;