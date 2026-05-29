/** 8-bit horror shop/menu theme — seamless loop (~10.67s @ 90 BPM) */

import { N, beatSec, loopSec } from './themeCommon.js';

export { freqFor } from './themeCommon.js';

export const THEME_BPM = 90;
export const THEME_LOOP_SEC = loopSec(THEME_BPM);

const beat = beatSec(THEME_BPM);

/** @typedef {{ at: number, note: keyof typeof N, len: number, wave?: OscillatorType, vol?: number }} ThemeNote */

/** @type {ThemeNote[]} */
export const THEME_BASS = [
  { at: 0, note: 'A2', len: beat * 1.9, wave: 'triangle', vol: 0.22 },
  { at: beat * 2, note: 'E2', len: beat * 1.9, wave: 'triangle', vol: 0.2 },
  { at: beat * 4, note: 'F2', len: beat * 1.9, wave: 'triangle', vol: 0.2 },
  { at: beat * 6, note: 'E2', len: beat * 1.9, wave: 'triangle', vol: 0.2 },
  { at: beat * 8, note: 'A2', len: beat * 1.9, wave: 'triangle', vol: 0.22 },
  { at: beat * 10, note: 'G2', len: beat * 1.9, wave: 'triangle', vol: 0.18 },
  { at: beat * 12, note: 'F2', len: beat * 1.9, wave: 'triangle', vol: 0.2 },
  { at: beat * 14, note: 'E2', len: beat * 1.9, wave: 'triangle', vol: 0.2 },
];

/** Lead — catchy minor hook (staccato square) */
/** @type {ThemeNote[]} */
export const THEME_MELODY = [
  { at: 0, note: 'E4', len: beat * 0.35, vol: 0.09 },
  { at: beat * 0.5, note: 'G4', len: beat * 0.35, vol: 0.08 },
  { at: beat * 1, note: 'A4', len: beat * 0.5, vol: 0.1 },
  { at: beat * 1.75, note: 'G4', len: beat * 0.35, vol: 0.07 },
  { at: beat * 2, note: 'E4', len: beat * 0.35, vol: 0.08 },
  { at: beat * 2.5, note: 'D4', len: beat * 0.35, vol: 0.07 },
  { at: beat * 3, note: 'C4', len: beat * 0.55, vol: 0.09 },
  { at: beat * 4, note: 'E4', len: beat * 0.35, vol: 0.08 },
  { at: beat * 4.5, note: 'F4', len: beat * 0.35, vol: 0.08 },
  { at: beat * 5, note: 'G4', len: beat * 0.5, vol: 0.1 },
  { at: beat * 5.75, note: 'A4', len: beat * 0.35, vol: 0.09 },
  { at: beat * 6, note: 'B4', len: beat * 0.35, vol: 0.08 },
  { at: beat * 6.5, note: 'C5', len: beat * 0.5, vol: 0.1 },
  { at: beat * 7.25, note: 'A4', len: beat * 0.45, vol: 0.09 },
  { at: beat * 8, note: 'A4', len: beat * 0.35, vol: 0.08 },
  { at: beat * 8.5, note: 'C5', len: beat * 0.35, vol: 0.09 },
  { at: beat * 9, note: 'E5', len: beat * 0.45, vol: 0.1 },
  { at: beat * 9.75, note: 'D4', len: beat * 0.35, vol: 0.07 },
  { at: beat * 10, note: 'C4', len: beat * 0.35, vol: 0.08 },
  { at: beat * 10.5, note: 'B4', len: beat * 0.35, vol: 0.08 },
  { at: beat * 11, note: 'A4', len: beat * 0.55, vol: 0.1 },
  { at: beat * 12, note: 'E4', len: beat * 0.3, vol: 0.07 },
  { at: beat * 12.5, note: 'G4', len: beat * 0.3, vol: 0.07 },
  { at: beat * 13, note: 'A4', len: beat * 0.45, vol: 0.09 },
  { at: beat * 14, note: 'G4', len: beat * 0.35, vol: 0.08 },
  { at: beat * 14.5, note: 'E4', len: beat * 0.35, vol: 0.08 },
  { at: beat * 15, note: 'A4', len: beat * 0.7, vol: 0.11 },
];

