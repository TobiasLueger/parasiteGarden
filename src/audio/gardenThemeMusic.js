/** 8-bit horror action theme — garden / growth (~8s loop @ 120 BPM) */

import { N, beatSec, loopSec } from './themeCommon.js';

export const GARDEN_THEME_BPM = 120;
export const GARDEN_THEME_LOOP_SEC = loopSec(GARDEN_THEME_BPM);

const beat = beatSec(GARDEN_THEME_BPM);

/** @typedef {{ at: number, note: keyof typeof N, len: number, wave?: OscillatorType, vol?: number }} ThemeNote */

/** Driving pulse bass — eighth-note chase */
/** @type {ThemeNote[]} */
const GARDEN_BASS = [
  { at: 0, note: 'A2', len: beat * 0.45, wave: 'sawtooth', vol: 0.14 },
  { at: beat * 0.5, note: 'A2', len: beat * 0.45, wave: 'sawtooth', vol: 0.12 },
  { at: beat * 1, note: 'E2', len: beat * 0.45, wave: 'sawtooth', vol: 0.13 },
  { at: beat * 1.5, note: 'E2', len: beat * 0.45, wave: 'sawtooth', vol: 0.11 },
  { at: beat * 2, note: 'F2', len: beat * 0.45, wave: 'sawtooth', vol: 0.13 },
  { at: beat * 2.5, note: 'F2', len: beat * 0.45, wave: 'sawtooth', vol: 0.12 },
  { at: beat * 3, note: 'E2', len: beat * 0.45, wave: 'sawtooth', vol: 0.13 },
  { at: beat * 3.5, note: 'G2', len: beat * 0.45, wave: 'sawtooth', vol: 0.11 },
  { at: beat * 4, note: 'A2', len: beat * 0.45, wave: 'sawtooth', vol: 0.14 },
  { at: beat * 4.5, note: 'A2', len: beat * 0.45, wave: 'sawtooth', vol: 0.12 },
  { at: beat * 5, note: 'C3', len: beat * 0.45, wave: 'sawtooth', vol: 0.13 },
  { at: beat * 5.5, note: 'C3', len: beat * 0.45, wave: 'sawtooth', vol: 0.11 },
  { at: beat * 6, note: 'B2', len: beat * 0.45, wave: 'sawtooth', vol: 0.13 },
  { at: beat * 6.5, note: 'Bb2', len: beat * 0.45, wave: 'sawtooth', vol: 0.12 },
  { at: beat * 7, note: 'A2', len: beat * 0.45, wave: 'sawtooth', vol: 0.13 },
  { at: beat * 7.5, note: 'E2', len: beat * 0.45, wave: 'sawtooth', vol: 0.11 },
  { at: beat * 8, note: 'A2', len: beat * 0.45, wave: 'sawtooth', vol: 0.14 },
  { at: beat * 8.5, note: 'A2', len: beat * 0.45, wave: 'sawtooth', vol: 0.12 },
  { at: beat * 9, note: 'D3', len: beat * 0.45, wave: 'sawtooth', vol: 0.13 },
  { at: beat * 9.5, note: 'D3', len: beat * 0.45, wave: 'sawtooth', vol: 0.11 },
  { at: beat * 10, note: 'C3', len: beat * 0.45, wave: 'sawtooth', vol: 0.13 },
  { at: beat * 10.5, note: 'C3', len: beat * 0.45, wave: 'sawtooth', vol: 0.12 },
  { at: beat * 11, note: 'B2', len: beat * 0.45, wave: 'sawtooth', vol: 0.13 },
  { at: beat * 11.5, note: 'A2', len: beat * 0.45, wave: 'sawtooth', vol: 0.11 },
  { at: beat * 12, note: 'F2', len: beat * 0.45, wave: 'sawtooth', vol: 0.13 },
  { at: beat * 12.5, note: 'F2', len: beat * 0.45, wave: 'sawtooth', vol: 0.12 },
  { at: beat * 13, note: 'E2', len: beat * 0.45, wave: 'sawtooth', vol: 0.13 },
  { at: beat * 13.5, note: 'E2', len: beat * 0.45, wave: 'sawtooth', vol: 0.11 },
  { at: beat * 14, note: 'G2', len: beat * 0.45, wave: 'sawtooth', vol: 0.13 },
  { at: beat * 14.5, note: 'F2', len: beat * 0.45, wave: 'sawtooth', vol: 0.12 },
  { at: beat * 15, note: 'E2', len: beat * 0.45, wave: 'sawtooth', vol: 0.13 },
  { at: beat * 15.5, note: 'A2', len: beat * 0.5, wave: 'sawtooth', vol: 0.14 },
];

