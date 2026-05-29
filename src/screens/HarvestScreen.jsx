import { useEffect, useRef } from 'react';
import { RESOURCE_KEYS, RESOURCE_META } from '../game/constants.js';
import GameShell from '../components/GameShell.jsx';
import { audioManager } from '../audio/audioManager.js';

export default function HarvestScreen({ state, dispatch, onContinue, onMenu, onOpenSettings }) {
  const { harvestResult } = state;
  const playedRef = useRef(null);

  useEffect(() => {
    if (!harvestResult) return;
    const key = `${state.round}-${harvestResult.biomass}-${harvestResult.success}`;
    if (playedRef.current === key) return;
    playedRef.current = key;
    audioManager.playHarvestResult(harvestResult.success);
  }, [harvestResult, state.round]);

  if (!harvestResult) return null;

  const success = harvestResult.success;

  return (
    <GameShell
      state={state}
      dispatch={dispatch}
      phaseLabel="Ernte"
      onOpenSettings={onOpenSettings}
    >
      <div className="w-full max-w-md screen-enter">
        <div
          className={[
            'pixel-panel p-6 text-center space-y-6',
            success ? 'pixel-panel-success' : 'pixel-panel-fail',
          ].join(' ')}
        >
          <h2 className={`pixel-title-sm ${success ? 'pixel-title-success' : 'pixel-title-fail'}`}>
            {success ? 'ERFOLG' : 'GESCHEITERT'}
          </h2>

          <div>
            <p className="font-retro text-4xl text-[#f0a0b0]">{harvestResult.biomass}</p>
            <p className="text-[var(--color-muted)] text-lg">/ {state.goal} BIOMASS</p>
          </div>

          <div className="grid grid-cols-2 gap-2 text-left">
            {RESOURCE_KEYS.map((key) => (
              <div key={key} className="pixel-panel-inset px-2 py-1 text-lg">
                <span className={RESOURCE_META[key].color}>{RESOURCE_META[key].label}: </span>
                {Math.floor(state.resources[key] || 0)}
              </div>
            ))}
          </div>

          {success ? (
            <button type="button" onClick={onContinue} className="pixel-btn pixel-btn-primary w-full">
              NÄCHSTE RUNDE
            </button>
          ) : (
            <button type="button" onClick={onMenu} className="pixel-btn pixel-btn-danger w-full">
              ZUM MENÜ
            </button>
          )}
        </div>
      </div>
    </GameShell>
  );
}
