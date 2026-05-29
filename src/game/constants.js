export const GRID_SIZE = 5;
export const GRID_CELLS = GRID_SIZE * GRID_SIZE;
export const GROWTH_TICKS = 10;
export const START_GOLD = 10;
export const START_GOAL = 20;

/** Anteil an Run-Ressourcen → Biomass (pro Growth-Tick, auf aktuelle Bestände) */
export const BIOMASS_CONVERT_PER_TICK = {
  spores: 0.22,
  growth: 0.28,
  toxicity: 0.2,
};

/** Einmalige Umwandlung am Ende der Growth-Phase */
export const BIOMASS_CONVERT_END = {
  spores: 0.45,
  growth: 0.55,
  toxicity: 0.4,
};
export const ROUND_GOLD_BONUS = 8;
export const GOAL_SCALE = 1.7;
export const START_REROLL_COST = 2;
export const SHOP_SLOTS = 5;
export const HAND_SIZE_START = 8;
export const STARTER_HAND_SIZE = 2;

export const TYPE_LABELS = {
  plant: 'Pflanze',
  parasite: 'Parasit',
  tool: 'Werkzeug',
  mutation: 'Mutation',
  upgrade: 'Upgrade',
};

export const RARITIES = ['common', 'uncommon', 'rare', 'epic', 'legendary'];

export const RARITY_STYLES = {
  common: 'rarity-common',
  uncommon: 'rarity-uncommon',
  rare: 'rarity-rare',
  epic: 'rarity-epic',
  legendary: 'rarity-legendary',
};

export const RARITY_LABELS = {
  common: 'Common',
  uncommon: 'Uncommon',
  rare: 'Rare',
  epic: 'Epic',
  legendary: 'Legendary',
};

export const RESOURCE_KEYS = ['biomass', 'spores', 'mutation', 'toxicity', 'growth'];

export const RESOURCE_META = {
  gold: { label: 'Gold', icon: '🪙', color: 'text-amber-300' },
  biomass: { label: 'Biomass', icon: '🫀', color: 'text-rose-400' },
  spores: { label: 'Spores', icon: '🌫', color: 'text-lime-300' },
  mutation: { label: 'Mutation', icon: '🧬', color: 'text-violet-400' },
  toxicity: { label: 'Toxicity', icon: '☠', color: 'text-red-400' },
  growth: { label: 'Growth', icon: '🌱', color: 'text-emerald-400' },
};

export function emptyResources() {
  return { biomass: 0, spores: 0, mutation: 0, toxicity: 0, growth: 0 };
}

export function formatEffectLabel(key, amount) {
  const meta = RESOURCE_META[key];
  const name = meta?.label || key;
  const n = Number(amount);
  const formatted = Number.isInteger(n) ? String(n) : n.toFixed(1);
  const sign = n > 0 ? '+' : '';
  return `${sign}${formatted} ${name}`;
}

export const EFFECT_POPUP_COLORS = {
  biomass: 'text-rose-300',
  spores: 'text-lime-300',
  mutation: 'text-violet-300',
  toxicity: 'text-red-400',
  growth: 'text-emerald-300',
  destroy: 'text-amber-200',
};

export function indexToPos(i) {
  return { r: Math.floor(i / GRID_SIZE), c: i % GRID_SIZE, index: i };
}

export function posToIndex(r, c) {
  return r * GRID_SIZE + c;
}
