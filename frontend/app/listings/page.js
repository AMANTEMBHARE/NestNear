'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import ListingCard from '../../components/ListingCard';
import Pagination from '../../components/Pagination';
import EmptyState from '../../components/EmptyState';
import { CardSkeleton } from '../../components/Skeleton';
import { amenityLabel } from '../../lib/format';
import { api } from '../../lib/api';

const AMENITIES = ['wifi', 'meals', 'ac', 'laundry', 'parking', 'gym', 'security', 'study_room'];

export default function ListingsPage() {
  const params = useSearchParams();
  const router = useRouter();
  const [data, setData] = useState([]);
  const [meta, setMeta] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [qDraft, setQDraft] = useState(params.get('q') || '');

  const query = useMemo(() => Object.fromEntries(params.entries()), [params]);

  function setParam(key, value) {
    const next = new URLSearchParams(params.toString());
    if (!value) next.delete(key);
    else next.set(key, value);
    next.set('page', '1');
    router.push(`/listings?${next.toString()}`);
  }

  useEffect(() => {
    const t = setTimeout(() => {
      if (qDraft !== (params.get('q') || '')) setParam('q', qDraft);
    }, 400);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [qDraft]);

  useEffect(() => {
    setLoading(true);
    setError('');
    const qs = params.toString();
    api(`/listings${qs ? `?${qs}` : ''}`)
      .then((res) => {
        setData(res.data || []);
        setMeta(res.meta);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [params]);

  const selectedAmenities = (params.get('amenities') || '').split(',').filter(Boolean);

  function toggleAmenity(a) {
    const set = new Set(selectedAmenities);
    if (set.has(a)) set.delete(a);
    else set.add(a);
    setParam('amenities', [...set].join(','));
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="font-display text-3xl">Search stays</h1>
      <p className="mt-1 text-sm text-ink/70">Filter by city, rent, amenities and availability. Results come from the live API.</p>

      <div className="mt-6 grid gap-6 md:grid-cols-[260px_1fr]">
        <aside className="card h-fit space-y-4 p-4">
          <div>
            <label className="label" htmlFor="q">
              Search
            </label>
            <input id="q" className="input" value={qDraft} onChange={(e) => setQDraft(e.target.value)} placeholder="Name, city, locality" />
          </div>
          <div>
            <label className="label">City</label>
            <input className="input" defaultValue={params.get('city') || ''} onBlur={(e) => setParam('city', e.target.value)} placeholder="Bengaluru" />
          </div>
          <div>
            <label className="label">Type</label>
            <select className="input" value={params.get('propertyType') || ''} onChange={(e) => setParam('propertyType', e.target.value)}>
              <option value="">Any</option>
              <option value="pg">PG</option>
              <option value="hostel">Hostel</option>
              <option value="room">Room</option>
            </select>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="label">Min rent</label>
              <input className="input" type="number" defaultValue={params.get('minRent') || ''} onBlur={(e) => setParam('minRent', e.target.value)} />
            </div>
            <div>
              <label className="label">Max rent</label>
              <input className="input" type="number" defaultValue={params.get('maxRent') || ''} onBlur={(e) => setParam('maxRent', e.target.value)} />
            </div>
          </div>
          <div>
            <label className="label">Gender</label>
            <select className="input" value={params.get('genderPreference') || ''} onChange={(e) => setParam('genderPreference', e.target.value)}>
              <option value="">Any</option>
              <option value="male">Male</option>
              <option value="female">Female</option>
            </select>
          </div>
          <div>
            <p className="label">Amenities</p>
            <div className="flex flex-wrap gap-2">
              {AMENITIES.map((a) => (
                <button
                  key={a}
                  type="button"
                  onClick={() => toggleAmenity(a)}
                  className={`rounded-full px-2.5 py-1 text-xs ${selectedAmenities.includes(a) ? 'bg-forest-700 text-white' : 'bg-sand-100'}`}
                >
                  {amenityLabel(a)}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="label">Sort</label>
            <select className="input" value={params.get('sort') || 'newest'} onChange={(e) => setParam('sort', e.target.value)}>
              <option value="newest">Newest</option>
              <option value="price_asc">Price: low to high</option>
              <option value="price_desc">Price: high to low</option>
              <option value="rating">Rating</option>
            </select>
          </div>
        </aside>

        <section>
          {error && <p className="mb-4 text-sm text-red-600">{error}</p>}
          <div className="grid gap-5 sm:grid-cols-2">
            {loading && [1, 2, 3, 4].map((i) => <CardSkeleton key={i} />)}
            {!loading && data.map((l) => <ListingCard key={l._id} listing={l} />)}
          </div>
          {!loading && !data.length && (
            <EmptyState title="No stays match these filters" body="Try a different city, widen the rent range or clear amenities." />
          )}
          <Pagination
            meta={meta}
            onPage={(page) => {
              const next = new URLSearchParams(params.toString());
              next.set('page', String(page));
              router.push(`/listings?${next.toString()}`);
            }}
          />
        </section>
      </div>
    </div>
  );
}
