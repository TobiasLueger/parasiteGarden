import { THEME_ALL, THEME_LOOP_SEC } from './themeMusic.js';
import { GARDEN_THEME_ALL, GARDEN_THEME_LOOP_SEC } from './gardenThemeMusic.js';
import { freqFor } from './themeCommon.js';

const THEMES = {
  shop: { events: THEME_ALL, loopSec: THEME_LOOP_SEC, bright: false },
  garden: { events: GARDEN_THEME_ALL, loopSec: GARDEN_THEME_LOOP_SEC, bright: true },
};

const GARDEN_PHASES = new Set(['garden', 'growth']);
const THEME_IDS = ['shop', 'garden'];
const CROSSFADE_SEC = 1.8;

let audioCtx = null;
let musicGain = null;
let sfxGain = null;
let currentSettings = null;
let themePlaying = false;
let activeThemeId = 'shop';
let crossfadeStopTimer = null;

/** @type {Record<string, { bus: GainNode, generation: number, timer: ReturnType<typeof setTimeout> | null, running: boolean }>} */
const lanes = {};

function ensureContext() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    musicGain = audioCtx.createGain();
    sfxGain = audioCtx.createGain();
    musicGain.connect(audioCtx.destination);
    sfxGain.connect(audioCtx.destination);

    THEME_IDS.forEach((id) => {
      const bus = audioCtx.createGain();
      bus.gain.value = id === 'shop' ? 1 : 0;
      bus.connect(musicGain);
      lanes[id] = { bus, generation: 0, timer: null, running: false };
    });
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function applyVolumes(settings) {
  if (!musicGain || !sfxGain) return;
  const musicVol = settings.musicMuted ? 0 : settings.musicVolume / 100;
  const sfxVol = settings.sfxMuted ? 0 : settings.sfxVolume / 100;
  musicGain.gain.setTargetAtTime(musicVol * 0.14, audioCtx.currentTime, 0.05);
  sfxGain.gain.setTargetAtTime(sfxVol * 0.35, audioCtx.currentTime, 0.05);
}

function phaseToThemeId(phase) {
  if (GARDEN_PHASES.has(phase)) return 'garden';
  return 'shop';
}

function musicEnabled() {
  return currentSettings && !currentSettings.musicMuted && currentSettings.musicVolume > 0;
}

function scheduleChipNote(startTime, frequency, duration, type, volume, bright, destinationBus) {
  const ctx = audioCtx;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  const filter = ctx.createBiquadFilter();

  osc.type = type;
  osc.frequency.setValueAtTime(frequency, startTime);

  filter.type = 'lowpass';
  let cutoff = 900;
  if (type === 'square') cutoff = bright ? 4200 : 2800;
  else if (type === 'sawtooth') cutoff = bright ? 2400 : 1200;
  filter.frequency.setValueAtTime(cutoff, startTime);
  filter.Q.value = bright ? 1.1 : 0.7;

  const attack = bright ? 0.004 : 0.008;
  const release = Math.min(bright ? 0.05 : 0.08, duration * 0.35);
  gain.gain.setValueAtTime(0.0001, startTime);
  gain.gain.exponentialRampToValueAtTime(Math.max(volume, 0.0002), startTime + attack);
  gain.gain.setValueAtTime(volume * 0.85, startTime + duration - release);
  gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

  osc.connect(filter);
  filter.connect(gain);
  gain.connect(destinationBus);

  osc.start(startTime);
  osc.stop(startTime + duration + 0.02);
}

function scheduleThemeCycle(themeId, cycleStart, gen) {
  const lane = lanes[themeId];
  const theme = THEMES[themeId];
  if (!lane?.running || !audioCtx || gen !== lane.generation) return;

  theme.events.forEach((ev) => {
    const t = cycleStart + ev.at;
    if (t < audioCtx.currentTime - 0.05) return;
    scheduleChipNote(
      t,
      freqFor(ev.note),
      ev.len,
      ev.wave || 'square',
      ev.vol ?? 0.08,
      theme.bright,
      lane.bus,
    );
  });

  const nextLoopTime = cycleStart + theme.loopSec;
  const msUntilNext = Math.max(0, (nextLoopTime - audioCtx.currentTime - 0.12) * 1000);

  lane.timer = setTimeout(() => {
    if (lane.running && gen === lane.generation) {
      scheduleThemeCycle(themeId, nextLoopTime, gen);
    }
  }, msUntilNext);
}

function startLane(themeId) {
  ensureContext();
  const lane = lanes[themeId];
  lane.generation += 1;
  lane.running = true;
  const gen = lane.generation;
  scheduleThemeCycle(themeId, audioCtx.currentTime + 0.05, gen);
}

function stopLane(themeId) {
  const lane = lanes[themeId];
  if (!lane) return;
  lane.running = false;
  lane.generation += 1;
  if (lane.timer) {
    clearTimeout(lane.timer);
    lane.timer = null;
  }
}

function setLaneGain(themeId, value, rampSec = 0) {
  const lane = lanes[themeId];
  if (!lane?.bus || !audioCtx) return;
  const now = audioCtx.currentTime;
  lane.bus.gain.cancelScheduledValues(now);
  if (rampSec <= 0) {
    lane.bus.gain.setValueAtTime(value, now);
  } else {
    lane.bus.gain.setValueAtTime(lane.bus.gain.value, now);
    lane.bus.gain.linearRampToValueAtTime(value, now + rampSec);
  }
}

