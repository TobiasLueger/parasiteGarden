import { DEFAULT_SPRITE, ITEM_SPRITES } from '../game/itemSprites.js';

const SIZE_PX = { xs: 20, sm: 28, md: 40, lg: 52, xl: 64 };

export default function ItemSprite({ itemId, size = 'md', className = '' }) {
  const sprite = ITEM_SPRITES[itemId] || DEFAULT_SPRITE;
  const px = SIZE_PX[size] || SIZE_PX.md;

  return (
    <svg
      width={px}
      height={px}
      viewBox={`0 0 ${sprite.w} ${sprite.h}`}
      shapeRendering="crispEdges"
      className={`shrink-0 ${className}`}
      style={{ imageRendering: 'pixelated' }}
      aria-hidden
    >
      {sprite.rows.map((row, y) =>
        row.split('').map((ch, x) => {
          const fill = sprite.palette[ch];
          if (!fill) return null;
          return <rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} fill={fill} />;
        }),
      )}
    </svg>
  );
}
