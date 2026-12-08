export default function EmptyState({ title, body, action }) {
  return (
    <div className="card px-6 py-12 text-center">
      <h2 className="font-display text-2xl">{title}</h2>
      {body && <p className="mx-auto mt-2 max-w-md text-sm text-ink/70">{body}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
