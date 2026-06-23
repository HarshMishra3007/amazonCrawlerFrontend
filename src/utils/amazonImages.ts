/** Upgrade Amazon thumbnail URLs to a high-resolution variant for display. */
export function toHighResAmazonImage(url: string): string {
  if (!url.includes('media-amazon.com')) return url;
  // Strip size tokens like ._AC_SR38,50_ or ._AC_US40_ and request a large image.
  return url.replace(/\._[A-Z]{2}[^.]*\./, '._AC_SL1500_.');
}

export function normalizeProductImages(images: string[]): string[] {
  const seen = new Set<string>();
  const result: string[] = [];
  for (const raw of images) {
    const url = toHighResAmazonImage(raw);
    if (!seen.has(url)) {
      seen.add(url);
      result.push(url);
    }
  }
  return result.filter(
    (url) => !url.includes('play-icon') && !url.includes('_SR38,50_'),
  );
}
