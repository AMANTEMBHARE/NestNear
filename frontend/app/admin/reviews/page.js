'use client';

import { useEffect, useState } from 'react';
import Protected from '../../../components/Protected';
import DashboardShell from '../../../components/DashboardShell';
import { api } from '../../../lib/api';
import { useToast } from '../../../context/ToastContext';
import { formatDate } from '../../../lib/format';

const links = [
  { href: '/admin', label: 'Overview' },
  { href: '/admin/users', label: 'Users' },
  { href: '/admin/listings', label: 'Listings' },
  { href: '/admin/bookings', label: 'Bookings' },
  { href: '/admin/reviews', label: 'Reviews' },
];

export default function AdminReviewsPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const toast = useToast();

  function load() {
    setLoading(true);
    api('/admin/reviews')
      .then((r) => setItems(r.data || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    load();
  }, []);

  async function toggleHidden(id, isHidden) {
    try {
      await api(`/admin/reviews/${id}/hide`, { method: 'PATCH', body: { isHidden } });
      toast.push(isHidden ? 'Review hidden' : 'Review unhidden');
      load();
    } catch (err) {
      toast.push(err.message, 'error');
    }
  }

  if (loading) {
    return (
      <Protected roles={['admin']}>
        <DashboardShell title="Reviews" links={links}>
          <div className="text-center py-8 text-ink/60">Loading reviews...</div>
        </DashboardShell>
      </Protected>
    );
  }

  return (
    <Protected roles={['admin']}>
      <DashboardShell title="Reviews" links={links}>
        {items.length === 0 ? (
          <div className="text-center py-8 text-ink/60">No reviews yet</div>
        ) : (
          <div className="space-y-3">
            {items.map((review) => (
              <div key={review._id} className="card p-4">
                <div className="flex flex-wrap items-start justify-between gap-3 mb-3">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <p className="font-semibold text-ink">
                        {review.student?.name || 'Unknown User'}
                      </p>
                      <span className="text-ink/60">·</span>
                      <div className="flex items-center gap-1">
                        <span className="text-clay font-semibold">{review.rating}</span>
                        <span className="text-clay">★</span>
                      </div>
                      {review.isHidden && (
                        <span className="px-2 py-0.5 bg-red-100 text-red-700 text-xs font-medium rounded">
                          Hidden
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-ink/60">
                      For: <span className="font-medium">{review.listing?.title || 'Deleted Listing'}</span>
                    </p>
                    <p className="text-xs text-ink/50 mt-1">{formatDate(review.createdAt)}</p>
                  </div>
                  <button
                    type="button"
                    className={review.isHidden ? 'btn-primary' : 'btn-danger'}
                    onClick={() => toggleHidden(review._id, !review.isHidden)}
                  >
                    {review.isHidden ? 'Unhide' : 'Hide'}
                  </button>
                </div>
                <p className="text-ink/80 text-sm leading-relaxed">{review.comment}</p>
              </div>
            ))}
          </div>
        )}
      </DashboardShell>
    </Protected>
  );
}
