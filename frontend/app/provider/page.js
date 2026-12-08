'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import Protected from '../../components/Protected';
import DashboardShell from '../../components/DashboardShell';
import { api } from '../../lib/api';

const links = [
  { href: '/provider', label: 'Overview' },
  { href: '/provider/listings', label: 'Listings' },
  { href: '/provider/listings/new', label: 'New listing' },
  { href: '/provider/bookings', label: 'Requests' },
];

export default function ProviderHome() {
  const [listings, setListings] = useState([]);
  const [bookings, setBookings] = useState([]);

  useEffect(() => {
    api('/provider/listings').then((r) => setListings(r.data || [])).catch(() => {});
    api('/provider/bookings').then((r) => setBookings(r.data || [])).catch(() => {});
  }, []);

  return (
    <Protected roles={['provider']}>
      <DashboardShell title="Provider dashboard" links={links}>
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="card p-4">
            <p className="text-sm text-ink/60">Listings</p>
            <p className="font-display text-3xl">{listings.length}</p>
          </div>
          <div className="card p-4">
            <p className="text-sm text-ink/60">Open requests</p>
            <p className="font-display text-3xl">{bookings.filter((b) => b.status === 'pending').length}</p>
          </div>
          <div className="card p-4">
            <p className="text-sm text-ink/60">Accepted</p>
            <p className="font-display text-3xl">{bookings.filter((b) => b.status === 'accepted').length}</p>
          </div>
        </div>
        <Link href="/provider/listings/new" className="btn-primary mt-6">
          Add a stay
        </Link>
      </DashboardShell>
    </Protected>
  );
}
