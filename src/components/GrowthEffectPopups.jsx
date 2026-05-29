import { EFFECT_POPUP_COLORS } from '../game/constants.js';

/** Schwebende Effekt-Labels — springen in zufälligem Winkel nach oben */
export default function GrowthEffectPopups({ popups }) {
  if (!popups?.length) return null;

  return (
    <div className="absolute inset-0 pointer-events-none overflow-visible z-20" aria-hidden>
      {popups.map((p, i) => {
        const color = EFFECT_POPUP_COLORS[p.key] || EFFECT_POPUP_COLORS.biomass;
        const endX = p.endX ?? 0;
        const endY = p.endY ?? -48;
        const startX = p.startX ?? endX * 0.05;
        const startY = p.startY ?? endY * 0.05;
        const midX = p.midX ?? endX * 0.45;
        const midY = p.midY ?? endY * 0.35;
        const duration = p.duration ?? 2.4;
        const scalePeak = p.scalePeak ?? 1.35;

        return (
          <span
            key={p.id}
            className={[
              'absolute left-1/2 top-1/2 font-bold text-base sm:text-lg tracking-tight animate-effect-pop',
              color,
              p.type === 'destroy' ? 'text-sm sm:text-base uppercase' : '',
            ].join(' ')}
            style={{
              '--pop-x': `${endX}px`,
              '--pop-y': `${endY}px`,
              '--pop-start-x': `${startX}px`,
              '--pop-start-y': `${startY}px`,
              '--pop-mid-x': `${midX}px`,
              '--pop-mid-y': `${midY}px`,
              '--pop-scale-peak': scalePeak,
              '--pop-dur': `${duration}s`,
              animationDelay: `${(p.stackIndex ?? 0) * 0.04}s`,
              textShadow:
                '0 0 8px rgba(0,0,0,0.95), 0 0 16px currentColor, 0 0 28px currentColor',
            }}
          >
            {p.label}
          </span>
        );
      })}
    </div>
  );
}
