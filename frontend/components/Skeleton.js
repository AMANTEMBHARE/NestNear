export function CardSkeleton() {
  return (
    <div className="card overflow-hidden">
      <div className="h-48 animate-pulse bg-sand-200" />
      <div className="space-y-2 p-4">
        <div className="h-4 w-3/4 animate-pulse rounded bg-sand-200" />
        <div className="h-3 w-1/2 animate-pulse rounded bg-sand-200" />
      </div>
    </div>
  );
}

export function PageSpinner({ label = 'Loading' }) {
  return (
    <div className="flex min-h-[40vh] flex-col items-center justify-center gap-3 text-ink/60">
      <div className="h-8 w-8 animate-spin rounded-full border-2 border-forest-600 border-t-transparent" />
      <p className="text-sm">{label}</p>
    </div>
  );
}
