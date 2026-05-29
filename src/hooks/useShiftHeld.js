import { useEffect, useState } from 'react';

/** true solange Shift gedrückt gehalten wird */
export function useShiftHeld() {
  const [held, setHeld] = useState(false);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Shift') setHeld(true);
    };
    const onKeyUp = (e) => {
      if (e.key === 'Shift') setHeld(false);
    };
    const onBlur = () => setHeld(false);

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
    };
  }, []);

  return held;
}
