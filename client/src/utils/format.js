export function formatDate(value) {
  if (!value) return '';
  const d = new Date(value);
  return d.toLocaleString(undefined, {
    year: 'numeric', month: 'short', day: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });
}

export function truncate(str, n = 140) {
  if (!str) return '';
  return str.length > n ? str.slice(0, n).trim() + '…' : str;
}
