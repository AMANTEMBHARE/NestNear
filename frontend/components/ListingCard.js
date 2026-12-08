import Link from 'next/link';
import { MapPin, Star, Users } from 'lucide-react';
import { amenityLabel, formatInr, propertyLabel } from '../lib/format';

export default function ListingCard({ listing }) {
  const photo = listing.photos?.[0] || 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=800&q=80';
  const rent = listing.rentInr ?? (listing.rentPaise || 0) / 100;

  return (
    <Link href={`/listings/${listing._id}`} className="card group overflow-hidden">
      <div className="relative h-48 overflow-hidden">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={photo} alt={listing.title} className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
        <span className="absolute left-3 top-3 rounded-full bg-white/90 px-2.5 py-1 text-xs font-semibold">
          {propertyLabel(listing.propertyType)}
        </span>
      </div>
      <div className="space-y-2 p-4">
        <div className="flex items-start justify-between gap-3">
          <h3 className="font-semibold leading-snug">{listing.title}</h3>
          <p className="shrink-0 font-display text-lg text-forest-700">{formatInr(rent)}</p>
        </div>
        <p className="flex items-center gap-1 text-sm text-ink/70">
          <MapPin size={14} /> {listing.locality}, {listing.city}
        </p>
        <div className="flex items-center justify-between text-sm">
          <span className="inline-flex items-center gap-1">
            <Star size={14} className="fill-clay-500 text-clay-500" />
            {listing.ratingAverage || 'New'}
            {listing.ratingCount ? ` (${listing.ratingCount})` : ''}
          </span>
          <span className="inline-flex items-center gap-1 text-ink/70">
            <Users size={14} /> {listing.occupancy?.availableBeds ?? '—'} beds
          </span>
        </div>
        <div className="flex flex-wrap gap-1.5 pt-1">
          {(listing.amenities || []).slice(0, 3).map((a) => (
            <span key={a} className="rounded-full bg-forest-50 px-2 py-0.5 text-xs text-forest-800">
              {amenityLabel(a)}
            </span>
          ))}
        </div>
      </div>
    </Link>
  );
}
