import React, { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  Store,
  Trash2,
  Pencil,
  Search,
  Users as UsersIcon,
  ChevronLeft,
  ChevronRight,
  Loader2,
  ShieldCheck,
  AlertTriangle,
  X,
  Crown,
  Ban,
  RotateCcw,
  Gift,
} from "lucide-react";
import { axiosInstance } from "../lib/axios";
import avatar from "../assets/avatar.jpg";
import Header from "./Header";
import {
  DeleteUser,
  fetchAllUsers,
  makeVendor,
  updateUser,
  setVendorPlan,
  setVendorSuspended,
} from "../store/slices/adminSlice";

const PAGE_SIZE = 10;
const ROLE_FILTERS = ["All", "User", "Vendor",];

const formatDate = (value) => {
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "-";
  return d.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
};

const getPageNumbers = (page, maxPage) => {
  if (maxPage <= 5) return Array.from({ length: maxPage }, (_, i) => i + 1);
  const pages = new Set([1, maxPage, page - 1, page, page + 1]);
  const sorted = [...pages].filter((p) => p >= 1 && p <= maxPage).sort((a, b) => a - b);
  const result = [];
  sorted.forEach((p, i) => {
    if (i > 0 && p - sorted[i - 1] > 1) result.push("gap-" + p);
    result.push(p);
  });
  return result;
};

/* ---------- Shared modal shell ---------- */
const ModalShell = ({ labelId, busy, onClose, children }) => {
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape" && !busy) onClose();
    };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [busy, onClose]);

  return createPortal(
    <div
      className="us-backdrop fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && !busy) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelId}
        className="us-modal w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl"
      >
        {children}
      </div>
    </div>,
    document.body,
  );
};

const UserChip = ({ user }) => (
  <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3">
    <img className="h-10 w-10 rounded-full object-cover" src={user?.avatar?.url || avatar} alt="" />
    <div className="min-w-0">
      <p className="truncate text-sm font-medium text-slate-900">{user?.name}</p>
      <p className="truncate text-sm text-slate-500">{user?.email}</p>
    </div>
  </div>
);

/* ---------- Confirm modal (make vendor / delete) ---------- */
const CONFIRM = {
  vendor: {
    icon: ShieldCheck,
    iconBg: "bg-emerald-50 text-emerald-600",
    title: "Make this user a vendor?",
    description:
      "A temporary password will be sent to their email. They can then log in to the vendor dashboard and add products.",
    confirmLabel: "Make vendor",
    busyLabel: "Sending email...",
    confirmClass: "bg-emerald-600 hover:bg-emerald-700 focus-visible:ring-emerald-500",
  },
  suspend: {
    icon: Ban,
    iconBg: "bg-amber-50 text-amber-600",
    title: "Suspend this vendor?",
    description:
      "Their store and products will be hidden from shoppers and they can't add new products. You can reactivate them any time.",
    confirmLabel: "Suspend vendor",
    busyLabel: "Suspending...",
    confirmClass: "bg-amber-600 hover:bg-amber-700 focus-visible:ring-amber-500",
  },
  reactivate: {
    icon: RotateCcw,
    iconBg: "bg-emerald-50 text-emerald-600",
    title: "Reactivate this vendor?",
    description: "Their store and products will be visible to shoppers again.",
    confirmLabel: "Reactivate",
    busyLabel: "Saving...",
    confirmClass: "bg-emerald-600 hover:bg-emerald-700 focus-visible:ring-emerald-500",
  },
  delete: {
    icon: AlertTriangle,
    iconBg: "bg-red-50 text-red-600",
    title: "Delete this user?",
    description: "This permanently removes the account and its data. You can't undo this action.",
    confirmLabel: "Delete user",
    busyLabel: "Deleting...",
    confirmClass: "bg-red-600 hover:bg-red-700 focus-visible:ring-red-500",
  },
};

