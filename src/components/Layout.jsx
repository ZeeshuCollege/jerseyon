import { useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { ArrowUpRight, List, X } from '@phosphor-icons/react';
import { BrandLogo } from './BrandLogo';

const NAV_ITEMS = [
  { to: '/', label: 'Home', end: true },
  { to: '/catalog', label: 'Catalog' },
  { to: '/how-it-works', label: 'How It Works' },
  { to: '/contact', label: 'Contact' },
];

export function Layout() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="min-h-[100dvh] flex flex-col bg-[#F6F6F3] text-[#0A0C10]">
      {/* Top Architectural Navigation Bar */}
      <header className="sticky top-0 z-40 h-[68px] bg-[#FFFFFF] border-b border-[#DCDFE5]">
        <div className="max-w-[1400px] mx-auto h-full px-4 sm:px-6 lg:px-10 flex items-center justify-between gap-4">
          <Link to="/" aria-label="Jerseyon Home" className="shrink-0">
            <BrandLogo variant="dark" size="md" showTag />
          </Link>

          {/* Desktop Single-Line Navigation */}
          <nav aria-label="Primary Navigation" className="hidden md:flex items-center gap-7">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `text-xs font-semibold uppercase tracking-[0.14em] transition-colors whitespace-nowrap ${
                    isActive
                      ? 'text-[#0047FF]'
                      : 'text-[#0A0C10] hover:text-[#0047FF]'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          {/* Primary Action & Mobile Menu Toggle */}
          <div className="flex items-center gap-3">
            <Link
              to="/customize"
              className="hidden sm:inline-flex items-center gap-2 px-4 py-2.5 bg-[#0047FF] hover:bg-[#0039CC] text-white text-xs font-bold uppercase tracking-[0.12em] rounded-[4px] transition-colors whitespace-nowrap active:scale-[0.98]"
            >
              Start Designing
              <ArrowUpRight size={15} weight="bold" />
            </Link>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
              className="md:hidden inline-flex items-center justify-center w-10 h-10 border border-[#DCDFE5] rounded-[4px] bg-[#F6F6F3] text-[#0A0C10] cursor-pointer"
            >
              {mobileMenuOpen ? <X size={20} weight="bold" /> : <List size={20} weight="bold" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-[#FFFFFF] border-b border-[#DCDFE5] px-4 py-5 space-y-3">
            <nav aria-label="Mobile Navigation" className="flex flex-col space-y-1">
              {NAV_ITEMS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={() => setMobileMenuOpen(false)}
                  className={({ isActive }) =>
                    `px-3 py-2.5 rounded-[4px] text-sm font-semibold uppercase tracking-wider ${
                      isActive
                        ? 'bg-[#0047FF] text-white'
                        : 'text-[#0A0C10] hover:bg-[#F6F6F3]'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
            </nav>
            <Link
              to="/customize"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center justify-center gap-2 w-full px-4 py-3 bg-[#0047FF] text-white text-xs font-bold uppercase tracking-[0.14em] rounded-[4px]"
            >
              Start Designing
              <ArrowUpRight size={15} weight="bold" />
            </Link>
          </div>
        )}
      </header>

      {/* Main Route Content */}
      <main className="flex-1">
        <Outlet />
      </main>

      {/* Sharp Structured Footer */}
      <footer className="bg-[#0A0C10] text-white border-t border-[#232834]">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-10 py-14">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 pb-12 border-b border-[#232834]">
            <div className="space-y-4">
              <BrandLogo variant="light" size="md" showTag />
              <p className="text-sm text-[#9CA3AF] leading-relaxed max-w-[30ch]">
                Bespoke athletic teamwear engineered in 3D. Sharp color blocking,
                UV-mapped graphics, and direct custom production.
              </p>
            </div>

            <div>
              <h2 className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#7C8494] mb-4">
                Storefront
              </h2>
              <ul className="space-y-2.5 text-sm">
                <li>
                  <Link to="/customize" className="text-[#D1D5DB] hover:text-white transition-colors">
                    3D Kit Studio
                  </Link>
                </li>
                <li>
                  <Link to="/catalog" className="text-[#D1D5DB] hover:text-white transition-colors">
                    Jersey Catalog
                  </Link>
                </li>
                <li>
                  <Link to="/order" className="text-[#D1D5DB] hover:text-white transition-colors">
                    Order Enquiry
                  </Link>
                </li>
                <li>
                  <Link to="/how-it-works" className="text-[#D1D5DB] hover:text-white transition-colors">
                    How Custom Orders Work
                  </Link>
                </li>
                <li>
                  <Link to="/contact" className="text-[#D1D5DB] hover:text-white transition-colors">
                    Studio Contact
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h2 className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#7C8494] mb-4">
                Policies
              </h2>
              <ul className="space-y-2.5 text-sm">
                <li>
                  <Link to="/privacy" className="text-[#D1D5DB] hover:text-white transition-colors">
                    Privacy Policy
                  </Link>
                </li>
                <li>
                  <Link to="/terms" className="text-[#D1D5DB] hover:text-white transition-colors">
                    Terms & Conditions
                  </Link>
                </li>
                <li>
                  <Link
                    to="/shipping-returns"
                    className="text-[#D1D5DB] hover:text-white transition-colors"
                  >
                    Shipping & Returns
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h2 className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#7C8494] mb-4">
                Operations
              </h2>
              <ul className="space-y-2.5 text-sm">
                <li>
                  <Link to="/admin/login" className="text-[#D1D5DB] hover:text-white transition-colors">
                    Admin Portal
                  </Link>
                </li>
              </ul>
              <p className="mt-4 font-mono text-[11px] text-[#7C8494] leading-relaxed">
                Phase 1 Static Release. Backend ordering, auth & print templates
                connect in upcoming phases.
              </p>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#7C8494] font-mono">
            <span>© {new Date().getFullYear()} JERSEYON. ALL RIGHTS RESERVED.</span>
            <span>STATIC PREVIEW BUILD — PHASE 1</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
