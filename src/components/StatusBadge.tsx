import type { CrawlStatus } from '../types';

const styles: Record<CrawlStatus, string> = {
  SUCCESS: 'bg-emerald-100 text-emerald-800',
  FAILED: 'bg-red-100 text-red-800',
  PENDING: 'bg-amber-100 text-amber-800',
};

export default function StatusBadge({ status }: { status: CrawlStatus | null }) {
  if (!status) {
    return <span className="shrink-0 whitespace-nowrap rounded-full bg-slate-100 px-1.5 py-0.5 text-[10px] text-slate-600 sm:px-2 sm:text-xs">Never crawled</span>;
  }
  return (
    <span className={`shrink-0 whitespace-nowrap rounded-full px-1.5 py-0.5 text-[10px] font-medium sm:px-2 sm:text-xs ${styles[status]}`}>
      {status}
    </span>
  );
}
