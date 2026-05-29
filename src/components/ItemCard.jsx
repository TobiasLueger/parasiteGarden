import { RARITY_STYLES, RARITY_LABELS, TYPE_LABELS } from '../game/constants.js';
import { ITEMS } from '../game/items.js';
import ItemSprite from './ItemSprite.jsx';
import ItemWithShiftTooltip from './ItemWithShiftTooltip.jsx';

export default function ItemCard({
  itemId,
  onClick,
  selected,
  frozen,
  showCost,
  showDetails,
  disabled,
  compact,
  large,
}) {
  const item = ITEMS[itemId];
  if (!item) return null;
  const style = RARITY_STYLES[item.rarity] || RARITY_STYLES.common;
  const typeLabel = TYPE_LABELS[item.type] || item.type;

  return (
    <ItemWithShiftTooltip itemId={itemId} className="w-full">
      <button
        type="button"
        onClick={onClick}
        disabled={disabled}
        title={showDetails ? undefined : item.description}
        className={[
          'w-full text-left border-[3px] transition-none',
          compact ? 'p-2' : large ? 'p-4' : 'p-3',
          style,
          selected ? 'pixel-selected scale-[1.02]' : 'hover:brightness-125',
          disabled ? 'opacity-40 cursor-not-allowed' : 'cursor-pointer',
          frozen ? 'pixel-frozen' : '',
          'shadow-[3px_3px_0_#000]',
        ].join(' ')}
      >
        <div
          className={`flex items-start gap-3 ${large ? 'flex-col items-center text-center' : ''}`}
        >
          <ItemSprite itemId={itemId} size={large ? 'xl' : compact ? 'sm' : 'md'} />
          <div className={large ? 'w-full' : 'min-w-0 flex-1'}>
            <p
              className={`font-retro font-medium ${large ? 'text-2xl' : 'text-xl'} ${showDetails ? '' : 'truncate'}`}
            >
              {item.name}
            </p>
            <p className="pixel-caption uppercase text-[var(--color-muted)] mt-0.5">
              {RARITY_LABELS[item.rarity]}
            </p>
            {showDetails && (
              <>
                <p className="pixel-caption text-[var(--color-toxic)] mt-1">
                  {typeLabel}
                </p>
                <p className="text-lg text-[var(--color-muted)] mt-1 line-clamp-3 leading-snug">
                  {item.description}
                </p>
              </>
            )}
            {showCost && (
              <p className={`text-[#e8c060] mt-1 font-retro ${large ? 'text-lg' : 'text-base'}`}>
                {item.cost} GOLD
              </p>
            )}
          </div>
        </div>
        {frozen && (
          <p className="pixel-caption text-[#80b0d0] mt-2 uppercase">Eingefroren</p>
        )}
      </button>
    </ItemWithShiftTooltip>
  );
}
