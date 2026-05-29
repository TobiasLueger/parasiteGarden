import GameShell from '../components/GameShell.jsx';
import GardenGrid from '../components/GardenGrid.jsx';
import { audioManager } from '../audio/audioManager.js';

export default function GardenScreen({ state, dispatch, onQuit, onOpenSettings }) {
  const placed = state.grid.some(Boolean);

  return (
    <GameShell
      state={state}
      dispatch={dispatch}
      phaseLabel="Garten"
      onOpenSettings={onOpenSettings}
    >
      <div className="w-full max-w-3xl space-y-6 screen-enter">
        <p className="text-center pixel-subtitle text-center">
          Drag & Drop: Hand → Garten · Garten → Hand · Felder tauschen · Klick geht auch
        </p>

        <GardenGrid state={state} dispatch={dispatch} canPlace cellSize="large" />

        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <button
            type="button"
            disabled={!placed}
            onClick={() => {
              dispatch({ type: 'START_GROWTH' });
              audioManager.playClick();
            }}
            className="pixel-btn pixel-btn-primary px-8 disabled:opacity-40"
          >
            START GROWTH
          </button>
          <button type="button" onClick={onQuit} className="pixel-btn pixel-btn-ghost">
            RUN ENDE
          </button>
        </div>
      </div>
    </GameShell>
  );
}
