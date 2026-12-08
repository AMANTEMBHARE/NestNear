'use client';

import { useEffect, useState, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Protected from '../../components/Protected';
import ListingCard from '../../components/ListingCard';
import EmptyState from '../../components/EmptyState';
import Pagination from '../../components/Pagination';
import { CardSkeleton } from '../../components/Skeleton';
import { api } from '../../lib/api';
import Link from 'next/link';

function FavoritesContent() {
  const [items, setItems] = useState([]);
  const [meta, setMeta] = useState(null);
  const [loading, setLoading] = useState(true);
  const searchParams = useSearchParams();
  const page = searchParams.get('page') || '1';

  useEffect(() => {
    setLoading(true);
    api(`/student/favorites?page=${page}&limit=12`)
      .then((r) => {
        setItems(r.data || []);
        setMeta(r.meta || null);
      })
      .catch(() => {
        setItems([]);
        setMeta(null);
      })
      .finally(() => setLoading(false));
  }, [page]);

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-8">
        <h1 className="font-display text-3xl">Favorites</h1>
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {[...Array(6)].map((_, i) => (
            <CardSkeleton key={i} />
          ))}
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-8">
        <h1 className="font-display text-3xl">Favorites</h1>
        <EmptyState
          title="No saved stays yet"
          body="Tap the heart on a listing to keep it here."
          action={
            <Link href="/listings" className="btn-primary">
              Explore listings
            </Link>
          }
        />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="font-display text-3xl">Favorites</h1>
      <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((row) => (
          <ListingCard key={row.id} listing={row.listing} />
        ))}
      </div>
      {meta && meta.totalPages > 1 && (
        <div className="mt-8">
          <Pagination meta={meta} />
        </div>
      )}
    </div>
  );
}

export default function FavoritesPage() {
  return (
    <Protected roles={['student']}>
      <Suspense fallback={<div>Loading...</div>}>
        <FavoritesContent />
      </Suspense>
    </Protected>
  );
}
