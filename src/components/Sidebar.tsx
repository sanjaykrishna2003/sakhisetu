import { NavLink, Link } from 'react-router-dom';
import {
  LayoutDashboard,
  Mic,
  Landmark,
  ClipboardCheck,
  Sparkles,
  FileText,
  History,
  Bookmark,
  Settings,
  UserCircle,
  X,
  ShieldCheck,
} from 'lucide-react';
import { useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { useApp } from '../context/AppContext';

export const NAV_ITEMS = [
  { to: '/dashboard', label: 'Overview', icon: LayoutDashboard },
  { to: '/assistant', label: 'AI Assistant', icon: Mic },
  { to: '/schemes', label: 'Explore Schemes', icon: Landmark },
  { to: '/eligibility', label: 'Eligibility Checker', icon: ClipboardCheck },
  { to: '/opportunities', label: 'Opportunities', icon: Sparkles },
  { to: '/documents', label: 'Document Assistant', icon: FileText },
  { to: '/history', label: 'Conversation History', icon: History },
  { to: '/saved', label: 'Saved Items', icon: Bookmark },
  { to: '/settings', label: 'Settings', icon: Settings },
];

interface SidebarProps {
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export function Sidebar({ mobileOpen, onCloseMobile }: SidebarProps) {
  const { user, profile, isDemoMode } = useAuth();
  const { remoteConfig, appCheckStatus } = useApp();
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (mobileOpen && !dialog.open) {
      dialog.showModal();
    } else if (!mobileOpen && dialog.open) {
      dialog.close();
    }
  }, [mobileOpen]);

  const navContent = (isMobile: boolean) => (
    <div className="flex h-full flex-col justify-between bg-white px-4 py-5">
      <div>
        <div className="flex items-center justify-between px-2 pb-6">
          <Link
            to="/dashboard"
            onClick={isMobile ? onCloseMobile : undefined}
            className="flex items-center gap-2.5"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-purple-700 to-teal-600 text-white shadow-sm">
              <Sparkles className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <span className="font-display block text-lg font-bold tracking-tight text-purple-950">
                {remoteConfig.assistantName}
              </span>
              <span className="block text-[11px] font-medium text-teal-700">
                Women&apos;s Voice AI Bridge
              </span>
            </div>
          </Link>
          {isMobile && (
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Close navigation menu"
              className="rounded-lg p-2 text-slate-500 hover:bg-purple-50 hover:text-purple-900"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          )}
        </div>

        <nav aria-label={isMobile ? 'Mobile Primary' : 'Primary'}>
          <ul className="space-y-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <li key={item.to}>
                  <NavLink
                    to={item.to}
                    onClick={isMobile ? onCloseMobile : undefined}
                    className={({ isActive }) =>
                      `flex min-h-[44px] items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                        isActive
                          ? 'bg-purple-50 text-purple-900 ring-1 ring-purple-200'
                          : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                      }`
                    }
                  >
                    {({ isActive }) => (
                      <>
                        <Icon
                          className={`h-4 w-4 shrink-0 ${
                            isActive ? 'text-purple-700' : 'text-slate-400'
                          }`}
                          aria-hidden="true"
                        />
                        <span>{item.label}</span>
                      </>
                    )}
                  </NavLink>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>

      <div className="space-y-3 border-t border-purple-100 pt-4">
        <div className="rounded-xl bg-purple-50/70 p-3 text-xs text-slate-700">
          <div className="flex items-center gap-1.5 font-semibold text-purple-900">
            <ShieldCheck className="h-3.5 w-3.5 text-teal-600" aria-hidden="true" />
            <span>Security &amp; Hybrid AI</span>
          </div>
          <p className="mt-1 text-[11px] leading-relaxed text-slate-600">
            {appCheckStatus.initialized
              ? 'App Check active. Prompt ' + remoteConfig.systemPromptVersion
              : 'Firebase AI Logic ready. Configure App Check key in Settings.'}
          </p>
        </div>

        <Link
          to="/profile"
          onClick={isMobile ? onCloseMobile : undefined}
          className="flex min-h-[44px] items-center gap-3 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm transition hover:border-purple-300 hover:bg-purple-50/40"
        >
          <UserCircle className="h-8 w-8 shrink-0 text-purple-700" aria-hidden="true" />
          <div className="min-w-0 flex-1">
            <p className="truncate font-semibold text-slate-900">
              {user ? profile?.name || user.displayName || 'Member' : isDemoMode ? 'Demo Explorer' : 'Guest'}
            </p>
            <p className="truncate text-xs text-slate-500">
              {user ? user.email : 'Sign in to save history'}
            </p>
          </div>
        </Link>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop persistent sidebar */}
      <aside className="hidden w-68 shrink-0 border-r border-purple-100 bg-white lg:block">
        <div className="sticky top-0 h-screen overflow-y-auto">{navContent(false)}</div>
      </aside>

      {/* Mobile accessible modal dialog drawer */}
      <dialog
        ref={dialogRef}
        aria-label="Navigation drawer"
        onCancel={(e) => {
          e.preventDefault();
          onCloseMobile();
        }}
        onClick={(e) => {
          if (e.target === dialogRef.current) onCloseMobile();
        }}
        className="m-0 h-full max-h-none w-72 max-w-[85vw] border-0 bg-white p-0 shadow-2xl backdrop:bg-slate-950/45 lg:hidden"
      >
        {navContent(true)}
      </dialog>
    </>
  );
}
