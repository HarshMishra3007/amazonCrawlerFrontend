import { lazy, Suspense } from 'react';
import type { PriceSeries } from '../utils/priceChart';

const PriceChart = lazy(() => import('./PriceChart'));

export default function LazyPriceChart({
  series,
  currency,
}: {
  series: PriceSeries[];
  currency: string;
}) {
  return (
    <Suspense
      fallback={
        <div className="flex h-80 animate-pulse items-center justify-center rounded-xl bg-slate-100 text-slate-400">
          Loading chart…
        </div>
      }
    >
      <PriceChart series={series} currency={currency} />
    </Suspense>
  );
}
