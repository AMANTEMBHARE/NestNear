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

export default function AdminUsersPage() {
  const [items, setItems] = useState([]);
  const toast = useToast();

  function load() {
    api('/admin/users').then((r) => setItems(r.data || [])).catch(() => {});
  }
  useEffect(() => {
    load();
  }, []);

  async function toggle(id, isActive) {
    try {
      await api(`/admin/users/${id}/active`, { method: 'PATCH', body: { isActive } });
      load();
    } catch (err) {
      toast.push(err.message, 'error');
    }
  }

  async function verify(id, status) {
    try {
      await api(`/admin/providers/${id}/verify`, { method: 'PATCH', body: { status } });
      toast.push(`Provider ${status}`);
      load();
    } catch (err) {
      toast.push(err.message, 'error');
    }
  }

  return (
    <Protected roles={['admin']}>
      <DashboardShell title="Users & providers" links={links}>
        <div className="space-y-2">
          {items.map((u) => (
            <div key={u._id} className="card flex flex-wrap items-center justify-between gap-3 p-4 text-sm">
              <div>
                <p className="font-semibold">
                  {u.name} <span className="font-normal text-ink/60">({u.role})</span>
                </p>
                <p className="text-ink/60">{u.email} · {u.isActive ? 'active' : 'disabled'} · {u.providerVerificationStatus}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button type="button" className="btn-secondary" onClick={() => toggle(u._id, !u.isActive)}>
                  {u.isActive ? 'Deactivate' : 'Activate'}
                </button>
                {u.role === 'provider' && (
                  <>
                    <button type="button" className="btn-primary" onClick={() => verify(u._id, 'verified')}>
                      Verify
                    </button>
                    <button type="button" className="btn-danger" onClick={() => verify(u._id, 'rejected')}>
                      Reject
                    </button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      </DashboardShell>
    </Protected>
  );
}
