import { Link } from 'react-router-dom';
import type { CompetitorComparison, Product } from '../types';
import { formatPriceCompact, formatPriceDelta } from '../utils/currency';

const cellWrap = 'min-w-0 break-words whitespace-normal leading-snug [overflow-wrap:anywhere]';

function CompetitorMobileCard({
  ownProduct,
  competitor,
}: {
  ownProduct: Product;
  competitor: CompetitorComparison;
}) {
  return (
    <li className="border-t border-slate-200 px-3 py-3 first:border-t-0 sm:px-4">
      <p className={`font-medium text-amazon-navy ${cellWrap}`}>
        <Link
          to={`/products/${competitor.id}?from=${ownProduct.id}`}
          className={`text-amazon-link hover:text-amazon-link-hover hover:underline ${cellWrap}`}
        >
          {competitor.name ?? (
            competitor.currentPrice != null ? (
              <span className="text-slate-600">Product {competitor.id}</span>
            ) : (
              <span className="italic text-slate-400">Fetching from Amazon…</span>
            )
          )}
        </Link>
      </p>
      <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-xs sm:text-sm">
        <dt className="text-slate-500">Product ID</dt>
        <dd className="min-w-0 tabular-nums text-slate-700">{competitor.id}</dd>
        <dt className="text-slate-500">Your price</dt>
        <dd className={`min-w-0 ${cellWrap}`}>
          {formatPriceCompact(ownProduct.currentPrice, ownProduct.currency)}
        </dd>
        <dt className="text-slate-500">Their price</dt>
        <dd className={`min-w-0 ${cellWrap}`}>
          {formatPriceCompact(competitor.currentPrice, competitor.currency)}
        </dd>
        <dt className="text-slate-500">Delta</dt>
        <dd className="min-w-0">
          {competitor.priceDelta == null ? (
            '—'
          ) : (
            <span className={competitor.priceDelta > 0 ? 'text-red-700' : 'text-emerald-700'}>
              {formatPriceDelta(competitor.priceDelta, competitor.currency)}
            </span>
          )}
        </dd>
      </dl>
    </li>
  );
}

export default function CompetitorTable({
  ownProduct,
  competitors,
}: {
  ownProduct: Product;
  competitors: CompetitorComparison[];
}) {
  if (competitors.length === 0) {
    return (
      <p className="text-sm text-slate-600">No competitors linked to this product yet.</p>
    );
  }

  return (
    <div className="min-w-0 max-w-full overflow-hidden rounded border border-slate-300 bg-white shadow-sm">
      <ul className="divide-y divide-slate-200 sm:hidden">
        {competitors.map((c) => (
          <CompetitorMobileCard key={c.linkId} ownProduct={ownProduct} competitor={c} />
        ))}
      </ul>

      <div className="hidden overflow-x-auto sm:block">
        <table className="w-full min-w-0 table-fixed text-xs sm:text-sm">
          <colgroup>
            <col className="w-[36%]" />
            <col className="w-[12%]" />
            <col className="w-[18%]" />
            <col className="w-[18%]" />
            <col className="w-[16%]" />
          </colgroup>
          <thead className="border-b border-slate-300 bg-slate-100 text-left text-amazon-navy">
            <tr>
              <th className={`px-2 py-2 font-semibold sm:px-4 sm:py-3 ${cellWrap}`}>Competitor</th>
              <th className="min-w-0 px-2 py-2 font-semibold sm:px-4 sm:py-3">Product ID</th>
              <th className="min-w-0 px-2 py-2 font-semibold sm:px-4 sm:py-3">Your price</th>
              <th className="min-w-0 px-2 py-2 font-semibold sm:px-4 sm:py-3">Their price</th>
              <th className="min-w-0 px-2 py-2 font-semibold sm:px-4 sm:py-3">Delta</th>
            </tr>
          </thead>
          <tbody>
            {competitors.map((c) => (
              <tr key={c.linkId} className="border-t border-slate-200 align-top hover:bg-slate-50/80">
                <td className={`px-2 py-2 font-medium sm:px-4 sm:py-3 ${cellWrap}`}>
                  <Link
                    to={`/products/${c.id}?from=${ownProduct.id}`}
                    className={`block text-amazon-link hover:text-amazon-link-hover hover:underline ${cellWrap}`}
                  >
                    {c.name ?? (
                      c.currentPrice != null ? (
                        <span className="text-slate-600">Product {c.id}</span>
                      ) : (
                        <span className="italic text-slate-400">Fetching from Amazon…</span>
                      )
                    )}
                  </Link>
                </td>
                <td className="min-w-0 px-2 py-2 tabular-nums text-slate-600 sm:px-4 sm:py-3">{c.id}</td>
                <td className={`min-w-0 px-2 py-2 sm:px-4 sm:py-3 ${cellWrap}`}>
                  {formatPriceCompact(ownProduct.currentPrice, ownProduct.currency)}
                </td>
                <td className={`min-w-0 px-2 py-2 sm:px-4 sm:py-3 ${cellWrap}`}>
                  {formatPriceCompact(c.currentPrice, c.currency)}
                </td>
                <td className={`min-w-0 px-2 py-2 sm:px-4 sm:py-3 ${cellWrap}`}>
                  {c.priceDelta == null ? (
                    '—'
                  ) : (
                    <span className={c.priceDelta > 0 ? 'text-red-700' : 'text-emerald-700'}>
                      {formatPriceDelta(c.priceDelta, c.currency)}
                    </span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
