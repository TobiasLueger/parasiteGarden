/** Shared note frequencies for chiptune themes */

export const N = {
  A2: 110.0,
  Bb2: 116.54,
  B2: 123.47,
  C3: 130.81,
  D3: 146.83,
  E2: 82.41,
  F2: 87.31,
  G2: 98.0,
  A3: 220.0,
  Bb3: 233.08,
  B3: 246.94,
  C4: 261.63,
  Db4: 277.18,
  D4: 293.66,
  Eb4: 311.13,
  E4: 329.63,
  F4: 349.23,
  G4: 392.0,
  Ab4: 415.3,
  A4: 440.0,
  Bb4: 466.16,
  B4: 493.88,
  C5: 523.25,
  D5: 587.33,
  E5: 659.25,
  F5: 698.46,
};

export function freqFor(note) {
  return N[note] ?? 440;
}

export function beatSec(bpm) {
  return 60 / bpm;
}

export function loopSec(bpm, beats = 16) {
  return beatSec(bpm) * beats;
}
