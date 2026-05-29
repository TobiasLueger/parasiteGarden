import {
  GRID_SIZE,
  GRID_CELLS,
  GROWTH_TICKS,
  START_GOLD,
  START_GOAL,
  ROUND_GOLD_BONUS,
  GOAL_SCALE,
  START_REROLL_COST,
  SHOP_SLOTS,
  HAND_SIZE_START,
  BIOMASS_CONVERT_END,
  BIOMASS_CONVERT_PER_TICK,
  emptyResources,
  formatEffectLabel,
  indexToPos,
  posToIndex,
} from './constants.js';

const GARDEN_CENTER_INDEX = 12;
import { ITEMS, ITEMS_BY_RARITY } from './items.js';

const RARITY_WEIGHTS_BASE = {
  common: 50,
  uncommon: 28,
  rare: 14,
  epic: 6,
  legendary: 2,
};

function mulberry32(seed) {
  return function rng() {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function createEmptyGrid() {
  return Array(GRID_CELLS).fill(null);
}

function pickStarterHand(state) {
  const rng = getRng(state);
  const pool = ITEMS_BY_RARITY.common.filter(
    (i) => i.type !== 'upgrade' && i.id !== 'bone_seed',
  );
  const inventory = [];
  let instanceCounter = state.instanceCounter;

  instanceCounter += 1;
  inventory.push({ instanceId: `inst_${instanceCounter}`, itemId: 'bone_seed' });

  const pick = pool[Math.floor(rng() * pool.length)];
  instanceCounter += 1;
  inventory.push({ instanceId: `inst_${instanceCounter}`, itemId: pick.id });

  return { inventory, instanceCounter };
}

export function collectHand(state) {
  const destroyed = new Set(state.destroyedInstances || []);
  const byId = new Map(state.inventory.map((i) => [i.instanceId, i]));

  state.grid.forEach((cell) => {
    if (!cell || destroyed.has(cell.instanceId)) return;
    if (!byId.has(cell.instanceId)) {
      byId.set(cell.instanceId, {
        instanceId: cell.instanceId,
        itemId: cell.itemId,
      });
    }
  });

  return Array.from(byId.values());
}

export function createInitialState(seed = Date.now()) {
  let state = {
    phase: 'shop',
    run: 1,
    round: 1,
    gold: START_GOLD,
    goal: START_GOAL,
    resources: emptyResources(),
    shop: [],
    inventory: [],
    handSize: HAND_SIZE_START,
    destroyedInstances: [],
    grid: createEmptyGrid(),
    rerollCost: START_REROLL_COST,
    rerollCount: 0,
    synergies: [],
    synergyMods: defaultSynergyMods(),
    log: [],
    lastEffect: null,
    growthTick: 0,
    activeCells: [],
    tickPopups: [],
    instanceCounter: 0,
    bonusRerolls: 0,
    harvestResult: null,
    selectedDetail: null,
    flags: { tinyMawUsed: {}, meatVineUsed: {} },
    rngSeed: seed,
    pendingGold: 0,
    hasLivingSun: false,
    hasGodroot: false,
    hasTimeFungus: false,
  };

  const starters = pickStarterHand(state);
  state = {
    ...state,
    inventory: starters.inventory,
    instanceCounter: starters.instanceCounter,
    log: [
      {
        t: Date.now(),
        msg: `Starter-Hand: ${ITEMS.bone_seed.name} & ${ITEMS[starters.inventory[1].itemId].name}`,
      },
    ],
  };

  return refreshDerived(state, generateShop(state));
}

function defaultSynergyMods() {
  return {
    sporesMult: 1,
    biomassMult: 1,
    growthMult: 1,
    globalMult: 1,
    rareBonus: 0,
    toxicGoldPenalty: 0,
  };
}

function getRng(state) {
  return mulberry32(state.rngSeed + state.round * 997 + state.rerollCount * 13);
}

function getScopeIndices(index, scope) {
  const { r, c } = indexToPos(index);
  const indices = [];
  const add = (ri, ci) => {
    if (ri >= 0 && ri < GRID_SIZE && ci >= 0 && ci < GRID_SIZE) {
      const i = posToIndex(ri, ci);
      if (i !== index) indices.push(i);
    }
  };

  switch (scope) {
    case 'self':
      return [index];
    case 'adjacent':
      add(r - 1, c);
      add(r + 1, c);
      add(r, c - 1);
      add(r, c + 1);
      return indices;
    case 'diagonal':
      add(r - 1, c - 1);
      add(r - 1, c + 1);
      add(r + 1, c - 1);
      add(r + 1, c + 1);
      return indices;
    case 'row':
      for (let ci = 0; ci < GRID_SIZE; ci++) if (posToIndex(r, ci) !== index) add(r, ci);
      return indices;
    case 'column':
      for (let ri = 0; ri < GRID_SIZE; ri++) if (posToIndex(ri, c) !== index) add(ri, c);
      return indices;
    case 'all':
      for (let i = 0; i < GRID_CELLS; i++) if (i !== index) indices.push(i);
      return indices;
    default:
      return [index];
  }
}

export function countTagsOnGrid(grid, tag) {
  let n = 0;
  grid.forEach((cell) => {
    if (!cell) return;
    const item = ITEMS[cell.itemId];
    if (item?.tags.includes(tag)) n += 1;
  });
  return n;
}

export function computeSynergies(grid, resources) {
  const active = [];
  const mods = defaultSynergyMods();
  let bonusRerolls = 0;

  const fungus = countTagsOnGrid(grid, 'fungus');
  const meat = countTagsOnGrid(grid, 'meat');
  const eye = countTagsOnGrid(grid, 'eye');
  const parasite = countTagsOnGrid(grid, 'parasite');

  if (fungus >= 3) {
    mods.sporesMult *= 1.25;
    active.push({ id: 'fungus3', label: '3× Pilz', desc: '+25% Spores' });
  }
  if (meat >= 3) {
    mods.biomassMult *= 1.25;
    active.push({ id: 'meat3', label: '3× Fleisch', desc: '+25% Biomass' });
  }
  if (eye >= 3) {
    bonusRerolls += 1;
    active.push({ id: 'eye3', label: '3× Auge', desc: '+1 Shop-Reroll/Runde' });
  }
  if (parasite >= 5) {
    mods.growthMult *= 2;
    active.push({ id: 'para5', label: '5× Parasit', desc: 'Growth-Effekte ×2' });
  }
  if (resources.mutation > 20) {
    mods.rareBonus += 0.15;
    active.push({ id: 'mut20', label: 'Mutation >20', desc: '+15% Rare-Chance' });
  }
  if (resources.toxicity > 20) {
    mods.biomassMult *= 1.4;
    mods.toxicGoldPenalty = 1;
    active.push({ id: 'tox20', label: 'Toxicity >20', desc: 'Biomass ×1.4, −1 Gold/Runde' });
  }

  const hasGodroot = grid.some((c) => c?.itemId === 'godroot');
  const hasLivingSun = grid.some((c) => c?.itemId === 'living_sun');
  if (hasGodroot) {
    mods.globalMult *= 2;
    active.push({ id: 'godroot', label: 'Godroot', desc: 'Alle Multiplikatoren ×2' });
  }
  if (hasLivingSun) {
    mods.growthMult *= 1.5;
    active.push({ id: 'living_sun', label: 'Living Sun', desc: 'Growth +50%' });
  }

  return { active, mods, bonusRerolls };
}

function rarityWeights(round, rareBonus) {
  const scale = Math.min(round * 0.08, 0.4);
  return {
    common: Math.max(20, RARITY_WEIGHTS_BASE.common - scale * 40),
    uncommon: RARITY_WEIGHTS_BASE.uncommon + scale * 20,
    rare: RARITY_WEIGHTS_BASE.rare + scale * 15 + rareBonus * 100,
    epic: RARITY_WEIGHTS_BASE.epic + scale * 10 + (round >= 3 ? 4 : 0),
    legendary: RARITY_WEIGHTS_BASE.legendary + (round >= 5 ? 2 : 0) + rareBonus * 50,
  };
}

function pickWeightedItem(weights, rng) {
  const entries = Object.entries(weights);
  const total = entries.reduce((s, [, w]) => s + w, 0);
  let roll = rng() * total;
  for (const [rarity, weight] of entries) {
    roll -= weight;
    if (roll <= 0) {
      const pool = ITEMS_BY_RARITY[rarity];
      return pool[Math.floor(rng() * pool.length)].id;
    }
  }
  return ITEMS_BY_RARITY.common[0].id;
}

function clearShopSlot(shop, index) {
  return shop.map((s, i) => (i === index ? { itemId: null, frozen: false } : s));
}

export function generateShop(state, preserveFrozen = true) {
  const rng = getRng(state);
  const weights = rarityWeights(state.round, state.synergyMods?.rareBonus || 0);
  const prev = preserveFrozen ? state.shop : [];
  const shop = [];

  for (let i = 0; i < SHOP_SLOTS; i++) {
    const prevSlot = prev[i];
    if (preserveFrozen && prevSlot?.frozen && prevSlot?.itemId) {
      shop.push({ itemId: prevSlot.itemId, frozen: true });
    } else {
      shop.push({ itemId: pickWeightedItem(weights, rng), frozen: false });
    }
  }
  return shop;
}

function refreshDerived(state, shop = state.shop) {
  const syn = computeSynergies(state.grid, state.resources);
  return {
    ...state,
    shop,
    synergies: syn.active,
    synergyMods: syn.mods,
    bonusRerolls: syn.bonusRerolls,
    hasGodroot: state.grid.some((c) => c?.itemId === 'godroot'),
    hasLivingSun: state.grid.some((c) => c?.itemId === 'living_sun'),
    hasTimeFungus: state.grid.some((c) => c?.itemId === 'time_fungus'),
  };
}

function pushLog(state, msg) {
  return [...state.log.slice(-80), { t: Date.now(), msg }];
}

function nextInstanceId(state) {
  return `inst_${state.instanceCounter + 1}`;
}

function biomassConvertMult(synergyMods) {
  return (synergyMods?.biomassMult || 1) * (synergyMods?.globalMult || 1);
}

/** Spores / Growth / Toxicity → Biomass (Bestand × Rate) */
function convertSecondaryToBiomass(resources, rates, synergyMods) {
  const mult = biomassConvertMult(synergyMods);
  const fromSpores = Math.floor((resources.spores || 0) * rates.spores * mult);
  const fromGrowth = Math.floor((resources.growth || 0) * rates.growth * mult);
  const fromToxic = Math.floor((resources.toxicity || 0) * rates.toxicity * mult);
  const total = fromSpores + fromGrowth + fromToxic;
  if (total > 0) {
    resources.biomass = (resources.biomass || 0) + total;
  }
  return { fromSpores, fromGrowth, fromToxic, total };
}

function appendConversionPopups(tickPopups, tick, conversion, prefix) {
  if (conversion.fromSpores > 0) {
    tickPopups.push({
      id: `${prefix}-sp-${tick}-${tickPopups.length}`,
      cellIndex: GARDEN_CENTER_INDEX,
      key: 'biomass',
      amount: conversion.fromSpores,
      label: `+${conversion.fromSpores} Biomass (Spores)`,
      type: 'resource',
    });
  }
  if (conversion.fromGrowth > 0) {
    tickPopups.push({
      id: `${prefix}-gr-${tick}-${tickPopups.length}`,
      cellIndex: GARDEN_CENTER_INDEX,
      key: 'biomass',
      amount: conversion.fromGrowth,
      label: `+${conversion.fromGrowth} Biomass (Growth)`,
      type: 'resource',
    });
  }
  if (conversion.fromToxic > 0) {
    tickPopups.push({
      id: `${prefix}-tx-${tick}-${tickPopups.length}`,
      cellIndex: GARDEN_CENTER_INDEX,
      key: 'biomass',
      amount: conversion.fromToxic,
      label: `+${conversion.fromToxic} Biomass (Toxicity)`,
      type: 'resource',
    });
  }
}

function createEffectContext(state, posIndex, tick, resources, grid, flags, destroyedInstances, onPopup) {
  const pos = indexToPos(posIndex);
  const itemDef = ITEMS[grid[posIndex].itemId];
  let lastEffect = state.lastEffect;
  const logs = [];
  let pendingGold = 0;
  const rng = getRng({ ...state, growthTick: tick, round: state.round + tick });

  const ctx = {
    resources,
    grid,
    pos,
    tick,
    round: state.round,
    synergyMods: state.synergyMods,
    lastEffect,
    flags,
    rng,
    pendingGold: 0,
    getItem: (id) => ITEMS[id],
    log: (msg) => logs.push(msg),
    recordEffect(delta) {
      lastEffect = { ...delta };
    },
    add(key, amount) {
      if (!amount) return;
      let val = amount;
      if (key === 'spores') val *= ctx.synergyMods.sporesMult;
      if (key === 'biomass') val *= ctx.synergyMods.biomassMult;
      if (key === 'growth') val *= ctx.synergyMods.growthMult;
      val *= ctx.synergyMods.globalMult;
      const applied = Math.round(val * 10) / 10;
      if (!applied) return;
      resources[key] = (resources[key] || 0) + applied;
      ctx.recordEffect({ [key]: (ctx.lastEffect?.[key] || 0) + applied });
      lastEffect = { [key]: applied };
      onPopup?.({ cellIndex: posIndex, key, amount: applied });
    },
    forEachTarget(fn) {
      const scope = itemDef.scope || 'self';
      const indices =
        scope === 'self' ? [posIndex] : getScopeIndices(posIndex, scope);
      indices.forEach((i) => {
        if (grid[i]) fn(grid[i], i);
      });
    },
    findTarget(pred) {
      const scope = itemDef.scope || 'self';
      const indices = getScopeIndices(posIndex, scope);
      for (const i of indices) {
        if (grid[i] && pred(grid[i], i)) return { ...grid[i], index: i };
      }
      return null;
    },
    findAdjacent(pred) {
      const indices = getScopeIndices(posIndex, 'adjacent');
      for (const i of indices) {
        if (grid[i] && pred(grid[i], i)) return { ...grid[i], index: i };
      }
      return null;
    },
    removeCell(index) {
      const cell = grid[index];
      if (cell) {
        if (cell.instanceId) destroyedInstances.push(cell.instanceId);
        const name = ITEMS[cell.itemId]?.name || 'Organismus';
        logs.push(`${name} wurde vernichtet.`);
        onPopup?.({ cellIndex: posIndex, type: 'destroy' });
      }
      grid[index] = null;
    },
    getAllCells() {
      return grid
        .map((cell, index) => (cell ? { ...cell, index } : null))
        .filter(Boolean);
    },
    countTags(tag) {
      return countTagsOnGrid(grid, tag);
    },
  };

  return {
    ctx,
    getLogs: () => logs,
    getLastEffect: () => lastEffect,
    getPendingGold: () => pendingGold,
    setPendingGold: (v) => {
      pendingGold = v;
    },
  };
}

function runPerTickEffects(state, resources, grid, flags, tick, destroyedInstances, doublePass = false) {
  const activeCells = [];
  const tickPopups = [];
  const allLogs = [];
  let popupSeq = 0;
  let lastEffect = state.lastEffect;
  let workingGrid = grid.map((c) => (c ? { ...c } : null));
  let res = { ...resources };
  const destroyed = [...(destroyedInstances || [])];

  const onPopup = ({ cellIndex, key, amount, type }) => {
    const isDestroy = type === 'destroy';
    tickPopups.push({
      id: `fx-${tick}-${cellIndex}-${popupSeq++}`,
      cellIndex,
      key: key || 'destroy',
      amount: amount ?? 0,
      label: isDestroy ? 'VERSCHLUNGEN!' : formatEffectLabel(key, amount),
      type: isDestroy ? 'destroy' : 'resource',
    });
  };

  const processPass = () => {
    for (let i = 0; i < GRID_CELLS; i++) {
      const cell = workingGrid[i];
      if (!cell) continue;
      const def = ITEMS[cell.itemId];
      if (!def || def.trigger !== 'perTick') continue;

      activeCells.push(i);
      const { ctx, getLogs, getLastEffect } = createEffectContext(
        { ...state, lastEffect },
        i,
        tick,
        res,
        workingGrid,
        flags,
        destroyed,
        onPopup,
      );
      def.apply(ctx);
      lastEffect = getLastEffect() || lastEffect;
      allLogs.push(...getLogs());
    }
  };

  processPass();
  if (doublePass || (state.hasTimeFungus && tick % 3 === 0)) {
    allLogs.push('⏳ Time Fungus: Zeit-Tick verdoppelt!');
    processPass();
  }

  return {
    resources: res,
    grid: workingGrid,
    logs: allLogs,
    activeCells,
    tickPopups,
    lastEffect,
    flags,
    destroyedInstances: destroyed,
  };
}

function runEndOfGrowth(state, resources, grid) {
  let res = { ...resources };
  const logs = [];
  let pendingGold = 0;
  const flags = state.flags;

  for (let i = 0; i < GRID_CELLS; i++) {
    const cell = grid[i];
    if (!cell) continue;
    const def = ITEMS[cell.itemId];
    if (!def || def.trigger !== 'endOfGrowth') continue;

    const { ctx, getLogs } = createEffectContext(state, i, GROWTH_TICKS, res, grid, flags);
    const wrapped = {
      ...ctx,
      get pendingGold() {
        return pendingGold;
      },
      set pendingGold(v) {
        pendingGold = v;
      },
    };
    def.apply(wrapped);
    logs.push(...getLogs());
  }

  return { resources: res, logs, pendingGold };
}

export function runGrowthTick(state) {
  const tick = state.growthTick + 1;
  const tickFlags = {
    tinyMawUsed: { ...state.flags.tinyMawUsed },
    meatVineUsed: { ...state.flags.meatVineUsed },
  };
  const { resources, grid, logs, activeCells, tickPopups, lastEffect, flags, destroyedInstances } =
    runPerTickEffects(
      state,
      { ...state.resources },
      state.grid.map((c) => (c ? { ...c } : null)),
      tickFlags,
      tick,
      state.destroyedInstances,
      false,
    );

  const syn = computeSynergies(grid, resources);
  const conversion = convertSecondaryToBiomass(resources, BIOMASS_CONVERT_PER_TICK, syn.mods);
  appendConversionPopups(tickPopups, tick, conversion, 'tick');
  const logMsgs = [`── Tick ${tick} ──`, ...logs];
  if (conversion.total > 0) {
    logMsgs.push(
      `Garten-Umwandlung: +${conversion.total} Biomass (Spores ${conversion.fromSpores}, Growth ${conversion.fromGrowth}, Toxicity ${conversion.fromToxic})`,
    );
  }

  const newLog = [
    ...state.log.slice(-75),
    ...logMsgs.map((msg) => ({ t: Date.now(), msg })),
  ];

  return refreshDerived({
    ...state,
    growthTick: tick,
    resources,
    grid,
    lastEffect,
    activeCells,
    tickPopups,
    flags,
    destroyedInstances,
    synergyMods: syn.mods,
    synergies: syn.active,
    bonusRerolls: syn.bonusRerolls,
    log: newLog,
  });
}

export function finalizeGrowth(state) {
  const { resources, logs, pendingGold } = runEndOfGrowth(
    state,
    state.resources,
    state.grid,
  );

  let gold = state.gold + pendingGold;
  let log = [...state.log, ...logs.map((msg) => ({ t: Date.now(), msg }))];

  const syn = computeSynergies(state.grid, resources);
  const endConversion = convertSecondaryToBiomass(resources, BIOMASS_CONVERT_END, syn.mods);
  if (endConversion.total > 0) {
    log = pushLog(
      { log },
      `Ernte-Umwandlung: +${endConversion.total} Biomass (Spores ${endConversion.fromSpores}, Growth ${endConversion.fromGrowth}, Toxicity ${endConversion.fromToxic})`,
    );
  }

  const biomass = Math.floor(resources.biomass);
  const success = biomass >= state.goal;

  if (success) {
    log = pushLog(
      { log },
      `✓ Ernte erfolgreich! ${biomass}/${state.goal} Biomass`,
    );
  } else {
    log = pushLog(
      { log },
      `✗ Ernte gescheitert. ${biomass}/${state.goal} Biomass`,
    );
  }

  return refreshDerived({
    ...state,
    phase: 'harvest',
    resources,
    gold,
    harvestResult: { success, biomass },
    activeCells: [],
    tickPopups: [],
    log,
  });
}

export function advanceRound(state) {
  const toxicPenalty = state.synergyMods.toxicGoldPenalty || 0;
  const newGold = state.gold + ROUND_GOLD_BONUS + state.bonusRerolls - toxicPenalty;
  const newGoal = Math.ceil(state.goal * GOAL_SCALE);

  const preservedGrid = state.grid.map((c) => (c ? { ...c } : null));
  const gridCount = preservedGrid.filter(Boolean).length;

  let s = {
    ...state,
    phase: 'shop',
    round: state.round + 1,
    goal: newGoal,
    gold: Math.max(0, newGold),
    resources: emptyResources(),
    grid: preservedGrid,
    inventory: [...state.inventory],
    destroyedInstances: [],
    growthTick: 0,
    harvestResult: null,
    rerollCost: START_REROLL_COST,
    rerollCount: 0,
    flags: { tinyMawUsed: {}, meatVineUsed: {} },
    lastEffect: null,
    activeCells: [],
    tickPopups: [],
    log: pushLog(
      state,
      `Runde ${state.round + 1} – Ziel: ${newGoal} Biomass. Garten behält ${gridCount} Organismen.`,
    ),
  };

  if (toxicPenalty > 0) {
    s.log = pushLog(s, `Toxicity-Synergie: −${toxicPenalty} Gold`);
  }

  s = refreshDerived(s, generateShop(s));
  return s;
}

function placeFromHand(state, instanceId, gridIndex) {
  const cell = state.grid[gridIndex];
  if (cell) return state;
  const invIdx = state.inventory.findIndex((x) => x.instanceId === instanceId);
  if (invIdx < 0) return state;
  const item = state.inventory[invIdx];
  const grid = [...state.grid];
  grid[gridIndex] = { instanceId: item.instanceId, itemId: item.itemId };
  const inventory = state.inventory.filter((_, i) => i !== invIdx);
  return refreshDerived({
    ...state,
    grid,
    inventory,
    selectedInventoryId: null,
    selectedGridPos: gridIndex,
    selectedDetail: { ...item, placed: true },
    log: pushLog(state, `${ITEMS[item.itemId].name} platziert.`),
  });
}

function returnGridToHand(state, gridIndex) {
  const cell = state.grid[gridIndex];
  if (!cell) return state;
  if (state.inventory.length >= state.handSize) {
    return {
      ...state,
      log: pushLog(state, `Hand voll (${state.inventory.length}/${state.handSize})!`),
    };
  }
  const inventory = [
    ...state.inventory,
    { instanceId: cell.instanceId, itemId: cell.itemId },
  ];
  const grid = [...state.grid];
  grid[gridIndex] = null;
  return refreshDerived({
    ...state,
    grid,
    inventory,
    selectedGridPos: null,
    selectedInventoryId: null,
    selectedDetail: null,
    log: pushLog(state, `${ITEMS[cell.itemId].name} zurück ins Inventar.`),
  });
}

function moveOnGrid(state, fromIndex, toIndex) {
  if (fromIndex === toIndex) return state;
  const fromCell = state.grid[fromIndex];
  if (!fromCell) return state;
  const grid = [...state.grid];
  const toCell = grid[toIndex];
  if (!toCell) {
    grid[toIndex] = fromCell;
    grid[fromIndex] = null;
  } else {
    grid[fromIndex] = toCell;
    grid[toIndex] = fromCell;
  }
  const detailCell = grid[toIndex];
  return refreshDerived({
    ...state,
    grid,
    selectedGridPos: toIndex,
    selectedInventoryId: null,
    selectedDetail: detailCell
      ? { instanceId: detailCell.instanceId, itemId: detailCell.itemId, placed: true }
      : null,
  });
}

export function gameReducer(state, action) {
  switch (action.type) {
    case 'START_RUN': {
      return createInitialState(action.seed ?? Date.now());
    }

    case 'RESTART': {
      return createInitialState(Date.now());
    }

    case 'BUY_ITEM': {
      const slot = state.shop[action.index];
      if (!slot?.itemId) return state;
      const item = ITEMS[slot.itemId];
      if (!item || state.gold < item.cost || state.phase !== 'shop') return state;

      const shopAfterBuy = clearShopSlot(state.shop, action.index);

      if (item.type === 'upgrade') {
        if (item.id === 'garden_pouch') {
          return refreshDerived({
            ...state,
            shop: shopAfterBuy,
            gold: state.gold - item.cost,
            handSize: state.handSize + 1,
            selectedDetail: { itemId: item.id },
            log: pushLog(
              state,
              `Garden Pouch: Handgröße ${state.handSize} → ${state.handSize + 1}`,
            ),
          });
        }
        return state;
      }

      if (state.inventory.length >= state.handSize) {
        return {
          ...state,
          log: pushLog(state, `Hand voll (${state.inventory.length}/${state.handSize})!`),
        };
      }

      const instanceId = nextInstanceId(state);
      return refreshDerived({
        ...state,
        shop: shopAfterBuy,
        gold: state.gold - item.cost,
        instanceCounter: state.instanceCounter + 1,
        inventory: [...state.inventory, { instanceId, itemId: item.id }],
        selectedDetail: { instanceId, itemId: item.id },
        log: pushLog(state, `Gekauft: ${item.name} (−${item.cost} Gold)`),
      });
    }

    case 'FREEZE_SLOT': {
      if (state.phase !== 'shop') return state;
      const slot = state.shop[action.index];
      if (!slot?.itemId) return state;
      const shop = state.shop.map((s, i) =>
        i === action.index ? { ...s, frozen: !s.frozen } : s,
      );
      return { ...state, shop };
    }

    case 'REROLL_SHOP': {
      if (state.phase !== 'shop' || state.gold < state.rerollCost) return state;
      const shop = generateShop(state, true);
      return refreshDerived({
        ...state,
        gold: state.gold - state.rerollCost,
        rerollCount: state.rerollCount + 1,
        rerollCost: state.rerollCost + 1,
        shop,
        log: pushLog(state, `Shop reroll (−${state.rerollCost} Gold)`),
      });
    }

    case 'GO_GARDEN': {
      if (state.phase !== 'shop') return state;
      return refreshDerived({
        ...state,
        phase: 'garden',
        log: pushLog(state, 'Garten-Phase: platziere deine Organismen.'),
      });
    }

    case 'GO_SHOP': {
      if (state.phase !== 'garden') return state;
      return { ...state, phase: 'shop' };
    }

    case 'VIEW_ITEM': {
      return { ...state, selectedDetail: { itemId: action.itemId } };
    }

    case 'SELECT_DETAIL': {
      return { ...state, selectedDetail: action.payload };
    }

    case 'SELECT_INVENTORY': {
      const inv = state.inventory.find((x) => x.instanceId === action.instanceId);
      const deselect = state.selectedInventoryId === action.instanceId;
      return {
        ...state,
        selectedDetail: deselect ? null : inv || null,
        selectedInventoryId: deselect ? null : action.instanceId,
        selectedGridPos: null,
      };
    }

    case 'GRID_CLICK': {
      if (state.phase !== 'garden') return state;
      const { index } = action;
      const cell = state.grid[index];

      if (state.selectedInventoryId) {
        return placeFromHand(state, state.selectedInventoryId, index);
      }

      if (cell) {
        if (state.selectedGridPos === index) {
          return returnGridToHand(state, index);
        }
        return {
          ...state,
          selectedGridPos: index,
          selectedDetail: { ...cell, itemId: cell.itemId },
        };
      }

      return state;
    }

    case 'GARDEN_DROP': {
      if (state.phase !== 'garden') return state;
      const { source, instanceId, fromIndex, toIndex, toHand } = action;

      if (toHand) {
        if (source !== 'grid' || fromIndex == null) return state;
        return returnGridToHand(state, fromIndex);
      }

      if (toIndex == null) return state;

      if (source === 'hand' && instanceId) {
        return placeFromHand(state, instanceId, toIndex);
      }

      if (source === 'grid' && fromIndex != null) {
        return moveOnGrid(state, fromIndex, toIndex);
      }

      return state;
    }

    case 'START_GROWTH': {
      if (state.phase !== 'garden') return state;
      const placed = state.grid.some(Boolean);
      if (!placed) return state;
      return refreshDerived({
        ...state,
        phase: 'growth',
        growthTick: 0,
        resources: emptyResources(),
        flags: { tinyMawUsed: {}, meatVineUsed: {} },
        destroyedInstances: [],
        tickPopups: [],
        log: pushLog(state, 'Growth Phase startet – 10 Ticks…'),
      });
    }

    case 'GROWTH_TICK': {
      if (state.phase !== 'growth') return state;
      if (state.growthTick >= GROWTH_TICKS) return state;
      const next = runGrowthTick(state);
      if (next.growthTick >= GROWTH_TICKS) {
        return finalizeGrowth(next);
      }
      return next;
    }

    case 'HARVEST_CONTINUE': {
      if (state.phase !== 'harvest') return state;
      if (state.harvestResult?.success) {
        return advanceRound(state);
      }
      return { ...state, phase: 'gameover' };
    }

    default:
      return state;
  }
}

export { ITEMS, pushLog };
