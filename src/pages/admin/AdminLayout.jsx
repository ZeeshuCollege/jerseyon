import { NavLink, Outlet } from 'react-router-dom';
import { Package, Palette, ShoppingBag, SignOut } from '@phosphor-icons/react';
import { useAuth } from '../../contexts/authStore';

const ADMIN_TABS = [
  { to: '/admin', label: 'Orders', icon: ShoppingBag, end: true },
  { to: '/admin/products', label: 'Products', icon: Package },
  { to: '/admin/options', label: 'Options', icon: Palette },
];

export function AdminLayout() {
  const { profile, signOut } = useAuth();

  return (
    <div className="bg-[#FAFAFA] min-h-[calc(100dvh-64px)] py-8">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Clean Left Account Sidebar matching JERSEYON Account UI */}
        <aside className="lg:col-span-3 bg-[#FFFFFF] border border-[#E5E7EB] rounded-2xl p-4 space-y-4">
          <div className="px-3 py-2 border-b border-[#F3F4F6]">
            <span className="text-xs font-bold text-[#111111] block">Admin Console</span>
            <span className="text-[11px] text-[#6B7280] truncate block">
              {profile?.display_name || 'Administrator'}
            </span>
          </div>

          <nav className="space-y-1">
            {ADMIN_TABS.map((tab) => {
              const Icon = tab.icon;
              return (
                <NavLink
                  key={tab.to}
                  to={tab.to}
                  end={tab.end}
                  className={({ isActive }) =>
                    `flex items-center gap-2.5 px-3 py-2.5 text-xs font-semibold rounded-lg transition-colors ${
                      isActive
                        ? 'bg-[#EFF6FF] text-[#111111]'
                        : 'text-[#6B7280] hover:bg-[#F9FAFB] hover:text-[#111111]'
                    }`
                  }
                >
                  <Icon size={16} weight="regular" />
                  {tab.label}
                </NavLink>
              );
            })}
          </nav>

          <button
            type="button"
            onClick={signOut}
            className="flex items-center gap-2.5 w-full px-3 py-2.5 text-xs font-semibold text-[#6B7280] hover:text-[#DC2626] hover:bg-[#FEF2F2] rounded-lg transition-colors cursor-pointer"
          >
            <SignOut size={16} weight="regular" />
            Logout
          </button>
        </aside>

        <div className="lg:col-span-9">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
