'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import Protected from '../../components/Protected';
import DashboardShell from '../../components/DashboardShell';
import { api } from '../../lib/api';
import { formatInr } from '../../lib/format';

const links = [
  { href: '/dashboard', label: 'Overview' },
  { href: '/bookings', label: 'Bookings' },
  { href: '/favorites', label: 'Favorites' },
  { href: '/settings', label: 'Settings' },
];

export default function StudentDashboard() {
  const [bookings, setBookings] = useState([]);
  const [notes, setNotes] = useState([]);

  useEffect(() => {
    api('/student/bookings?limit=5').then((r) => setBookings(r.data || [])).catch(() => {});
    api('/notifications?limit=5').then((r) => setNotes(r.data || [])).catch(() => {});
  }, []);

  return (
    <Protected roles={['student']}>
      <DashboardShell title="Student home" links={links}>
        <div className="grid gap-4 md:grid-cols-2">
          <div className="card p-5">
            <h2 className="font-semibold">Recent requests</h2>
            <ul className="mt-3 space-y-2 text-sm">
              {bookings.map((b) => (
                <li key={b._id} className="flex justify-between gap-3">
                  <Link href={`/bookings/${b._id}`} className="hover:underline">
                    {b.listing?.title}
                  </Link>
                  <span className="capitalize text-ink/60">{b.status}</span>
                </li>
              ))}
              {!bookings.length && <li className="text-ink/60">No requests yet.</li>}
            </ul>
          </div>
          <div className="card p-5">
            <h2 className="font-semibold">Notifications</h2>
            <ul className="mt-3 space-y-2 text-sm">
              {notes.map((n) => (
                <li key={n._id}>
                  <p className="font-medium">{n.title}</p>
                  <p className="text-ink/60">{n.body}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <Link href="/listings" className="btn-primary mt-6">
          Browse stays from {formatInr(0).replace('0', '') ? 'listings' : 'listings'}
        </Link>
      </DashboardShell>
    </Protected>
  );
}
