import GameShell from '../components/GameShell.jsx';
import GardenPreview from '../components/GardenPreview.jsx';
import ItemCard from '../components/ItemCard.jsx';
import { ITEMS } from '../game/items.js';
import { audioManager } from '../audio/audioManager.js';

function canBuy(state, itemId) {
  if (!itemId) return false;
  const item = ITEMS[itemId];
  if (!item || state.gold < item.cost) return false;
  if (item.type === 'upgrade') return true;
  return state.inventory.length < state.handSize;
}

export default function ShopScreen({ state, dispatch, onQuit, onOpenSettings }) {
  return (
    <GameShell state={state} dispatch={dispatch} phaseLabel="Shop" onOpenSettings={onOpenSettings}>
      <div className="fixed left-4 bottom-28 z-30 pointer-events-auto max-w-[calc(100vw-2rem)]">
        <GardenPreview grid={state.grid} />
      </div>

      <div className="w-full max-w-5xl space-y-6 screen-enter">
        <div className="text-center">
          <h2 className="pixel-title-sm">PARASITEN-MARKT</h2>
          <p className="pixel-subtitle mt-2">
            Hand {state.inventory.length}/{state.handSize}
          </p>
        </div>

        <button
          type="button"
          disabled={state.gold < state.rerollCost}
          onClick={() => {
            dispatch({ type: 'REROLL_SHOP' });
            audioManager.playClick();
          }}
          className="pixel-btn mx-auto block disabled:opacity-40"
        >
          REROLL — {state.rerollCost} G
        </button>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {state.shop.map((slot, i) => (
            <div key={i} className="flex gap-2">
              {slot.itemId ? (
                <>
                  <div
                    className="flex-1"
                    onMouseEnter={() => dispatch({ type: 'VIEW_ITEM', itemId: slot.itemId })}
                  >
                    <ItemCard
                      itemId={slot.itemId}
                      large
                      showCost
                      showDetails
                      frozen={slot.frozen}
                      disabled={!canBuy(state, slot.itemId)}
                      onClick={() => {
                        dispatch({ type: 'BUY_ITEM', index: i });
                        audioManager.playBuy();
                      }}
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => dispatch({ type: 'FREEZE_SLOT', index: i })}
                    className="pixel-btn self-start px-2 py-2 text-[#80b0d0] min-w-0"
                    title="Einfrieren"
                  >
                    <span className="pixel-label">ICE</span>
                  </button>
                </>
              ) : (
                <div className="flex-1 min-h-[140px] pixel-panel-inset border-dashed flex items-center justify-center">
                  <span className="pixel-caption text-[var(--color-muted)]">VERKAUFT</span>
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
          <button
            type="button"
            onClick={() => dispatch({ type: 'GO_GARDEN' })}
            className="pixel-btn pixel-btn-primary px-8"
          >
            ZUM GARTEN
          </button>
          <button type="button" onClick={onQuit} className="pixel-btn pixel-btn-ghost">
            RUN ENDE
          </button>
        </div>
      </div>
    </GameShell>
  );
}
