'use client';

import { useState } from 'react';
import Protected from '../../components/Protected';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { api } from '../../lib/api';

export default function SettingsPage() {
  const { user, refreshUser } = useAuth();
  const toast = useToast();
  const [form, setForm] = useState(null);
  const [pw, setPw] = useState({ currentPassword: '', newPassword: '' });

  const current = form || { name: user?.name || '', phone: user?.phone || '', city: user?.city || '', bio: user?.bio || '' };

  async function save(e) {
    e.preventDefault();
    try {
      await api('/auth/me', { method: 'PATCH', body: current });
      await refreshUser();
      toast.push('Profile saved');
    } catch (err) {
      toast.push(err.message, 'error');
    }
  }

  async function changePw(e) {
    e.preventDefault();
    try {
      await api('/auth/change-password', { method: 'POST', body: pw });
      toast.push('Password updated. Please log in again.');
    } catch (err) {
      toast.push(err.message, 'error');
    }
  }

  return (
    <Protected>
      <div className="mx-auto max-w-xl px-4 py-10">
        <h1 className="font-display text-3xl">Account settings</h1>
        <form onSubmit={save} className="card mt-6 space-y-3 p-5">
          {['name', 'phone', 'city', 'bio'].map((key) => (
            <div key={key}>
              <label className="label capitalize">{key}</label>
              <input
                className="input"
                value={current[key]}
                onChange={(e) => setForm({ ...current, [key]: e.target.value })}
              />
            </div>
          ))}
          <p className="text-xs text-ink/60">Role: {user?.role}. Email: {user?.email}</p>
          <button className="btn-primary" type="submit">
            Save profile
          </button>
        </form>
        <form onSubmit={changePw} className="card mt-4 space-y-3 p-5">
          <h2 className="font-semibold">Change password</h2>
          <input className="input" type="password" placeholder="Current password" value={pw.currentPassword} onChange={(e) => setPw({ ...pw, currentPassword: e.target.value })} />
          <input className="input" type="password" placeholder="New password" value={pw.newPassword} onChange={(e) => setPw({ ...pw, newPassword: e.target.value })} />
          <button className="btn-secondary" type="submit">
            Update password
          </button>
        </form>
      </div>
    </Protected>
  );
}
