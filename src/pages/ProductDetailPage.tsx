import { useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { fetchProductDetail } from '../api/products';
import CollapsibleDescription from '../components/CollapsibleDescription';
import CompetitorTable from '../components/CompetitorTable';
import ImageGallery from '../components/ImageGallery';
import LazyPriceChart from '../components/LazyPriceChart';
import { ProductDetailSkeleton } from '../components/Skeleton';
import StatusBadge from '../components/StatusBadge';
import type { CompetitorComparison, PriceHistoryPoint, Product } from '../types';
import { buildPriceSeries } from '../utils/priceChart';
import { formatPrice } from '../utils/currency';

export default function ProductDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const productId = Number(id);
  const fromProductId = searchParams.get('from');

  const [product, setProduct] = useState<Product | null>(null);
  const [history, setHistory] = useState<PriceHistoryPoint[]>([]);
  const [competitors, setCompetitors] = useState<CompetitorComparison[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const isCompetitor = product?.type === 'COMPETITOR';
  const isOwnProduct = product?.type === 'OWN';

  useEffect(() => {
    if (!productId) return;

    let cancelled = false;
    setLoading(true);
    setError(null);

    fetchProductDetail(productId, (stale) => {
      if (cancelled) return;
      setProduct(stale.product);
      setHistory(stale.priceHistory);
      setCompetitors(stale.competitors);
      setLoading(false);
    })
      .then((bundle) => {
        if (cancelled) return;
        setProduct(bundle.product);
        setHistory(bundle.priceHistory);
        setCompetitors(bundle.competitors);
      })
      .catch(() => {
        if (!cancelled) setError('Product not found or backend unavailable');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [productId]);

  const hasPendingCompetitors =
    isOwnProduct && competitors.some((c) => c.name == null || c.currentPrice == null);

  useEffect(() => {
    if (!productId || !hasPendingCompetitors) return;

    const interval = window.setInterval(() => {
      fetchProductDetail(productId, undefined, { fresh: true })
        .then((bundle) => {
          setProduct(bundle.product);
          setHistory(bundle.priceHistory);
          setCompetitors(bundle.competitors);
        })
        .catch(() => {});
    }, 5000);

    return () => window.clearInterval(interval);
  }, [productId, hasPendingCompetitors, isOwnProduct]);

  if (loading) return <ProductDetailSkeleton />;
  if (error || !product) return <p className="text-red-600">{error ?? 'Not found'}</p>;

  const backLink =
    fromProductId && isCompetitor ? (
      <Link to={`/products/${fromProductId}`} className="text-sm text-amazon-link hover:text-amazon-link-hover hover:underline">
        ← Back to your product
      </Link>
    ) : (
      <Link to="/" className="text-sm text-amazon-link hover:text-amazon-link-hover hover:underline">
        ← Back to products
      </Link>
    );

  const chartSeries = isCompetitor
    ? buildPriceSeries(product.name ?? 'Competitor', history, [])
    : buildPriceSeries('Your product', history, competitors);

  return (
    <div className="min-w-0 max-w-full overflow-x-hidden">
      {backLink}

      <div className="mt-2 grid min-w-0 gap-4 overflow-hidden rounded border border-slate-300 bg-white p-3 shadow-sm sm:mt-4 sm:gap-8 sm:p-6 md:grid-cols-2">
        <div className="min-w-0">
          <ImageGallery images={product.images} />
        </div>
        <div className="min-w-0">
          <div className="flex min-w-0 flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge status={product.lastCrawlStatus} />
              {isCompetitor && (
                <span className="rounded-full bg-blue-100 px-2 py-0.5 text-xs font-medium text-blue-700">
                  Competitor
                </span>
              )}
            </div>
            <span className="text-xs tabular-nums text-slate-500">Product ID: {product.id}</span>
          </div>
          <h1 className="mt-2 break-words text-lg font-bold leading-snug text-amazon-navy [overflow-wrap:anywhere] sm:mt-3 sm:text-2xl">
            {product.name ?? 'Product name pending crawl'}
          </h1>
          <p className="mt-2 break-words text-xl tabular-nums leading-tight text-amazon-navy [overflow-wrap:anywhere] sm:mt-4 sm:text-3xl">
            {product.currentPrice != null
              ? formatPrice(product.currentPrice, product.currency)
              : 'Price pending crawl'}
          </p>
          {product.lastCrawlAt && (
            <div className="mt-2 min-w-0 text-xs text-slate-400">
              <span>Last updated</span>
              <time
                dateTime={product.lastCrawlAt}
                className="mt-0.5 block min-w-0 leading-snug tabular-nums [overflow-wrap:anywhere]"
              >
                {new Date(product.lastCrawlAt).toLocaleString(undefined, {
                  dateStyle: 'medium',
                  timeStyle: 'short',
                })}
              </time>
            </div>
          )}
          {product.description && (
            <div className="mt-4 min-w-0 sm:mt-6">
              <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
                Description
              </h2>
              <div className="mt-2 min-w-0">
                <CollapsibleDescription text={product.description} />
              </div>
            </div>
          )}
        </div>
      </div>

      <section className="mt-6 min-w-0 max-w-full sm:mt-10">
        <h2 className="mb-3 text-lg font-bold text-amazon-navy sm:mb-4 sm:text-xl">Price history</h2>
        {!isCompetitor && (
          <p className="mb-3 break-words text-sm text-slate-500">
            Compare your product against linked competitors over time.
          </p>
        )}
        <div className="min-w-0 overflow-hidden rounded border border-slate-300 bg-white p-2 shadow-sm sm:p-4">
          <LazyPriceChart series={chartSeries} currency={product.currency} />
        </div>
      </section>

      {isOwnProduct && (
        <section className="mt-6 min-w-0 max-w-full sm:mt-10">
          <h2 className="mb-3 text-lg font-bold text-amazon-navy sm:mb-4 sm:text-xl">Competitor comparison</h2>
          <CompetitorTable ownProduct={product} competitors={competitors} />
        </section>
      )}
    </div>
  );
}
