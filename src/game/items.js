import { RARITIES } from './constants.js';

/** @typedef {'plant'|'parasite'|'tool'|'mutation'} ItemType */
/** @typedef {'perTick'|'endOfGrowth'} ItemTrigger */
/** @typedef {'self'|'adjacent'|'diagonal'|'row'|'column'|'all'} ItemScope */

/**
 * @param {object} def
 */
function item(def) {
  return { trigger: 'perTick', scope: 'self', tags: [], ...def };
}

export const ITEMS = {
  spore_bulb: item({
    id: 'spore_bulb',
    name: 'Spore Bulb',
    rarity: 'common',
    cost: 2,
    type: 'plant',
    tags: ['fungus', 'plant'],
    description: '+2 Spores pro Tick.',
    apply(ctx) {
      ctx.add('spores', 2);
      ctx.recordEffect({ spores: 2 });
    },
  }),

  wet_moss: item({
    id: 'wet_moss',
    name: 'Wet Moss',
    rarity: 'common',
    cost: 2,
    type: 'plant',
    tags: ['plant'],
    scope: 'adjacent',
    description: 'Benachbarte Pflanzen erhalten +1 Growth pro Tick.',
    apply(ctx) {
      ctx.forEachTarget((cell) => {
        const t = ctx.getItem(cell.itemId);
        if (t?.type === 'plant') {
          ctx.add('growth', 1);
          ctx.log(`${t.name} erhält +1 Growth (Wet Moss)`);
        }
      });
    },
  }),

  bone_seed: item({
    id: 'bone_seed',
    name: 'Bone Seed',
    rarity: 'common',
    cost: 3,
    type: 'plant',
    tags: ['meat', 'plant'],
    description: '+1 Biomass und +1 Toxicity pro Tick.',
    apply(ctx) {
      ctx.add('biomass', 1);
      ctx.add('toxicity', 1);
      ctx.recordEffect({ biomass: 1, toxicity: 1 });
    },
  }),

  tiny_maw: item({
    id: 'tiny_maw',
    name: 'Tiny Maw',
    rarity: 'common',
    cost: 3,
    type: 'parasite',
    tags: ['parasite', 'meat'],
    scope: 'adjacent',
    description: 'Tick 1: frisst ein benachbartes Common-Item, +3 Biomass.',
    apply(ctx) {
      if (ctx.tick !== 1 || ctx.flags.tinyMawUsed?.[ctx.pos.index]) return;
      const victim = ctx.findAdjacent((cell) => ITEMS[cell.itemId]?.rarity === 'common');
      if (!victim) return;
      ctx.removeCell(victim.index);
      ctx.add('biomass', 3);
      ctx.flags.tinyMawUsed[ctx.pos.index] = true;
      ctx.log(`Tiny Maw verschlingt ${ITEMS[victim.itemId].name} → +3 Biomass`);
    },
  }),

  root_vein: item({
    id: 'root_vein',
    name: 'Root Vein',
    rarity: 'common',
    cost: 2,
    type: 'plant',
    tags: ['plant'],
    scope: 'column',
    description: '+1 Growth in der ganzen Spalte pro Tick.',
    apply(ctx) {
      ctx.add('growth', 1);
      ctx.log('Root Vein pulsiert: +1 Growth (Spalte)');
    },
  }),

  glowcap: item({
    id: 'glowcap',
    name: 'Glowcap',
    rarity: 'common',
    cost: 3,
    type: 'plant',
    tags: ['fungus', 'plant'],
    scope: 'diagonal',
    description: '+1 Spores pro diagonalem Pilz-Nachbarn.',
    apply(ctx) {
      let n = 0;
      ctx.forEachTarget((cell) => {
        const t = ctx.getItem(cell.itemId);
        if (t?.tags.includes('fungus')) {
          n += 1;
          ctx.add('spores', 1);
        }
      });
      if (n) ctx.log(`Glowcap: +${n} Spores von Pilzen`);
    },
  }),

  echo_root: item({
    id: 'echo_root',
    name: 'Echo Root',
    rarity: 'uncommon',
    cost: 4,
    type: 'plant',
    tags: ['plant'],
    scope: 'adjacent',
    description: 'Wiederholt den letzten Effekt eines Nachbarn.',
    apply(ctx) {
      if (!ctx.lastEffect) return;
      const keys = Object.keys(ctx.lastEffect);
      keys.forEach((k) => ctx.add(k, ctx.lastEffect[k]));
      ctx.log(`Echo Root wiederholt: ${keys.map((k) => `+${ctx.lastEffect[k]} ${k}`).join(', ')}`);
    },
  }),

  meat_vine: item({
    id: 'meat_vine',
    name: 'Meat Vine',
    rarity: 'uncommon',
    cost: 5,
    type: 'parasite',
    tags: ['parasite', 'meat'],
    scope: 'adjacent',
    description: 'Frisst benachbartes Common-Item, +5 Biomass (einmal).',
    apply(ctx) {
      if (ctx.flags.meatVineUsed?.[ctx.pos.index]) return;
      const victim = ctx.findAdjacent((cell) => ITEMS[cell.itemId]?.rarity === 'common');
      if (!victim) return;
      const name = ITEMS[victim.itemId].name;
      ctx.removeCell(victim.index);
      ctx.add('biomass', 5);
      ctx.flags.meatVineUsed[ctx.pos.index] = true;
      ctx.log(`Meat Vine frisst ${name} → +5 Biomass`);
    },
  }),

  eyeblossom: item({
    id: 'eyeblossom',
    name: 'Eyeblossom',
    rarity: 'uncommon',
    cost: 4,
    type: 'plant',
    tags: ['eye', 'plant'],
    trigger: 'endOfGrowth',
    description: 'Am Ende: +1 Gold pro Mutation-Punkt.',
    apply(ctx) {
      const bonus = Math.floor(ctx.resources.mutation);
      if (bonus > 0) {
        ctx.pendingGold = (ctx.pendingGold || 0) + bonus;
        ctx.log(`Eyeblossom: +${bonus} Gold (Mutation)`);
      }
    },
  }),

  rot_fungus: item({
    id: 'rot_fungus',
    name: 'Rot Fungus',
    rarity: 'uncommon',
    cost: 4,
    type: 'plant',
    tags: ['fungus', 'plant'],
    scope: 'adjacent',
    description: 'Pilz-Nachbarn: +2 Spores, +1 Toxicity.',
    apply(ctx) {
      ctx.forEachTarget((cell) => {
        const t = ctx.getItem(cell.itemId);
        if (t?.tags.includes('fungus')) {
          ctx.add('spores', 2);
          ctx.add('toxicity', 1);
          ctx.log(`Rot Fungus korrumpiert ${t.name}`);
        }
      });
    },
  }),

  hungry_soil: item({
    id: 'hungry_soil',
    name: 'Hungry Soil',
    rarity: 'uncommon',
    cost: 5,
    type: 'tool',
    tags: ['parasite'],
    scope: 'adjacent',
    description: '+2 Biomass wenn ein Nachbar ein Parasit ist.',
    apply(ctx) {
      const hasParasite = ctx.findAdjacent((cell) => ITEMS[cell.itemId]?.type === 'parasite');
      if (hasParasite) {
        ctx.add('biomass', 2);
        ctx.log('Hungry Soil: +2 Biomass (Parasit-Nachbar)');
      }
    },
  }),

  thorn_organ: item({
    id: 'thorn_organ',
    name: 'Thorn Organ',
    rarity: 'uncommon',
    cost: 5,
    type: 'plant',
    tags: ['meat', 'plant'],
    scope: 'row',
    description: '+1 Growth und +1 Toxicity in der Reihe.',
    apply(ctx) {
      ctx.add('growth', 1);
      ctx.add('toxicity', 1);
      ctx.log('Thorn Organ: Reihe wächst giftig (+1 Growth, +1 Toxicity)');
    },
  }),

  parasite_queen: item({
    id: 'parasite_queen',
    name: 'Parasite Queen',
    rarity: 'rare',
    cost: 6,
    type: 'parasite',
    tags: ['parasite'],
    scope: 'adjacent',
    description: '+2 Biomass pro benachartem Parasiten.',
    apply(ctx) {
      let n = 0;
      ctx.forEachTarget((cell) => {
        if (ITEMS[cell.itemId]?.type === 'parasite') n += 1;
      });
      if (n) {
        ctx.add('biomass', n * 2);
        ctx.log(`Parasite Queen: +${n * 2} Biomass von ${n} Parasiten`);
      }
    },
  }),

  radioactive_mold: item({
    id: 'radioactive_mold',
    name: 'Radioactive Mold',
    rarity: 'rare',
    cost: 6,
    type: 'mutation',
    tags: ['fungus'],
    scope: 'all',
    description: '20% Chance: zufälliges Item mutiert (+2 Mutation).',
    apply(ctx) {
      const filled = ctx.getAllCells();
      if (!filled.length || ctx.rng() > 0.2) return;
      const target = filled[Math.floor(ctx.rng() * filled.length)];
      ctx.add('mutation', 2);
      ctx.log(`${ITEMS[target.itemId].name} mutiert! +2 Mutation`);
    },
  }),

  mirror_orchid: item({
    id: 'mirror_orchid',
    name: 'Mirror Orchid',
    rarity: 'rare',
    cost: 7,
    type: 'plant',
    tags: ['plant', 'eye'],
    scope: 'diagonal',
    description: 'Kopiert den letzten Effekt eines diagonalen Nachbarn.',
    apply(ctx) {
      const neighbor = ctx.findTarget((cell) => cell);
      if (!neighbor || !ctx.lastEffect) return;
      Object.entries(ctx.lastEffect).forEach(([k, v]) => ctx.add(k, v));
      ctx.log('Mirror Orchid spiegelt den letzten Effekt');
    },
  }),

  blood_pump: item({
    id: 'blood_pump',
    name: 'Blood Pump',
    rarity: 'rare',
    cost: 6,
    type: 'tool',
    tags: ['meat'],
    description: '+Biomass = Anzahl Meat-Tags auf dem Grid.',
    apply(ctx) {
      const n = ctx.countTags('meat');
      if (n) {
        ctx.add('biomass', n);
        ctx.log(`Blood Pump: +${n} Biomass (${n}× Meat)`);
      }
    },
  }),

  neural_vine: item({
    id: 'neural_vine',
    name: 'Neural Vine',
    rarity: 'rare',
    cost: 7,
    type: 'plant',
    tags: ['plant'],
    description: '+1 Mutation pro 3 Growth (Run-Ressource).',
    apply(ctx) {
      if (ctx.resources.growth >= 3 && ctx.tick % 3 === 0) {
        ctx.add('mutation', 1);
        ctx.log('Neural Vine: +1 Mutation');
      }
    },
  }),

  glass_cocoon: item({
    id: 'glass_cocoon',
    name: 'Glass Cocoon',
    rarity: 'rare',
    cost: 7,
    type: 'tool',
    tags: ['plant'],
    scope: 'adjacent',
    description: 'Schützt Nachbarn – hier: +2 Growth.',
    apply(ctx) {
      ctx.add('growth', 2);
      ctx.forEachTarget(() => {});
      ctx.log('Glass Cocoon: +2 Growth');
    },
  }),

  heart_of_garden: item({
    id: 'heart_of_garden',
    name: 'Heart of the Garden',
    rarity: 'epic',
    cost: 8,
    type: 'plant',
    tags: ['meat', 'plant'],
    scope: 'all',
    description: '+1 auf alle Ressourcen pro Tick.',
    apply(ctx) {
      ['biomass', 'spores', 'mutation', 'toxicity', 'growth'].forEach((k) => ctx.add(k, 1));
      ctx.log('Heart of the Garden schlägt: +1 auf alles');
    },
  }),

  time_fungus: item({
    id: 'time_fungus',
    name: 'Time Fungus',
    rarity: 'epic',
    cost: 8,
    type: 'plant',
    tags: ['fungus'],
    description: 'Jeder 3. Tick: alle perTick-Effekte laufen doppelt.',
    apply() {},
  }),

  devourer_bloom: item({
    id: 'devourer_bloom',
    name: 'Devourer Bloom',
    rarity: 'epic',
    cost: 8,
    type: 'parasite',
    tags: ['parasite', 'meat'],
    scope: 'adjacent',
    description: 'Raubt Nachbar-Ressourcen ab, +3 Biomass.',
    apply(ctx) {
      const keys = ['spores', 'growth', 'mutation'];
      const key = keys[Math.floor(ctx.rng() * keys.length)];
      if (ctx.resources[key] > 0) ctx.resources[key] -= 1;
      ctx.add('biomass', 3);
      ctx.log(`Devourer Bloom: -1 ${key}, +3 Biomass`);
    },
  }),

  mutagenic_hive: item({
    id: 'mutagenic_hive',
    name: 'Mutagenic Hive',
    rarity: 'epic',
    cost: 7,
    type: 'mutation',
    tags: ['fungus', 'parasite'],
    scope: 'adjacent',
    description: '+Mutation, skaliert mit Nachbar-Mutation.',
    apply(ctx) {
      let bonus = 1;
      ctx.forEachTarget(() => {
        bonus += 1;
      });
      ctx.add('mutation', bonus);
      ctx.log(`Mutagenic Hive: +${bonus} Mutation`);
    },
  }),

  living_sun: item({
    id: 'living_sun',
    name: 'The Living Sun',
    rarity: 'legendary',
    cost: 10,
    type: 'plant',
    tags: ['plant'],
    description: 'Alle Growth-Effekte +50% (Synergie-Flag).',
    apply(ctx) {
      ctx.add('growth', 2);
      ctx.log('Living Sun: +2 Growth');
    },
  }),

  million_spore_engine: item({
    id: 'million_spore_engine',
    name: 'Million-Spore Engine',
    rarity: 'legendary',
    cost: 10,
    type: 'tool',
    tags: ['fungus'],
    trigger: 'endOfGrowth',
    description: 'Am Ende: Biomass += Spores × Growth.',
    apply(ctx) {
      const bonus = Math.floor(ctx.resources.spores * ctx.resources.growth);
      if (bonus > 0) {
        ctx.add('biomass', bonus);
        ctx.log(`Million-Spore Engine: +${bonus} Biomass (Spores×Growth)`);
      }
    },
  }),

  godroot: item({
    id: 'godroot',
    name: 'Godroot',
    rarity: 'legendary',
    cost: 10,
    type: 'plant',
    tags: ['plant'],
    description: 'Alle Multiplikatoren gelten doppelt.',
    apply(ctx) {
      ctx.add('biomass', 1);
      ctx.add('growth', 1);
      ctx.log('Godroot erwacht: Multiplikatoren ×2');
    },
  }),

  garden_pouch: item({
    id: 'garden_pouch',
    name: 'Garden Pouch',
    rarity: 'common',
    cost: 4,
    type: 'upgrade',
    tags: ['tool'],
    trigger: 'perTick',
    description: 'Handgröße +1 (dauerhaft diesen Run). Belegt keinen Hand-Slot.',
    apply() {},
  }),
};

export const ITEM_LIST = Object.values(ITEMS);

export const ITEMS_BY_RARITY = RARITIES.reduce((acc, r) => {
  acc[r] = ITEM_LIST.filter((i) => i.rarity === r);
  return acc;
}, {});
