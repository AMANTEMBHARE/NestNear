'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

export default function DashboardShell({ title, links, children }) {
  const pathname = usePathname();
  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="font-display text-3xl">{title}</h1>
      <div className="mt-6 flex gap-6">
        <aside className="hidden w-52 shrink-0 md:block">
          <nav className="flex flex-col gap-1">
            {links.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className={`rounded-xl px-3 py-2 text-sm ${
                  pathname === l.href ? 'bg-forest-700 text-white' : 'text-ink/70 hover:bg-sand-100'
                }`}
              >
                {l.label}
              </Link>
            ))}
          </nav>
        </aside>
        <div className="min-w-0 flex-1">{children}</div>
      </div>
    </div>
  );
}
