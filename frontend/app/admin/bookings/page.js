'use client';

import { useEffect, useState } from 'react';
import Protected from '../../../components/Protected';
import DashboardShell from '../../../components/DashboardShell';
import { api } from '../../../lib/api';

const links = [
  { href: '/admin', label: 'Overview' },
  { href: '/admin/users', label: 'Users' },
  { href: '/admin/listings', label: 'Listings' },
  { href: '/admin/bookings', label: 'Bookings' },
  { href: '/admin/reviews', label: 'Reviews' },
];

export default function AdminBookingsPage() {
  const [items, setItems] = useState([]);
  useEffect(() => {
    api('/admin/bookings').then((r) => setItems(r.data || [])).catch(() => {});
  }, []);

  return (
    <Protected roles={['admin']}>
      <DashboardShell title="All bookings" links={links}>
        <div className="space-y-2">
          {items.map((b) => (
            <div key={b._id} className="card p-4 text-sm">
              <p className="font-semibold">{b.listing?.title}</p>
              <p className="text-ink/60">
                {b.student?.name} · {b.type} · {b.status}
              </p>
            </div>
          ))}
        </div>
      </DashboardShell>
    </Protected>
  );
}
