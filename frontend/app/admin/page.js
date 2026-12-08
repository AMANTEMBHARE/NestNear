'use client';

import { useEffect, useState } from 'react';
import Protected from '../../components/Protected';
import DashboardShell from '../../components/DashboardShell';
import { api } from '../../lib/api';

const links = [
  { href: '/admin', label: 'Overview' },
  { href: '/admin/users', label: 'Users' },
  { href: '/admin/listings', label: 'Listings' },
  { href: '/admin/bookings', label: 'Bookings' },
  { href: '/admin/reviews', label: 'Reviews' },
];

export default function AdminHome() {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    api('/admin/stats').then((r) => setStats(r.data)).catch(() => {});
  }, []);

  return (
    <Protected roles={['admin']}>
      <DashboardShell title="Admin control room" links={links}>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {stats &&
            Object.entries(stats).map(([k, v]) => (
              <div key={k} className="card p-4">
                <p className="text-xs uppercase tracking-wide text-ink/50">{k}</p>
                <p className="font-display text-3xl">{v}</p>
              </div>
            ))}
        </div>
      </DashboardShell>
    </Protected>
  );
}
