import React from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { Zap, Menu, X } from "lucide-react";

const NAV_ITEMS = [
  { to: "/tenders", label: "Tenders" },
  { to: "/sources", label: "Sources" },
  { to: "/methodology", label: "Methodology" },
];

export default function Layout({ children }) {
  const [open, setOpen] = React.useState(false);
  const location = useLocation();

  React.useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

  return (
    <div className="min-h-screen bg-[#F7FBFF]">
      {/* Top bar */}
      <header
        className="sticky top-0 z-40 backdrop-blur-md bg-white/85 border-b border-[#D9EAF7]"
        data-testid="public-header"
      >
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <Link
            to="/"
            className="flex items-center gap-2.5 group"
            data-testid="brand-link"
          >
            <span className="relative inline-flex items-center justify-center w-8 h-8 rounded-lg bg-gradient-to-br from-[#2F80ED] to-[#56CCF2] text-white shadow-[0_4px_12px_rgba(47,128,237,0.25)] group-hover:shadow-[0_6px_18px_rgba(47,128,237,0.35)] transition-shadow">
              <Zap className="w-4 h-4" strokeWidth={2.5} />
            </span>
            <div className="leading-tight">
              <div className="font-display text-[15px] font-bold tracking-tight text-[#102A43]">
                Renewable Tender Intel
              </div>
              <div className="text-[10px] uppercase tracking-[0.18em] text-[#627D98]">
                India · Solar · Wind · Storage
              </div>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-1">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                data-testid={`nav-${item.label.toLowerCase()}`}
                className={({ isActive }) =>
                  `relative px-3.5 py-2 text-sm font-medium rounded-lg transition-colors ${
                    isActive
                      ? "text-[#2F80ED] bg-[#EEF6FF]"
                      : "text-[#102A43] hover:bg-[#F0F8FF]"
                  }`
                }
                end={item.to === "/"}
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <Link
              to="/alerts-interest"
              data-testid="get-alerts-btn"
              className="hidden sm:inline-flex items-center px-4 py-2 rounded-lg bg-[#2F80ED] hover:bg-[#1E60B8] text-white text-sm font-semibold transition-colors shadow-[0_2px_8px_rgba(47,128,237,0.25)]"
            >
              Get Alerts
            </Link>
            <button
              onClick={() => setOpen((o) => !o)}
              className="md:hidden p-2 rounded-lg text-[#102A43] hover:bg-[#F0F8FF]"
              data-testid="mobile-menu-toggle"
              aria-label="Toggle menu"
            >
              {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        {open && (
          <div className="md:hidden border-t border-[#D9EAF7] bg-white">
            <div className="max-w-[1280px] mx-auto px-4 py-2 flex flex-col">
              {NAV_ITEMS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  data-testid={`mobile-nav-${item.label.toLowerCase()}`}
                  className={({ isActive }) =>
                    `px-3 py-3 text-sm font-medium rounded-lg ${
                      isActive ? "text-[#2F80ED] bg-[#EEF6FF]" : "text-[#102A43]"
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
              <Link
                to="/alerts-interest"
                className="mt-2 mb-3 mx-3 px-4 py-2.5 rounded-lg bg-[#2F80ED] text-white text-sm font-semibold text-center"
              >
                Get Alerts
              </Link>
            </div>
          </div>
        )}
      </header>

      <main>{children}</main>

      <footer className="border-t border-[#D9EAF7] mt-24 bg-white">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-10 grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <span className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-gradient-to-br from-[#2F80ED] to-[#56CCF2] text-white">
                <Zap className="w-3.5 h-3.5" strokeWidth={2.5} />
              </span>
              <span className="font-display font-bold text-[#102A43]">
                Renewable Tender Intel
              </span>
            </div>
            <p className="text-sm text-[#627D98] leading-relaxed">
              India's renewable-energy tender intelligence layer. We track solar, wind,
              hybrid, BESS, and renewable-transmission tenders from central and state
              government sources.
            </p>
          </div>
          <div>
            <div className="data-label mb-3">Product</div>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/tenders" className="text-[#102A43] hover:text-[#2F80ED]">
                  Tender Feed
                </Link>
              </li>
              <li>
                <Link to="/sources" className="text-[#102A43] hover:text-[#2F80ED]">
                  Source Coverage
                </Link>
              </li>
              <li>
                <Link to="/methodology" className="text-[#102A43] hover:text-[#2F80ED]">
                  Methodology
                </Link>
              </li>
              <li>
                <Link to="/admin" className="text-[#102A43] hover:text-[#2F80ED]">
                  Admin
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <div className="data-label mb-3">Coverage</div>
            <p className="text-sm text-[#627D98] leading-relaxed">
              Central: SECI · NTPC · POWERGRID · CPPP. State: Gujarat, Rajasthan,
              Karnataka, Tamil Nadu, Maharashtra, UP.
            </p>
          </div>
        </div>
        <div className="border-t border-[#D9EAF7]">
          <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-3">
            <p className="text-xs text-[#627D98]">
              © {new Date().getFullYear()} Renewable Tender Intelligence — Built for
              India's renewable transition.
            </p>
            <p className="text-xs text-[#627D98]">
              Data sourced from public government portals. No CAPTCHA bypass.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