function crossfadeToTheme(nextId) {
  if (nextId === activeThemeId) return;

  ensureContext();
  const fromId = activeThemeId;
  const now = audioCtx.currentTime;

  if (crossfadeStopTimer) {
    clearTimeout(crossfadeStopTimer);
    crossfadeStopTimer = null;
  }

  if (!lanes[nextId].running) {
    setLaneGain(nextId, 0, 0);
    startLane(nextId);
  }

  setLaneGain(fromId, lanes[fromId].bus.gain.value, 0);
  setLaneGain(nextId, lanes[nextId].bus.gain.value, 0);
  setLaneGain(fromId, 0, CROSSFADE_SEC);
  setLaneGain(nextId, 1, CROSSFADE_SEC);

  activeThemeId = nextId;

  crossfadeStopTimer = setTimeout(() => {
    crossfadeStopTimer = null;
    stopLane(fromId);
    setLaneGain(fromId, 0, 0);
  }, CROSSFADE_SEC * 1000 + 80);
}

function startTheme() {
  if (themePlaying || !audioCtx) return;
  themePlaying = true;

  THEME_IDS.forEach((id) => {
    if (id === activeThemeId) {
      setLaneGain(id, 1, 0);
      if (!lanes[id].running) startLane(id);
    } else {
      setLaneGain(id, 0, 0);
      stopLane(id);
    }
  });
}

function stopTheme() {
  themePlaying = false;
  if (crossfadeStopTimer) {
    clearTimeout(crossfadeStopTimer);
    crossfadeStopTimer = null;
  }
  THEME_IDS.forEach((id) => stopLane(id));
  if (audioCtx) {
    THEME_IDS.forEach((id) => setLaneGain(id, id === 'shop' ? 1 : 0, 0));
  }
  activeThemeId = 'shop';
}

function playTone(freq, duration, type = 'sine', volume = 0.15, delay = 0) {
  if (!audioCtx || !sfxGain) return;
  const osc = audioCtx.createOscillator();
  const g = audioCtx.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  osc.connect(g);
  g.connect(sfxGain);
  const t = audioCtx.currentTime + delay;
  g.gain.setValueAtTime(volume, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + duration);
  osc.start(t);
  osc.stop(t + duration + 0.02);
}

/** Aufstieg — Runde geschafft */
function playRoundSuccess() {
  const notes = [
    { f: 392, d: 0.1, t: 0, vol: 0.1 },
    { f: 494, d: 0.1, t: 0.1, vol: 0.1 },
    { f: 587, d: 0.12, t: 0.2, vol: 0.11 },
    { f: 784, d: 0.22, t: 0.32, vol: 0.12 },
    { f: 659, d: 0.35, t: 0.5, vol: 0.09, wave: 'triangle' },
  ];
  notes.forEach(({ f, d, t, vol, wave = 'square' }) => playTone(f, d, wave, vol, t));
}

/** Abstieg + Dissonanz — Ernte gescheitert */
function playRoundFail() {
  playTone(311, 0.18, 'sawtooth', 0.1, 0);
  playTone(185, 0.22, 'sawtooth', 0.09, 0.04);
  playTone(196, 0.2, 'square', 0.1, 0.15);
  playTone(147, 0.22, 'square', 0.09, 0.28);
  playTone(98, 0.4, 'sawtooth', 0.11, 0.42);
  playTone(73, 0.55, 'triangle', 0.08, 0.55);
}

export const audioManager = {
  syncSettings(settings) {
    currentSettings = settings;
    ensureContext();
    applyVolumes(settings);
    if (!musicEnabled()) {
      stopTheme();
    } else if (!themePlaying) {
      startTheme();
    }
  },

  /** Crossfade nur beim Wechsel Shop ↔ Garten (nicht bei garden↔growth) */
  setMusicPhase(phase) {
    const nextId = phaseToThemeId(phase);
    if (nextId === activeThemeId) return;

    ensureContext();

    if (!musicEnabled()) {
      activeThemeId = nextId;
      return;
    }

    if (!themePlaying) {
      activeThemeId = nextId;
      startTheme();
      return;
    }

    crossfadeToTheme(nextId);
  },

  resume() {
    ensureContext();
    if (currentSettings) applyVolumes(currentSettings);
    if (musicEnabled()) {
      startTheme();
    }
  },

  stop() {
    stopTheme();
  },

  playBuy() {
    if (currentSettings?.sfxMuted) return;
    ensureContext();
    playTone(440, 0.08, 'square', 0.1);
    playTone(660, 0.1, 'square', 0.07);
  },

  playTick() {
    if (currentSettings?.sfxMuted) return;
    ensureContext();
    playTone(180 + Math.random() * 60, 0.05, 'triangle', 0.05);
  },

  /** Beim Ernte-Screen (Erfolg / gescheitert) */
  playHarvestResult(success) {
    if (currentSettings?.sfxMuted) return;
    ensureContext();
    if (success) playRoundSuccess();
    else playRoundFail();
  },

  playClick() {
    if (currentSettings?.sfxMuted) return;
    ensureContext();
    playTone(520, 0.04, 'square', 0.06);
  },
};