const ConfirmModal = ({ type, user, busy, onCancel, onConfirm }) => {
  const v = CONFIRM[type];
  const Icon = v.icon;
  return (
    <ModalShell labelId="us-confirm-title" busy={busy} onClose={onCancel}>
      <div className="space-y-5 p-6">
        <div className="flex items-start gap-4">
          <div className={`flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-full ${v.iconBg}`}>
            <Icon size={22} aria-hidden="true" />
          </div>
          <div>
            <h2 id="us-confirm-title" className="text-lg font-semibold text-slate-900">{v.title}</h2>
            <p className="mt-1 text-sm leading-relaxed text-slate-500">{v.description}</p>
          </div>
        </div>
        <UserChip user={user} />
      </div>
      <div className="flex justify-end gap-3 border-t border-slate-100 bg-slate-50/60 px-6 py-4">
        <button
          type="button"
          autoFocus
          onClick={onCancel}
          disabled={busy}
          className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-400"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={onConfirm}
          disabled={busy}
          className={`inline-flex min-w-[130px] items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-medium text-white disabled:opacity-80 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 ${v.confirmClass}`}
        >
          {busy ? (
            <>
              <Loader2 size={16} className="animate-spin" aria-hidden="true" />
              {v.busyLabel}
            </>
          ) : (
            v.confirmLabel
          )}
        </button>
      </div>
    </ModalShell>
  );
};

/* ---------- Edit modal ---------- */
const Field = ({ id, label, error, children }) => (
  <div>
    <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-slate-700">{label}</label>
    {children}
    {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
  </div>
);

const inputClass = (error) =>
  `w-full rounded-lg border bg-white px-3 py-2 text-sm text-slate-900 outline-none transition
   focus:ring-2 disabled:bg-slate-50 disabled:text-slate-500 ${
     error ? "border-red-300 focus:ring-red-200" : "border-slate-300 focus:border-indigo-500 focus:ring-indigo-100"
   }`;

const EditModal = ({ user, busy, onCancel, onSave }) => {
  const isAdmin = user?.role === "Admin";
  const [form, setForm] = useState({
    name: user?.name || "",
    email: user?.email || "",
    role: user?.role || "User",
  });
  const [errors, setErrors] = useState({});

  const dirty =
    form.name.trim() !== user?.name || form.email.trim() !== user?.email || form.role !== user?.role;

  const set = (key) => (e) => {
    setForm((f) => ({ ...f, [key]: e.target.value }));
    setErrors((er) => ({ ...er, [key]: undefined }));
  };

  const submit = (e) => {
    e.preventDefault();
    const er = {};
    if (form.name.trim().length < 3) er.name = "Name must be at least 3 characters.";
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) er.email = "Enter a valid email address.";
    setErrors(er);
    if (Object.keys(er).length === 0) {
      onSave({ name: form.name.trim(), email: form.email.trim(), role: form.role });
    }
  };

  return (
    <ModalShell labelId="us-edit-title" busy={busy} onClose={onCancel}>
      <form onSubmit={submit} noValidate>
        <div className="flex items-start justify-between border-b border-slate-100 px-6 py-4">
          <div>
            <h2 id="us-edit-title" className="text-lg font-semibold text-slate-900">Edit user</h2>
            <p className="text-sm text-slate-500">Update account details and role.</p>
          </div>
          <button
            type="button"
            onClick={onCancel}
            disabled={busy}
            aria-label="Close"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-400"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        <div className="space-y-4 p-6">
          <Field id="us-name" label="Full name" error={errors.name}>
            <input id="us-name" autoFocus value={form.name} onChange={set("name")} className={inputClass(errors.name)} />
          </Field>
          <Field id="us-email" label="Email address" error={errors.email}>
            <input id="us-email" type="email" value={form.email} onChange={set("email")} className={inputClass(errors.email)} />
          </Field>
          <Field id="us-role" label="Role">
            <select id="us-role" value={form.role} onChange={set("role")} disabled={isAdmin} className={inputClass()}>
              {isAdmin ? (
                <option value="Admin">Admin</option>
              ) : (
                <>
                  <option value="User">User</option>
                  <option value="Vendor">Vendor</option>
                </>
              )}
            </select>
            {isAdmin ? (
              <p className="mt-1 text-xs text-slate-500">Admin roles can't be changed from here.</p>
            ) : (
              form.role === "Vendor" &&
              user?.role !== "Vendor" && (
                <p className="mt-1 text-xs text-slate-500">
                  Changing the role here won't email a temporary password. Use "Make vendor" for that.
                </p>
              )
            )}
          </Field>
        </div>

        <div className="flex justify-end gap-3 border-t border-slate-100 bg-slate-50/60 px-6 py-4">
          <button
            type="button"
            onClick={onCancel}
            disabled={busy}
            className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-400"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={busy || !dirty}
            className="inline-flex min-w-[130px] items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2"
          >
            {busy ? (
              <>
                <Loader2 size={16} className="animate-spin" aria-hidden="true" />
                Saving...
              </>
            ) : (
              "Save changes"
            )}
          </button>
        </div>
      </form>
    </ModalShell>
  );
};

