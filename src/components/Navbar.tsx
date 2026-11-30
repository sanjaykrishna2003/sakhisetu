import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Bell, LogOut, Menu, Search, UserCircle, LogIn } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useApp } from '../context/AppContext';
import { LanguageSelector } from './LanguageSelector';

interface NavbarProps {
  onOpenMobileMenu: () => void;
}

export function Navbar({ onOpenMobileMenu }: NavbarProps) {
  const { user, profile, isDemoMode, logout } = useAuth();
  const {
    searchQuery,
    setSearchQuery,
    onDeviceCapability,
    remoteConfigSource,
    appCheckStatus,
  } = useApp();
  const [notifOpen, setNotifOpen] = useState(false);
  const navigate = useNavigate();

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    navigate('/schemes');
  };

  return (
    <header className="sticky top-0 z-30 border-b border-purple-100 bg-white/90 backdrop-blur-md">
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            aria-label="Open navigation menu"
            aria-expanded={false}
            className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl border border-purple-200 text-purple-900 hover:bg-purple-50 lg:hidden"
          >
            <Menu className="h-5 w-5" aria-hidden="true" />
          </button>

          <form role="search" onSubmit={handleSearchSubmit} className="relative flex items-center">
              <label htmlFor="navbar-scheme-search" className="visually-hidden">
                Search government schemes and opportunities
              </label>
              <Search
                className="pointer-events-none absolute left-3 h-4 w-4 text-slate-400"
                aria-hidden="true"
              />
              <input
                id="navbar-scheme-search"
                type="search"
                name="q"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search schemes (MUDRA, SHG, Scholarship)..."
                className="min-h-[40px] w-48 rounded-xl border border-slate-200 bg-slate-50/80 pr-3 pl-9 text-sm text-slate-800 transition focus:border-purple-400 focus:bg-white sm:w-72"
              />
          </form>
        </div>

        <div className="flex items-center gap-2.5 sm:gap-3">
          <LanguageSelector compact />

          <div className="relative">
            <button
              type="button"
              onClick={() => setNotifOpen((prev) => !prev)}
              aria-expanded={notifOpen}
              aria-label="System and notification updates"
              className="relative inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 hover:border-purple-300 hover:text-purple-900"
            >
              <Bell className="h-4 w-4" aria-hidden="true" />
              <span
                className="absolute top-2 right-2 h-2 w-2 rounded-full bg-teal-500"
                aria-hidden="true"
              />
            </button>

            {notifOpen && (
              <div
                role="region"
                aria-label="Notifications"
                className="absolute right-0 mt-2 w-80 rounded-2xl border border-purple-100 bg-white p-4 shadow-xl"
              >
                <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                  <h2 className="text-sm font-bold text-slate-900">Runtime Status</h2>
                  <button
                    type="button"
                    onClick={() => setNotifOpen(false)}
                    className="text-xs font-medium text-purple-700 hover:underline"
                  >
                    Close
                  </button>
                </div>
                <ul className="mt-3 space-y-2.5 text-xs text-slate-600">
                  <li className="rounded-xl bg-purple-50/70 p-2.5">
                    <span className="font-semibold text-purple-950">On-Device AI: </span>
                    {onDeviceCapability?.userAgentSummary ?? 'Checking Chrome Gemini Nano...'}
                  </li>
                  <li className="rounded-xl bg-teal-50/70 p-2.5">
                    <span className="font-semibold text-teal-950">Remote Config: </span>
                    Source is <span className="font-mono">{remoteConfigSource}</span>
                  </li>
                  <li className="rounded-xl bg-slate-50 p-2.5">
                    <span className="font-semibold text-slate-900">App Check: </span>
                    {appCheckStatus.initialized ? 'Active' : 'Setup Pending (see Settings)'}
                  </li>
                </ul>
              </div>
            )}
          </div>

          {user ? (
            <div className="flex items-center gap-2">
              <Link
                to="/profile"
                className="hidden items-center gap-2 rounded-xl border border-purple-100 bg-purple-50/60 px-3 py-1.5 text-sm font-medium text-purple-950 hover:bg-purple-100/70 sm:inline-flex"
              >
                <UserCircle className="h-4 w-4 text-purple-700" aria-hidden="true" />
                <span className="max-w-[120px] truncate">
                  {profile?.name || user.displayName || 'Profile'}
                </span>
              </Link>
              <button
                type="button"
                onClick={() => void logout().then(() => navigate('/'))}
                aria-label="Sign out"
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
                <span className="hidden sm:inline">Logout</span>
              </button>
            </div>
          ) : (
            <Link
              to="/login"
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-purple-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-purple-800"
            >
              <LogIn className="h-4 w-4" aria-hidden="true" />
              <span>{isDemoMode ? 'Sign In to Save' : 'Sign In'}</span>
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
