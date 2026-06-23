import type { PriceHistoryPoint } from '../types';

export interface PriceSeries {
  key: string;
  label: string;
  color: string;
  data: PriceHistoryPoint[];
}

const SERIES_COLORS = ['#ea580c', '#2563eb', '#7c3aed', '#059669', '#db2777'];

export function buildPriceSeries(
  ownLabel: string,
  ownHistory: PriceHistoryPoint[],
  competitors: { id: number; name: string | null; asin: string; priceHistory: PriceHistoryPoint[] }[],
): PriceSeries[] {
  const series: PriceSeries[] = [
    { key: 'own', label: ownLabel, color: SERIES_COLORS[0], data: ownHistory },
  ];

  competitors.forEach((competitor, index) => {
    const label = competitor.name?.split(' ')[0] ?? `Competitor ${index + 1}`;
    series.push({
      key: `c${competitor.id}`,
      label,
      color: SERIES_COLORS[(index + 1) % SERIES_COLORS.length],
      data: competitor.priceHistory,
    });
  });

  return series;
}

export function formatChartDate(iso: string) {
  return new Date(iso).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

export function dayKey(iso: string) {
  return iso.slice(0, 10);
}

export function mergeSeriesForChart(series: PriceSeries[]) {
  const rows = new Map<string, Record<string, string | number>>();

  for (const s of series) {
    for (const point of s.data) {
      const key = dayKey(point.date);
      const row = rows.get(key) ?? { date: key, label: formatChartDate(point.date) };
      row[s.key] = point.price;
      rows.set(key, row);
    }
  }

  return Array.from(rows.values()).sort((a, b) => String(a.date).localeCompare(String(b.date)));
}
