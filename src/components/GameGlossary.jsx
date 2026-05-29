import { RESOURCE_GLOSSARY } from '../game/glossary.js';
import { RESOURCE_META } from '../game/constants.js';

const ORDER = ['biomass', 'growth', 'spores', 'mutation', 'toxicity', 'gold'];

export default function GameGlossary() {
  return (
    <div className="space-y-3 font-retro text-lg max-h-[min(50vh,320px)] overflow-y-auto pr-1">
      <p className="text-[var(--color-muted)] leading-snug">
        ⇧ SHIFT + Hover auf Item = Effekt-Details
      </p>
      <div className="space-y-2.5">
        {ORDER.map((key) => {
          const entry = RESOURCE_GLOSSARY[key];
          const meta = RESOURCE_META[key];
          if (!entry) return null;
          return (
            <div key={key} className="border-l-2 border-[var(--color-border-dim)] pl-2">
              <p className={`font-retro text-xl ${meta?.color || 'text-[var(--color-ghost)]'}`}>
                {entry.title}
              </p>
              <p className="text-[var(--color-muted)] mt-0.5 leading-snug">{entry.body}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
