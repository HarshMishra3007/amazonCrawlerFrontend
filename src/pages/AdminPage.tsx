import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import {
  createCompetitorsBulk,
  createProductsBulk,
  deleteCompetitorLink,
  deleteProduct,
  fetchCompetitorLinks,
  fetchProductCatalog,
  triggerProductCrawl,
  updateCompetitor,
  updateOwnProductAsin,
} from '../api/admin';
import { fetchProducts } from '../api/products';
import { clearAuth, getStoredAuth, storeAuth } from '../api/client';
import OwnProductSelect from '../components/OwnProductSelect';
import StatusBadge from '../components/StatusBadge';
import type { AdminCatalogItem, BulkImportResponse, CrawlStatus, ProductSummary } from '../types';
import { formatBulkImportMessage, parseAsins } from '../utils/parseAsins';
import { formatLinkedOwnProduct } from '../utils/productLabels';

type Tab = 'products' | 'competitors';

const cellWrap = 'min-w-0 break-words whitespace-normal leading-snug [overflow-wrap:anywhere]';

function mergeCrawlFieldsFromCatalog<
  T extends { id: number; lastCrawlAt: string | null; lastCrawlStatus: CrawlStatus | null },
>(items: T[], catalog: AdminCatalogItem[], watchIds: number[]): T[] {
  const catalogById = new Map(catalog.map((c) => [c.id, c]));
  const watchSet = new Set(watchIds);

  return items.map((item) => {
    const remote = catalogById.get(item.id);
    if (!remote) return item;

    if (
      watchSet.has(item.id) &&
      remote.lastCrawlStatus !== 'PENDING' &&
      remote.lastCrawlAt === item.lastCrawlAt &&
      remote.lastCrawlStatus === item.lastCrawlStatus
    ) {
      return { ...item, lastCrawlStatus: 'PENDING' };
    }

    return {
      ...item,
      lastCrawlStatus: remote.lastCrawlStatus,
      lastCrawlAt: remote.lastCrawlAt,
    };
  });
}

function CrawlTimeCell({ value }: { value: string | null }) {
  if (!value) {
    return <span className="text-slate-400">—</span>;
  }
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) {
    return <span className="text-slate-400">—</span>;
  }
  return (
    <span className="block min-w-0 leading-tight">
      <span className="block text-[10px] sm:text-xs">
        {d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
      </span>
      <span className="block text-[10px] text-slate-400 sm:text-xs">
        {d.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })}
      </span>
    </span>
  );
}

function RowActions({
  onCrawl,
  onEdit,
  onDelete,
  compact,
}: {
  onCrawl: () => void;
  onEdit: () => void;
  onDelete: () => void;
  compact?: boolean;
}) {
  return (
    <div
      className={
        compact
          ? 'flex min-w-0 flex-wrap gap-x-3 gap-y-1 text-xs'
          : 'flex min-w-0 flex-col items-start gap-0.5 text-[11px] lg:flex-row lg:flex-wrap lg:gap-x-2 lg:gap-y-1 lg:text-sm'
      }
    >
      <button type="button" onClick={onCrawl} className="shrink-0 text-amazon-orange-dark hover:underline">
        Crawl
      </button>
      <button type="button" onClick={onEdit} className="shrink-0 text-slate-600 hover:underline">
        Edit
      </button>
      <button type="button" onClick={onDelete} className="shrink-0 text-red-600 hover:underline">
        Delete
      </button>
    </div>
  );
}

