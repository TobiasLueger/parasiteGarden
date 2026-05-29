import { RARITY_LABELS } from '../game/constants.js';
import { ITEMS } from '../game/items.js';
import ItemSprite from './ItemSprite.jsx';

export default function ItemDetailPanel({ selected }) {
  if (!selected) {
    return (
      <p className="font-retro text-lg text-[var(--color-muted)] italic">
        Item wählen für Details.
      </p>
    );
  }

  const itemId = selected.itemId || selected;
  const item = ITEMS[itemId];
  if (!item) return null;

  return (
    <div className="space-y-2 font-retro text-lg">
      <div className="flex items-center gap-2">
        <ItemSprite itemId={itemId} size="lg" />
        <div>
          <h3 className="font-retro text-xl text-[var(--color-ghost)]">{item.name}</h3>
          <p className="pixel-caption text-[var(--color-muted)] uppercase">
            {RARITY_LABELS[item.rarity]}
          </p>
        </div>
      </div>
      <p className="text-[var(--color-ghost)] leading-snug border-l-2 border-[var(--color-toxic)] pl-2">
        {item.description}
      </p>
      <p className="pixel-caption text-[var(--color-muted)]">
        {item.type} · {item.trigger}
        {item.scope && item.scope !== 'self' ? ` · ${item.scope}` : ''}
      </p>
      <div className="flex flex-wrap gap-1">
        {item.tags.map((t) => (
          <span
            key={t}
            className="pixel-tag px-1.5 py-0.5 border border-[var(--color-border-dim)] bg-[var(--color-panel-dark)] text-[var(--color-toxic)]"
          >
            {t}
          </span>
        ))}
      </div>
      <p className="text-[#e8c060]">{item.cost} GOLD</p>
    </div>
  );
}
