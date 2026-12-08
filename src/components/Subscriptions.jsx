import { useEffect, useMemo, useState } from "react";
import { Crown, Users, Wallet, CreditCard, Search, Loader2, RefreshCw } from "lucide-react";
import { axiosInstance } from "../lib/axios";

/*
  Admin panel page: every vendor with their subscription plan.
  API: GET /api/v1/subscription/admin/all  (Admin only)
*/

const formatRs = (n) => `Rs ${Number(n || 0).toLocaleString("en-PK")}`;
const formatDate = (d) =>
  d ? new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : "-";

const PLAN_PILL = {
  starter: "bg-gray-100 text-gray-900",
  growth: "bg-indigo-50 text-indigo-700",
  pro: "bg-amber-50 text-amber-700",
};

const Card = ({ icon, title, value, sub }) => {
  const Icon = icon;
  return (
  <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
    <div className="flex items-center justify-between">
      <p className="text-sm text-gray-500">{title}</p>
      <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
        <Icon className="h-[18px] w-[18px]" />
      </span>
    </div>
    <p className="mt-2 text-2xl font-bold text-gray-900">{value}</p>
    {sub && <p className="mt-1 text-xs text-gray-500">{sub}</p>}
  </div>
  );
};

const Subscriptions = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [plan, setPlan] = useState("all");

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const { data: res } = await axiosInstance.get("/subscription/admin/all");
      setData(res);
    } catch (err) {
      setError(err?.response?.data?.message || "Could not load subscriptions");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (data?.vendors || []).filter(
      (v) =>
        (plan === "all" || v.plan === plan) &&
        (!q ||
          v.store_name?.toLowerCase().includes(q) ||
          v.email?.toLowerCase().includes(q) ||
          v.name?.toLowerCase().includes(q)),
    );
  }, [data, query, plan]);

  const s = data?.summary;

  return (
    <div className="mt-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Vendor subscriptions</h1>
          <p className="text-sm text-gray-500">Plans, product usage and subscription revenue</p>
        </div>
        <button
          onClick={load}
          disabled={loading}
          className="flex items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-900 hover:bg-gray-50 disabled:opacity-50"
        >
          <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} /> Refresh
        </button>
      </div>

      {error && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">{error}</p>}

      {s && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Card icon={Users} title="Vendors" value={s.totalVendors} sub={`${s.paidVendors} on paid plans`} />
          <Card icon={Wallet} title="Monthly recurring revenue" value={formatRs(s.monthlyRevenue)} sub="Active paid plans" />
          <Card icon={CreditCard} title="Total collected" value={formatRs(s.totalCollected)} sub="All subscription payments" />
          <Card
            icon={Crown}
            title="By plan"
            value={`${s.byPlan.pro || 0} Pro`}
            sub={`${s.byPlan.growth || 0} Growth · ${s.byPlan.starter || 0} Starter`}
          />
        </div>
      )}

      <div className="rounded-2xl border border-gray-200 bg-white shadow-sm">
        <div className="flex flex-wrap gap-2 border-b border-gray-200 p-4">
          <div className="relative min-w-[200px] flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search store, vendor or email"
              className="w-full rounded-lg border border-gray-200 bg-white py-2 pl-9 pr-3 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/25 focus:border-indigo-400"
            />
          </div>
          {["all", "starter", "growth", "pro"].map((p) => (
            <button
              key={p}
              onClick={() => setPlan(p)}
              className={`rounded-lg px-3 py-2 text-sm font-medium capitalize ${
                plan === p ? "bg-indigo-600 text-white" : "bg-gray-100 text-gray-900"
              }`}
            >
              {p}
            </button>
          ))}
        </div>

        {loading && !data ? (
          <div className="flex justify-center p-10">
            <Loader2 className="h-6 w-6 animate-spin text-gray-500" />
          </div>
        ) : rows.length === 0 ? (
          <p className="p-10 text-center text-sm text-gray-500">No vendors found.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200 bg-gray-50 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                  <th className="px-4 py-3 font-medium">Store / vendor</th>
                  <th className="px-4 py-3 font-medium">Plan</th>
                  <th className="px-4 py-3 font-medium">Fee</th>
                  <th className="px-4 py-3 font-medium">Products</th>
                  <th className="px-4 py-3 font-medium">Renews / ends</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {rows.map((v) => (
                  <tr key={v.id}>
                    <td className="px-4 py-3">
                      <p className="font-medium text-gray-900">{v.store_name}</p>
                      <p className="text-xs text-gray-500">
                        {v.name} · {v.email}
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${PLAN_PILL[v.plan]}`}>
                        {v.plan_name}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-gray-900">{v.amount ? `${formatRs(v.amount)}/mo` : "Free"}</td>
                    <td className="px-4 py-3 text-gray-900">{v.products}</td>
                    <td className="px-4 py-3 text-gray-500">{formatDate(v.expires_at)}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${
                          v.status === "active"
                            ? "bg-emerald-50 text-emerald-700"
                            : v.status === "cancelled"
                              ? "bg-amber-50 text-amber-700"
                              : "bg-gray-100 text-gray-500"
                        }`}
                      >
                        {v.status || "free"}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default Subscriptions;