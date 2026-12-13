const inrFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

const inNumberFormatter = new Intl.NumberFormat('en-IN');

export function formatCurrency(amount) {
  if (amount === null || amount === undefined || Number.isNaN(amount)) return '—';
  return inrFormatter.format(Math.round(amount));
}

export function formatCurrencyCompact(amount) {
  if (amount === null || amount === undefined || Number.isNaN(amount)) return '—';
  const abs = Math.abs(amount);
  const sign = amount < 0 ? '-' : '';
  if (abs >= 1_00_00_000) {
    return `${sign}₹${(abs / 1_00_00_000).toFixed(2)} Cr`;
  }
  if (abs >= 1_00_000) {
    const lakhs = abs / 1_00_000;
    return `${sign}₹${Number.isInteger(lakhs) ? lakhs : lakhs.toFixed(1)} L`;
  }
  return `${sign}${inrFormatter.format(Math.round(abs))}`;
}

export function formatNumber(value) {
  if (value === null || value === undefined || Number.isNaN(value)) return '—';
  return inNumberFormatter.format(value);
}

export function formatSignedDelta(value, suffix = '') {
  if (value === null || value === undefined || Number.isNaN(value)) return '—';
  const sign = value > 0 ? '+' : '';
  return `${sign}${value}${suffix}`;
}
