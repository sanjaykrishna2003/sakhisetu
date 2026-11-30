import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Sparkles, UserPlus } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { mapAuthError } from '../services/auth';
import { LANGUAGE_OPTIONS } from '../utils/language';
import type { SupportedLanguage } from '../types';

export function Register() {
  const { register, loginGoogle } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [preferredLanguage, setPreferredLanguage] = useState<SupportedLanguage>('en');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await register(name, email, password, preferredLanguage);
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setError(mapAuthError(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleSignUp = async () => {
    setError(null);
    setSubmitting(true);
    try {
      await loginGoogle(preferredLanguage);
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setError(mapAuthError(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-purple-50 via-[#faf8fd] to-teal-50/40 px-4 py-12">
      <main className="w-full max-w-md rounded-3xl border border-purple-100 bg-white p-7 shadow-xl shadow-purple-100/50 sm:p-8">
        <Link to="/" className="inline-flex items-center gap-2 text-purple-900">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-purple-700 to-teal-600 text-white">
            <Sparkles className="h-4 w-4" aria-hidden="true" />
          </div>
          <span className="font-display text-lg font-bold">SakhiSetu</span>
        </Link>

        <h1 className="font-display mt-5 text-2xl font-bold text-slate-950">
          Create your SakhiSetu account
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Save your preferred language, conversation history, and bookmarked schemes privately.
        </p>

        {error && (
          <div
            role="alert"
            className="mt-4 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800"
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="register-name"
              className="block text-sm font-semibold text-slate-800"
            >
              Full name
            </label>
            <input
              id="register-name"
              name="name"
              type="text"
              required
              maxLength={80}
              autoComplete="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1.5 min-h-[48px] w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900"
            />
          </div>

          <div>
            <label
              htmlFor="register-email"
              className="block text-sm font-semibold text-slate-800"
            >
              Email address
            </label>
            <span id="register-email-hint" className="mt-0.5 block text-xs text-slate-500">
              Format: you@example.com
            </span>
            <input
              id="register-email"
              name="email"
              type="email"
              required
              autoComplete="email"
              autoCorrect="off"
              autoCapitalize="none"
              spellCheck={false}
              aria-describedby="register-email-hint"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1.5 min-h-[48px] w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900"
            />
          </div>

          <div>
            <div className="flex items-center justify-between">
              <label
                htmlFor="register-password"
                className="block text-sm font-semibold text-slate-800"
              >
                Password
              </label>
              <button
                type="button"
                aria-pressed={showPassword}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                onClick={() => setShowPassword((p) => !p)}
                className="inline-flex items-center gap-1 text-xs font-medium text-purple-700 hover:underline"
              >
                {showPassword ? (
                  <>
                    <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                    Hide
                  </>
                ) : (
                  <>
                    <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                    Show
                  </>
                )}
              </button>
            </div>
            <span id="register-pwd-hint" className="mt-0.5 block text-xs text-slate-500">
              At least 6 characters.
            </span>
            <input
              id="register-password"
              name="password"
              type={showPassword ? 'text' : 'password'}
              required
              minLength={6}
              autoComplete="new-password"
              aria-describedby="register-pwd-hint"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1.5 min-h-[48px] w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900"
            />
          </div>

          <div>
            <label
              htmlFor="register-language"
              className="block text-sm font-semibold text-slate-800"
            >
              Preferred language
            </label>
            <select
              id="register-language"
              name="preferredLanguage"
              value={preferredLanguage}
              onChange={(e) => setPreferredLanguage(e.target.value as SupportedLanguage)}
              className="mt-1.5 min-h-[48px] w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900"
            >
              {Object.values(LANGUAGE_OPTIONS).map((opt) => (
                <option key={opt.code} value={opt.code}>
                  {opt.label} — {opt.nativeLabel}
                </option>
              ))}
            </select>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-purple-700 px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-purple-800 disabled:opacity-60"
          >
            <UserPlus className="h-4 w-4" aria-hidden="true" />
            {submitting ? 'Creating account...' : 'Create Account'}
          </button>
        </form>

        <div className="my-5 flex items-center gap-3 text-xs text-slate-400">
          <div className="h-px flex-1 bg-slate-200" />
          <span>or</span>
          <div className="h-px flex-1 bg-slate-200" />
        </div>

        <button
          type="button"
          disabled={submitting}
          onClick={() => void handleGoogleSignUp()}
          className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50 disabled:opacity-60"
        >
          Continue with Google
        </button>

        <p className="mt-6 text-center text-sm text-slate-600">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-purple-700 hover:underline">
            Sign in
          </Link>
        </p>
      </main>
    </div>
  );
}
