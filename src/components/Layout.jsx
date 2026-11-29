import { useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import {
  InstagramLogo,
  List,
  MagnifyingGlass,
  ShoppingBag,
  User,
  X,
  XLogo,
  YoutubeLogo,
} from '@phosphor-icons/react';
import { BrandLogo } from './BrandLogo';

const NAV_ITEMS = [
  { to: '/catalog', label: 'Shop' },
  { to: '/customize', label: 'Customize' },
  { to: '/how-it-works', label: 'About' },
  { to: '/contact', label: 'Contact' },
];

export function Layout() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="min-h-[100dvh] flex flex-col bg-[#FFFFFF] text-[#111111]">
      {/* Clean Minimal Storefront Header */}
      <header className="sticky top-0 z-40 h-16 bg-[#FFFFFF]/95 backdrop-blur-sm border-b border-[#EFEFF2]">
        <div className="max-w-[1280px] mx-auto h-full px-4 sm:px-6 lg:px-10 flex items-center justify-between gap-4">
          <Link to="/" aria-label="JERSEYON Home" className="shrink-0">
            <BrandLogo variant="dark" size="md" />
          </Link>

          <nav aria-label="Primary Navigation" className="hidden md:flex items-center gap-8">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `text-sm font-medium transition-colors whitespace-nowrap ${
                    isActive
                      ? 'text-[#111111] font-semibold'
                      : 'text-[#6B7280] hover:text-[#111111]'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          {/* Right Utility Icons matching the JERSEYON UI */}
          <div className="flex items-center gap-2 sm:gap-3">
            <Link
              to="/catalog"
              aria-label="Browse Shop"
              className="p-2 text-[#111111] hover:bg-[#F4F5F7] rounded-full transition-colors"
            >
              <MagnifyingGlass size={19} weight="regular" />
            </Link>
            <Link
              to="/admin/login"
              aria-label="Account and Admin"
              className="p-2 text-[#111111] hover:bg-[#F4F5F7] rounded-full transition-colors"
            >
              <User size={19} weight="regular" />
            </Link>
            <Link
              to="/order"
              aria-label="Order Enquiry Bag"
              className="p-2 text-[#111111] hover:bg-[#F4F5F7] rounded-full transition-colors"
            >
              <ShoppingBag size={19} weight="regular" />
            </Link>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
              className="md:hidden inline-flex items-center justify-center w-9 h-9 rounded-full hover:bg-[#F4F5F7] text-[#111111] cursor-pointer"
            >
              {mobileMenuOpen ? <X size={19} weight="bold" /> : <List size={19} weight="bold" />}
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
                  onClick={() => setMobileMenuOpen(false)}
                  className={({ isActive }) =>
                    `px-3 py-2.5 rounded-lg text-sm font-medium ${
                      isActive
                        ? 'bg-[#F4F5F7] text-[#111111] font-semibold'
                        : 'text-[#4B5563] hover:bg-[#F9FAFB]'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
            </nav>
          </div>
        )}
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      {/* Dark Sleek JERSEYON Footer matching reference */}
      <footer className="bg-[#111111] text-white">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-10 py-8 flex flex-col gap-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <BrandLogo variant="light" size="md" />

            <p className="text-sm text-[#D1D5DB] font-medium">
              Your Team. Your Design. Your Game.
            </p>

            <div className="flex items-center gap-3 text-[#D1D5DB]">
              <Link
                to="/contact"
                aria-label="Instagram"
                className="p-2 hover:text-white transition-colors"
              >
                <InstagramLogo size={18} weight="regular" />
              </Link>
              <Link
                to="/contact"
                aria-label="YouTube"
                className="p-2 hover:text-white transition-colors"
              >
                <YoutubeLogo size={18} weight="regular" />
              </Link>
              <Link
                to="/contact"
                aria-label="X"
                className="p-2 hover:text-white transition-colors"
              >
                <XLogo size={18} weight="regular" />
              </Link>
            </div>
          </div>

          <div className="pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-4 text-xs text-[#9CA3AF]">
            <span>© {new Date().getFullYear()} JERSEYON. All rights reserved.</span>
            <div className="flex flex-wrap items-center gap-5">
              <Link to="/privacy" className="hover:text-white transition-colors">
                Privacy Policy
              </Link>
              <Link to="/terms" className="hover:text-white transition-colors">
                Terms
              </Link>
              <Link to="/shipping-returns" className="hover:text-white transition-colors">
                Shipping & Returns
              </Link>
              <Link to="/admin/login" className="hover:text-white transition-colors">
                Admin
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
