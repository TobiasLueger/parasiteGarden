import { useState } from 'react';

export default function CollapsiblePanel({
  title,
  children,
  defaultOpen = false,
  badge,
  embedded = false,
}) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div className={embedded ? 'flex flex-col items-end' : 'fixed z-40 right-4 bottom-4 flex flex-col items-end'}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="pixel-btn flex items-center gap-2 py-1.5"
      >
        <span className={`pixel-label ${open ? 'rotate-90 inline-block' : ''}`}>
          ▶
        </span>
        <span className="uppercase tracking-wide">{title}</span>
        {badge > 0 && (
          <span className="min-w-[1.5rem] h-6 px-1 border-2 border-black bg-[var(--color-blood)] text-xs flex items-center justify-center text-[#f0d0d8] pixel-caption">
            {badge > 99 ? '99+' : badge}
          </span>
        )}
      </button>
      {open && (
        <div className="pixel-panel mt-2 w-72 max-w-[calc(100vw-2rem)] max-h-64 overflow-y-auto p-3 text-lg">
          {children}
        </div>
      )}
    </div>
  );
}
