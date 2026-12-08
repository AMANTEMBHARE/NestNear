'use client';

import Link from 'next/link';
import { useEffect, useState, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Protected from '../../../components/Protected';
import DashboardShell from '../../../components/DashboardShell';
import Pagination from '../../../components/Pagination';
import { CardSkeleton } from '../../../components/Skeleton';
import { api } from '../../../lib/api';
import { formatInr } from '../../../lib/format';
import { useToast } from '../../../context/ToastContext';

const links = [
  { href: '/provider', label: 'Overview' },
  { href: '/provider/listings', label: 'Listings' },
  { href: '/provider/listings/new', label: 'New listing' },
  { href: '/provider/bookings', label: 'Requests' },
];

function ListingsContent() {
  const [items, setItems] = useState([]);
  const [meta, setMeta] = useState(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const toast = useToast();
  const searchParams = useSearchParams();
  const page = searchParams.get('page') || '1';

  function load() {
    setLoading(true);
    api(`/provider/listings?page=${page}&limit=12`)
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
  }, [page]);

  async function remove(id) {
    if (!confirm('Delete this listing? Active bookings will block deletion.')) return;
    try {
      await api(`/provider/listings/${id}`, { method: 'DELETE' });
      toast.push('Listing deleted');
      load();
    } catch (err) {
      toast.push(err.message, 'error');
    }
  }

  function getStatusBadge(status) {
    const styles = {
      pending: 'bg-yellow-100 text-yellow-700',
      approved: 'bg-green-100 text-green-700',
      rejected: 'bg-red-100 text-red-700',
      deactivated: 'bg-gray-100 text-gray-700',
    };
    return (
      <span className={`px-2 py-0.5 text-xs font-medium rounded ${styles[status] || 'bg-gray-100 text-gray-700'}`}>
        {status}
      </span>
    );
  }

  // Client-side filtering
  const filteredItems = items.filter((l) => {
    const matchesSearch = !search || l.title.toLowerCase().includes(search.toLowerCase()) || l.city.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === 'all' || l.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <DashboardShell title="Your listings" links={links}>
      <div className="mb-4 space-y-3">
        <input
          type="text"
          placeholder="Search by title or city..."
          className="input w-full"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            className={`btn-${statusFilter === 'all' ? 'primary' : 'secondary'}`}
            onClick={() => setStatusFilter('all')}
          >
            All
          </button>
          <button
            type="button"
            className={`btn-${statusFilter === 'approved' ? 'primary' : 'secondary'}`}
            onClick={() => setStatusFilter('approved')}
          >
            Approved
          </button>
          <button
            type="button"
            className={`btn-${statusFilter === 'pending' ? 'primary' : 'secondary'}`}
            onClick={() => setStatusFilter('pending')}
          >
            Pending
          </button>
          <button
            type="button"
            className={`btn-${statusFilter === 'rejected' ? 'primary' : 'secondary'}`}
            onClick={() => setStatusFilter('rejected')}
          >
            Rejected
          </button>
          <button
            type="button"
            className={`btn-${statusFilter === 'deactivated' ? 'primary' : 'secondary'}`}
            onClick={() => setStatusFilter('deactivated')}
          >
            Deactivated
          </button>
        </div>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[...Array(3)].map((_, i) => (
            <CardSkeleton key={i} />
          ))}
        </div>
      ) : filteredItems.length === 0 ? (
        <div className="text-center py-8 text-ink/60">
          {items.length === 0 ? 'No listings yet' : 'No listings match your filters'}
        </div>
      ) : (
        <>
          <div className="space-y-3">
            {filteredItems.map((l) => (
              <div key={l._id} className="card flex flex-wrap items-center justify-between gap-3 p-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <p className="font-semibold text-ink">{l.title}</p>
                    {getStatusBadge(l.status)}
                  </div>
                  <p className="text-sm text-ink/70">
                    {l.city} · {formatInr(l.rentInr)}/month · {l.propertyType} · {l.occupancy.availableBeds}/{l.occupancy.totalBeds} beds
                  </p>
                </div>
                <div className="flex gap-2">
                  <Link href={`/listings/${l._id}`} className="btn-secondary">
                    View
                  </Link>
                  <Link href={`/provider/listings/${l._id}/edit`} className="btn-secondary">
                    Edit
                  </Link>
                  <button type="button" className="btn-danger" onClick={() => remove(l._id)}>
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
          {meta && meta.totalPages > 1 && !search && statusFilter === 'all' && (
            <div className="mt-6">
              <Pagination meta={meta} />
            </div>
          )}
        </>
      )}
    </DashboardShell>
  );
}

export default function ProviderListingsPage() {
  return (
    <Protected roles={['provider']}>
      <Suspense fallback={<div>Loading...</div>}>
        <ListingsContent />
      </Suspense>
    </Protected>
  );
}
