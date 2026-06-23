import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchProducts, prefetchProductDetail } from '../api/products';
import { ProductListSkeleton } from '../components/Skeleton';
import StatusBadge from '../components/StatusBadge';
import type { ProductSummary } from '../types';
import { formatPrice } from '../utils/currency';

export default function ProductListPage() {
  const [products, setProducts] = useState<ProductSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchProducts((stale) => setProducts(stale))
      .then(setProducts)
      .catch(() => setError('Could not load products. Is the backend running?'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <ProductListSkeleton />;
  if (error) {
    return (
      <div className="rounded border border-red-200 bg-white p-6 text-red-700 shadow-sm">
        {error}
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <div className="rounded border border-slate-300 bg-white p-6 text-center shadow-sm sm:p-10 md:p-12">
        <h1 className="text-xl font-bold text-amazon-navy sm:text-2xl">No products yet</h1>
        <p className="mt-3 text-slate-600">No products yet. Add products in Admin and run a crawl to get started.</p>
        <Link
          to="/admin"
          className="mt-6 inline-block rounded bg-gradient-to-b from-[#f7dfa5] to-amazon-orange px-6 py-2 text-sm font-medium text-amazon-navy shadow-sm hover:from-[#f0c14b] hover:to-amazon-orange-dark"
        >
          Open Admin
        </Link>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-3 border-b border-slate-300 pb-2.5 sm:mb-6 sm:pb-4">
        <h1 className="text-lg font-bold text-amazon-navy sm:text-2xl">Your products</h1>
        <p className="mt-1 text-xs text-slate-600 sm:text-sm">
          Track pricing and competitor movement across your Amazon catalog
        </p>
      </div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
        {products.map((p) => (
          <Link
            key={p.id}
            to={`/products/${p.id}`}
            onMouseEnter={() => prefetchProductDetail(p.id)}
            onFocus={() => prefetchProductDetail(p.id)}
            className="group rounded border border-slate-300 bg-white p-3 shadow-sm transition hover:border-amazon-orange hover:shadow-md sm:p-5"
          >
            <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between sm:gap-3">
              <h2 className="min-w-0 font-medium text-amazon-link group-hover:text-amazon-link-hover line-clamp-3 text-sm leading-snug sm:line-clamp-2 sm:text-base">
                {p.name ?? `Product ${p.id}`}
              </h2>
              <StatusBadge status={p.lastCrawlStatus} />
            </div>
            <p className="mt-1 text-[11px] text-slate-500 sm:text-xs">Product ID: {p.id}</p>
            <p className="mt-2 break-words text-lg tabular-nums text-amazon-navy sm:mt-4 sm:text-2xl">
              {p.currentPrice != null ? formatPrice(p.currentPrice, p.currency) : (
                <span className="text-base text-slate-500">Price pending crawl</span>
              )}
            </p>
          </Link>
        ))}
      </div>
    </div>
  );
}
