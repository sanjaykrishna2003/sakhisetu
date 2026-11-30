import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, History as HistoryIcon, Trash2, MessageSquarePlus } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useApp } from '../context/AppContext';
import { deleteConversation } from '../services/firestore';
import { getLanguageOption } from '../utils/language';

export function History() {
  const { user } = useAuth();
  const { conversations, refreshConversations } = useApp();
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleDelete = async (conversationId: string) => {
    if (!user) return;
    setDeletingId(conversationId);
    setError(null);
    try {
      await deleteConversation(user.uid, conversationId);
      await refreshConversations();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to delete conversation.'
      );
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display flex items-center gap-2 text-2xl font-bold text-slate-950">
            <HistoryIcon className="h-6 w-6 text-purple-700" aria-hidden="true" />
            Conversation History
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Review or delete your private AI conversations stored in Cloud Firestore.
          </p>
        </div>

        <Link
          to="/assistant"
          className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-purple-700 px-4 py-2 text-xs font-semibold text-white hover:bg-purple-800"
        >
          <MessageSquarePlus className="h-4 w-4" aria-hidden="true" />
          New Conversation
        </Link>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-900"
        >
          {error}
        </div>
      )}

      {conversations.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-purple-200 bg-white p-10 text-center">
          <p className="text-sm font-semibold text-slate-800">
            No saved conversations yet
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Start asking questions in the Voice AI Assistant to build your history.
          </p>
        </div>
      ) : (
        <ul className="space-y-3">
          {conversations.map((conv) => (
            <li
              key={conv.conversationId}
              className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-purple-100 bg-white p-4 shadow-xs"
            >
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-bold text-slate-900">{conv.title}</p>
                <p className="mt-1 text-xs text-slate-500">
                  {getLanguageOption(conv.language).label} • Updated{' '}
                  {new Date(conv.updatedAt).toLocaleString()}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <Link
                  to={`/assistant?conversationId=${conv.conversationId}`}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-purple-50 px-3.5 py-2 text-xs font-semibold text-purple-900 hover:bg-purple-100"
                >
                  Open
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>

                <button
                  type="button"
                  disabled={deletingId === conv.conversationId}
                  onClick={() => void handleDelete(conv.conversationId)}
                  aria-label={`Delete conversation ${conv.title}`}
                  className="inline-flex min-h-[38px] items-center gap-1 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700 disabled:opacity-50"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
