import React, { useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  Compass,
  FolderKanban,
  LayoutDashboard,
  LogOut,
  Menu,
  Search,
  Settings as SettingsIcon,
  UploadCloud,
  X,
} from 'lucide-react';
import { groupLensService } from '../../services/groupLensService';
import { BrandMark } from '../common/BrandMark';

interface AppLayoutProps {
  title: string;
  breadcrumb?: string;
  children: React.ReactNode;
  headerAction?: React.ReactNode;
}

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/groups', label: 'Groups', icon: FolderKanban },
  { to: '/discover', label: 'Discover', icon: Compass },
  { to: '/import', label: 'Import Export', icon: UploadCloud },
  { to: '/settings', label: 'Settings', icon: SettingsIcon },
];

export const AppLayout: React.FC<AppLayoutProps> = ({
  title,
  breadcrumb,
  children,
  headerAction,
}) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [quickQuery, setQuickQuery] = useState('');
  const navigate = useNavigate();
  const location = useLocation();
  const sessionUser = groupLensService.getSessionProfile();
  const savedPrefs = groupLensService.getSavedPreferences();

  const displayName =
    sessionUser?.fullName ||
    (typeof savedPrefs?.displayName === 'string' && savedPrefs.displayName.trim()
      ? savedPrefs.displayName.trim()
      : 'Ananya Sharma');
  const displayEmail =
    sessionUser?.email ||
    (typeof savedPrefs?.email === 'string' && savedPrefs.email.trim()
      ? savedPrefs.email.trim()
      : 'ananya@grouplens.demo');
  const initials = displayName
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('');

  const handleQuickSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = quickQuery.trim();
    if (!trimmed) {
      navigate('/discover');
      return;
    }
    navigate(`/discover?q=${encodeURIComponent(trimmed)}`);
  };

  const handleSignOut = () => {
    groupLensService.clearSessionProfile();
    navigate('/signin');
  };

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-white border-r border-[#DCEBFF] px-4 py-5">
      <div className="space-y-6">
        <div className="flex items-center justify-between px-2">
          <Link
            to="/"
            className="flex items-center gap-2.5 text-lg font-extrabold tracking-tight text-[#123B75] whitespace-nowrap shrink-0"
          >
            <BrandMark size={30} />
            <span>GroupLens</span>
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close navigation menu"
            className="lg:hidden inline-flex h-10 w-10 items-center justify-center rounded-lg text-[#52647B] hover:bg-[#F4F8FF]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav aria-label="Workspace navigation" className="space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) => {
                  const active =
                    isActive ||
                    (item.to === '/groups' &&
                      location.pathname.startsWith('/groups/'));
                  return `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-[#2675E8] text-white'
                      : 'text-[#52647B] hover:bg-[#F4F8FF] hover:text-[#123B75]'
                  }`;
                }}
              >
                <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>
      </div>

      <div className="space-y-3 border-t border-[#DCEBFF] pt-4">
        <div className="flex items-center gap-3 px-2">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#DCEBFF] text-xs font-bold text-[#123B75]">
            {initials || 'GL'}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-[#172B4D] truncate">
              {displayName}
            </p>
            <p className="text-xs text-[#52647B] truncate">{displayEmail}</p>
          </div>
        </div>
        <div className="flex items-center gap-2 px-2">
          <Link
            to="/signin"
            onClick={() => setSidebarOpen(false)}
            className="flex-1 text-center rounded-lg border border-[#DCEBFF] px-3 py-1.5 text-xs font-semibold text-[#123B75] hover:bg-[#F4F8FF] transition-colors whitespace-nowrap"
          >
            Switch Account
          </Link>
          <button
            type="button"
            onClick={handleSignOut}
            aria-label="Sign out of preview session"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#DCEBFF] text-[#52647B] hover:bg-[#F4F8FF] hover:text-[#172B4D] transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F4F8FF] text-[#172B4D] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-[260px] shrink-0 sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile / Tablet Slide-over Sidebar */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden flex"
          role="dialog"
          aria-modal="true"
          aria-label="Workspace navigation"
        >
          <div
            className="fixed inset-0 bg-[#123B75]/40"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative z-10 w-[268px] max-w-[85vw] h-full">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content Column */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 h-16 bg-white/95 backdrop-blur-sm border-b border-[#DCEBFF] px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#DCEBFF] text-[#172B4D] hover:bg-[#F4F8FF]"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              {breadcrumb && (
                <p className="text-xs font-medium text-[#52647B] truncate">
                  {breadcrumb}
                </p>
              )}
              <h1 className="text-base sm:text-lg font-bold text-[#172B4D] truncate">
                {title}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <form
              onSubmit={handleQuickSearch}
              className="hidden md:flex items-center relative"
            >
              <Search
                className="w-4 h-4 text-[#52647B] absolute left-3 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={quickQuery}
                onChange={(e) => setQuickQuery(e.target.value)}
                placeholder="Quick search files..."
                aria-label="Quick search shared files"
                className="w-56 lg:w-64 rounded-xl border border-[#DCEBFF] bg-[#F4F8FF] pl-9 pr-3 py-2 text-sm text-[#172B4D] placeholder:text-[#52647B] focus:bg-white focus:border-[#2675E8] focus:outline-none transition-colors"
              />
            </form>
            {headerAction ?? (
              <Link
                to="/import"
                className="inline-flex items-center gap-2 rounded-xl bg-[#2675E8] px-4 py-2 text-xs sm:text-sm font-semibold text-white hover:bg-[#123B75] transition-colors whitespace-nowrap shrink-0"
              >
                <UploadCloud className="w-4 h-4" aria-hidden="true" />
                <span>Import Export</span>
              </Link>
            )}
          </div>
        </header>

        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 lg:py-8 max-w-[1440px] w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
};
