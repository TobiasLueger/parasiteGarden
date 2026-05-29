import { GRID_SIZE } from '../game/constants.js';
import { ITEMS } from '../game/items.js';
import { useItemDetailHover } from '../context/ItemDetailHoverContext.jsx';
import ItemSprite from './ItemSprite.jsx';

const CELL = 'w-9 h-9 min-w-9 min-h-9';

export default function GardenPreview({ grid }) {
  const hover = useItemDetailHover();
  const placed = grid?.some(Boolean);

  return (
    <div className="pixel-panel p-2 shadow-[4px_4px_0_#000]">
      <p className="pixel-caption text-[var(--color-muted)] uppercase mb-1.5">Dein Garten</p>
      <div
        className="pixel-grid-frame grid gap-0.5 p-1.5"
        style={{ gridTemplateColumns: `repeat(${GRID_SIZE}, minmax(0, 1fr))` }}
        aria-label="Garten-Vorschau, nur Anzeige"
      >
        {grid.map((cell, index) => {
          const item = cell ? ITEMS[cell.itemId] : null;
          const rarityClass = item ? `rarity-${item.rarity}` : '';

          return (
            <div
              key={index}
              onMouseEnter={() =>
                cell &&
                hover?.showItemDetail({
                  instanceId: cell.instanceId,
                  itemId: cell.itemId,
                  placed: true,
                })
              }
              onMouseLeave={() => hover?.clearItemDetail()}
              className={[
                CELL,
                'relative flex items-center justify-center',
                cell ? rarityClass : 'pixel-cell-empty',
                cell ? 'shadow-[1px_1px_0_#000]' : '',
              ].join(' ')}
            >
              {item ? <ItemSprite itemId={cell.itemId} size="xs" /> : null}
            </div>
          );
        })}
      </div>
      {!placed && (
        <p className="font-retro text-base text-[var(--color-muted)] mt-1.5 italic">Noch leer</p>
      )}
    </div>
  );
}