/** Urgent lead — minor + tritone stabs */
/** @type {ThemeNote[]} */
const GARDEN_MELODY = [
  { at: 0, note: 'E4', len: beat * 0.22, vol: 0.1 },
  { at: beat * 0.25, note: 'G4', len: beat * 0.22, vol: 0.09 },
  { at: beat * 0.5, note: 'Bb4', len: beat * 0.28, vol: 0.11 },
  { at: beat * 0.875, note: 'A4', len: beat * 0.22, vol: 0.09 },
  { at: beat * 1, note: 'E4', len: beat * 0.22, vol: 0.1 },
  { at: beat * 1.25, note: 'F4', len: beat * 0.22, vol: 0.09 },
  { at: beat * 1.5, note: 'Ab4', len: beat * 0.3, vol: 0.11 },
  { at: beat * 2, note: 'G4', len: beat * 0.22, vol: 0.09 },
  { at: beat * 2.25, note: 'E4', len: beat * 0.22, vol: 0.09 },
  { at: beat * 2.5, note: 'D4', len: beat * 0.22, vol: 0.08 },
  { at: beat * 2.75, note: 'Eb4', len: beat * 0.22, vol: 0.09 },
  { at: beat * 3, note: 'E4', len: beat * 0.35, vol: 0.1 },
  { at: beat * 4, note: 'A4', len: beat * 0.22, vol: 0.1 },
  { at: beat * 4.25, note: 'C5', len: beat * 0.22, vol: 0.1 },
  { at: beat * 4.5, note: 'Eb5', len: beat * 0.28, vol: 0.11 },
  { at: beat * 4.875, note: 'D5', len: beat * 0.22, vol: 0.09 },
  { at: beat * 5, note: 'C5', len: beat * 0.22, vol: 0.1 },
  { at: beat * 5.25, note: 'Bb4', len: beat * 0.22, vol: 0.09 },
  { at: beat * 5.5, note: 'A4', len: beat * 0.22, vol: 0.1 },
  { at: beat * 5.75, note: 'Ab4', len: beat * 0.22, vol: 0.09 },
  { at: beat * 6, note: 'G4', len: beat * 0.35, vol: 0.1 },
  { at: beat * 6.5, note: 'Bb4', len: beat * 0.22, vol: 0.09 },
  { at: beat * 6.75, note: 'A4', len: beat * 0.22, vol: 0.09 },
  { at: beat * 7, note: 'E4', len: beat * 0.4, vol: 0.11 },
  { at: beat * 8, note: 'E5', len: beat * 0.2, vol: 0.1 },
  { at: beat * 8.25, note: 'D5', len: beat * 0.2, vol: 0.09 },
  { at: beat * 8.5, note: 'C5', len: beat * 0.2, vol: 0.1 },
  { at: beat * 8.75, note: 'Bb4', len: beat * 0.2, vol: 0.09 },
  { at: beat * 9, note: 'A4', len: beat * 0.25, vol: 0.1 },
  { at: beat * 9.5, note: 'Bb4', len: beat * 0.2, vol: 0.09 },
  { at: beat * 9.75, note: 'Db5', len: beat * 0.25, vol: 0.11 },
  { at: beat * 10.25, note: 'C5', len: beat * 0.2, vol: 0.09 },
  { at: beat * 10.5, note: 'A4', len: beat * 0.2, vol: 0.09 },
  { at: beat * 10.75, note: 'G4', len: beat * 0.2, vol: 0.08 },
  { at: beat * 11, note: 'F4', len: beat * 0.35, vol: 0.1 },
  { at: beat * 12, note: 'E4', len: beat * 0.18, vol: 0.09 },
  { at: beat * 12.25, note: 'G4', len: beat * 0.18, vol: 0.09 },
  { at: beat * 12.5, note: 'A4', len: beat * 0.18, vol: 0.1 },
  { at: beat * 12.75, note: 'Bb4', len: beat * 0.18, vol: 0.09 },
  { at: beat * 13, note: 'C5', len: beat * 0.25, vol: 0.1 },
  { at: beat * 13.5, note: 'Bb4', len: beat * 0.18, vol: 0.09 },
  { at: beat * 13.75, note: 'Ab4', len: beat * 0.18, vol: 0.09 },
  { at: beat * 14, note: 'G4', len: beat * 0.18, vol: 0.09 },
  { at: beat * 14.25, note: 'F4', len: beat * 0.18, vol: 0.08 },
  { at: beat * 14.5, note: 'E4', len: beat * 0.18, vol: 0.09 },
  { at: beat * 14.75, note: 'Eb4', len: beat * 0.18, vol: 0.09 },
  { at: beat * 15, note: 'A4', len: beat * 0.45, vol: 0.11 },
];

/** Fast 16th arp + noise hits — tension / motion */
/** @type {ThemeNote[]} */
const GARDEN_PULSE = [];
for (let i = 0; i < 64; i += 1) {
  const t = (beat / 4) * i;
  const isAccent = i % 4 === 0;
  const isBackbeat = i % 8 === 4;
  if (isAccent || isBackbeat) {
    GARDEN_PULSE.push({
      at: t,
      note: isAccent ? 'A3' : 'E4',
      len: beat * 0.12,
      wave: 'square',
      vol: isAccent ? 0.055 : 0.04,
    });
  }
}

/** Chiptune kick/snare pattern */
/** @type {ThemeNote[]} */
const GARDEN_DRUMS = [];
for (let bar = 0; bar < 4; bar += 1) {
  const base = bar * 4;
  GARDEN_DRUMS.push(
    { at: beat * base, note: 'E2', len: beat * 0.08, wave: 'square', vol: 0.07 },
    { at: beat * (base + 1), note: 'A3', len: beat * 0.06, wave: 'square', vol: 0.045 },
    { at: beat * (base + 2), note: 'E2', len: beat * 0.08, wave: 'square', vol: 0.065 },
    { at: beat * (base + 3), note: 'A3', len: beat * 0.06, wave: 'square', vol: 0.05 },
    { at: beat * (base + 3.5), note: 'Bb3', len: beat * 0.05, wave: 'square', vol: 0.04 },
  );
}

export const GARDEN_THEME_ALL = [
  ...GARDEN_BASS,
  ...GARDEN_MELODY.map((n) => ({ ...n, wave: n.wave || 'square' })),
  ...GARDEN_PULSE,
  ...GARDEN_DRUMS,
];
