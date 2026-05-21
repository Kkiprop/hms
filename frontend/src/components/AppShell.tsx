import type { ReactNode } from "react";
import { Activity, Bell, CalendarDays, ClipboardList, FlaskConical, Package2, Pill, Receipt, Search, Settings2, Shield, Stethoscope } from "lucide-react";
import { NavLink, useLocation } from "react-router-dom";

import { useAuth } from "@/features/auth/useAuth";

const baseNavItems = [
  { to: "/", label: "Dashboard", icon: Activity },
  { to: "/patients", label: "Patients", icon: ClipboardList },
  { to: "/appointments", label: "Appointments", icon: CalendarDays },
  { to: "/ehr", label: "EHR", icon: Stethoscope },
  { to: "/staff", label: "Staff", icon: Shield },
  { to: "/billing", label: "Billing", icon: Receipt },
  { to: "/pharmacy", label: "Pharmacy", icon: Pill },
  { to: "/laboratory", label: "Laboratory", icon: FlaskConical },
  { to: "/inventory", label: "Inventory", icon: Package2 },
  { to: "/reports", label: "Reports", icon: Activity },
];

export function AppShell({ children }: { children: ReactNode }) {
  const { user, logout } = useAuth();
  const navItems = user?.role === "admin" ? [...baseNavItems, { to: "/admin-ops", label: "Admin Ops", icon: Settings2 }] : baseNavItems;
  const location = useLocation();
  const currentSection = navItems.find(({ to }) => (to === "/" ? location.pathname === "/" : location.pathname.startsWith(to)));

  return (
    <div className="min-h-screen px-4 py-4 md:px-6 md:py-6">
      <div className="mx-auto flex max-w-[1680px] flex-col gap-6">
        <header className="panel flex flex-col gap-4 px-5 py-4 sm:px-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-start gap-4">
            <div className="rounded-2xl bg-ink px-4 py-3 text-white shadow-lg shadow-ink/15">
              <p className="text-[11px] uppercase tracking-[0.3em] text-white/70">Hospital OS</p>
              <p className="mt-1 font-display text-2xl leading-none">Care Grid</p>
            </div>
            <div className="space-y-1">
              <p className="text-xs uppercase tracking-[0.26em] text-teal/70">Active module</p>
              <h2 className="font-display text-2xl text-ink">{currentSection?.label ?? "Dashboard"}</h2>
              <p className="text-sm text-slate-600">Hospital operations, EHR workflows, and financial activity in one workspace.</p>
            </div>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <label className="relative block min-w-[260px] flex-1 sm:flex-none">
              <Search className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
              <input
                className="field w-full pl-11 pr-4"
                placeholder="Search patients, appointments, invoices..."
                type="search"
              />
            </label>
            <div className="flex items-center gap-3">
              <button aria-label="Open notifications" title="Open notifications" className="flex h-12 w-12 items-center justify-center rounded-2xl border border-slate-200 bg-white text-slate-600 transition hover:border-teal/40 hover:text-teal" type="button">
                <Bell size={18} />
              </button>
              <div className="rounded-2xl bg-sand/70 px-4 py-3 text-right">
                <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Signed in</p>
                <p className="font-semibold text-ink">{user?.first_name} {user?.last_name}</p>
              </div>
            </div>
          </div>
        </header>

        <div className="grid gap-6 xl:grid-cols-[280px_minmax(0,1fr)]">
          <aside className="panel flex flex-col gap-8 p-6">
          <div>
            <p className="text-sm uppercase tracking-[0.32em] text-teal/70">HMS</p>
            <h1 className="mt-2 font-display text-3xl text-ink">Care Grid</h1>
            <p className="mt-3 text-sm text-slate-600">Production-grade hospital operations and longitudinal EHR.</p>
          </div>
          <nav className="grid gap-2">
            {navItems.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }: { isActive: boolean }) =>
                  `flex items-center gap-3 rounded-2xl px-4 py-3 text-sm transition ${
                    isActive ? "bg-ink text-white" : "text-slate-600 hover:bg-slate-100"
                  }`
                }
              >
                <Icon size={18} />
                {label}
              </NavLink>
            ))}
          </nav>
          <div className="mt-auto rounded-3xl bg-sand/70 p-5">
            <p className="text-xs uppercase tracking-[0.22em] text-slate-500">Signed in</p>
            <p className="mt-2 font-semibold text-ink">{user?.first_name} {user?.last_name}</p>
            <p className="text-sm capitalize text-slate-600">{user?.role}</p>
            <button className="mt-4 rounded-2xl bg-coral px-4 py-2 text-sm font-semibold text-white" onClick={logout}>
              Logout
            </button>
          </div>
          </aside>
          <main className="min-w-0 space-y-6">{children}</main>
        </div>
      </div>
    </div>
  );
}
