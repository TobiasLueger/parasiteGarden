import { useState } from 'react';
import { useItemDetailHover } from '../context/ItemDetailHoverContext.jsx';
import ItemCard from './ItemCard.jsx';
import {
  clearGardenDrag,
  getActiveGardenDrag,
  readGardenDragData,
  setGardenDragData,
} from '../game/gardenDnD.js';

export default function HandBar({ state, dispatch }) {
  const hover = useItemDetailHover();
  const { inventory, handSize } = state;
  const canPlace = state.phase === 'garden' || state.phase === 'shop';
  const dndActive = state.phase === 'garden';
  const [handDragOver, setHandDragOver] = useState(false);
  const [draggingId, setDraggingId] = useState(null);

  const handleHandDragOver = (e) => {
    if (!dndActive) return;
    const payload = getActiveGardenDrag();
    if (payload?.source !== 'grid') return;
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    setHandDragOver(true);
  };

  const handleHandDrop = (e) => {
    if (!dndActive) return;
    e.preventDefault();
    setHandDragOver(false);
    const payload = readGardenDragData(e.dataTransfer);
    if (!payload || payload.source !== 'grid' || payload.fromIndex == null) return;
    dispatch({
      type: 'GARDEN_DROP',
      source: 'grid',
      fromIndex: payload.fromIndex,
      toHand: true,
    });
  };

  return (
    <div
      className={[
        'pixel-handbar px-3 py-2 shrink-0 z-20',
        handDragOver ? 'pixel-handbar-drop' : '',
      ].join(' ')}
      onDragOver={handleHandDragOver}
      onDragLeave={() => setHandDragOver(false)}
      onDrop={handleHandDrop}
    >
      <div className="flex items-center gap-2 mb-2">
        <h3 className="pixel-label text-[var(--color-toxic)] uppercase">HAND</h3>
        <span className="font-retro text-lg text-[var(--color-muted)]">
          {inventory.length}/{handSize}
        </span>
        {dndActive && (
          <span className="font-retro text-base text-[var(--color-muted)] ml-auto hidden sm:inline">
            Hierher ziehen = zurück
          </span>
        )}
      </div>
      {inventory.length === 0 ? (
        <p className="font-retro text-lg text-[var(--color-muted)] italic">
          {dndActive ? 'Leer — Items hierher ziehen oder aus dem Shop.' : 'Leer — kaufe im Shop.'}
        </p>
      ) : (
        <div className="flex gap-2 overflow-x-auto pb-1">
          {inventory.map((inv) => (
            <div
              key={inv.instanceId}
              draggable={dndActive}
              onDragStart={(e) => {
                setGardenDragData(e.dataTransfer, {
                  source: 'hand',
                  instanceId: inv.instanceId,
                  itemId: inv.itemId,
                });
                setDraggingId(inv.instanceId);
              }}
              onDragEnd={() => {
                clearGardenDrag();
                setDraggingId(null);
              }}
              onMouseEnter={() => hover?.showItemDetail(inv)}
              onMouseLeave={() => hover?.clearItemDetail()}
              className={[
                'w-28 shrink-0',
                dndActive ? 'cursor-grab active:cursor-grabbing' : '',
                draggingId === inv.instanceId ? 'pixel-dragging' : '',
              ].join(' ')}
            >
              <ItemCard
                itemId={inv.itemId}
                compact
                selected={state.selectedInventoryId === inv.instanceId}
                onClick={() => {
                  if (canPlace) {
                    dispatch({ type: 'SELECT_INVENTORY', instanceId: inv.instanceId });
                  } else {
                    dispatch({
                      type: 'SELECT_DETAIL',
                      payload: inv,
                    });
                  }
                }}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