export default function AdminPage() {
  const [authed, setAuthed] = useState(!!getStoredAuth());
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState<string | null>(null);

  const [tab, setTab] = useState<Tab>('products');
  const [products, setProducts] = useState<ProductSummary[]>([]);
  const [competitorLinks, setCompetitorLinks] = useState<AdminCatalogItem[]>([]);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [productAsinsText, setProductAsinsText] = useState('');
  const [competitorAsinsText, setCompetitorAsinsText] = useState('');
  const [ownProductId, setOwnProductId] = useState<number | ''>('');
  const [bulkFailures, setBulkFailures] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [editingProductId, setEditingProductId] = useState<number | null>(null);
  const [editProductAsin, setEditProductAsin] = useState('');
  const [editingLinkId, setEditingLinkId] = useState<number | null>(null);
  const [editCompetitorAsin, setEditCompetitorAsin] = useState('');
  const [editCompetitorOwnProductId, setEditCompetitorOwnProductId] = useState<number | ''>('');
  const [crawlWatchActive, setCrawlWatchActive] = useState(false);
  const [crawlWatchIds, setCrawlWatchIds] = useState<number[]>([]);

  const markCrawlPending = (ids: number[]) => {
    const idSet = new Set(ids);
    setProducts((prev) =>
      prev.map((p) => (idSet.has(p.id) ? { ...p, lastCrawlStatus: 'PENDING' as const } : p)),
    );
    setCompetitorLinks((prev) =>
      prev.map((c) => (idSet.has(c.id) ? { ...c, lastCrawlStatus: 'PENDING' as const } : c)),
    );
  };

  const beginCrawlWatch = (ids: number[]) => {
    if (ids.length > 0) {
      markCrawlPending(ids);
      setCrawlWatchIds((prev) => [...new Set([...prev, ...ids])]);
    }
    setCrawlWatchActive(true);
  };

  const refreshCrawlStatus = async (extraWatchIds: number[] = []) => {
    const activeWatchIds = [...new Set([...crawlWatchIds, ...extraWatchIds])];
    const [p, catalog] = await Promise.all([
      fetchProducts(undefined, { fresh: true }),
      fetchProductCatalog(),
    ]);
    const mergedProducts = mergeCrawlFieldsFromCatalog(p, catalog, activeWatchIds);
    setProducts(mergedProducts);

    if (ownProductId !== '') {
      const links = await fetchCompetitorLinks(Number(ownProductId));
      setCompetitorLinks(mergeCrawlFieldsFromCatalog(links, catalog, activeWatchIds));
    }

    const stillWatching = activeWatchIds.filter((id) => {
      const remote = catalog.find((item) => item.id === id);
      return remote?.lastCrawlStatus === 'PENDING';
    });
    setCrawlWatchIds(stillWatching);

    const anyPending =
      catalog.some((item) => item.lastCrawlStatus === 'PENDING') || stillWatching.length > 0;
    if (!anyPending) setCrawlWatchActive(false);
    return mergedProducts;
  };

  const loadProducts = async () => {
    const [p, catalog] = await Promise.all([
      fetchProducts(undefined, { fresh: true }),
      fetchProductCatalog(),
    ]);
    const mergedProducts = mergeCrawlFieldsFromCatalog(p, catalog, []);
    setProducts(mergedProducts);

    const pendingIds = catalog
      .filter((item) => item.lastCrawlStatus === 'PENDING')
      .map((item) => item.id);
    if (pendingIds.length > 0) {
      setCrawlWatchIds(pendingIds);
      setCrawlWatchActive(true);
    }

    if (mergedProducts.length > 0 && ownProductId === '') setOwnProductId(mergedProducts[0].id);
    if (
      mergedProducts.length > 0 &&
      ownProductId !== '' &&
      !mergedProducts.some((product) => product.id === ownProductId)
    ) {
      setOwnProductId(mergedProducts[0].id);
    }
    if (mergedProducts.length === 0) setOwnProductId('');
    return { products: mergedProducts, catalog };
  };

  const loadCompetitorLinks = async (productId: number, catalog?: AdminCatalogItem[]) => {
    const links = await fetchCompetitorLinks(productId);
    const mergedLinks = catalog
      ? mergeCrawlFieldsFromCatalog(links, catalog, crawlWatchIds)
      : links;
    setCompetitorLinks(mergedLinks);
    return mergedLinks;
  };

  const load = async () => {
    const { products: mergedProducts, catalog } = await loadProducts();
    if (mergedProducts.length > 0 && ownProductId !== '') {
      await loadCompetitorLinks(Number(ownProductId), catalog);
    } else {
      setCompetitorLinks([]);
    }
  };

  useEffect(() => {
    if (authed) load().catch(() => setError('Failed to load admin data'));
  }, [authed]);

  useEffect(() => {
    if (!authed || ownProductId === '') return;
    fetchProductCatalog()
      .then((catalog) =>
        fetchCompetitorLinks(Number(ownProductId)).then((links) =>
          setCompetitorLinks(mergeCrawlFieldsFromCatalog(links, catalog, crawlWatchIds)),
        ),
      )
      .catch(() => setError('Failed to load competitor links'));
  }, [authed, ownProductId]);

  const hasPendingCrawl =
    crawlWatchActive ||
    products.some((p) => p.lastCrawlStatus === 'PENDING') ||
    competitorLinks.some((c) => c.lastCrawlStatus === 'PENDING');

  useEffect(() => {
    if (!authed || !hasPendingCrawl) return;

    void refreshCrawlStatus();
    const interval = window.setInterval(() => {
      refreshCrawlStatus().catch(() => {});
    }, 3000);
    return () => window.clearInterval(interval);
  }, [authed, hasPendingCrawl]);

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    storeAuth(username, password);
    try {
      await fetchProductCatalog();
      setAuthed(true);
    } catch {
      clearAuth();
      setLoginError('Invalid credentials');
    }
  };

  const handleLogout = () => {
    clearAuth();
    setAuthed(false);
  };

  const notify = (msg: string) => {
    setMessage(msg);
    setError(null);
    setTimeout(() => setMessage(null), 4000);
  };

  const notifyBulkResult = (result: BulkImportResponse, noun: string) => {
    notify(formatBulkImportMessage(result, noun));
    const failures = result.results.filter((item) => !item.success).map((item) => `${item.asin}: ${item.message}`);
    setBulkFailures(failures);
  };

  const handleAddProducts = async (e: FormEvent) => {
    e.preventDefault();
    const asins = parseAsins(productAsinsText);
    if (asins.length === 0) {
      setError('Enter at least one valid ASIN (10 characters, one per line or comma-separated)');
      return;
    }
    setSubmitting(true);
    setBulkFailures([]);
    try {
      const result = await createProductsBulk(asins);
      setProductAsinsText('');
      notifyBulkResult(result, asins.length === 1 ? 'product' : 'products');
      const newIds = result.results
        .filter((item) => item.success && item.productId != null)
        .map((item) => item.productId as number);
      if (newIds.length > 0) beginCrawlWatch(newIds);
      await refreshCrawlStatus(newIds);
    } catch {
      setError('Failed to add products — check ASIN format');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteOwnProduct = async (id: number) => {
    if (
      !confirm(
        'Delete this product and ALL linked competitors and their crawl history? This cannot be undone.',
      )
    ) {
      return;
    }
    try {
      await deleteProduct(id);
      notify('Product and linked competitors deleted');
      await load();
    } catch {
      setError('Failed to delete product');
      await load();
    }
  };

  const handleDeleteCompetitor = async (item: AdminCatalogItem) => {
    if (item.linkId == null) {
      setError('Cannot delete competitor — missing link id');
      return;
    }
    if (
      !confirm(
        `Remove competitor product ${item.id} from your product? Your own product will not be deleted.`,
      )
    ) {
      return;
    }
    try {
      await deleteCompetitorLink(item.linkId, item.ownProductId ?? undefined);
      notify('Competitor removed');
      await load();
    } catch {
      setError('Failed to remove competitor');
      await load();
    }
  };

  const handleAddCompetitors = async (e: FormEvent) => {
    e.preventDefault();
    if (!ownProductId) {
      setError('Select your product before adding competitors');
      return;
    }
    const asins = parseAsins(competitorAsinsText);
    if (asins.length === 0) {
      setError('Enter at least one valid competitor ASIN');
      return;
    }
    setSubmitting(true);
    setBulkFailures([]);
    try {
      const result = await createCompetitorsBulk(asins, ownProductId);
      setCompetitorAsinsText('');
      notifyBulkResult(result, asins.length === 1 ? 'competitor' : 'competitors');
      const newIds = result.results
        .filter((item) => item.success && item.productId != null)
        .map((item) => item.productId as number);
      beginCrawlWatch([ownProductId, ...newIds]);
      await refreshCrawlStatus([ownProductId, ...newIds]);
    } catch {
      setError('Failed to add competitors');
    } finally {
      setSubmitting(false);
    }
  };

  const handleOwnProductCrawl = async (id: number) => {
    try {
      await triggerProductCrawl(id);
      let watchIds = [id];
      try {
        const links = await fetchCompetitorLinks(id);
        watchIds = [id, ...links.map((l) => l.id)];
        if (ownProductId === id) setCompetitorLinks(links);
      } catch {
        // competitor links optional for status watch
      }
      beginCrawlWatch(watchIds);
      notify('Crawl started for your product and all linked competitors');
      await refreshCrawlStatus(watchIds);
    } catch {
      setError('Could not start crawl — another crawl may already be running');
    }
  };

  const handleCompetitorCrawl = async (id: number) => {
    try {
      await triggerProductCrawl(id);
      beginCrawlWatch([id]);
      notify(`Crawl started for competitor product ${id}`);
      await refreshCrawlStatus([id]);
    } catch {
      setError('Could not start crawl — another crawl may already be running');
    }
  };

  const startEditProduct = (product: ProductSummary) => {
    setEditingLinkId(null);
    setEditingProductId(product.id);
    setEditProductAsin(product.asin);
  };

  const cancelEditProduct = () => {
    setEditingProductId(null);
    setEditProductAsin('');
  };

  const saveEditProduct = async (productId: number) => {
    const asin = editProductAsin.trim().toUpperCase();
    if (!/^[A-Z0-9]{10}$/.test(asin)) {
      setError('Enter a valid 10-character Amazon listing ID');
      return;
    }
    try {
      await updateOwnProductAsin(productId, asin);
      cancelEditProduct();
      let watchIds = [productId];
      try {
        const links = await fetchCompetitorLinks(productId);
        watchIds = [productId, ...links.map((l) => l.id)];
        if (ownProductId === productId) setCompetitorLinks(links);
      } catch {
        // ignore
      }
      beginCrawlWatch(watchIds);
      notify('Product updated — crawling your product and all linked competitors…');
      await refreshCrawlStatus(watchIds);
    } catch {
      setError('Failed to update product — check listing ID or duplicates');
    }
  };

  const startEditCompetitor = (item: AdminCatalogItem) => {
    setEditingProductId(null);
    setEditingLinkId(item.linkId);
    setEditCompetitorAsin(item.asin);
    setEditCompetitorOwnProductId(item.ownProductId ?? ownProductId);
  };

  const cancelEditCompetitor = () => {
    setEditingLinkId(null);
    setEditCompetitorAsin('');
    setEditCompetitorOwnProductId('');
  };

  const saveEditCompetitor = async (item: AdminCatalogItem) => {
    if (item.linkId == null) return;
    const asin = editCompetitorAsin.trim().toUpperCase();
    if (!/^[A-Z0-9]{10}$/.test(asin)) {
      setError('Enter a valid 10-character Amazon listing ID');
      return;
    }
    if (!editCompetitorOwnProductId) {
      setError('Select the own product to link this competitor to');
      return;
    }

    try {
      await updateCompetitor(item.linkId, asin, Number(editCompetitorOwnProductId));

      cancelEditCompetitor();
      const linkedOwnId = Number(editCompetitorOwnProductId);
      if (linkedOwnId !== ownProductId) {
        setOwnProductId(linkedOwnId);
      }
      let watchIds = [item.id];
      try {
        const links = await fetchCompetitorLinks(linkedOwnId);
        watchIds = [linkedOwnId, ...links.map((l) => l.id)];
        setCompetitorLinks(links);
      } catch {
        // ignore
      }
      beginCrawlWatch(watchIds);
      notify('Competitor updated — crawling linked product and all its competitors…');
      await refreshCrawlStatus(watchIds);
    } catch {
      setError('Failed to update competitor — check listing ID, product link, or duplicates');
    }
  };

  if (!authed) {
    return (
      <div className="mx-auto w-full max-w-md rounded border border-slate-300 bg-white p-6 shadow-sm sm:p-8">
        <h1 className="text-xl font-bold text-amazon-navy">Admin sign in</h1>
        <form onSubmit={handleLogin} className="mt-6 space-y-4">
          <div>
            <label className="block text-sm text-slate-600">Username</label>
            <input
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
            />
          </div>
          <div>
            <label className="block text-sm text-slate-600">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
            />
          </div>
          {loginError && <p className="text-sm text-red-600">{loginError}</p>}
          <button
            type="submit"
            className="w-full rounded bg-gradient-to-b from-[#f7dfa5] to-amazon-orange py-2 font-medium text-amazon-navy shadow-sm hover:from-[#f0c14b] hover:to-amazon-orange-dark"
          >
            Sign in
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="min-w-0 max-w-full">
      <div className="mb-4 flex flex-col gap-3 border-b border-slate-300 pb-3 sm:mb-6 sm:flex-row sm:items-start sm:justify-between sm:pb-4">
        <div>
          <h1 className="text-xl font-bold text-amazon-navy sm:text-2xl">Admin</h1>
          <p className="mt-1 text-sm text-slate-600">Manage products, competitors, and crawls</p>
        </div>
        <button onClick={handleLogout} className="text-sm text-amazon-link hover:text-amazon-link-hover hover:underline">
          Log out
        </button>
      </div>

      {message && <p className="mt-4 rounded-lg bg-emerald-50 px-4 py-2 text-sm text-emerald-800">{message}</p>}
      {error && <p className="mt-4 rounded-lg bg-red-50 px-4 py-2 text-sm text-red-800">{error}</p>}
      {bulkFailures.length > 0 && (
        <div className="mt-4 rounded-lg bg-amber-50 px-4 py-2 text-sm text-amber-900">
          <p className="font-medium">Some ASINs were skipped:</p>
          <ul className="mt-1 list-inside list-disc">
            {bulkFailures.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        </div>
      )}
      {hasPendingCrawl && (
        <p className="mt-4 text-sm text-slate-500">Crawl in progress — status updates automatically…</p>
      )}

      <div className="mt-4 flex gap-1 border-b border-slate-200 sm:mt-6 sm:gap-2">
        {(['products', 'competitors'] as Tab[]).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={`flex-1 border-b-2 px-3 py-2.5 text-sm font-medium capitalize sm:flex-none sm:px-4 ${
              tab === t ? 'border-amazon-orange text-amazon-orange-dark' : 'border-transparent text-slate-500'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {tab === 'products' && (
        <div className="mt-6 min-w-0 max-w-full">
          <form onSubmit={handleAddProducts} className="space-y-3">
            <div>
              <label htmlFor="product-asins" className="block text-sm font-medium text-slate-600">
                ASINs (one per line or comma-separated)
              </label>
              <textarea
                id="product-asins"
                placeholder={'B0BDHWDR12\nB0C1H26C3W'}
                value={productAsinsText}
                onChange={(e) => setProductAsinsText(e.target.value.toUpperCase())}
                rows={4}
                disabled={submitting}
                className="mt-1 w-full min-w-0 rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm uppercase"
              />
            </div>
            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded bg-gradient-to-b from-[#f7dfa5] to-amazon-orange px-4 py-2.5 text-sm font-medium text-amazon-navy shadow-sm hover:from-[#f0c14b] hover:to-amazon-orange-dark disabled:opacity-50 sm:w-auto"
            >
              Add products
            </button>
          </form>
          <p className="mt-3 text-sm text-slate-500">
            Edit updates the Amazon listing ID and re-crawls your product with all linked competitors.
          </p>
          <div className="-mx-2 mt-3 overflow-x-auto rounded border border-slate-200 sm:mx-0 sm:mt-4">
            <table className="min-w-[480px] w-full text-[11px] sm:min-w-[640px] sm:text-sm">
              <thead className="bg-slate-50 text-left text-slate-600">
                <tr>
                  <th className="px-2 py-2 sm:px-4 sm:py-3">Product ID</th>
                  <th className="px-2 py-2 sm:px-4 sm:py-3">Name</th>
                  <th className="px-2 py-2 sm:px-4 sm:py-3">Status</th>
                  <th className="px-2 py-2 sm:px-4 sm:py-3">Last crawl</th>
                  <th className="px-2 py-2 sm:px-4 sm:py-3">Actions</th>
                </tr>
              </thead>
              <tbody>
                {products.map((p) => (
                  <tr key={p.id} className="border-t border-slate-100">
                    <td className="px-2 py-2 font-medium sm:px-4 sm:py-3">{p.id}</td>
                    <td className="px-2 py-2 sm:px-4 sm:py-3">
                      {editingProductId === p.id ? (
                        <div>
                          <span className="mb-1 block text-xs text-slate-500">Amazon listing ID</span>
                          <input
                            value={editProductAsin}
                            onChange={(e) => setEditProductAsin(e.target.value.toUpperCase())}
                            maxLength={10}
                            className="w-full max-w-xs rounded border border-slate-300 px-2 py-1 font-mono text-xs uppercase"
                          />
                        </div>
                      ) : (
                        p.name ?? '—'
                      )}
                    </td>
                    <td className="px-2 py-2 sm:px-4 sm:py-3"><StatusBadge status={p.lastCrawlStatus} /></td>
                    <td className="min-w-0 px-2 py-2 sm:px-4 sm:py-3"><CrawlTimeCell value={p.lastCrawlAt} /></td>
                    <td className="min-w-0 px-2 py-2 sm:px-4 sm:py-3">
                      {editingProductId === p.id ? (
                        <>
                          <button
                            type="button"
                            onClick={() => saveEditProduct(p.id)}
                            className="mr-2 text-orange-600 hover:underline"
                          >
                            Save
                          </button>
                          <button type="button" onClick={cancelEditProduct} className="text-slate-500 hover:underline">
                            Cancel
                          </button>
                        </>
                      ) : (
                        <RowActions
                          onCrawl={() => handleOwnProductCrawl(p.id)}
                          onEdit={() => startEditProduct(p)}
                          onDelete={() => handleDeleteOwnProduct(p.id)}
                        />
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'competitors' && (
        <div className="mt-4 min-w-0 max-w-full sm:mt-6">
          <form onSubmit={handleAddCompetitors} className="space-y-4">
            <OwnProductSelect
              products={products}
              value={ownProductId}
              onChange={setOwnProductId}
              disabled={submitting || products.length === 0}
            />
            <div>
              <label htmlFor="competitor-asins" className="block text-sm font-medium text-slate-600">
                Competitor ASINs (one per line or comma-separated)
              </label>
              <textarea
                id="competitor-asins"
                placeholder={'B0C1H26C3W\nB0CHWRXHQS'}
                value={competitorAsinsText}
                onChange={(e) => setCompetitorAsinsText(e.target.value.toUpperCase())}
                rows={4}
                disabled={submitting || !ownProductId}
                className="mt-1 w-full min-w-0 rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm uppercase disabled:bg-slate-50"
              />
            </div>
            <button
              type="submit"
              disabled={submitting || !ownProductId}
              className="w-full rounded bg-gradient-to-b from-[#f7dfa5] to-amazon-orange px-4 py-2.5 text-sm font-medium text-amazon-navy shadow-sm hover:from-[#f0c14b] hover:to-amazon-orange-dark disabled:opacity-50 sm:w-auto"
            >
              Add competitors
            </button>
          </form>
          <p className="mt-3 text-sm text-slate-500">
            Edit changes the Amazon listing ID and/or linked own product, then re-crawls that product and all its competitors.
          </p>

          {competitorLinks.length === 0 ? (
            <p className="mt-3 rounded border border-slate-200 px-4 py-6 text-center text-sm text-slate-400 sm:mt-4">
              No competitors linked to this product yet
            </p>
          ) : (
            <>
              <ul className="mt-3 divide-y divide-slate-200 rounded border border-slate-200 lg:hidden sm:mt-4">
                {competitorLinks.map((item) => (
                  <li key={item.linkId ?? item.id} className="px-3 py-3 sm:px-4">
                    <div className="flex items-start justify-between gap-2">
                      <span className="shrink-0 rounded bg-slate-100 px-1.5 py-0.5 text-[11px] font-medium tabular-nums text-slate-700">
                        #{item.id}
                      </span>
                      <StatusBadge status={item.lastCrawlStatus} />
                    </div>
                    <p className={`mt-2 font-medium text-slate-800 ${cellWrap}`}>{item.name ?? '—'}</p>
                    <p className="mt-1 text-xs text-slate-500">
                      Linked to{' '}
                      <span className={`text-slate-700 ${cellWrap}`}>
                        {formatLinkedOwnProduct(item.ownProductId, item.ownProductName, products)}
                      </span>
                    </p>
                    <div className="mt-2 flex items-start gap-2 text-xs text-slate-500">
                      <span className="shrink-0">Last crawl</span>
                      <CrawlTimeCell value={item.lastCrawlAt} />
                    </div>
                    <div className="mt-3 border-t border-slate-100 pt-3">
                      {editingLinkId === item.linkId ? (
                        <div className="space-y-2">
                          <OwnProductSelect
                            id={`linked-product-mobile-${item.linkId}`}
                            label="Linked own product"
                            className="min-w-0 w-full"
                            products={products}
                            value={editCompetitorOwnProductId}
                            onChange={setEditCompetitorOwnProductId}
                          />
                          <div>
                            <span className="mb-1 block text-xs text-slate-500">Amazon listing ID</span>
                            <input
                              value={editCompetitorAsin}
                              onChange={(e) => setEditCompetitorAsin(e.target.value.toUpperCase())}
                              maxLength={10}
                              className="w-full rounded border border-slate-300 px-2 py-1 font-mono text-xs uppercase"
                            />
                          </div>
                          <div className="flex flex-wrap gap-3">
                            <button
                              type="button"
                              onClick={() => saveEditCompetitor(item)}
                              className="text-orange-600 hover:underline"
                            >
                              Save
                            </button>
                            <button
                              type="button"
                              onClick={cancelEditCompetitor}
                              className="text-slate-500 hover:underline"
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      ) : (
                        <RowActions
                          compact
                          onCrawl={() => handleCompetitorCrawl(item.id)}
                          onEdit={() => startEditCompetitor(item)}
                          onDelete={() => handleDeleteCompetitor(item)}
                        />
                      )}
                    </div>
                  </li>
                ))}
              </ul>

              <div className="mt-3 hidden min-w-0 max-w-full overflow-hidden rounded border border-slate-200 lg:block sm:mt-4">
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[720px] table-fixed text-sm">
                    <colgroup>
                      <col className="w-[7%]" />
                      <col className="w-[24%]" />
                      <col className="w-[24%]" />
                      <col className="w-[11%]" />
                      <col className="w-[16%]" />
                      <col className="w-[18%]" />
                    </colgroup>
                    <thead className="bg-slate-50 text-left text-slate-600">
                      <tr>
                        <th className="min-w-0 px-3 py-3">Product ID</th>
                        <th className={`min-w-0 px-3 py-3 ${cellWrap}`}>Name</th>
                        <th className={`min-w-0 px-3 py-3 ${cellWrap}`}>Linked product</th>
                        <th className="min-w-0 px-3 py-3">Status</th>
                        <th className="min-w-0 px-3 py-3">Last crawl</th>
                        <th className="min-w-0 px-3 py-3">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {competitorLinks.map((item) => (
                        <tr key={item.linkId ?? item.id} className="border-t border-slate-100 align-top">
                          <td className="min-w-0 px-3 py-3 font-medium tabular-nums">{item.id}</td>
                          <td className={`px-3 py-3 ${cellWrap}`}>{item.name ?? '—'}</td>
                          <td className={`min-w-0 px-3 py-3 ${cellWrap}`}>
                            {editingLinkId === item.linkId ? (
                              <OwnProductSelect
                                id={`linked-product-${item.linkId}`}
                                label=""
                                className="min-w-0 w-full max-w-md"
                                products={products}
                                value={editCompetitorOwnProductId}
                                onChange={setEditCompetitorOwnProductId}
                              />
                            ) : (
                              formatLinkedOwnProduct(item.ownProductId, item.ownProductName, products)
                            )}
                          </td>
                          <td className="min-w-0 px-3 py-3">
                            <StatusBadge status={item.lastCrawlStatus} />
                          </td>
                          <td className="min-w-0 px-3 py-3">
                            <CrawlTimeCell value={item.lastCrawlAt} />
                          </td>
                          <td className="min-w-0 px-3 py-3">
                            {editingLinkId === item.linkId ? (
                              <div className="space-y-2">
                                <div>
                                  <span className="mb-1 block text-xs text-slate-500">Amazon listing ID</span>
                                  <input
                                    value={editCompetitorAsin}
                                    onChange={(e) => setEditCompetitorAsin(e.target.value.toUpperCase())}
                                    maxLength={10}
                                    className="w-full max-w-xs rounded border border-slate-300 px-2 py-1 font-mono text-xs uppercase"
                                  />
                                </div>
                                <div className="flex flex-wrap gap-3">
                                  <button
                                    type="button"
                                    onClick={() => saveEditCompetitor(item)}
                                    className="text-orange-600 hover:underline"
                                  >
                                    Save
                                  </button>
                                  <button
                                    type="button"
                                    onClick={cancelEditCompetitor}
                                    className="text-slate-500 hover:underline"
                                  >
                                    Cancel
                                  </button>
                                </div>
                              </div>
                            ) : (
                              <RowActions
                                onCrawl={() => handleCompetitorCrawl(item.id)}
                                onEdit={() => startEditCompetitor(item)}
                                onDelete={() => handleDeleteCompetitor(item)}
                              />
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
