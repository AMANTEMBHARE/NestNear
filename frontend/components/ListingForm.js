'use client';

import { useState } from 'react';
import { amenityLabel } from '../lib/format';

const AMENITIES = ['wifi', 'meals', 'ac', 'laundry', 'parking', 'power_backup', 'gym', 'security', 'attached_bath', 'housekeeping', 'study_room', 'cctv'];

const empty = {
  title: '',
  description: '',
  propertyType: 'pg',
  city: '',
  locality: '',
  address: '',
  rentInr: '',
  depositInr: '',
  genderPreference: 'any',
  totalBeds: 4,
  availableBeds: 4,
  availableFrom: new Date().toISOString().slice(0, 10),
  amenities: [],
  isAvailable: true,
};

export default function ListingForm({ initial, onSubmit, submitLabel = 'Save listing' }) {
  const [form, setForm] = useState(() => {
    if (!initial) return empty;
    return {
      ...empty,
      ...initial,
      rentInr: initial.rentInr ?? (initial.rentPaise || 0) / 100,
      depositInr: initial.depositInr ?? (initial.depositPaise || 0) / 100,
      totalBeds: initial.occupancy?.totalBeds ?? 4,
      availableBeds: initial.occupancy?.availableBeds ?? 4,
      availableFrom: initial.availableFrom ? String(initial.availableFrom).slice(0, 10) : empty.availableFrom,
      amenities: initial.amenities || [],
    };
  });

  function toggleAmenity(a) {
    setForm((f) => ({
      ...f,
      amenities: f.amenities.includes(a) ? f.amenities.filter((x) => x !== a) : [...f.amenities, a],
    }));
  }

  function handleSubmit(e) {
    e.preventDefault();
    onSubmit({
      title: form.title,
      description: form.description,
      propertyType: form.propertyType,
      city: form.city,
      locality: form.locality,
      address: form.address,
      rentInr: Number(form.rentInr),
      depositInr: Number(form.depositInr),
      genderPreference: form.genderPreference,
      occupancy: { totalBeds: Number(form.totalBeds), availableBeds: Number(form.availableBeds) },
      availableFrom: form.availableFrom,
      amenities: form.amenities,
      isAvailable: form.isAvailable,
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <input className="input" required placeholder="Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
      <textarea className="input" required minLength={20} rows={5} placeholder="Describe the stay, neighbourhood and house rules" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
      <div className="grid gap-3 md:grid-cols-3">
        <select className="input" value={form.propertyType} onChange={(e) => setForm({ ...form, propertyType: e.target.value })}>
          <option value="pg">PG</option>
          <option value="hostel">Hostel</option>
          <option value="room">Room</option>
        </select>
        <select className="input" value={form.genderPreference} onChange={(e) => setForm({ ...form, genderPreference: e.target.value })}>
          <option value="any">Any gender</option>
          <option value="male">Male</option>
          <option value="female">Female</option>
        </select>
        <input className="input" type="date" value={form.availableFrom} onChange={(e) => setForm({ ...form, availableFrom: e.target.value })} />
      </div>
      <div className="grid gap-3 md:grid-cols-3">
        <input className="input" placeholder="City" required value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} />
        <input className="input" placeholder="Locality" required value={form.locality} onChange={(e) => setForm({ ...form, locality: e.target.value })} />
        <input className="input" placeholder="Address" required value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
      </div>
      <div className="grid gap-3 md:grid-cols-4">
        <input className="input" type="number" min="1" placeholder="Rent (INR)" value={form.rentInr} onChange={(e) => setForm({ ...form, rentInr: e.target.value })} />
        <input className="input" type="number" min="0" placeholder="Deposit (INR)" value={form.depositInr} onChange={(e) => setForm({ ...form, depositInr: e.target.value })} />
        <input className="input" type="number" min="1" placeholder="Total beds" value={form.totalBeds} onChange={(e) => setForm({ ...form, totalBeds: e.target.value })} />
        <input className="input" type="number" min="0" placeholder="Available beds" value={form.availableBeds} onChange={(e) => setForm({ ...form, availableBeds: e.target.value })} />
      </div>
      <div className="flex flex-wrap gap-2">
        {AMENITIES.map((a) => (
          <button
            type="button"
            key={a}
            onClick={() => toggleAmenity(a)}
            className={`rounded-full px-3 py-1 text-xs ${form.amenities.includes(a) ? 'bg-forest-700 text-white' : 'bg-sand-100'}`}
          >
            {amenityLabel(a)}
          </button>
        ))}
      </div>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" checked={form.isAvailable} onChange={(e) => setForm({ ...form, isAvailable: e.target.checked })} />
        Currently available
      </label>
      <button className="btn-primary" type="submit">
        {submitLabel}
      </button>
    </form>
  );
}
