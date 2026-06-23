const INR_FORMATTER = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 2,
});

/** Platform default — Amazon India storefront. */
export function normalizeCurrency(currency: string | null | undefined): string {
  if (!currency || currency.toUpperCase() === 'USD') {
    return 'INR';
  }
  return currency.toUpperCase();
}

export function formatPrice(amount: number | null | undefined, currency?: string | null): string {
  if (amount == null) {
    return 'Price unavailable';
  }

  const normalized = normalizeCurrency(currency);
  if (normalized === 'INR') {
    return INR_FORMATTER.format(amount);
  }

  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: normalized,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function formatPriceAxis(value: number, currency?: string | null): string {
  const normalized = normalizeCurrency(currency);
  if (normalized === 'INR') {
    if (value >= 10000000) return `₹${(value / 10000000).toFixed(1)}Cr`;
    if (value >= 100000) return `₹${(value / 100000).toFixed(1)}L`;
    if (value >= 1000) return `₹${Math.round(value / 1000)}K`;
    return `₹${Math.round(value)}`;
  }
  if (value >= 1000000) return `$${(value / 1000000).toFixed(1)}M`;
  if (value >= 1000) return `$${Math.round(value / 1000)}K`;
  return `$${Math.round(value)}`;
}

export function formatPriceCompact(amount: number | null | undefined, currency?: string | null): string {
  if (amount == null) return '—';
  return formatPrice(amount, currency);
}

export function formatPriceDelta(delta: number, currency?: string | null): string {
  const prefix = delta > 0 ? '+' : delta < 0 ? '−' : '';
  const formatted = formatPrice(Math.abs(delta), currency).replace(/^−/, '');
  return `${prefix}${formatted}`;
}

export function currencySymbol(currency?: string | null): string {
  const normalized = normalizeCurrency(currency);
  if (normalized === 'INR') return '₹';
  if (normalized === 'USD') return '$';
  if (normalized === 'GBP') return '£';
  if (normalized === 'EUR') return '€';
  return normalized;
}
