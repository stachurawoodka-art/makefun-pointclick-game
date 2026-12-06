// scenes.js — where everything stands in each room.
// One job: the rooms' hotspot maps (position, label, verb) and room names.
// Paint code lives in paint.js; rules live in state.js.

export const SCENE_AREA = { x: 0, y: 92, w: 1280, h: 468 };

/** A hotspot: a clickable circle on the scene with a label and a verb. */
export const SCENES = {
  cottage: {
    name: 'COTTAGE — DUSK',
    sub: 'The keeper\'s cottage · fire lit · storm outside',
    hotspots: [
      { id: 'stairs', x: 118, y: 330, r: 78, label: 'Stairs Up', verb: 'Climb' },
      { id: 'window', x: 356, y: 225, r: 72, label: 'Storm Window', verb: 'Look' },
      { id: 'chest', x: 432, y: 478, r: 82, label: 'Locked Sea-Chest', verb: 'Open' },
      { id: 'lantern', x: 636, y: 190, r: 56, label: 'Brass Lantern', verb: 'Inspect' },
      { id: 'drawer', x: 924, y: 402, r: 58, label: 'Workbench Drawer', verb: 'Search' },
    ],
  },
  lantern: {
    name: 'LANTERN ROOM — NIGHT',
    sub: 'The great lens · above the storm · 40 steps up',
    hotspots: [
      { id: 'logbook', x: 268, y: 452, r: 72, label: 'Keeper\'s Logbook', verb: 'Read' },
      { id: 'lens', x: 640, y: 300, r: 118, label: 'The Great Lens', verb: 'Use' },
      { id: 'crank', x: 912, y: 452, r: 62, label: 'Lens Crank', verb: 'Turn' },
      { id: 'oilcan', x: 1082, y: 452, r: 58, label: 'Spare Oil Can', verb: 'Check' },
    ],
  },
};

/** All hotspots of the current scene, in draw order. */
export function hotspotsOf(state) {
  return SCENES[state.scene].hotspots;
}

/** The hotspot under a point (in canvas pixels), or null. */
export function hotspotAt(state, x, y) {
  const list = hotspotsOf(state);
  for (let i = list.length - 1; i >= 0; i--) {
    const h = list[i];
    const dx = x - h.x;
    const dy = y - h.y;
    if (dx * dx + dy * dy <= h.r * h.r) return h;
  }
  return null;
}

/** The inventory strip's slot rectangles, in canvas pixels. */
export function inventorySlots(state) {
  const slots = [];
  const x0 = 190;
  for (let i = 0; i < 4; i++) {
    slots.push({ x: x0 + i * 108, y: 664, w: 88, h: 72, item: state.inventory[i] || null });
  }
  return slots;
}
