import { NavLink, Outlet } from 'react-router-dom';
import { SignOut } from '@phosphor-icons/react';
import { useAuth } from '../../contexts/authStore';

const ADMIN_TABS = [
  { to: '/admin', label: 'Orders', end: true },
  { to: '/admin/products', label: 'Products' },
  { to: '/admin/options', label: 'Options' },
];

export function AdminLayout() {
  const { profile, signOut } = useAuth();

  return (
    <div className="bg-[#F6F6F3] min-h-[calc(100dvh-68px)]">
      <div className="bg-[#0A0C10] text-white border-b border-[#232834]">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-10 py-3 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-6">
            <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#9CA3AF]">
              ADMIN CONSOLE
            </span>
            <nav className="flex items-center gap-2">
              {ADMIN_TABS.map((tab) => (
                <NavLink
                  key={tab.to}
                  to={tab.to}
                  end={tab.end}
                  className={({ isActive }) =>
                    `px-3 py-1.5 text-xs font-bold uppercase tracking-wider rounded-[4px] ${
                      isActive
                        ? 'bg-[#0047FF] text-white'
                        : 'text-[#D1D5DB] hover:bg-[#171B26]'
                    }`
                  }
                >
                  {tab.label}
                </NavLink>
              ))}
            </nav>
          </div>

          <div className="flex items-center gap-4">
            <span className="font-mono text-[11px] text-[#9CA3AF]">
              {profile?.display_name || 'Admin'}
            </span>
            <button
              type="button"
              onClick={signOut}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#171B26] hover:bg-[#232834] text-xs font-mono uppercase rounded-[4px] cursor-pointer"
            >
              <SignOut size={14} weight="bold" />
              Sign Out
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-10 py-8">
        <Outlet />
      </div>
    </div>
  );
}