/* ---------- Plan modal (give a plan for free / move to Starter) ---------- */
const PLAN_OPTIONS = [
  { id: "starter", name: "Starter", desc: "Free · 10 products · 5% commission" },
  { id: "growth", name: "Growth", desc: "200 products · 3% commission · analytics" },
  { id: "pro", name: "Pro", desc: "Unlimited products · 1% commission" },
];

const PlanModal = ({ user, current, busy, onCancel, onSave }) => {
  const [plan, setPlan] = useState(current?.plan || "starter");
  const [months, setMonths] = useState(1);
  const unchanged = plan === (current?.plan || "starter") && plan === "starter";

  return (
    <ModalShell labelId="us-plan-title" busy={busy} onClose={onCancel}>
      <div className="flex items-start justify-between border-b border-slate-100 px-6 py-4">
        <div>
          <h2 id="us-plan-title" className="text-lg font-semibold text-slate-900">Change vendor plan</h2>
          <p className="text-sm text-slate-500">Give a plan for free, e.g. a promotion or a support gesture.</p>
        </div>
        <button
          type="button"
          onClick={onCancel}
          disabled={busy}
          aria-label="Close"
          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
        >
          <X size={18} aria-hidden="true" />
        </button>
      </div>
      <div className="space-y-4 p-6">
        <UserChip user={user} />
        <fieldset className="space-y-2">
          <legend className="mb-1.5 text-sm font-medium text-slate-700">Plan</legend>
          {PLAN_OPTIONS.map((p) => (
            <label
              key={p.id}
              className={`flex cursor-pointer items-center gap-3 rounded-xl border p-3 transition ${
                plan === p.id ? "border-indigo-500 bg-indigo-50/60 ring-1 ring-indigo-500" : "border-slate-200 hover:border-slate-300"
              }`}
            >
              <input
                type="radio"
                name="plan"
                value={p.id}
                checked={plan === p.id}
                onChange={() => setPlan(p.id)}
                className="accent-indigo-600"
              />
              <span className="flex-1">
                <span className="block text-sm font-semibold text-slate-900">
                  {p.name}
                  {current?.plan === p.id && (
                    <span className="ml-2 rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                      Current
                    </span>
                  )}
                </span>
                <span className="block text-xs text-slate-500">{p.desc}</span>
              </span>
            </label>
          ))}
        </fieldset>
        {plan !== "starter" && (
          <div>
            <label htmlFor="us-months" className="mb-1.5 block text-sm font-medium text-slate-700">Duration</label>
            <select
              id="us-months"
              value={months}
              onChange={(e) => setMonths(Number(e.target.value))}
              className={inputClass()}
            >
              {[1, 2, 3, 6, 12].map((m) => (
                <option key={m} value={m}>
                  {m} month{m > 1 ? "s" : ""} free
                </option>
              ))}
            </select>
          </div>
        )}
        {current?.source === "stripe" && current?.plan !== "starter" && (
          <p className="flex items-start gap-2 rounded-lg bg-amber-50 p-3 text-xs text-amber-800">
            <AlertTriangle size={14} className="mt-0.5 flex-shrink-0" aria-hidden="true" />
            This vendor pays by card. Changing the plan here stops their Stripe subscription.
          </p>
        )}
      </div>
      <div className="flex justify-end gap-3 border-t border-slate-100 bg-slate-50/60 px-6 py-4">
        <button
          type="button"
          onClick={onCancel}
          disabled={busy}
          className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-50"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={() => onSave(plan, months)}
          disabled={busy || unchanged}
          className="inline-flex min-w-[130px] items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {busy ? <Loader2 size={16} className="animate-spin" aria-hidden="true" /> : <Crown size={16} aria-hidden="true" />}
          {busy ? "Saving..." : "Save plan"}
        </button>
      </div>
    </ModalShell>
  );
};

