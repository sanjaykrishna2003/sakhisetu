import { useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, Info } from 'lucide-react';
import { Sidebar } from './Sidebar';
import { Navbar } from './Navbar';
import { useAuth } from '../context/AuthContext';
import { isFirebaseConfigured } from '../services/firebase';

export function AppLayout({ children }: { children: ReactNode }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { user, isDemoMode } = useAuth();

  return (
    <div className="flex min-h-screen bg-[#faf8fd] text-slate-900">
      <a href="#main-content" className="skip-link visually-hidden rounded-lg bg-purple-800 px-4 py-2 text-sm font-semibold text-white">
        Skip to main content
      </a>

      <Sidebar mobileOpen={mobileMenuOpen} onCloseMobile={() => setMobileMenuOpen(false)} />

      <div className="flex min-w-0 flex-1 flex-col">
        <Navbar onOpenMobileMenu={() => setMobileMenuOpen(true)} />

        {!isFirebaseConfigured && (
          <div
            role="status"
            className="flex flex-wrap items-center justify-between gap-2 border-b border-amber-200 bg-amber-50 px-4 py-2.5 text-xs text-amber-950 sm:px-6"
          >
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
              <span>
                <strong>Firebase environment keys not yet added:</strong> Copy{' '}
                <code>.env.example</code> to <code>.env.local</code> and add your Firebase Web App
                config to activate live Firebase AI Logic, Auth, Firestore, App Check, and Remote
                Config.
              </span>
            </div>
            <Link to="/settings" className="font-semibold text-amber-900 underline">
              Setup Guide
            </Link>
          </div>
        )}

        {!user && isDemoMode && (
          <div
            role="status"
            className="flex flex-wrap items-center justify-between gap-2 border-b border-purple-200 bg-purple-50/90 px-4 py-2 text-xs text-purple-950 sm:px-6"
          >
            <div className="flex items-center gap-2">
              <Info className="h-4 w-4 shrink-0 text-purple-700" aria-hidden="true" />
              <span>
                <strong>Limited Demo Mode:</strong> You can explore curated schemes and test the
                interface, but personal conversation history and saved schemes require signing in.
              </span>
            </div>
            <div className="flex items-center gap-3">
              <Link to="/register" className="font-semibold text-purple-800 hover:underline">
                Create Free Account
              </Link>
              <Link to="/login" className="font-semibold text-teal-700 hover:underline">
                Sign In
              </Link>
            </div>
          </div>
        )}

        <main id="main-content" className="flex-1 p-4 sm:p-6 lg:p-8" tabIndex={-1}>
          <div className="mx-auto max-w-6xl">{children}</div>
        </main>
      </div>
    </div>
  );
}
