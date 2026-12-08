'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Protected from '../../../../../components/Protected';
import DashboardShell from '../../../../../components/DashboardShell';
import ListingForm from '../../../../../components/ListingForm';
import { PageSpinner } from '../../../../../components/Skeleton';
import { api, uploadPhotos } from '../../../../../lib/api';
import { useToast } from '../../../../../context/ToastContext';

const links = [
  { href: '/provider', label: 'Overview' },
  { href: '/provider/listings', label: 'Listings' },
  { href: '/provider/listings/new', label: 'New listing' },
  { href: '/provider/bookings', label: 'Requests' },
];

export default function EditListingPage() {
  const { id } = useParams();
  const [listing, setListing] = useState(null);
  const toast = useToast();
  const router = useRouter();

  useEffect(() => {
    api(`/provider/listings/${id}`)
      .then((r) => setListing(r.data || null))
      .catch(() => setListing(null));
  }, [id]);

  async function onSubmit(payload) {
    try {
      await api(`/provider/listings/${id}`, { method: 'PATCH', body: payload });
      toast.push('Listing updated');
      router.push('/provider/listings');
    } catch (err) {
      toast.push(err.message, 'error');
    }
  }

  async function onFiles(e) {
    try {
      await uploadPhotos(id, [...e.target.files]);
      toast.push('Photos uploaded');
    } catch (err) {
      toast.push(err.message, 'error');
    }
  }

  return (
    <Protected roles={['provider']}>
      <DashboardShell title="Edit listing" links={links}>
        {!listing ? (
          <PageSpinner />
        ) : (
          <div className="card p-5">
            <input className="mb-4 block text-sm" type="file" multiple accept="image/jpeg,image/png,image/webp" onChange={onFiles} />
            <ListingForm initial={listing} onSubmit={onSubmit} />
          </div>
        )}
      </DashboardShell>
    </Protected>
  );
}
