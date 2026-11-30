import { useState } from 'react';
import { CheckCircle2, Save, UserCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useApp } from '../context/AppContext';
import { updateUserProfile } from '../services/firestore';
import { LANGUAGE_OPTIONS } from '../utils/language';
import type { SupportedLanguage } from '../types';

export function Profile() {
  const { user, profile, refreshProfile } = useAuth();
  const { setLanguage } = useApp();

  const [name, setName] = useState(profile?.name || user?.displayName || '');
  const [preferredLanguage, setPreferredLanguage] = useState<SupportedLanguage>(
    profile?.preferredLanguage || 'en'
  );
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  if (!user) return null;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSavedNotice(null);
    setError(null);
    try {
      await updateUserProfile(user.uid, {
        name: name.trim() || 'SakhiSetu User',
        preferredLanguage,
      });
      await setLanguage(preferredLanguage);
      await refreshProfile();
      setSavedNotice('Profile updated in Cloud Firestore.');
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Could not save profile updates.'
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="font-display flex items-center gap-2 text-2xl font-bold text-slate-950">
          <UserCircle className="h-6 w-6 text-purple-700" aria-hidden="true" />
          User Profile
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Manage your personal display name and default language preference.
        </p>
      </div>

      <div className="rounded-3xl border border-purple-100 bg-white p-6 shadow-xs">
        <dl className="grid gap-3 rounded-2xl bg-purple-50/60 p-4 text-xs sm:grid-cols-2">
          <div>
            <dt className="font-semibold text-purple-900">Firebase UID</dt>
            <dd className="mt-0.5 truncate font-mono text-slate-700">{user.uid}</dd>
          </div>
          <div>
            <dt className="font-semibold text-purple-900">Email</dt>
            <dd className="mt-0.5 truncate text-slate-700">{user.email || '—'}</dd>
          </div>
        </dl>

        <form onSubmit={handleSave} className="mt-6 space-y-4">
          <div>
            <label htmlFor="profile-name" className="block text-sm font-semibold text-slate-800">
              Full name
            </label>
            <input
              id="profile-name"
              type="text"
              required
              maxLength={80}
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1.5 min-h-[44px] w-full rounded-xl border border-slate-300 px-3.5 text-sm text-slate-900"
            />
          </div>

          <div>
            <label htmlFor="profile-lang" className="block text-sm font-semibold text-slate-800">
              Default language
            </label>
            <select
              id="profile-lang"
              value={preferredLanguage}
              onChange={(e) => setPreferredLanguage(e.target.value as SupportedLanguage)}
              className="mt-1.5 min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3.5 text-sm text-slate-900"
            >
              {Object.values(LANGUAGE_OPTIONS).map((opt) => (
                <option key={opt.code} value={opt.code}>
                  {opt.label} — {opt.nativeLabel}
                </option>
              ))}
            </select>
          </div>

          {savedNotice && (
            <div
              role="status"
              className="flex items-center gap-2 rounded-xl bg-teal-50 p-3 text-xs font-semibold text-teal-900"
            >
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              {savedNotice}
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="rounded-xl bg-rose-50 p-3 text-xs font-semibold text-rose-900"
            >
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={saving}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-purple-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-purple-800 disabled:opacity-60"
          >
            <Save className="h-4 w-4" aria-hidden="true" />
            {saving ? 'Saving...' : 'Save Profile'}
          </button>
        </form>
      </div>
    </div>
  );
}
