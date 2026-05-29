import { RESOURCE_META, RESOURCE_KEYS } from '../game/constants.js';

export default function ResourceBar({ gold, resources, goal, round, run, phase, compact }) {
  const showResources = phase === 'growth' || phase === 'harvest';

  return (
    <div className={`flex flex-wrap items-center gap-2 ${compact ? '' : ''}`}>
      <Badge label="RUN" value={run} highlight="text-[var(--color-spore)]" />
      <Badge label="RND" value={round} highlight="text-[var(--color-toxic)]" />
      <Badge label="ZIEL" value={`${goal} BIO`} highlight="text-[#f0a0b0" goal />
      <Badge label="G" value={gold} highlight="text-[#e8c060]" gold />
      {showResources &&
        RESOURCE_KEYS.map((key) => (
          <Badge
            key={key}
            label={key.slice(0, 3).toUpperCase()}
            value={Math.floor(resources[key] || 0)}
            highlight={RESOURCE_META[key].color}
          />
        ))}
    </div>
  );
}

function Badge({ label, value, highlight, goal, gold }) {
  const extra = goal ? 'pixel-badge-goal' : gold ? 'pixel-badge-gold' : '';
  return (
    <span className={`pixel-badge ${extra}`}>
      <span className="pixel-caption text-[var(--color-muted)]">{label}</span>
      <strong className={`font-retro text-xl ${highlight}`}>{value}</strong>
    </span>
  );
}
