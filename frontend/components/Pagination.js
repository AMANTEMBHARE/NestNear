export default function Pagination({ meta, onPage }) {
  if (!meta || meta.totalPages <= 1) return null;
  return (
    <div className="mt-8 flex items-center justify-center gap-3">
      <button type="button" className="btn-secondary" disabled={!meta.hasPrev} onClick={() => onPage(meta.page - 1)}>
        Previous
      </button>
      <span className="text-sm text-ink/70">
        Page {meta.page} of {meta.totalPages}
      </span>
      <button type="button" className="btn-secondary" disabled={!meta.hasNext} onClick={() => onPage(meta.page + 1)}>
        Next
      </button>
    </div>
  );
}
