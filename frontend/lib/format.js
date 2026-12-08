export const CURRENCY = 'INR';

export function formatInr(amount) {
  const value = Number(amount) || 0;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: CURRENCY,
    maximumFractionDigits: 0,
  }).format(value);
}

export function formatDate(date) {
  if (!date) return '';
  return new Intl.DateTimeFormat('en-IN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(date));
}

export function amenityLabel(key) {
  const map = {
    wifi: 'Wi-Fi',
    meals: 'Meals',
    ac: 'AC',
    laundry: 'Laundry',
    parking: 'Parking',
    power_backup: 'Power backup',
    gym: 'Gym',
    security: 'Security',
    attached_bath: 'Attached bath',
    housekeeping: 'Housekeeping',
    study_room: 'Study room',
    cctv: 'CCTV',
  };
  return map[key] || key;
}

export function propertyLabel(type) {
  return { pg: 'PG', hostel: 'Hostel', room: 'Private room' }[type] || type;
}

export function getCsrfToken() {
  if (typeof document === 'undefined') return '';
  const match = document.cookie.match(/(?:^|; )csrfToken=([^;]*)/);
  return match ? decodeURIComponent(match[1]) : '';
}
