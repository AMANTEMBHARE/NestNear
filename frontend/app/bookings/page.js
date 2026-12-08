'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import Protected from '../../components/Protected';
import { api } from '../../lib/api';
import { formatInr } from '../../lib/format';
import { useToast } from '../../context/ToastContext';

export default function BookingsPage() {
  const [items, setItems] = useState([]);
  const toast = useToast();

  function load() {
    api('/student/bookings').then((r) => setItems(r.data || [])).catch(() => setItems([]));
  }

  useEffect(() => {
    load();
  }, []);

  async function cancel(id) {
    if (!confirm('Cancel this request?')) return;
    try {
      await api(`/student/bookings/${id}`, { method: 'PATCH', body: { status: 'cancelled' } });
      toast.push('Request cancelled');
      load();
    } catch (err) {
      toast.push(err.message, 'error');
    }
  }

  return (
    <Protected roles={['student']}>
      <div className="mx-auto max-w-6xl px-4 py-8">
        <h1 className="font-display text-3xl">Your requests</h1>
        <div className="mt-6 space-y-3">
          {items.map((b) => (
            <div key={b._id} className="card flex flex-wrap items-center justify-between gap-3 p-4">
              <div>
                <Link href={`/bookings/${b._id}`} className="font-semibold hover:underline">
                  {b.listing?.title}
                </Link>
                <p className="text-sm text-ink/70">
                  {b.type} · {b.listing?.city} · {formatInr((b.listing?.rentPaise || 0) / 100)}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span className="rounded-full bg-sand-100 px-3 py-1 text-sm capitalize">{b.status}</span>
                {b.status === 'pending' && (
                  <button type="button" className="btn-secondary" onClick={() => cancel(b._id)}>
                    Cancel
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </Protected>
  );
}
