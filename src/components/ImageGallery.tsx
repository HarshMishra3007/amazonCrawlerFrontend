import { useMemo, useState } from 'react';
import { normalizeProductImages } from '../utils/amazonImages';

export default function ImageGallery({ images }: { images: string[] }) {
  const display = useMemo(() => normalizeProductImages(images), [images]);
  const [active, setActive] = useState(0);

  if (display.length === 0) {
    return (
      <div className="flex h-64 items-center justify-center rounded-xl bg-slate-100 text-slate-400">
        No images yet — run a crawl
      </div>
    );
  }

  const safeActive = Math.min(active, display.length - 1);

  return (
    <div className="min-w-0 max-w-full">
      <img
        src={display[safeActive]}
        alt="Product"
        className="mx-auto h-48 max-h-[50vh] w-full max-w-full rounded-lg border border-slate-200 bg-white object-contain p-2 sm:h-72 md:h-80 sm:p-4"
        loading="lazy"
      />
      {display.length > 1 && (
        <div className="-mx-1 mt-3 flex min-w-0 gap-2 overflow-x-auto pb-1 sm:mx-0">
          {display.slice(0, 8).map((url, i) => (
            <button
              key={url + i}
              type="button"
              onClick={() => setActive(i)}
              className={`h-16 w-16 shrink-0 overflow-hidden rounded-lg border-2 ${
                i === safeActive ? 'border-orange-500' : 'border-slate-200'
              }`}
            >
              <img src={url} alt="" className="h-full w-full object-contain bg-white p-1" loading="lazy" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