const PLAN_PILL = {
  starter: "bg-slate-100 text-slate-600",
  growth: "bg-indigo-50 text-indigo-700",
  pro: "bg-amber-50 text-amber-700",
};

const PlanBadge = ({ info }) => {
  if (!info) return <span className="text-xs text-slate-400">—</span>;
  const paid = info.plan !== "starter";
  return (
    <div className="flex flex-col gap-1">
      <span className={`inline-flex w-fit items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${PLAN_PILL[info.plan] || PLAN_PILL.starter}`}>
        {info.source === "admin" && paid && <Gift size={12} aria-label="Given by admin" />}
        {info.plan_name || "Starter"}
      </span>
      <span className="whitespace-nowrap text-[11px] text-slate-500">
        {!paid ? "Free" : info.source === "admin" ? "Free (admin)" : `Paid · Rs ${Number(info.amount || 0).toLocaleString("en-PK")}`}
      </span>
    </div>
  );
};

/* ---------- Small pieces ---------- */
const ROLE_STYLE = {
  Vendor: ["bg-emerald-50 text-emerald-700", "bg-emerald-500"],
  Admin: ["bg-indigo-50 text-indigo-700", "bg-indigo-500"],
  User: ["bg-slate-100 text-slate-600", "bg-slate-400"],
};

