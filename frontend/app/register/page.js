'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

export default function RegisterPage() {
  const { register } = useAuth();
  const toast = useToast();
  const router = useRouter();
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'student', city: '' });
  const [loading, setLoading] = useState(false);

  async function onSubmit(e) {
    e.preventDefault();
    setLoading(true);
    try {
      const user = await register(form);
      toast.push('Account created');
      router.push(user.role === 'provider' ? '/provider' : '/dashboard');
    } catch (err) {
      toast.push(err.message, 'error');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <h1 className="font-display text-3xl">Create your NestNear account</h1>
      <form onSubmit={onSubmit} className="card mt-6 space-y-4 p-6">
        <div>
          <label className="label">Full name</label>
          <input className="input" required minLength={2} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        </div>
        <div>
          <label className="label">Email</label>
          <input className="input" type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
        </div>
        <div>
          <label className="label">Password</label>
          <input className="input" type="password" required value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
          <p className="mt-1 text-xs text-ink/60">At least 8 characters with upper, lower and a number.</p>
        </div>
        <div>
          <label className="label">City</label>
          <input className="input" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} />
        </div>
        <fieldset>
          <legend className="label">I am a</legend>
          <div className="flex gap-3">
            {['student', 'provider'].map((role) => (
              <label key={role} className="flex items-center gap-2 text-sm">
                <input type="radio" name="role" checked={form.role === role} onChange={() => setForm({ ...form, role })} />
                {role === 'student' ? 'Student looking for a stay' : 'Service provider'}
              </label>
            ))}
          </div>
        </fieldset>
        <button className="btn-primary w-full" disabled={loading}>
          {loading ? 'Creating…' : 'Create account'}
        </button>
      </form>
      <p className="mt-4 text-sm">
        Already registered? <Link href="/login" className="font-semibold text-forest-700">Log in</Link>
      </p>
    </div>
  );
}