/** Quiet arpeggio — organic spore texture */
/** @type {ThemeNote[]} */
export const THEME_ARP = [
  { at: 0, note: 'A3', len: beat * 0.4, wave: 'triangle', vol: 0.04 },
  { at: beat * 0.5, note: 'C4', len: beat * 0.4, wave: 'triangle', vol: 0.035 },
  { at: beat * 1, note: 'E4', len: beat * 0.4, wave: 'triangle', vol: 0.04 },
  { at: beat * 1.5, note: 'A4', len: beat * 0.4, wave: 'triangle', vol: 0.035 },
  { at: beat * 2, note: 'E4', len: beat * 0.4, wave: 'triangle', vol: 0.04 },
  { at: beat * 2.5, note: 'C4', len: beat * 0.4, wave: 'triangle', vol: 0.035 },
  { at: beat * 3, note: 'A3', len: beat * 0.4, wave: 'triangle', vol: 0.04 },
  { at: beat * 3.5, note: 'E4', len: beat * 0.4, wave: 'triangle', vol: 0.035 },
  { at: beat * 4, note: 'F4', len: beat * 0.4, wave: 'triangle', vol: 0.04 },
  { at: beat * 4.5, note: 'A4', len: beat * 0.4, wave: 'triangle', vol: 0.035 },
  { at: beat * 5, note: 'C5', len: beat * 0.4, wave: 'triangle', vol: 0.04 },
  { at: beat * 5.5, note: 'F4', len: beat * 0.4, wave: 'triangle', vol: 0.035 },
  { at: beat * 6, note: 'A4', len: beat * 0.4, wave: 'triangle', vol: 0.04 },
  { at: beat * 6.5, note: 'E4', len: beat * 0.4, wave: 'triangle', vol: 0.035 },
  { at: beat * 7, note: 'G4', len: beat * 0.4, wave: 'triangle', vol: 0.04 },
  { at: beat * 7.5, note: 'B4', len: beat * 0.4, wave: 'triangle', vol: 0.035 },
  { at: beat * 8, note: 'A3', len: beat * 0.4, wave: 'triangle', vol: 0.04 },
  { at: beat * 8.5, note: 'C4', len: beat * 0.4, wave: 'triangle', vol: 0.035 },
  { at: beat * 9, note: 'E4', len: beat * 0.4, wave: 'triangle', vol: 0.04 },
  { at: beat * 9.5, note: 'A4', len: beat * 0.4, wave: 'triangle', vol: 0.035 },
  { at: beat * 10, note: 'E4', len: beat * 0.4, wave: 'triangle', vol: 0.04 },
  { at: beat * 10.5, note: 'C4', len: beat * 0.4, wave: 'triangle', vol: 0.035 },
  { at: beat * 11, note: 'A3', len: beat * 0.4, wave: 'triangle', vol: 0.04 },
  { at: beat * 11.5, note: 'E4', len: beat * 0.4, wave: 'triangle', vol: 0.035 },
  { at: beat * 12, note: 'A3', len: beat * 0.4, wave: 'triangle', vol: 0.04 },
  { at: beat * 12.5, note: 'C4', len: beat * 0.4, wave: 'triangle', vol: 0.035 },
  { at: beat * 13, note: 'E4', len: beat * 0.4, wave: 'triangle', vol: 0.04 },
  { at: beat * 13.5, note: 'G4', len: beat * 0.4, wave: 'triangle', vol: 0.035 },
  { at: beat * 14, note: 'A4', len: beat * 0.4, wave: 'triangle', vol: 0.04 },
  { at: beat * 14.5, note: 'E4', len: beat * 0.4, wave: 'triangle', vol: 0.035 },
  { at: beat * 15, note: 'A3', len: beat * 0.4, wave: 'triangle', vol: 0.04 },
  { at: beat * 15.5, note: 'E4', len: beat * 0.4, wave: 'triangle', vol: 0.035 },
];

export const THEME_ALL = [
  ...THEME_BASS.map((n) => ({ ...n, wave: n.wave || 'triangle' })),
  ...THEME_MELODY.map((n) => ({ ...n, wave: n.wave || 'square' })),
  ...THEME_ARP,
];
