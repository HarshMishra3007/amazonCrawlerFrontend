import { useState } from 'react';

const COLLAPSED_LINES = 6;

export default function CollapsibleDescription({ text }: { text: string }) {
  const [expanded, setExpanded] = useState(false);
  const lines = text.split('\n');
  const isLong = text.length > 420 || lines.length > COLLAPSED_LINES;

  const displayText =
    expanded || !isLong ? text : lines.slice(0, COLLAPSED_LINES).join('\n').slice(0, 420) + '…';

  return (
    <div className="min-w-0 max-w-full">
      <p className="min-w-0 break-words whitespace-pre-line text-sm leading-relaxed text-slate-700 [overflow-wrap:anywhere]">
        {displayText}
      </p>
      {isLong && (
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          className="mt-2 text-sm font-medium text-orange-600 hover:text-orange-700"
        >
          {expanded ? 'Read less' : 'Read more'}
        </button>
      )}
    </div>
  );
}
