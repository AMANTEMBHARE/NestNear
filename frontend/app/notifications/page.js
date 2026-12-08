'use client';

import { useEffect, useState, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Protected from '../../components/Protected';
import Pagination from '../../components/Pagination';
import { api } from '../../lib/api';
import { useToast } from '../../context/ToastContext';
import { formatDate } from '../../lib/format';

function NotificationsContent() {
  const [items, setItems] = useState([]);
  const [meta, setMeta] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const toast = useToast();
  const searchParams = useSearchParams();
  const page = searchParams.get('page') || '1';

  function load() {
    setLoading(true);
    const url = filter === 'unread' 
      ? `/notifications?unread=true&page=${page}&limit=20`
      : `/notifications?page=${page}&limit=20`;
    api(url)
      .then((r) => {
        setItems(r.data || []);
        setMeta(r.meta || null);
      })
      .catch(() => {
        setItems([]);
        setMeta(null);
      })
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    load();
  }, [page, filter]);

  async function mark(id) {
    await api(`/notifications/${id}/read`, { method: 'PATCH' });
    load();
  }

  async function markAll() {
    await api('/notifications/read-all', { method: 'PATCH' });
    toast.push('All caught up');
    load();
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-display text-3xl">Notifications</h1>
        <button type="button" className="btn-secondary" onClick={markAll}>
          Mark all read
        </button>
      </div>

      <div className="mb-4 flex gap-2">
        <button
          type="button"
          className={`btn-${filter === 'all' ? 'primary' : 'secondary'}`}
          onClick={() => setFilter('all')}
        >
          All {meta?.unreadCount > 0 && `(${meta.unreadCount})`}
        </button>
        <button
          type="button"
          className={`btn-${filter === 'unread' ? 'primary' : 'secondary'}`}
          onClick={() => setFilter('unread')}
        >
          Unread
        </button>
      </div>

      {loading ? (
        <div className="text-center py-8 text-ink/60">Loading notifications...</div>
      ) : items.length === 0 ? (
        <div className="text-center py-8 text-ink/60">
          {filter === 'unread' ? 'No unread notifications' : 'No notifications yet'}
        </div>
      ) : (
        <>
          <div className="space-y-3">
            {items.map((n) => (
              <button
                key={n._id}
                type="button"
                onClick={() => !n.readAt && mark(n._id)}
                className={`card w-full p-4 text-left transition-opacity hover:shadow-md ${
                  n.readAt ? 'opacity-60' : 'border-l-4 border-forest'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-ink">{n.title}</p>
                    <p className="text-sm text-ink/70 mt-1">{n.body}</p>
                    <p className="text-xs text-ink/50 mt-2">{formatDate(n.createdAt)}</p>
                  </div>
                  {!n.readAt && (
                    <span className="w-2 h-2 bg-forest rounded-full flex-shrink-0 mt-2"></span>
                  )}
                </div>
              </button>
            ))}
          </div>
          {meta && meta.totalPages > 1 && (
            <div className="mt-8">
              <Pagination meta={meta} />
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default function NotificationsPage() {
  return (
    <Protected>
      <Suspense fallback={<div>Loading...</div>}>
        <NotificationsContent />
      </Suspense>
    </Protected>
  );
}
