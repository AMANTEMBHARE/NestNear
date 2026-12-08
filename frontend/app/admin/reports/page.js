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

export default function AdminReportsPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('open');
  const toast = useToast();

  function load() {
    setLoading(true);
    const url = filter === 'all' ? '/admin/reports' : `/admin/reports?status=${filter}`;
    api(url)
      .then((r) => setItems(r.data || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    load();
  }, [filter]);

  async function resolve(id, status, adminNote = '') {
    try {
      await api(`/admin/reports/${id}`, { method: 'PATCH', body: { status, adminNote } });
      toast.push(`Report ${status}`);
      load();
    } catch (err) {
      toast.push(err.message, 'error');
    }
  }

  function getStatusBadge(status) {
    const styles = {
      open: 'bg-yellow-100 text-yellow-700',
      resolved: 'bg-green-100 text-green-700',
      dismissed: 'bg-gray-100 text-gray-700',
    };
    return (
      <span className={`px-2 py-0.5 text-xs font-medium rounded ${styles[status] || styles.open}`}>
        {status}
      </span>
    );
  }

  function getTargetTypeBadge(type) {
    const styles = {
      listing: 'bg-blue-100 text-blue-700',
      review: 'bg-purple-100 text-purple-700',
      user: 'bg-orange-100 text-orange-700',
    };
    return (
      <span className={`px-2 py-0.5 text-xs font-medium rounded ${styles[type] || 'bg-gray-100 text-gray-700'}`}>
        {type}
      </span>
    );
  }

  if (loading) {
    return (
      <Protected roles={['admin']}>
        <DashboardShell title="Reports" links={links}>
          <div className="text-center py-8 text-ink/60">Loading reports...</div>
        </DashboardShell>
      </Protected>
    );
  }

  return (
    <Protected roles={['admin']}>
      <DashboardShell title="Reports" links={links}>
        <div className="mb-4 flex gap-2">
          <button
            type="button"
            className={`btn-${filter === 'open' ? 'primary' : 'secondary'}`}
            onClick={() => setFilter('open')}
          >
            Open
          </button>
          <button
            type="button"
            className={`btn-${filter === 'resolved' ? 'primary' : 'secondary'}`}
            onClick={() => setFilter('resolved')}
          >
            Resolved
          </button>
          <button
            type="button"
            className={`btn-${filter === 'dismissed' ? 'primary' : 'secondary'}`}
            onClick={() => setFilter('dismissed')}
          >
            Dismissed
          </button>
          <button
            type="button"
            className={`btn-${filter === 'all' ? 'primary' : 'secondary'}`}
            onClick={() => setFilter('all')}
          >
            All
          </button>
        </div>

        {items.length === 0 ? (
          <div className="text-center py-8 text-ink/60">
            No {filter !== 'all' ? filter : ''} reports found
          </div>
        ) : (
          <div className="space-y-3">
            {items.map((report) => (
              <div key={report._id} className="card p-4">
                <div className="flex flex-wrap items-start justify-between gap-3 mb-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-2">
                      {getStatusBadge(report.status)}
                      {getTargetTypeBadge(report.targetType)}
                    </div>
                    <p className="font-semibold text-ink mb-1">
                      {report.reason}
                    </p>
                    <p className="text-sm text-ink/60 mb-1">
                      Reported by: <span className="font-medium">{report.reporter?.name || 'Unknown'}</span> ({report.reporter?.email || 'N/A'})
                    </p>
                    <p className="text-sm text-ink/60 mb-1">
                      Target: {report.targetType} (ID: {report.targetId})
                    </p>
                    <p className="text-xs text-ink/50">{formatDate(report.createdAt)}</p>
                  </div>
                  {report.status === 'open' && (
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        className="btn-primary"
                        onClick={() => {
                          const note = prompt('Admin note (optional):');
                          if (note !== null) resolve(report._id, 'resolved', note);
                        }}
                      >
                        Resolve
                      </button>
                      <button
                        type="button"
                        className="btn-secondary"
                        onClick={() => {
                          const note = prompt('Admin note (optional):');
                          if (note !== null) resolve(report._id, 'dismissed', note);
                        }}
                      >
                        Dismiss
                      </button>
                    </div>
                  )}
                </div>
                {report.details && (
                  <div className="mt-3 p-3 bg-sand/20 rounded">
                    <p className="text-sm text-ink/80">
                      <span className="font-semibold">Details:</span> {report.details}
                    </p>
                  </div>
                )}
                {report.adminNote && (
                  <div className="mt-3 p-3 bg-forest/10 rounded">
                    <p className="text-sm text-ink/80">
                      <span className="font-semibold">Admin Note:</span> {report.adminNote}
                    </p>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </DashboardShell>
    </Protected>
  );
}
