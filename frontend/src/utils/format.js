import { format, isValid, parseISO } from 'date-fns';

export function formatDate(value, pattern = 'MMM d, yyyy') {
  if (!value) return '—';
  const date = typeof value === 'string' ? parseISO(value) : new Date(value);
  return isValid(date) ? format(date, pattern) : '—';
}

export function initials(name = '') {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('') || '?';
}
