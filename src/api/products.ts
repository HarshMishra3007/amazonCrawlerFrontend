import { publicApi } from './client';
import { cacheKeys, fetchWithCache, invalidateCache, prefetch } from './cache';
import type { ProductDetailBundle, ProductSummary } from '../types';

async function loadProducts(): Promise<ProductSummary[]> {
  const { data } = await publicApi.get<ProductSummary[]>('/api/products');
  return data;
}

async function loadProductDetail(id: number): Promise<ProductDetailBundle> {
  const { data } = await publicApi.get<ProductDetailBundle>(`/api/products/${id}/detail`);
  return data;
}

export async function fetchProducts(
  onStale?: (data: ProductSummary[]) => void,
  options?: { fresh?: boolean },
): Promise<ProductSummary[]> {
  if (options?.fresh) {
    invalidateCache('products:');
    return loadProducts();
  }
  return fetchWithCache(cacheKeys.products, loadProducts, { onStale });
}

export async function fetchProductDetail(
  id: number,
  onStale?: (data: ProductDetailBundle) => void,
  options?: { fresh?: boolean },
): Promise<ProductDetailBundle> {
  const key = cacheKeys.productDetail(id);
  if (options?.fresh) {
    invalidateCache(key);
    return loadProductDetail(id);
  }
  return fetchWithCache(key, () => loadProductDetail(id), { onStale });
}

export function prefetchProductDetail(id: number): void {
  prefetch(cacheKeys.productDetail(id), () => loadProductDetail(id));
}

export function invalidateProductCaches(productId?: number): void {
  invalidateCache('products:');
  if (productId != null) {
    invalidateCache(cacheKeys.productDetail(productId));
  }
}
