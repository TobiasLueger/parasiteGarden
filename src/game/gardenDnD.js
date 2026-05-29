export const GARDEN_DND_TYPE = 'application/x-parasite-garden';

let activeDrag = null;

export function setGardenDragData(dataTransfer, payload) {
  activeDrag = payload;
  dataTransfer.setData(GARDEN_DND_TYPE, JSON.stringify(payload));
  dataTransfer.effectAllowed = 'move';
}

export function clearGardenDrag() {
  activeDrag = null;
}

export function getActiveGardenDrag() {
  return activeDrag;
}

export function readGardenDragData(dataTransfer) {
  const raw = dataTransfer.getData(GARDEN_DND_TYPE);
  if (raw) {
    try {
      return JSON.parse(raw);
    } catch {
      /* fall through */
    }
  }
  return activeDrag;
}
