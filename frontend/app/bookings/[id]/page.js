'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Protected from '../../../components/Protected';
import { PageSpinner } from '../../../components/Skeleton';
import { api } from '../../../lib/api';
import { useToast } from '../../../context/ToastContext';
import { useAuth } from '../../../context/AuthContext';

export default function BookingDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const toast = useToast();
  const [booking, setBooking] = useState(null);
  const [review, setReview] = useState({ rating: 5, comment: '' });

  useEffect(() => {
    api(`/student/bookings/${id}`).then((r) => setBooking(r.data)).catch(() => {});
  }, [id]);

  if (!booking) {
    return (
      <Protected roles={['student', 'provider', 'admin']}>
        <PageSpinner />
      </Protected>
    );
  }

  const canReview =
    user?.role === 'student' &&
    booking.type === 'stay' &&
    ['accepted', 'completed'].includes(booking.status);

  async function submitReview(e) {
    e.preventDefault();
    try {
      await api('/student/reviews', {
        method: 'POST',
        body: {
          listingId: booking.listing._id || booking.listing,
          bookingId: booking._id,
          rating: Number(review.rating),
          comment: review.comment,
        },
      });
      toast.push('Review published');
    } catch (err) {
      toast.push(err.message, 'error');
    }
  }

  return (
    <Protected roles={['student', 'provider', 'admin']}>
      <div className="mx-auto max-w-2xl px-4 py-10">
        <h1 className="font-display text-3xl">{booking.listing?.title}</h1>
        <div className="card mt-6 space-y-2 p-5 text-sm">
          <p>Status: <strong className="capitalize">{booking.status}</strong></p>
          <p>Type: {booking.type}</p>
          <p>Message: {booking.message || '—'}</p>
          <p>Provider note: {booking.providerNote || '—'}</p>
        </div>
        {canReview && (
          <form onSubmit={submitReview} className="card mt-6 space-y-3 p-5">
            <h2 className="font-semibold">Write a review</h2>
            <p className="text-xs text-ink/60">Allowed after an accepted or completed stay booking.</p>
            <select className="input" value={review.rating} onChange={(e) => setReview({ ...review, rating: e.target.value })}>
              {[1, 2, 3, 4, 5].map((n) => (
                <option key={n} value={n}>
                  {n} stars
                </option>
              ))}
            </select>
            <textarea className="input" required minLength={10} rows={4} value={review.comment} onChange={(e) => setReview({ ...review, comment: e.target.value })} />
            <button className="btn-primary" type="submit">
              Publish review
            </button>
          </form>
        )}
      </div>
    </Protected>
  );
}
