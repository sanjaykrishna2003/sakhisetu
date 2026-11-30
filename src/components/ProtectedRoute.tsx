import { Navigate, useLocation } from 'react-router-dom';
import { Loader2, Lock } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';

interface ProtectedRouteProps {
  children: ReactNode;
  allowDemo?: boolean;
}

export function ProtectedRoute({ children, allowDemo = true }: ProtectedRouteProps) {
  const { user, authLoading, isDemoMode } = useAuth();
  const location = useLocation();

  if (authLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#faf8fd]">
        <div className="flex flex-col items-center gap-3 text-purple-900">
          <Loader2 className="h-8 w-8 animate-spin text-purple-700" aria-hidden="true" />
          <p className="text-sm font-medium">Loading SakhiSetu workspace...</p>
        </div>
      </div>
    );
  }

  if (!user && !(allowDemo && isDemoMode)) {
    if (!allowDemo && isDemoMode) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-[#faf8fd] p-6">
          <div className="max-w-md rounded-2xl border border-purple-100 bg-white p-8 text-center shadow-sm">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-purple-100 text-purple-700">
              <Lock className="h-6 w-6" aria-hidden="true" />
            </div>
            <h1 className="text-xl font-bold text-slate-900">Sign in required</h1>
            <p className="mt-2 text-sm text-slate-600">
              You are currently in Limited Demo Mode. Create an account or sign in to save and
              manage personal history, saved schemes, and profile settings.
            </p>
            <div className="mt-6 flex justify-center gap-3">
              <Link
                to="/login"
                state={{ from: location.pathname }}
                className="rounded-xl bg-purple-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-purple-800"
              >
                Sign In
              </Link>
              <Link
                to="/dashboard"
                className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                Back to Overview
              </Link>
            </div>
          </div>
        </div>
      );
    }

    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  return <>{children}</>;
}
