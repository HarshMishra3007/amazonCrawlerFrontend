import type { ProductSummary } from '../types';

export function truncate(text: string, max: number): string {
  return text.length <= max ? text : `${text.slice(0, max - 1)}…`;
}

export function formatOwnProductLabel(
  product: Pick<ProductSummary, 'id' | 'name'>,
  options?: { maxNameLength?: number },
): string {
  const maxNameLength = options?.maxNameLength ?? 48;
  if (product.name) {
    return `Product ${product.id} · ${truncate(product.name, maxNameLength)}`;
  }
  return `Product ${product.id}`;
}

export function formatLinkedOwnProduct(
  ownProductId: number | null | undefined,
  ownProductName: string | null | undefined,
  products: ProductSummary[],
): string {
  if (ownProductId == null) return '—';

  const fromList = products.find((product) => product.id === ownProductId);
  if (fromList?.name) {
    return formatOwnProductLabel(fromList);
  }
  if (ownProductName) {
    return `Product ${ownProductId} · ${truncate(ownProductName, 48)}`;
  }
  return `Product ${ownProductId}`;
}
