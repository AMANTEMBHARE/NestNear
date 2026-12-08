'use client';

import { useEffect, useState } from 'react';
import Protected from '../../../components/Protected';
import DashboardShell from '../../../components/DashboardShell';
import { api } from '../../../lib/api';
import { useToast } from '../../../context/ToastContext';

const links = [
  { href: '/provider', label: 'Overview' },
  { href: '/provider/listings', label: 'Listings' },
  { href: '/provider/listings/new', label: 'New listing' },
  { href: '/provider/bookings', label: 'Requests' },
];

export default function ProviderBookingsPage() {
  const [items, setItems] = useState([]);
  const toast = useToast();

  function load() {
    api('/provider/bookings').then((r) => setItems(r.data || [])).catch(() => {});
  }
  useEffect(() => {
    load();
  }, []);

  async function setStatus(id, status) {
    try {
      await api(`/provider/bookings/${id}`, { method: 'PATCH', body: { status } });
      toast.push(`Marked ${status}`);
      load();
    } catch (err) {
      toast.push(err.message, 'error');
    }
  }

  return (
    <Protected roles={['provider']}>
      <DashboardShell title="Incoming requests" links={links}>
        <div className="space-y-3">
          {items.map((b) => (
            <div key={b._id} className="card p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-semibold">{b.listing?.title}</p>
                  <p className="text-sm text-ink/70">
                    {b.student?.name} · {b.type} · {b.status}
                  </p>
                  <p className="text-sm">{b.message}</p>
                </div>
                {b.status === 'pending' && (
                  <div className="flex gap-2">
                    <button type="button" className="btn-primary" onClick={() => setStatus(b._id, 'accepted')}>
                      Accept
                    </button>
                    <button type="button" className="btn-danger" onClick={() => setStatus(b._id, 'rejected')}>
                      Reject
                    </button>
                  </div>
                )}
                {b.status === 'accepted' && (
                  <button type="button" className="btn-secondary" onClick={() => setStatus(b._id, 'completed')}>
                    Mark completed
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </DashboardShell>
    </Protected>
  );
}
