import React, { useMemo, useState } from "react";
import {
  LayoutDashboard,
  Users,
  CircleUser,
  UserCheck,
  CreditCard,
  LogOut,
  PanelLeftClose,
  PanelLeftOpen,
  ShieldCheck,
  ListOrdered,
  Package,
} from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { Navigate } from "react-router-dom";
import { Logout } from "../store/slices/authSlice";
import { toggleComponent, toggleNavbarOpen } from "../store/slices/extraSlice";
import DbToggle from "./DbToggle";

// Shown only when the sidebar is collapsed
const Tooltip = ({ children }) => (
  <span
    role="tooltip"
    className="pointer-events-none absolute left-full top-1/2 z-50 ml-3 -translate-y-1/2
      whitespace-nowrap rounded-md border border-white/10 bg-slate-800 px-2.5 py-1.5
      text-xs font-medium text-white opacity-0 shadow-xl transition-opacity duration-150
      group-hover:opacity-100 group-focus-visible:opacity-100"
  >
    {children}
  </span>
);

const SideBar = () => {
  const dispatch = useDispatch();
  const { orders } = useSelector((state) => state.order);
  const { isNavbarOpened } = useSelector((state) => state.extra);
  const { isAuthenticated, user } = useSelector((state) => state.auth);

  const [active, setActive] = useState("Dashboard");

  // title must match the names your App.jsx switch uses
  const sections = useMemo(
    () => [
      {
        label: "Overview",
        links: [
          { icon: LayoutDashboard, title: "Dashboard" },
          { icon: ListOrdered, title: "Orders", badge: orders?.length || null },
          { icon: Package, title: "Products" },
        ],
      },
      {
        label: "Marketplace",
        links: [
          { icon: UserCheck, title: "Vendor Requests" },
          { icon: CreditCard, title: "Subscriptions" },
          { icon: Users, title: "Users" },
        ],
      },
      {
        label: "Account",
        links: [{ icon: CircleUser, title: "Profile" }],
      },
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [orders?.length],
  );

  if (!isAuthenticated) return <Navigate to="/login" replace />;

  const handleSelect = (title) => {
    setActive(title);
    dispatch(toggleComponent(title));
  };

  const displayName = user?.name || "Admin";
  const displayEmail = user?.email || "";
  const initial = displayName.charAt(0).toUpperCase();

  return (
    <aside
      aria-label="Main navigation"
      className={`fixed bottom-3 left-3 top-3 z-40 flex flex-col rounded-2xl
        border border-white/5 bg-slate-950 shadow-2xl
        transition-[width] duration-300 ease-in-out
        ${isNavbarOpened ? "w-60" : "w-[72px]"}`}
    >
      {/* Brand */}
      <div
        className={`flex h-16 flex-shrink-0 items-center gap-3 border-b border-white/5
          ${isNavbarOpened ? "px-4" : "justify-center"}`}
      >
        <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 shadow-lg shadow-indigo-600/30">
          <ShieldCheck size={18} className="text-white" aria-hidden="true" />
        </div>
        {isNavbarOpened && (
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-white">ShopMate Admin</p>
            <p className="truncate text-xs text-slate-500">Marketplace control</p>
          </div>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto overflow-x-visible px-3 py-4">
        {sections.map((section, si) => (
          <div key={section.label} className={si > 0 ? "mt-5" : ""}>
            {isNavbarOpened ? (
              <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-600">
                {section.label}
              </p>
            ) : (
              si > 0 && <div className="mx-auto mb-3 h-px w-6 bg-white/10" aria-hidden="true" />
            )}
            <div className="space-y-1">
              {section.links.map((item) => {
                const Icon = item.icon;
                const isActive = active === item.title;
                return (
                  <button
                    key={item.title}
                    type="button"
                    onClick={() => handleSelect(item.title)}
                    aria-current={isActive ? "page" : undefined}
                    aria-label={item.title}
                    className={`group relative flex w-full items-center gap-3 rounded-lg py-2.5
                      transition-colors duration-150
                      focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400
                      ${isNavbarOpened ? "px-3" : "justify-center"}
                      ${
                        isActive
                          ? "bg-indigo-600/15 text-white"
                          : "text-slate-400 hover:bg-white/5 hover:text-slate-100"
                      }`}
                  >
                    {isActive && (
                      <span
                        aria-hidden="true"
                        className="absolute -left-3 top-1/2 h-6 w-1 -translate-y-1/2 rounded-r-full bg-indigo-500"
                      />
                    )}
                    <Icon
                      size={18}
                      strokeWidth={isActive ? 2.25 : 1.75}
                      className={`flex-shrink-0 ${isActive ? "text-indigo-400" : ""}`}
                      aria-hidden="true"
                    />
                    {isNavbarOpened && (
                      <span className="flex-1 truncate text-left text-sm font-medium">{item.title}</span>
                    )}
                    {item.badge &&
                      (isNavbarOpened ? (
                        <span className="min-w-[22px] flex-shrink-0 rounded-full bg-indigo-500 px-1.5 py-0.5 text-center text-xs font-semibold text-white">
                          {item.badge}
                        </span>
                      ) : (
                        <span
                          aria-hidden="true"
                          className="absolute right-2.5 top-2 h-2 w-2 rounded-full bg-indigo-400 ring-2 ring-slate-950"
                        />
                      ))}
                    {!isNavbarOpened && (
                      <Tooltip>
                        {item.title}
                        {item.badge ? ` (${item.badge})` : ""}
                      </Tooltip>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Footer */}
      <div className="flex-shrink-0 space-y-2 border-t border-white/5 p-3">
        {/* Database toggle (Local / Live) */}
        <div className={`rounded-lg bg-white/[0.03] p-2 ${isNavbarOpened ? "" : "flex justify-center"}`}>
          <DbToggle />
        </div>

        {/* Collapse toggle */}
        <button
          type="button"
          onClick={() => dispatch(toggleNavbarOpen())}
          aria-label={isNavbarOpened ? "Collapse sidebar" : "Expand sidebar"}
          aria-expanded={isNavbarOpened}
          className={`group relative flex w-full items-center gap-3 rounded-lg py-2.5
            text-slate-500 transition-colors duration-150 hover:bg-white/5 hover:text-slate-200
            focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400
            ${isNavbarOpened ? "px-3" : "justify-center"}`}
        >
          {isNavbarOpened ? (
            <>
              <PanelLeftClose size={18} strokeWidth={1.75} aria-hidden="true" />
              <span className="text-sm font-medium">Collapse</span>
            </>
          ) : (
            <>
              <PanelLeftOpen size={18} strokeWidth={1.75} aria-hidden="true" />
              <Tooltip>Expand sidebar</Tooltip>
            </>
          )}
        </button>

        {/* Account + logout */}
        <div
          className={`flex items-center gap-3 rounded-lg bg-white/[0.03] p-2
            ${isNavbarOpened ? "" : "flex-col"}`}
        >
          <div
            className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-slate-600 to-slate-700 text-sm font-semibold text-white"
            aria-hidden="true"
          >
            {initial}
          </div>
          {isNavbarOpened && (
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-slate-100">{displayName}</p>
              {displayEmail && <p className="truncate text-xs text-slate-500">{displayEmail}</p>}
            </div>
          )}
          <button
            type="button"
            onClick={() => dispatch(Logout())}
            aria-label="Log out"
            className="group relative flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-md
              text-slate-400 transition-colors duration-150 hover:bg-red-500/15 hover:text-red-400
              focus:outline-none focus-visible:ring-2 focus-visible:ring-red-400"
          >
            <LogOut size={16} strokeWidth={1.75} aria-hidden="true" />
            {!isNavbarOpened && <Tooltip>Log out</Tooltip>}
          </button>
        </div>
      </div>
    </aside>
  );
};

export default SideBar;