'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { ArrowRight, ShieldCheck, Sparkles, Wallet } from 'lucide-react';
import ListingCard from '../components/ListingCard';
import { CardSkeleton } from '../components/Skeleton';
import { api } from '../lib/api';

export default function HomePage() {
  const router = useRouter();
  const [q, setQ] = useState({ city: '', locality: '' });
  const [featured, setFeatured] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api('/listings/featured')
      .then((res) => setFeatured(res.data || []))
      .catch(() => setFeatured([]))
      .finally(() => setLoading(false));
  }, []);

  function search(e) {
    e.preventDefault();
    const params = new URLSearchParams();
    if (q.city) params.set('city', q.city);
    if (q.locality) params.set('locality', q.locality);
    router.push(`/listings?${params.toString()}`);
  }

  return (
    <div>
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,#d5ebe4,transparent_42%),radial-gradient(circle_at_bottom_left,#e6d5c3,transparent_40%)]" />
        <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-4 py-16 md:grid-cols-2 md:py-24">
          <div>
            <p className="mb-3 text-sm font-semibold uppercase tracking-[0.18em] text-forest-700">Student relocation</p>
            <h1 className="font-display text-4xl leading-tight md:text-5xl">
              Find a stay that feels like a base camp, not a gamble.
            </h1>
            <p className="mt-4 max-w-md text-ink/70">
              NestNear helps students moving to a new city compare PGs, hostels and rooms — with real availability, amenities and request workflows.
            </p>
            <form onSubmit={search} className="mt-8 card grid gap-3 p-3 md:grid-cols-[1fr_1fr_auto]">
              <input
                className="input"
                placeholder="City (Bengaluru, Pune…)"
                value={q.city}
                onChange={(e) => setQ({ ...q, city: e.target.value })}
                aria-label="City"
              />
              <input
                className="input"
                placeholder="Locality or campus area"
                value={q.locality}
                onChange={(e) => setQ({ ...q, locality: e.target.value })}
                aria-label="Locality"
              />
              <button type="submit" className="btn-primary">
                Search
              </button>
            </form>
          </div>
          <div className="card overflow-hidden">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=1200&q=80"
              alt="Student accommodation interior"
              className="h-80 w-full object-cover"
            />
            <div className="p-5">
              <p className="font-medium">Trusted by students relocating for college</p>
              <p className="mt-1 text-sm text-ink/70">Prices in INR. No mock listings — every card maps to MongoDB.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl gap-4 px-4 py-8 md:grid-cols-3">
        {[
          { icon: ShieldCheck, title: 'Provider checks', body: 'Admins verify providers and moderate listings before they go live.' },
          { icon: Wallet, title: 'Clear INR pricing', body: 'Rent and deposits are stored as paise and displayed as Indian Rupees.' },
          { icon: Sparkles, title: 'Request, don’t guess', body: 'Send stay or visit requests and track status instead of chasing phone numbers.' },
        ].map((item) => (
          <div key={item.title} className="card p-5">
            <item.icon className="text-forest-700" />
            <h3 className="mt-3 font-semibold">{item.title}</h3>
            <p className="mt-1 text-sm text-ink/70">{item.body}</p>
          </div>
        ))}
      </section>

      <section className="mx-auto max-w-6xl px-4 py-10">
        <div className="mb-6 flex items-end justify-between">
          <div>
            <h2 className="font-display text-3xl">Featured stays</h2>
            <p className="text-sm text-ink/70">Hand-picked approved listings near student hubs.</p>
          </div>
          <Link href="/listings" className="inline-flex items-center gap-1 text-sm font-semibold text-forest-700">
            View all <ArrowRight size={16} />
          </Link>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {loading && [1, 2, 3].map((i) => <CardSkeleton key={i} />)}
          {!loading && featured.map((l) => <ListingCard key={l._id} listing={l} />)}
        </div>
      </section>
    </div>
  );
}
