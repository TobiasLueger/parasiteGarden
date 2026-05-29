import { useState } from 'react';
import { useItemDetailHover } from '../context/ItemDetailHoverContext.jsx';
import { GRID_SIZE, GROWTH_TICKS } from '../game/constants.js';
import { ITEMS } from '../game/items.js';
import {
  clearGardenDrag,
  getActiveGardenDrag,
  readGardenDragData,
  setGardenDragData,
} from '../game/gardenDnD.js';
import ItemSprite from './ItemSprite.jsx';
import GrowthEffectPopups from './GrowthEffectPopups.jsx';
import ItemWithShiftTooltip from './ItemWithShiftTooltip.jsx';

export default function GardenGrid({
  state,
  dispatch,
  canPlace,
  showTicks,
  cellSize = 'default',
  effectPopupsByCell,
}) {
  const hover = useItemDetailHover();
  const [dragOverIndex, setDragOverIndex] = useState(null);
  const [draggingIndex, setDraggingIndex] = useState(null);
  const dndActive = canPlace && state.phase === 'garden';

  const sizeClass =
    cellSize === 'large'
      ? 'w-20 h-20 sm:w-24 sm:h-24'
      : 'w-16 h-16 sm:w-[4.5rem] sm:h-[4.5rem]';

  const handleDragOver = (e, index) => {
    if (!dndActive || !getActiveGardenDrag()) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    setDragOverIndex(index);
  };

  const handleDrop = (e, index) => {
    if (!dndActive) return;
    e.preventDefault();
    setDragOverIndex(null);
    const payload = readGardenDragData(e.dataTransfer);
    if (!payload) return;
    dispatch({
      type: 'GARDEN_DROP',
      source: payload.source,
      instanceId: payload.instanceId,
      fromIndex: payload.fromIndex,
      toIndex: index,
    });
  };

  return (
    <div className="flex flex-col items-center gap-4">
      {showTicks && (
        <div className="flex items-center gap-2 font-retro text-xl">
          <span className="text-[var(--color-spore)] animate-pulse-glow">GROWTH TICK</span>
          <div className="flex gap-1">
            {Array.from({ length: GROWTH_TICKS }, (_, i) => (
              <span
                key={i}
                className={[
                  'w-3 h-3 border-2 border-black',
                  i < state.growthTick ? 'bg-[var(--color-spore)]' : 'bg-[var(--color-panel-dark)]',
                ].join(' ')}
              />
            ))}
          </div>
          <span className="text-[var(--color-muted)]">
            {state.growthTick}/{GROWTH_TICKS}
          </span>
        </div>
      )}

      <div
        className="pixel-grid-frame grid gap-2 p-4"
        style={{ gridTemplateColumns: `repeat(${GRID_SIZE}, minmax(0, 1fr))` }}
      >
        {state.grid.map((cell, index) => {
          const active = state.activeCells?.includes(index);
          const selected = state.selectedGridPos === index;
          const item = cell ? ITEMS[cell.itemId] : null;
          const rarityClass = item ? ITEMS[cell.itemId] && `rarity-${item.rarity}` : '';
          const isDragOver = dragOverIndex === index;
          const isDragging = draggingIndex === index;

          const cellButton = (
            <button
              type="button"
              disabled={!canPlace && !cell}
              draggable={dndActive && !!cell}
              onDragStart={(e) => {
                if (!cell) return;
                setGardenDragData(e.dataTransfer, {
                  source: 'grid',
                  instanceId: cell.instanceId,
                  itemId: cell.itemId,
                  fromIndex: index,
                });
                setDraggingIndex(index);
              }}
              onDragEnd={() => {
                clearGardenDrag();
                setDraggingIndex(null);
                setDragOverIndex(null);
              }}
              onDragOver={(e) => handleDragOver(e, index)}
              onDragLeave={() => {
                if (dragOverIndex === index) setDragOverIndex(null);
              }}
              onDrop={(e) => handleDrop(e, index)}
              onMouseEnter={() =>
                cell &&
                hover?.showItemDetail({
                  instanceId: cell.instanceId,
                  itemId: cell.itemId,
                  placed: true,
                })
              }
              onMouseLeave={() => hover?.clearItemDetail()}
              onClick={() => canPlace && dispatch({ type: 'GRID_CLICK', index })}
              className={[
                sizeClass,
                'relative overflow-visible flex items-center justify-center transition-none w-full h-full',
                cell ? rarityClass : 'pixel-cell-empty',
                selected ? 'pixel-selected' : '',
                active ? 'animate-tick-flash' : '',
                isDragOver ? 'pixel-cell-drop' : '',
                isDragging ? 'pixel-dragging' : '',
                canPlace ? 'cursor-pointer' : 'cursor-default',
                cell ? 'shadow-[2px_2px_0_#000]' : '',
                dndActive && cell ? 'cursor-grab active:cursor-grabbing' : '',
              ].join(' ')}
            >
              {item ? (
                <ItemSprite itemId={cell.itemId} size={cellSize === 'large' ? 'lg' : 'md'} />
              ) : null}
              {effectPopupsByCell?.[index]?.length > 0 && (
                <GrowthEffectPopups popups={effectPopupsByCell[index]} />
              )}
            </button>
          );

          return (
            <ItemWithShiftTooltip key={index} itemId={cell?.itemId} className={sizeClass}>
              {cellButton}
            </ItemWithShiftTooltip>
          );
        })}
      </div>
    </div>
  );
}
