'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { Heart, MapPin, Star } from 'lucide-react';
import ListingCard from '../../../components/ListingCard';
import { PageSpinner } from '../../../components/Skeleton';
import { amenityLabel, formatInr, propertyLabel } from '../../../lib/format';
import { api } from '../../../lib/api';
import { useAuth } from '../../../context/AuthContext';
import { useToast } from '../../../context/ToastContext';

export default function ListingDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const toast = useToast();
  const router = useRouter();
  const [listing, setListing] = useState(null);
  const [related, setRelated] = useState([]);
  const [error, setError] = useState('');
  const [form, setForm] = useState({ type: 'visit', visitDate: '', moveInDate: '', message: '' });
  const [photo, setPhoto] = useState(0);

  useEffect(() => {
    Promise.all([api(`/listings/${id}`), api(`/listings/${id}/related`)])
      .then(([a, b]) => {
        setListing(a.data);
        setRelated(b.data || []);
      })
      .catch((err) => setError(err.message));
  }, [id]);

  if (error) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <h1 className="font-display text-3xl">Listing unavailable</h1>
        <p className="mt-2 text-ink/70">{error}</p>
        <Link href="/listings" className="btn-primary mt-6">
          Back to search
        </Link>
      </div>
    );
  }
  if (!listing) return <PageSpinner />;

  const photos = listing.photos?.length ? listing.photos : ['https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=1400&q=80'];

  async function toggleFavorite() {
    if (!user) return router.push('/login');
    try {
      if (listing.favorited) {
        await api(`/student/favorites/${listing._id}`, { method: 'DELETE' });
        setListing({ ...listing, favorited: false });
        toast.push('Removed from favorites');
      } else {
        await api('/student/favorites', { method: 'POST', body: { listingId: listing._id } });
        setListing({ ...listing, favorited: true });
        toast.push('Saved to favorites');
      }
    } catch (err) {
      toast.push(err.message, 'error');
    }
  }

  async function submitRequest(e) {
    e.preventDefault();
    if (!user) return router.push('/login');
    try {
      await api('/student/bookings', {
        method: 'POST',
        body: {
          listingId: listing._id,
          type: form.type,
          visitDate: form.type === 'visit' ? form.visitDate : undefined,
          moveInDate: form.type === 'stay' ? form.moveInDate : undefined,
          message: form.message,
        },
      });
      toast.push('Request sent to the provider');
      router.push('/bookings');
    } catch (err) {
      toast.push(err.message, 'error');
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="grid gap-8 lg:grid-cols-[1.4fr_0.8fr]">
        <div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={photos[photo]} alt="" className="h-[380px] w-full rounded-2xl object-cover" />
          <div className="mt-3 flex gap-2 overflow-x-auto">
            {photos.map((p, i) => (
              <button key={p + i} type="button" onClick={() => setPhoto(i)} className={`h-16 w-24 overflow-hidden rounded-lg ${i === photo ? 'ring-2 ring-forest-600' : ''}`}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={p} alt="" className="h-full w-full object-cover" />
              </button>
            ))}
          </div>
          <div className="mt-6 flex items-start justify-between gap-4">
            <div>
              <p className="text-sm font-semibold text-forest-700">{propertyLabel(listing.propertyType)}</p>
              <h1 className="font-display text-3xl">{listing.title}</h1>
              <p className="mt-1 flex items-center gap-1 text-ink/70">
                <MapPin size={16} /> {listing.address}, {listing.locality}, {listing.city}
              </p>
            </div>
            <button type="button" onClick={toggleFavorite} className="btn-secondary" aria-label="Favorite">
              <Heart className={listing.favorited ? 'fill-red-500 text-red-500' : ''} size={18} />
            </button>
          </div>
          <p className="mt-5 whitespace-pre-line text-ink/80">{listing.description}</p>
          <h2 className="mt-8 font-semibold">Amenities</h2>
          <div className="mt-2 flex flex-wrap gap-2">
            {(listing.amenities || []).map((a) => (
              <span key={a} className="rounded-full bg-forest-50 px-3 py-1 text-sm">
                {amenityLabel(a)}
              </span>
            ))}
          </div>
          <h2 className="mt-8 font-semibold">Reviews</h2>
          <div className="mt-3 space-y-3">
            {(listing.reviews || []).length === 0 && <p className="text-sm text-ink/60">No reviews yet.</p>}
            {(listing.reviews || []).map((r) => (
              <div key={r._id} className="card p-4">
                <p className="flex items-center gap-2 text-sm font-medium">
                  {r.student?.name} <Star size={14} className="fill-clay-500 text-clay-500" /> {r.rating}
                </p>
                <p className="mt-1 text-sm text-ink/70">{r.comment}</p>
              </div>
            ))}
          </div>
        </div>
        <aside className="card h-fit p-5">
          <p className="text-sm text-ink/60">Monthly rent</p>
          <p className="font-display text-4xl text-forest-700">{formatInr(listing.rentInr)}</p>
          <p className="mt-1 text-sm">Deposit {formatInr(listing.depositInr)} · {listing.occupancy?.availableBeds} beds left</p>
          <p className="mt-3 text-sm text-ink/70">
            Listed by {listing.owner?.name || 'Provider'} · {listing.owner?.providerVerificationStatus}
          </p>
          {user?.role === 'student' ? (
            <form onSubmit={submitRequest} className="mt-5 space-y-3">
              <select className="input" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
                <option value="visit">Request a visit</option>
                <option value="stay">Request a stay</option>
              </select>
              {form.type === 'visit' ? (
                <input className="input" type="date" required value={form.visitDate} onChange={(e) => setForm({ ...form, visitDate: e.target.value })} />
              ) : (
                <input className="input" type="date" required value={form.moveInDate} onChange={(e) => setForm({ ...form, moveInDate: e.target.value })} />
              )}
              <textarea className="input" rows={3} placeholder="Introduce yourself" value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} />
              <button className="btn-primary w-full" type="submit">
                Send request
              </button>
            </form>
          ) : (
            <Link href="/login" className="btn-primary mt-5 w-full">
              Log in as a student to request
            </Link>
          )}
        </aside>
      </div>
      <h2 className="mt-12 font-display text-2xl">Related stays</h2>
      <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {related.map((l) => (
          <ListingCard key={l._id} listing={l} />
        ))}
      </div>
    </div>
  );
}
