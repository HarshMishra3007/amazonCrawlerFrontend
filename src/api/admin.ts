import { getAdminApi } from './client';
import { invalidateProductCaches } from './products';
import type { AdminCatalogItem, BulkImportResponse, Product } from '../types';

export async function createProduct(asin: string): Promise<Product> {
  const { data } = await getAdminApi().post<Product>('/api/admin/products', { asin });
  invalidateProductCaches();
  return data;
}

export async function createProductsBulk(asins: string[]): Promise<BulkImportResponse> {
  const { data } = await getAdminApi().post<BulkImportResponse>('/api/admin/products/bulk', { asins });
  invalidateProductCaches();
  return data;
}

export async function deleteProduct(id: number): Promise<void> {
  await getAdminApi().delete(`/api/admin/products/${id}`);
  invalidateProductCaches(id);
}

export async function createCompetitor(asin: string, ownProductId: number): Promise<Product> {
  const { data } = await getAdminApi().post<Product>('/api/admin/competitors', { asin, ownProductId });
  invalidateProductCaches(ownProductId);
  return data;
}

export async function createCompetitorsBulk(
  asins: string[],
  ownProductId: number,
): Promise<BulkImportResponse> {
  const { data } = await getAdminApi().post<BulkImportResponse>('/api/admin/competitors/bulk', {
    asins,
    ownProductId,
  });
  invalidateProductCaches(ownProductId);
  return data;
}

export async function updateOwnProductAsin(productId: number, asin: string): Promise<Product> {
  const { data } = await getAdminApi().put<Product>(`/api/admin/products/${productId}/asin`, { asin });
  invalidateProductCaches(productId);
  return data;
}

export async function updateCompetitor(
  linkId: number,
  asin: string,
  ownProductId: number,
): Promise<AdminCatalogItem> {
  const { data } = await getAdminApi().put<AdminCatalogItem>(`/api/admin/competitors/${linkId}`, {
    asin,
    ownProductId,
  });
  invalidateProductCaches(ownProductId);
  return data;
}

export async function updateCompetitorAsin(linkId: number, asin: string, ownProductId?: number): Promise<Product> {
  const { data } = await getAdminApi().put<Product>(`/api/admin/competitors/${linkId}/asin`, { asin });
  invalidateProductCaches(ownProductId);
  return data;
}

export async function updateCompetitorOwnProduct(
  linkId: number,
  ownProductId: number,
): Promise<AdminCatalogItem> {
  const { data } = await getAdminApi().put<AdminCatalogItem>(`/api/admin/competitors/${linkId}/own-product`, {
    ownProductId,
  });
  invalidateProductCaches(ownProductId);
  return data;
}

export async function deleteCompetitorLink(linkId: number, ownProductId?: number): Promise<void> {
  await getAdminApi().delete(`/api/admin/competitors/${linkId}`);
  invalidateProductCaches(ownProductId);
}

export async function fetchCompetitorLinks(ownProductId: number): Promise<AdminCatalogItem[]> {
  const { data } = await getAdminApi().get<AdminCatalogItem[]>('/api/admin/competitors', {
    params: { ownProductId },
  });
  return data;
}

export async function triggerFullCrawl(): Promise<void> {
  await getAdminApi().post('/api/admin/crawl');
  invalidateProductCaches();
}

export async function triggerProductCrawl(productId: number): Promise<void> {
  await getAdminApi().post(`/api/admin/crawl/${productId}`);
  invalidateProductCaches(productId);
}

export async function fetchProductCatalog(): Promise<AdminCatalogItem[]> {
  const { data } = await getAdminApi().get<AdminCatalogItem[]>('/api/admin/crawl/status');
  return data;
}

/** @deprecated use fetchProductCatalog */
export const fetchCrawlStatus = fetchProductCatalog;
