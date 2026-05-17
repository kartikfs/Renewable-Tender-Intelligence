import React from "react";
import { Link, NavLink, Outlet } from "react-router-dom";
import {
  LayoutDashboard,
  Database,
  Activity,
  ClipboardCheck,
  FileText,
  GitMerge,
  Bug,
  Mail,
  ArrowLeft,
  Zap,
} from "lucide-react";

const ADMIN_NAV = [
  { to: "/admin", label: "Overview", icon: LayoutDashboard, end: true },
  { to: "/admin/sources", label: "Sources", icon: Database },
  { to: "/admin/scraper-runs", label: "Scraper Runs", icon: Activity },
  { to: "/admin/review-queue", label: "Review Queue", icon: ClipboardCheck },
  { to: "/admin/documents", label: "Documents", icon: FileText },
  { to: "/admin/duplicates", label: "Duplicates", icon: GitMerge },
  { to: "/admin/parser-debugger", label: "Parser Debugger", icon: Bug },
  { to: "/admin/alerts-interest", label: "Waitlist", icon: Mail },
];

export default function AdminLayout() {
  return (
    <div className="min-h-screen bg-[#F7FBFF] flex" data-testid="admin-layout">
      {/* Sidebar */}
      <aside className="hidden lg:flex flex-col w-64 bg-white border-r border-[#D9EAF7] sticky top-0 h-screen">
        <div className="px-5 py-5 border-b border-[#D9EAF7]">
          <Link to="/" className="flex items-center gap-2.5">
            <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-gradient-to-br from-[#2F80ED] to-[#56CCF2] text-white">
              <Zap className="w-4 h-4" strokeWidth={2.5} />
            </span>
            <div className="leading-tight">
              <div className="font-display text-[14px] font-bold tracking-tight text-[#102A43]">
                Admin Console
              </div>
              <div className="text-[10px] uppercase tracking-[0.16em] text-[#627D98]">
                Tender Intel
              </div>
            </div>
          </Link>
        </div>
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {ADMIN_NAV.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              data-testid={`admin-nav-${item.label.toLowerCase().replace(/\s+/g, "-")}`}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-[#EEF6FF] text-[#2F80ED]"
                    : "text-[#102A43] hover:bg-[#F0F8FF]"
                }`
              }
            >
              <item.icon className="w-4 h-4" strokeWidth={1.75} />
              {item.label}
            </NavLink>
          ))}
        </nav>
        <div className="border-t border-[#D9EAF7] p-4">
          <Link
            to="/"
            className="flex items-center gap-2 text-xs text-[#627D98] hover:text-[#2F80ED]"
            data-testid="admin-back-to-public"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to public site
          </Link>
        </div>
      </aside>

      {/* Mobile top bar */}
      <div className="lg:hidden fixed top-0 left-0 right-0 z-30 bg-white border-b border-[#D9EAF7] px-4 h-14 flex items-center justify-between">
        <Link to="/admin" className="flex items-center gap-2 font-display font-bold text-[#102A43]">
          <span className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-gradient-to-br from-[#2F80ED] to-[#56CCF2] text-white">
            <Zap className="w-3.5 h-3.5" />
          </span>
          Admin
        </Link>
        <Link to="/" className="text-xs text-[#627D98]">Exit</Link>
      </div>

      {/* Mobile bottom nav */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-30 bg-white border-t border-[#D9EAF7] overflow-x-auto">
        <div className="flex">
          {ADMIN_NAV.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `flex-shrink-0 flex flex-col items-center justify-center gap-0.5 px-3 py-2 min-w-[64px] text-[10px] font-medium ${
                  isActive ? "text-[#2F80ED]" : "text-[#627D98]"
                }`
              }
            >
              <item.icon className="w-4 h-4" strokeWidth={1.75} />
              {item.label}
            </NavLink>
          ))}
        </div>
      </div>

      <main className="flex-1 min-w-0 lg:py-0 pt-14 pb-16 lg:pb-0">
        <Outlet />
      </main>
    </div>
  );
}
