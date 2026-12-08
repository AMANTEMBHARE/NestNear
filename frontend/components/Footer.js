import Link from 'next/link';

export default function Footer() {
  return (
    <footer className="mt-16 border-t border-sand-200 bg-white">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 md:grid-cols-3">
        <div>
          <p className="font-display text-xl">NestNear</p>
          <p className="mt-2 max-w-sm text-sm text-ink/70">
            Student stays you can actually trust — PGs, hostels and rooms near campus, with verified providers.
          </p>
        </div>
        <div className="text-sm">
          <p className="font-semibold">Explore</p>
          <div className="mt-2 flex flex-col gap-1 text-ink/70">
            <Link href="/listings?city=Bengaluru">Bengaluru</Link>
            <Link href="/listings?city=Pune">Pune</Link>
            <Link href="/listings?city=Hyderabad">Hyderabad</Link>
          </div>
        </div>
        <div className="text-sm text-ink/70">
          <p className="font-semibold text-ink">Currency</p>
          <p className="mt-2">All prices are shown in Indian Rupees (INR).</p>
          <p className="mt-4">Built for student relocation, not generic property classifieds.</p>
        </div>
      </div>
    </footer>
  );
}
