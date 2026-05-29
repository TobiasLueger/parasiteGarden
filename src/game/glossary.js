import { RESOURCE_META, TYPE_LABELS } from './constants.js';
import { ITEMS } from './items.js';

/** Wofür die Run-Ressourcen im Spiel sind */
export const RESOURCE_GLOSSARY = {
  biomass: {
    title: 'Biomass',
    body: 'Hauptziel jeder Runde. Sammelt sich in der Growth-Phase. Erreichst du am Ende das Biomass-Ziel, ist die Ernte erfolgreich und du kommst in die nächste Runde.',
  },
  growth: {
    title: 'Growth',
    body: 'Temporäre Run-Ressource. Wird jeden Growth-Tick und am Rundenende teilweise in Biomass umgewandelt (~28 % / ~55 %). Verstärkt außerdem Growth-Synergien und die Million-Spore Engine.',
  },
  spores: {
    title: 'Spores',
    body: 'Pilz-Ressource. Wird laufend in Biomass umgewandelt (~22 % pro Tick, ~45 % am Ende). Pilz-Synergie (+25 % Spores) und Million-Spore Engine skalieren damit weiter.',
  },
  mutation: {
    title: 'Mutation',
    body: 'Verändert und verstärkt den Garten. Einige Items geben Gold basierend auf Mutation; hohe Mutation kann Synergien aktivieren.',
  },
  toxicity: {
    title: 'Toxicity',
    body: 'Gift-Belastung — liefert aber Biomass (~20 % pro Tick, ~40 % am Ende). Ab >20 Toxicity: Biomass ×1,4, dafür −1 Gold pro Runde.',
  },
  gold: {
    title: 'Gold',
    body: 'Shop-Währung. Pro Runde gibt es Grundgold; Items und Synergien können es erhöhen oder Toxicity es reduzieren.',
  },
};

/** Welche Ressourcen ein Item typischerweise bewegt (für Shift-Tooltip) */
export const ITEM_AFFECTED_RESOURCES = {
  spore_bulb: ['spores'],
  wet_moss: ['growth'],
  bone_seed: ['biomass', 'toxicity'],
  tiny_maw: ['biomass'],
  root_vein: ['growth'],
  glowcap: ['spores'],
  echo_root: ['biomass', 'spores', 'mutation', 'toxicity', 'growth'],
  meat_vine: ['biomass'],
  eyeblossom: ['mutation', 'gold'],
  rot_fungus: ['spores', 'toxicity'],
  hungry_soil: ['biomass'],
  thorn_organ: ['growth', 'toxicity'],
  parasite_queen: ['biomass'],
  radioactive_mold: ['mutation'],
  mirror_orchid: ['biomass', 'spores', 'mutation', 'toxicity', 'growth'],
  blood_pump: ['biomass'],
  neural_vine: ['mutation'],
  glass_cocoon: ['growth'],
  heart_of_garden: ['biomass', 'spores', 'mutation', 'toxicity', 'growth'],
  time_fungus: ['growth'],
  devourer_bloom: ['biomass', 'spores', 'mutation', 'growth'],
  mutagenic_hive: ['mutation'],
  living_sun: ['growth', 'biomass'],
  million_spore_engine: ['biomass', 'spores', 'growth'],
  godroot: ['biomass', 'growth'],
  garden_pouch: [],
};

const TRIGGER_LABELS = {
  perTick: 'Jeder Growth-Tick (10× pro Runde)',
  endOfGrowth: 'Einmal am Ende der Growth-Phase',
};

const SCOPE_LABELS = {
  self: 'Nur dieses Feld',
  adjacent: 'Benachbarte Felder',
  diagonal: 'Diagonale Nachbarn',
  row: 'Ganze Reihe',
  column: 'Ganze Spalte',
  all: 'Gesamter Garten',
};

export function getItemShiftDetails(itemId) {
  const item = ITEMS[itemId];
  if (!item) return null;

  const resources = ITEM_AFFECTED_RESOURCES[itemId] || [];
  const typeLabel = TYPE_LABELS[item.type] || item.type;
  const triggerLabel = TRIGGER_LABELS[item.trigger] || item.trigger;
  const scopeLabel =
    item.scope && item.scope !== 'self' ? SCOPE_LABELS[item.scope] : null;

  return {
    item,
    typeLabel,
    triggerLabel,
    scopeLabel,
    resources: resources.map((key) => ({
      key,
      ...RESOURCE_GLOSSARY[key],
      meta: RESOURCE_META[key],
    })),
  };
}
