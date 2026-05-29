import { useRef, useState } from 'react';
import { useShiftHeld } from '../hooks/useShiftHeld.js';
import ItemShiftTooltip from './ItemShiftTooltip.jsx';

/** Wrapper: bei gedrückter Shift-Taste + Hover erscheint Effekt-Tooltip */
export default function ItemWithShiftTooltip({ itemId, children, className = '' }) {
  const shiftHeld = useShiftHeld();
  const [hover, setHover] = useState(false);
  const ref = useRef(null);
  const show = Boolean(itemId && shiftHeld && hover);

  return (
    <div
      ref={ref}
      className={`relative ${className}`}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
    >
      {children}
      <ItemShiftTooltip itemId={itemId} show={show} anchorRef={ref} />
    </div>
  );
}
