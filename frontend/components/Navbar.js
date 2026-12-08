'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Bell, Building2, Heart, LayoutDashboard, LogOut, Menu, Search, X } from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  const dash =
    user?.role === 'admin' ? '/admin' : user?.role === 'provider' ? '/provider' : '/dashboard';

  async function handleLogout() {
    await logout();
    router.push('/');
  }

  const links = [
    { href: '/listings', label: 'Find stays', icon: Search },
    ...(user ? [{ href: dash, label: 'Dashboard', icon: LayoutDashboard }] : []),
    ...(user?.role === 'student' ? [{ href: '/favorites', label: 'Favorites', icon: Heart }] : []),
    ...(user ? [{ href: '/notifications', label: 'Alerts', icon: Bell }] : []),
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-sand-200/80 bg-sand-50/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Link href="/" className="flex items-center gap-2">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-forest-700 text-white">
            <Building2 size={18} />
          </span>
          <span className="font-display text-xl tracking-tight">NestNear</span>
        </Link>
        <nav className="hidden items-center gap-6 md:flex">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={`text-sm font-medium ${pathname.startsWith(l.href) ? 'text-forest-700' : 'text-ink/70 hover:text-ink'}`}
            >
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="hidden items-center gap-2 md:flex">
          {user ? (
            <>
              <Link href="/settings" className="text-sm text-ink/70">
                {user.name}
              </Link>
              <button type="button" onClick={handleLogout} className="btn-secondary">
                <LogOut size={16} />
                Log out
              </button>
            </>
          ) : (
            <>
              <Link href="/login" className="btn-secondary">
                Log in
              </Link>
              <Link href="/register" className="btn-primary">
                Join NestNear
              </Link>
            </>
          )}
        </div>
        <button type="button" className="md:hidden" onClick={() => setOpen((v) => !v)} aria-label="Menu">
          {open ? <X /> : <Menu />}
        </button>
      </div>
      {open && (
        <div className="border-t border-sand-200 px-4 py-3 md:hidden">
          <div className="flex flex-col gap-3">
            {links.map((l) => (
              <Link key={l.href} href={l.href} onClick={() => setOpen(false)}>
                {l.label}
              </Link>
            ))}
            {user ? (
              <button type="button" onClick={handleLogout} className="text-left">
                Log out
              </button>
            ) : (
              <Link href="/login" onClick={() => setOpen(false)}>
                Log in
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
