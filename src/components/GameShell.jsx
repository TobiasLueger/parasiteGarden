import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ItemDetailHoverProvider } from '../context/ItemDetailHoverContext.jsx';
import ResourceBar from './ResourceBar.jsx';
import SynergyBar from './SynergyBar.jsx';
import CollapsiblePanel from './CollapsiblePanel.jsx';
import ItemDetailPanel from './ItemDetailPanel.jsx';
import RunLog from './RunLog.jsx';
import HandBar from './HandBar.jsx';
import SettingsButton from './SettingsButton.jsx';
import GameGlossary from './GameGlossary.jsx';

export default function GameShell({
  state,
  dispatch,
  children,
  phaseLabel,
  onOpenSettings,
}) {
  const [logBadge, setLogBadge] = useState(0);
  const prevLogLen = useRef(state.log.length);

  useEffect(() => {
    if (state.log.length > prevLogLen.current) {
      setLogBadge((b) => b + (state.log.length - prevLogLen.current));
    }
    prevLogLen.current = state.log.length;
  }, [state.log.length]);

  const [hoveredDetail, setHoveredDetail] = useState(null);

  const showItemDetail = useCallback((payload) => {
    if (payload?.itemId) setHoveredDetail(payload);
  }, []);

  const clearItemDetail = useCallback(() => {
    setHoveredDetail(null);
  }, []);

  const hoverApi = useMemo(
    () => ({ showItemDetail, clearItemDetail }),
    [showItemDetail, clearItemDetail],
  );

  const detailSource = hoveredDetail?.itemId
    ? hoveredDetail
    : state.selectedDetail?.itemId
      ? state.selectedDetail
      : null;

  return (
    <ItemDetailHoverProvider value={hoverApi}>
    <div className="pixel-screen min-h-screen text-[var(--color-ghost)] flex flex-col screen-enter">
      <header className="pixel-header px-4 py-3 shrink-0">
        <div className="flex items-center justify-between gap-4 mb-2">
          <h1 className="pixel-title-sm">PARASITE GARDEN</h1>
          <div className="flex items-center gap-2">
            {phaseLabel && <span className="pixel-phase">{phaseLabel}</span>}
            {onOpenSettings && <SettingsButton onClick={onOpenSettings} />}
          </div>
        </div>
        <ResourceBar
          gold={state.gold}
          resources={state.resources}
          goal={state.goal}
          round={state.round}
          run={state.run}
          phase={state.phase}
          compact
        />
        <SynergyBar synergies={state.synergies} />
      </header>

      <main className="flex-1 flex flex-col items-center justify-center px-4 py-6 pb-4 relative overflow-y-auto min-h-0">
        {children}
      </main>

      <HandBar state={state} dispatch={dispatch} />

      <div className="fixed right-4 bottom-28 z-40 flex flex-col gap-2 items-end pointer-events-none">
        <div className="pointer-events-auto">
          <CollapsiblePanel title="Spielhilfe" embedded>
            <GameGlossary />
          </CollapsiblePanel>
        </div>
        <div className="pointer-events-auto">
          <CollapsiblePanel title="Item-Details" embedded defaultOpen>
            <ItemDetailPanel selected={detailSource} />
          </CollapsiblePanel>
        </div>
        <div className="pointer-events-auto">
          <CollapsiblePanel title="Run-Log" embedded badge={logBadge}>
            <RunLog log={state.log} />
          </CollapsiblePanel>
        </div>
      </div>
    </div>
    </ItemDetailHoverProvider>
  );
}
