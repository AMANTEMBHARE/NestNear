export function normalizeEmail(email) {
  return String(email || '')
    .trim()
    .toLowerCase();
}

export function escapeRegex(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function toObjectIdString(id) {
  return id?.toString?.() ?? String(id);
}
