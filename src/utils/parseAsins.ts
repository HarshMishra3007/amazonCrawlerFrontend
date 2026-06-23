const ASIN_PATTERN = /^[A-Z0-9]{10}$/;

/** Parse ASINs from comma, semicolon, whitespace, or newline-separated text. */
export function parseAsins(text: string): string[] {
  const seen = new Set<string>();
  const result: string[] = [];

  for (const part of text.split(/[\s,;\n]+/)) {
    const asin = part.trim().toUpperCase();
    if (!ASIN_PATTERN.test(asin) || seen.has(asin)) continue;
    seen.add(asin);
    result.push(asin);
  }

  return result;
}

export function formatBulkImportMessage(
  result: { succeeded: number; failed: number; results: { asin: string; success: boolean; message: string }[] },
  noun: string,
): string {
  if (result.failed === 0) {
    return `${result.succeeded} ${noun} added — fetching data from Amazon…`;
  }
  if (result.succeeded === 0) {
    const firstError = result.results.find((r) => !r.success)?.message ?? 'Invalid ASINs';
    return `No ${noun} added — ${firstError}`;
  }
  return `${result.succeeded} ${noun} added, ${result.failed} skipped`;
}
