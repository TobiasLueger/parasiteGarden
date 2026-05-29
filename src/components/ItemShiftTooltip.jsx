import { RARITY_LABELS } from '../game/constants.js';
import { getItemShiftDetails } from '../game/glossary.js';

export function ItemShiftTooltipContent({ itemId }) {
  const details = getItemShiftDetails(itemId);
  if (!details) return null;

  const { item, typeLabel, triggerLabel, scopeLabel, resources } = details;

  return (
    <div className="space-y-2 text-left font-retro">
      <div>
        <p className="font-retro text-xl text-[var(--color-spore)]">{item.name}</p>
        <p className="pixel-caption uppercase text-[var(--color-muted)]">
          {RARITY_LABELS[item.rarity]} · {typeLabel}
        </p>
      </div>

      <p className="text-lg text-[var(--color-ghost)] leading-snug border-l-2 border-[var(--color-toxic)] pl-2">
        {item.description}
      </p>

      <div className="text-base text-[var(--color-muted)] space-y-0.5">
        <p>
          <span className="text-[var(--color-border)]">Auslösung:</span> {triggerLabel}
        </p>
        {scopeLabel && (
          <p>
            <span className="text-[var(--color-border)]">Reichweite:</span> {scopeLabel}
          </p>
        )}
      </div>

      {resources.length > 0 && (
        <div className="pt-1 border-t-2 border-[var(--color-border-dim)] space-y-1.5">
          <p className="pixel-caption uppercase text-[#80b0d0]">Ressourcen</p>
          {resources.map((r) => (
            <div key={r.key} className="text-base">
              <span className={r.meta?.color || 'text-[var(--color-ghost)]'}>{r.title}</span>
              <span className="text-[var(--color-muted)]"> — </span>
              <span className="text-[var(--color-muted)]">{r.body}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function ItemShiftTooltip({ itemId, show }) {
  if (!show || !itemId) return null;

  return (
    <div
      role="tooltip"
      className="absolute z-[100] bottom-full left-1/2 -translate-x-1/2 mb-2 w-[min(320px,calc(100vw-2rem))] pixel-panel p-3 pointer-events-none"
    >
      <ItemShiftTooltipContent itemId={itemId} />
      <div
        className="absolute left-1/2 -translate-x-1/2 top-full w-0 h-0 border-l-8 border-r-8 border-t-8 border-l-transparent border-r-transparent border-t-[var(--color-border)]"
        aria-hidden
      />
    </div>
  );
}
