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
    <div className="min-h-[100dvh] flex flex-col bg-[#FAFAFA] text-[#111827]">
      <header className="sticky top-0 z-40 h-16 bg-[#FFFFFF] border-b border-[#E5E7EB]">
        <div className="max-w-[1320px] mx-auto h-full px-4 sm:px-6 lg:px-10 flex items-center justify-between gap-4">
          <Link to="/" aria-label="Jerseyon Home" className="shrink-0">
            <BrandLogo variant="dark" size="md" />
          </Link>

          <nav aria-label="Primary Navigation" className="hidden md:flex items-center gap-8">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `text-sm font-medium transition-colors whitespace-nowrap ${
                    isActive
                      ? 'text-[#0F5246] font-semibold'
                      : 'text-[#4B5563] hover:text-[#111827]'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            <Link
              to="/customize"
              className="hidden sm:inline-flex items-center gap-2 px-4 py-2 bg-[#0F5246] hover:bg-[#0B3E35] text-white text-xs font-semibold tracking-wide rounded-[4px] transition-colors whitespace-nowrap active:scale-[0.98]"
            >
              Design Kit
              <ArrowUpRight size={14} weight="bold" />
            </Link>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
              className="md:hidden inline-flex items-center justify-center w-9 h-9 border border-[#E5E7EB] rounded-[4px] bg-[#FFFFFF] text-[#111827] cursor-pointer"
            >
              {mobileMenuOpen ? <X size={18} weight="bold" /> : <List size={18} weight="bold" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="md:hidden bg-[#FFFFFF] border-b border-[#E5E7EB] px-4 py-4 space-y-2">
            <nav aria-label="Mobile Navigation" className="flex flex-col space-y-1">
              {NAV_ITEMS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={() => setMobileMenuOpen(false)}
                  className={({ isActive }) =>
                    `px-3 py-2.5 rounded-[4px] text-sm font-medium ${
                      isActive
                        ? 'bg-[#ECFDF5] text-[#0F5246] font-semibold'
                        : 'text-[#111827] hover:bg-[#F3F4F6]'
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
              className="flex items-center justify-center gap-2 w-full px-4 py-2.5 bg-[#0F5246] text-white text-xs font-semibold rounded-[4px]"
            >
              Design Kit
              <ArrowUpRight size={14} weight="bold" />
            </Link>
          </div>
        )}
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="bg-[#F3F4F6] text-[#111827] border-t border-[#E5E7EB]">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-10 py-12">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 pb-10 border-b border-[#E5E7EB]">
            <div className="space-y-3">
              <BrandLogo variant="dark" size="md" showTag />
              <p className="text-sm text-[#6B7280] leading-relaxed max-w-[30ch]">
                Custom athletic teamwear designed in 3D and tailored for squad production.
              </p>
            </div>

            <div>
              <h2 className="text-xs font-semibold uppercase tracking-wider text-[#6B7280] mb-3">
                Storefront
              </h2>
              <ul className="space-y-2 text-sm">
                <li>
                  <Link to="/customize" className="text-[#374151] hover:text-[#0F5246]">
                    3D Studio
                  </Link>
                </li>
                <li>
                  <Link to="/catalog" className="text-[#374151] hover:text-[#0F5246]">
                    Catalog
                  </Link>
                </li>
                <li>
                  <Link to="/order" className="text-[#374151] hover:text-[#0F5246]">
                    Order Enquiry
                  </Link>
                </li>
                <li>
                  <Link to="/how-it-works" className="text-[#374151] hover:text-[#0F5246]">
                    How It Works
                  </Link>
                </li>
                <li>
                  <Link to="/contact" className="text-[#374151] hover:text-[#0F5246]">
                    Contact
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h2 className="text-xs font-semibold uppercase tracking-wider text-[#6B7280] mb-3">
                Policies
              </h2>
              <ul className="space-y-2 text-sm">
                <li>
                  <Link to="/privacy" className="text-[#374151] hover:text-[#0F5246]">
                    Privacy Policy
                  </Link>
                </li>
                <li>
                  <Link to="/terms" className="text-[#374151] hover:text-[#0F5246]">
                    Terms & Conditions
                  </Link>
                </li>
                <li>
                  <Link to="/shipping-returns" className="text-[#374151] hover:text-[#0F5246]">
                    Shipping & Returns
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h2 className="text-xs font-semibold uppercase tracking-wider text-[#6B7280] mb-3">
                Studio Admin
              </h2>
              <ul className="space-y-2 text-sm">
                <li>
                  <Link to="/admin/login" className="text-[#374151] hover:text-[#0F5246]">
                    Admin Sign In
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#6B7280]">
            <span>© {new Date().getFullYear()} Jerseyon. All rights reserved.</span>
            <span>Custom Teamwear Studio</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
