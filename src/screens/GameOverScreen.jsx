import GameShell from '../components/GameShell.jsx';

export default function GameOverScreen({ state, dispatch, onMenu, onRetry, onOpenSettings }) {
  return (
    <GameShell
      state={state}
      dispatch={dispatch}
      phaseLabel="Game Over"
      onOpenSettings={onOpenSettings}
    >
      <div className="w-full max-w-md text-center space-y-6 screen-enter pixel-panel p-6 border-[var(--color-blood)]">
        <h2 className="pixel-title-sm text-[#f0a0b0]">GARTEN ERSTICKT</h2>
        <p className="font-retro text-lg text-[var(--color-muted)]">
          Runde {state.round} — {state.harvestResult?.biomass ?? 0} / {state.goal} BIO
        </p>
        <div className="flex flex-col gap-3">
          <button type="button" onClick={onRetry} className="pixel-btn pixel-btn-primary">
            NOCHMAL
          </button>
          <button type="button" onClick={onMenu} className="pixel-btn">
            HAUPTMENÜ
          </button>
        </div>
      </div>
    </GameShell>
  );
}
