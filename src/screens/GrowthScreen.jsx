import { useEffect, useMemo, useState } from 'react';
import GameShell from '../components/GameShell.jsx';
import GardenGrid from '../components/GardenGrid.jsx';

const POPUP_LIFETIME_MS = 3600;
const POPUP_ANGLE_SPREAD = 25;
const POPUP_DIST_MIN = 72;
const POPUP_DIST_RANGE = 58;

function bezierPoint(t, cpX, cpY, endX, endY) {
  const u = 1 - t;
  return {
    x: 2 * u * t * cpX + t * t * endX,
    y: 2 * u * t * cpY + t * t * endY,
  };
}

function randomPopupTrajectory() {
  const angleDeg = (Math.random() - 0.5) * POPUP_ANGLE_SPREAD;
  const rad = (angleDeg * Math.PI) / 180;
  const dist = POPUP_DIST_MIN + Math.random() * POPUP_DIST_RANGE;
  const endX = Math.sin(rad) * dist;
  const endY = -Math.cos(rad) * dist;

  const bulge = 14 + Math.random() * 22;
  const side = endX >= 0 ? 1 : -1;
  const cpX = endX * 0.28 + side * bulge;
  const cpY = endY * 0.14;

  const tStart = 0.1;
  const tMid = 0.42 + Math.random() * 0.08;
  const start = bezierPoint(tStart, cpX, cpY, endX, endY);
  const mid = bezierPoint(tMid, cpX, cpY, endX, endY);

  return {
    startX: start.x,
    startY: start.y,
    midX: mid.x,
    midY: mid.y,
    endX,
    endY,
    duration: 2.1 + Math.random() * 0.9,
    scalePeak: 1.22 + Math.random() * 0.38,
  };
}

export default function GrowthScreen({ state, dispatch, onOpenSettings }) {
  const [floatingEffects, setFloatingEffects] = useState([]);

  useEffect(() => {
    if (state.phase !== 'growth') {
      setFloatingEffects([]);
      return;
    }
    if (!state.tickPopups?.length) return;

    const born = Date.now();
    const cellStacks = {};

    setFloatingEffects((prev) => [
      ...prev,
      ...state.tickPopups.map((p) => {
        const stackIndex = cellStacks[p.cellIndex] ?? 0;
        cellStacks[p.cellIndex] = stackIndex + 1;
        const traj = randomPopupTrajectory();
        return { ...p, born, stackIndex, ...traj };
      }),
    ]);
  }, [state.growthTick, state.phase, state.tickPopups]);

  useEffect(() => {
    if (state.phase !== 'growth') return undefined;
    const timer = setInterval(() => {
      const cutoff = Date.now() - POPUP_LIFETIME_MS;
      setFloatingEffects((prev) => prev.filter((p) => p.born > cutoff));
    }, 180);
    return () => clearInterval(timer);
  }, [state.phase]);

  const effectPopupsByCell = useMemo(() => {
    const map = {};
    floatingEffects.forEach((p) => {
      if (!map[p.cellIndex]) map[p.cellIndex] = [];
      map[p.cellIndex].push(p);
    });
    return map;
  }, [floatingEffects]);

  return (
    <GameShell
      state={state}
      dispatch={dispatch}
      phaseLabel="Growth"
      onOpenSettings={onOpenSettings}
    >
      <div className="space-y-6 screen-enter text-center">
        <p className="pixel-label text-[var(--color-spore)] animate-pulse-glow">
          DER GARTEN WÄCHST...
        </p>
        <GardenGrid
          state={state}
          canPlace={false}
          showTicks
          cellSize="large"
          effectPopupsByCell={effectPopupsByCell}
        />
        <p className="pixel-subtitle">Hand unten · Log rechts</p>
      </div>
    </GameShell>
  );
}
