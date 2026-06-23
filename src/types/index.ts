export type ProductType = 'OWN' | 'COMPETITOR';
export type CrawlStatus = 'SUCCESS' | 'FAILED' | 'PENDING';

export interface Product {
  id: number;
  asin: string;
  name: string | null;
  description: string | null;
  currentPrice: number | null;
  currency: string;
  seller: string | null;
  images: string[];
  type: ProductType;
  lastCrawlAt: string | null;
  lastCrawlStatus: CrawlStatus | null;
  lastCrawlError: string | null;
}

export interface PriceHistoryPoint {
  date: string;
  price: number;
}

export interface CompetitorComparison {
  linkId: number;
  id: number;
  asin: string;
  name: string | null;
  currentPrice: number | null;
  currency: string;
  priceDelta: number | null;
  priceHistory: PriceHistoryPoint[];
}

export interface ProductSummary {
  id: number;
  asin: string;
  name: string | null;
  currentPrice: number | null;
  currency: string;
  lastCrawlAt: string | null;
  lastCrawlStatus: CrawlStatus | null;
}

export interface ProductDetailBundle {
  product: Product;
  priceHistory: PriceHistoryPoint[];
  competitors: CompetitorComparison[];
}

export interface AdminCatalogItem {
  id: number;
  linkId: number | null;
  ownProductId: number | null;
  ownProductName: string | null;
  asin: string;
  name: string | null;
  type: ProductType;
  lastCrawlAt: string | null;
  lastCrawlStatus: CrawlStatus | null;
  lastCrawlError: string | null;
}

export interface BulkImportItemResult {
  asin: string;
  success: boolean;
  message: string;
  productId: number | null;
}

export interface BulkImportResponse {
  succeeded: number;
  failed: number;
  results: BulkImportItemResult[];
}

/** @deprecated use AdminCatalogItem */
export type CrawlStatusItem = AdminCatalogItem;