const RoleBadge = ({ role }) => {
  const [text, dot] = ROLE_STYLE[role] || ROLE_STYLE.User;
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${text}`}>
      <span aria-hidden="true" className={`h-1.5 w-1.5 rounded-full ${dot}`} />
      {role || "User"}
    </span>
  );
};

const IconAction = ({ label, onClick, tone, children, showLabel = false }) => {
  const tones = {
    indigo: "border-indigo-200 bg-indigo-50 text-indigo-700 hover:bg-indigo-100 focus-visible:ring-indigo-500",
    emerald: "border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 focus-visible:ring-emerald-500",
    red: "border-red-200 bg-red-50 text-red-700 hover:bg-red-100 focus-visible:ring-red-500",
    amber: "border-amber-200 bg-amber-50 text-amber-700 hover:bg-amber-100 focus-visible:ring-amber-500",
    slate: "border-slate-200 bg-white text-slate-700 hover:bg-slate-50 focus-visible:ring-slate-400",
  };
  return (
    <button
      type="button"
      onClick={onClick}
      title={label}
      aria-label={label}
      className={`inline-flex h-8 items-center justify-center gap-1.5 rounded-lg border text-xs font-medium transition active:scale-95 focus:outline-none focus-visible:ring-2 ${
        showLabel ? "px-2.5" : "w-8"
      } ${tones[tone]}`}
    >
      {children}
      {showLabel && <span>{label}</span>}
    </button>
  );
};

const SkeletonRows = () =>
  Array.from({ length: 6 }, (_, i) => (
    <tr key={i} className="border-t border-slate-100">
      <td className="px-5 py-4"><div className="us-pulse h-10 w-10 rounded-full bg-slate-200" /></td>
      <td className="px-5 py-4"><div className="us-pulse h-4 w-32 rounded bg-slate-200" /></td>
      <td className="px-5 py-4"><div className="us-pulse h-4 w-48 rounded bg-slate-200" /></td>
      <td className="px-5 py-4"><div className="us-pulse h-6 w-16 rounded-full bg-slate-200" /></td>
      <td className="px-5 py-4"><div className="us-pulse h-6 w-16 rounded-full bg-slate-200" /></td>
      <td className="px-5 py-4"><div className="us-pulse h-4 w-24 rounded bg-slate-200" /></td>
      <td className="px-5 py-4"><div className="us-pulse h-8 w-48 rounded bg-slate-200" /></td>
    </tr>
  ));

/* ---------- Page ---------- */
const Users = () => {
  const dispatch = useDispatch();
  const { loading, users, totalUsers } = useSelector((state) => state.admin);

  const [page, setPage] = useState(1);
  const [maxPage, setMaxPage] = useState(null);
  const [modal, setModal] = useState(null); // { type: "vendor" | "delete" | "edit", user }
  const [busy, setBusy] = useState(false);
  const [query, setQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState("All");
  const [vendorInfo, setVendorInfo] = useState({}); // vendorId -> plan / suspended

  const loadVendorInfo = async () => {
    try {
      const { data } = await axiosInstance.get("/subscription/admin/all");
      setVendorInfo(Object.fromEntries((data.vendors || []).map((v) => [v.id, v])));
    } catch {
      /* plan column just shows "—" */
    }
  };

  useEffect(() => {
    loadVendorInfo();
  }, []);

  useEffect(() => {
    dispatch(fetchAllUsers(page));
  }, [dispatch, page]);

  useEffect(() => {
    if (totalUsers !== undefined) setMaxPage(Math.ceil(totalUsers / PAGE_SIZE) || 1);
  }, [totalUsers]);

  useEffect(() => {
    if (maxPage && page > maxPage) setPage(maxPage);
  }, [maxPage, page]);

  // Search and role filter apply to the users loaded on the current page
  const visibleUsers = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (users || []).filter((u) => {
      const roleOk = roleFilter === "All" || (u.role || "User") === roleFilter;
      const textOk = !q || u.name?.toLowerCase().includes(q) || u.email?.toLowerCase().includes(q);
      return roleOk && textOk;
    });
  }, [users, query, roleFilter]);

  const closeModal = () => {
    if (!busy) setModal(null);
  };

  const run = async (fn) => {
    setBusy(true);
    try {
      await fn();
    } finally {
      setBusy(false);
      setModal(null);
    }
  };

  const handleConfirm = () =>
    run(async () => {
      if (modal.type === "vendor") {
        await dispatch(makeVendor(modal.user.id, page));
      } else if (modal.type === "suspend" || modal.type === "reactivate") {
        await dispatch(setVendorSuspended(modal.user.id, modal.type === "suspend"));
        await loadVendorInfo();
      } else {
        if (totalUsers === PAGE_SIZE + 1) setMaxPage(1);
        await dispatch(DeleteUser(modal.user.id, page));
      }
    });

  const handleSave = (values) => run(() => dispatch(updateUser(modal.user.id, values, page)));
  const handlePlanSave = (plan, months) =>
    run(async () => {
      await dispatch(setVendorPlan(modal.user.id, plan, months));
      await loadVendorInfo();
    });

  const hasUsers = users && users.length > 0;
  const filtering = query.trim() !== "" || roleFilter !== "All";

  return (
    <main className="w-full p-[10px]">
      <style>{`
        @keyframes us-fade { from { opacity: 0 } to { opacity: 1 } }
        @keyframes us-pop { from { opacity: 0; transform: translateY(12px) scale(.96); } to { opacity: 1; transform: none; } }
        @keyframes us-pulse { 50% { opacity: .5 } }
        .us-backdrop { animation: us-fade 180ms ease-out both; }
        .us-modal { animation: us-pop 240ms cubic-bezier(.22,.8,.3,1) both; }
        .us-pulse { animation: us-pulse 1.4s ease-in-out infinite; }
        @media (prefers-reduced-motion: reduce) { .us-backdrop, .us-modal, .us-pulse { animation: none; } }
      `}</style>

      <div className="flex-1 md:p-6">
        <Header />

        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold text-slate-900">Users and vendors</h1>
            <p className="mt-1 text-sm text-slate-500">Manage customers and vendors on your store.</p>
          </div>
          {totalUsers !== undefined && (
            <span className="rounded-full bg-indigo-50 px-3 py-1 text-sm font-medium text-indigo-700">
              {Number(totalUsers).toLocaleString("en-PK")} total
            </span>
          )}
        </div>

        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          {/* Toolbar */}
          <div className="flex flex-col gap-3 border-b border-slate-100 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative w-full sm:max-w-xs">
              <Search size={16} aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search name or email"
                aria-label="Search users on this page"
                className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
              />
            </div>
            <div role="group" aria-label="Filter by role" className="flex gap-1 rounded-lg bg-slate-100 p-1">
              {ROLE_FILTERS.map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRoleFilter(r)}
                  aria-pressed={roleFilter === r}
                  className={`rounded-md px-3 py-1 text-sm font-medium transition focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                    roleFilter === r ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-800"
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>

          {!loading && !hasUsers ? (
            <div className="flex flex-col items-center justify-center px-6 py-20 text-center">
              <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-slate-100 text-slate-400">
                <UsersIcon size={26} aria-hidden="true" />
              </div>
              <h3 className="text-base font-medium text-slate-800">No users yet</h3>
              <p className="mt-1 text-sm text-slate-500">New registrations will show up here.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full text-left text-sm">
                <thead className="bg-slate-50 text-slate-600">
                  <tr>
                    {["Avatar", "Name", "Email", "Role", "Plan", "Registered on", "Actions"].map((h) => (
                      <th key={h} scope="col" className="px-5 py-3 font-medium">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <SkeletonRows />
                  ) : visibleUsers.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="px-5 py-12 text-center text-slate-500">
                        No users match your search on this page.
                        {filtering && (
                          <button
                            type="button"
                            onClick={() => {
                              setQuery("");
                              setRoleFilter("All");
                            }}
                            className="ml-2 font-medium text-indigo-600 hover:underline"
                          >
                            Clear filters
                          </button>
                        )}
                      </td>
                    </tr>
                  ) : (
                    visibleUsers.map((user, index) => (
                      <tr key={user.id || index} className="border-t border-slate-100 transition-colors hover:bg-slate-50/80">
                        <td className="px-5 py-3">
                          <img
                            className="h-10 w-10 rounded-full object-cover ring-1 ring-slate-200"
                            src={user?.avatar?.url || avatar}
                            alt={user?.name || "User avatar"}
                          />
                        </td>
                        <td className="whitespace-nowrap px-5 py-3 font-medium text-slate-900">{user?.name}</td>
                        <td className="px-5 py-3 text-slate-600">{user?.email}</td>
                        <td className="px-5 py-3">
                          <div className="flex flex-col gap-1">
                            <RoleBadge role={user?.role} />
                            {vendorInfo[user.id]?.is_suspended && (
                              <span className="inline-flex w-fit items-center gap-1 rounded-full bg-red-50 px-2 py-0.5 text-[11px] font-medium text-red-700">
                                <Ban size={11} aria-hidden="true" /> Suspended
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="px-5 py-3">
                          {user?.role === "Vendor" ? (
                            <PlanBadge info={vendorInfo[user.id]} />
                          ) : (
                            <span className="text-xs text-slate-400">—</span>
                          )}
                        </td>
                        <td className="whitespace-nowrap px-5 py-3 text-slate-600">
                          {formatDate(user?.createdAt || user?.created_at)}
                        </td>
                        <td className="px-5 py-3">
                          <div className="flex flex-nowrap items-center gap-1.5">
                            <IconAction tone="indigo" label="Edit" showLabel onClick={() => setModal({ type: "edit", user })}>
                              <Pencil size={15} aria-hidden="true" />
                            </IconAction>
                            {/* {user?.role === "User" && (
                              <IconAction tone="emerald" label="Make vendor" onClick={() => setModal({ type: "vendor", user })}>
                                <Store size={15} aria-hidden="true" />
                              </IconAction>
                            )} */}
                            {user?.role === "Vendor" && (
                              <IconAction tone="slate" label="Change plan" onClick={() => setModal({ type: "plan", user })}>
                                <Crown size={15} aria-hidden="true" />
                              </IconAction>
                            )}
                            {user?.role === "Vendor" &&
                              (vendorInfo[user.id]?.is_suspended ? (
                                <IconAction tone="emerald" label="Reactivate vendor" onClick={() => setModal({ type: "reactivate", user })}>
                                  <RotateCcw size={15} aria-hidden="true" />
                                </IconAction>
                              ) : (
                                <IconAction tone="amber" label="Suspend vendor" onClick={() => setModal({ type: "suspend", user })}>
                                  <Ban size={15} aria-hidden="true" />
                                </IconAction>
                              ))}
                            {user?.role !== "Admin" && (
                              <IconAction tone="red" label="Delete user" onClick={() => setModal({ type: "delete", user })}>
                                <Trash2 size={15} aria-hidden="true" />
                              </IconAction>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}

          {/* Pagination */}
          {!loading && hasUsers && maxPage > 1 && (
            <nav aria-label="Pagination" className="flex items-center justify-between gap-3 border-t border-slate-100 px-5 py-4">
              <p className="hidden text-sm text-slate-500 sm:block">Page {page} of {maxPage}</p>
              <div className="mx-auto flex items-center gap-1 sm:mx-0">
                <button
                  type="button"
                  onClick={() => setPage((p) => Math.max(p - 1, 1))}
                  disabled={page === 1}
                  aria-label="Previous page"
                  className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronLeft size={18} aria-hidden="true" />
                </button>
                {getPageNumbers(page, maxPage).map((p) =>
                  typeof p === "string" ? (
                    <span key={p} className="px-1 text-slate-400">...</span>
                  ) : (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setPage(p)}
                      aria-current={page === p ? "page" : undefined}
                      className={`h-9 min-w-[36px] rounded-lg border px-2 text-sm font-medium transition ${
                        page === p
                          ? "border-indigo-600 bg-indigo-600 text-white"
                          : "border-slate-200 bg-white text-slate-700 hover:bg-slate-100"
                      }`}
                    >
                      {p}
                    </button>
                  ),
                )}
                <button
                  type="button"
                  onClick={() => setPage((p) => Math.min(p + 1, maxPage))}
                  disabled={page === maxPage}
                  aria-label="Next page"
                  className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronRight size={18} aria-hidden="true" />
                </button>
              </div>
            </nav>
          )}
        </div>
      </div>

      {modal?.type === "edit" && (
        <EditModal user={modal.user} busy={busy} onCancel={closeModal} onSave={handleSave} />
      )}
      {modal?.type === "plan" && (
        <PlanModal
          user={modal.user}
          current={vendorInfo[modal.user.id]}
          busy={busy}
          onCancel={closeModal}
          onSave={handlePlanSave}
        />
      )}
      {modal && modal.type !== "edit" && modal.type !== "plan" && (
        <ConfirmModal type={modal.type} user={modal.user} busy={busy} onCancel={closeModal} onConfirm={handleConfirm} />
      )}
    </main>
  );
};

export default Users;