'use client';

import { useRouter } from 'next/navigation';
import Protected from '../../../../components/Protected';
import DashboardShell from '../../../../components/DashboardShell';
import ListingForm from '../../../../components/ListingForm';
import { api, uploadPhotos } from '../../../../lib/api';
import { useToast } from '../../../../context/ToastContext';
import { useState } from 'react';

const links = [
  { href: '/provider', label: 'Overview' },
  { href: '/provider/listings', label: 'Listings' },
  { href: '/provider/listings/new', label: 'New listing' },
  { href: '/provider/bookings', label: 'Requests' },
];

export default function NewListingPage() {
  const toast = useToast();
  const router = useRouter();
  const [files, setFiles] = useState([]);

  async function onSubmit(payload) {
    try {
      const created = await api('/provider/listings', { method: 'POST', body: payload });
      if (files.length) await uploadPhotos(created.data._id, files);
      toast.push('Listing submitted for admin review');
      router.push('/provider/listings');
    } catch (err) {
      toast.push(err.message, 'error');
    }
  }

  return (
    <Protected roles={['provider']}>
      <DashboardShell title="Create listing" links={links}>
        <div className="card p-5">
          <input className="mb-4 block text-sm" type="file" multiple accept="image/jpeg,image/png,image/webp" onChange={(e) => setFiles([...e.target.files])} />
          <ListingForm onSubmit={onSubmit} submitLabel="Publish for review" />
        </div>
      </DashboardShell>
    </Protected>
  );
}
