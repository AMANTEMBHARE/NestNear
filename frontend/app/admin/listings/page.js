'use client';

import { useEffect, useState } from 'react';
import Protected from '../../../components/Protected';
import DashboardShell from '../../../components/DashboardShell';
import { api } from '../../../lib/api';
import { useToast } from '../../../context/ToastContext';

const links = [
  { href: '/admin', label: 'Overview' },
  { href: '/admin/users', label: 'Users' },
  { href: '/admin/listings', label: 'Listings' },
  { href: '/admin/bookings', label: 'Bookings' },
  { href: '/admin/reviews', label: 'Reviews' },
];

export default function AdminListingsPage() {
  const [items, setItems] = useState([]);
  const toast = useToast();

  function load() {
    api('/admin/listings').then((r) => setItems(r.data || [])).catch(() => {});
  }
  useEffect(() => {
    load();
  }, []);

  async function moderate(id, status) {
    try {
      await api(`/admin/listings/${id}/moderate`, { method: 'PATCH', body: { status } });
      toast.push(`Listing ${status}`);
      load();
    } catch (err) {
      toast.push(err.message, 'error');
    }
  }

  return (
    <Protected roles={['admin']}>
      <DashboardShell title="Listing moderation" links={links}>
        <div className="space-y-2">
          {items.map((l) => (
            <div key={l._id} className="card flex flex-wrap items-center justify-between gap-3 p-4 text-sm">
              <div>
                <p className="font-semibold">{l.title}</p>
                <p className="text-ink/60">
                  {l.city} · {l.status} · owner {l.owner?.name || l.owner}
                </p>
              </div>
              <div className="flex gap-2">
                <button type="button" className="btn-primary" onClick={() => moderate(l._id, 'approved')}>
                  Approve
                </button>
                <button type="button" className="btn-secondary" onClick={() => moderate(l._id, 'rejected')}>
                  Reject
                </button>
                <button type="button" className="btn-danger" onClick={() => moderate(l._id, 'deactivated')}>
                  Deactivate
                </button>
              </div>
            </div>
          ))}
        </div>
      </DashboardShell>
    </Protected>
  );
}
