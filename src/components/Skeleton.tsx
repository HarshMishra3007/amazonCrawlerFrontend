function Skeleton({ className }: { className?: string }) {
  return <div className={`animate-pulse rounded-lg bg-slate-200 ${className ?? ''}`} />;
}

export function ProductListSkeleton() {
  return (
    <div>
      <Skeleton className="mb-6 h-8 w-48" />
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {[1, 2].map((i) => (
          <div key={i} className="rounded-xl border border-slate-200 bg-white p-5">
            <Skeleton className="h-5 w-3/4" />
            <Skeleton className="mt-3 h-4 w-24" />
            <Skeleton className="mt-4 h-7 w-32" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function ProductDetailSkeleton() {
  return (
    <div className="min-w-0 max-w-full">
      <Skeleton className="h-4 w-32" />
      <div className="mt-3 grid min-w-0 gap-4 md:grid-cols-2 md:gap-8">
        <Skeleton className="h-48 min-w-0 sm:h-72" />
        <div className="min-w-0 space-y-3">
          <Skeleton className="h-4 w-40" />
          <Skeleton className="h-8 w-full" />
          <Skeleton className="h-10 w-36" />
          <Skeleton className="h-32 w-full" />
        </div>
      </div>
    </div>
  );
}
