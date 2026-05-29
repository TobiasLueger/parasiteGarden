import { useEffect, useRef } from 'react';

export default function RunLog({ log }) {
  const ref = useRef(null);
  useEffect(() => {
    if (ref.current) ref.current.scrollTop = ref.current.scrollHeight;
  }, [log]);

  return (
    <div ref={ref} className="max-h-52 overflow-y-auto font-retro text-lg space-y-0.5">
      {log.map((entry, i) => (
        <div key={i} className="text-[var(--color-muted)] leading-snug">
          <span className="text-[var(--color-toxic)]">&gt; </span>
          {entry.msg}
        </div>
      ))}
    </div>
  );
}
