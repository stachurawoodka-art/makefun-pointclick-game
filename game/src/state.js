// state.js — the game's state and every rule that changes it.
// One job: hold what is true about the game and answer clicks.
// No drawing here, no sound here: clickHotspot returns what happened
// and main.js turns the returned sound name into audio.

/** The items Wren can carry, in the order they join the inventory. */
export const ITEMS = {
  oil: { id: 'oil', name: 'Oil Can', short: 'Oil', hint: 'A full can of lamp oil, heavy and warm from the fire.' },
  key: { id: 'key', name: 'Brass Key', short: 'Key', hint: 'A small brass key, cold from the drawer. It fits the sea-chest.' },
  prism: { id: 'prism', name: 'Lens Prism', short: 'Prism', hint: 'A glass prism that throws rainbows. The great lens is missing exactly this.' },
};

/** The five quest steps, in story order, with the flag that marks each done. */
export const QUEST_STEPS = [
  { id: 'key', label: 'Find the brass key', flag: 'hasKey' },
  { id: 'chest', label: 'Open the sea-chest', flag: 'chestOpen' },
  { id: 'prism', label: 'Take the lens prism', flag: 'hasPrism' },
  { id: 'oil', label: 'Oil the great lantern', flag: 'lanternOiled' },
  { id: 'beacon', label: 'Fit the prism & light the beacon', flag: 'beaconLit' },
];

/** A fresh game: Wren starts in the cottage with only her oil can. */
export function createGameState() {
  return {
    scene: 'cottage',
    flags: {
      drawerOpen: false, hasKey: false, chestOpen: false, hasPrism: false,
      lanternOiled: false, prismFitted: false, beaconLit: false, won: false,
      logbookRead: false, crankTurned: false, windowSeen: false, lanternSeen: false,
    },
    inventory: ['oil'],
    selected: null,
    dialogue: {
      speaker: 'Wren',
      text: 'Storm\'s coming in off the grey sea, and the great light is dark. The keeper\'s log says the prism is somewhere in this cottage. I\'d better look.',
    },
    clicks: 0,
    startedAt: Date.now(),
    muted: false,
    paused: false,
    hover: null,
    mouse: { x: -1, y: -1 },
  };
}

/** How many quest steps are done. */
export function questDoneCount(state) {
  return QUEST_STEPS.filter((s) => state.flags[s.flag]).length;
}

/** Elapsed play time in whole seconds. */
export function elapsedSeconds(state) {
  return Math.max(0, Math.floor((Date.now() - state.startedAt) / 1000));
}

/** Format seconds as m:ss. */
export function formatTime(seconds) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

/** Add an item to the inventory once, keeping the story order. */
function giveItem(state, id) {
  if (!state.inventory.includes(id)) state.inventory.push(id);
}

/** Say a line as Wren (or the narrator, when speaker is '—'). */
function say(state, speaker, text) {
  state.dialogue = { speaker, text };
}
// state.js — part 2: what each hotspot does when Wren clicks it.
// Every branch answers at once (no waiting), remembers what Wren
// already did, and says so in the dialogue line.

/** Click a hotspot by id. Returns { sound } for main.js to play. */
export function clickHotspot(state, id) {
  if (state.paused || state.flags.won) return { sound: 'none' };
  state.clicks++;
  const f = state.flags;
  switch (id) {
    case 'drawer': {
      if (!f.drawerOpen) {
        f.drawerOpen = true;
        f.hasKey = true;
        giveItem(state, 'key');
        say(state, 'Wren', 'The drawer sticks — then gives. A brass key! Cold, and just the size of the sea-chest lock.');
        return { sound: 'chime' };
      }
      say(state, 'Wren', 'The drawer is empty now, save for string and a stub of candle.');
      return { sound: 'blip' };
    }
    case 'chest': {
      if (!f.chestOpen) {
        if (!f.hasKey) {
          say(state, 'Wren', 'The chest is locked tight. The key must be somewhere in the cottage — the workbench drawer, perhaps?');
          return { sound: 'thunk' };
        }
        f.chestOpen = true;
        f.hasPrism = true;
        giveItem(state, 'prism');
        say(state, 'Wren', 'The key turns! Inside, wrapped in oilcloth — the lens prism! It catches the firelight and throws rainbows on the wall.');
        return { sound: 'chime' };
      }
      say(state, 'Wren', 'Empty now, save for old rope and a sailor\'s knot. The prism was the treasure all along.');
      return { sound: 'blip' };
    }
    case 'window': {
      f.windowSeen = true;
      say(state, 'Wren', 'Rain lashes the glass and the sea is the colour of slate. Somewhere out there a ship is counting on my light.');
      return { sound: 'blip' };
    }
    case 'lantern': {
      f.lanternSeen = true;
      say(state, 'Wren', 'My spare brass lantern, polished bright. The great lens upstairs is the one that matters tonight.');
      return { sound: 'blip' };
    }
    case 'stairs': {
      state.scene = 'lantern';
      say(state, 'Wren', 'Up the narrow stairs, round and round, to the lantern room. The great lens waits above the storm.');
      return { sound: 'creak' };
    }
    case 'lens': {
      if (!f.lanternOiled) {
        f.lanternOiled = true;
        say(state, 'Wren', 'I pour the oil in slow and steady — the wick drinks it up. Now the lens needs its prism.');
        return { sound: 'pour' };
      }
      if (!f.prismFitted) {
        if (!f.hasPrism) {
          say(state, 'Wren', 'The lens frame gapes empty. The prism must be in the sea-chest downstairs — the logbook said so.');
          return { sound: 'thunk' };
        }
        f.prismFitted = true;
        say(state, 'Wren', 'The prism slides home with a click, and the whole lens wakes up, glittering. One thing left: light it.');
        return { sound: 'chime' };
      }
      if (!f.beaconLit) {
        f.beaconLit = true;
        f.won = true;
        say(state, 'Wren', 'The light is lit — ships are safe tonight.');
        return { sound: 'beacon' };
      }
      say(state, 'Wren', 'The beam turns slow and sure across the water. Let the storm do its worst.');
      return { sound: 'blip' };
    }
    case 'crank': {
      f.crankTurned = true;
      say(state, 'Wren', f.beaconLit
        ? 'The crank turns the lens, and the beam sweeps the sea like a slow lighthouse wave.'
        : 'The crank groans, then glides — the lens will turn once it is lit. First: oil, then the prism.');
      return { sound: 'creak' };
    }
    case 'logbook': {
      f.logbookRead = true;
      say(state, 'Narrator', 'Logbook, in Old Maren\'s hand: "Storm coming. Lens prism kept in the sea-chest. Key in the workbench drawer. Don\'t forget the oil."');
      return { sound: 'blip' };
    }
    case 'oilcan': {
      say(state, 'Wren', f.lanternOiled
        ? 'Spare oil, topped up and ready. The great lantern already drinks its fill.'
        : 'A spare can of oil on the shelf. My own can is full enough — the lens is what needs it.');
      return { sound: 'blip' };
    }
    default:
      return { sound: 'none' };
  }
}

/** Click an inventory slot: select the item and hear about it. */
export function clickInventory(state, id) {
  if (state.paused) return { sound: 'none' };
  state.clicks++;
  state.selected = state.selected === id ? null : id;
  const item = ITEMS[id];
  if (item) say(state, 'Wren', item.hint);
  return { sound: 'blip' };
}

/** Switch rooms by keyboard (1 = cottage, 2 = lantern room). */
export function goToScene(state, scene) {
  if (state.paused || state.flags.won || state.scene === scene) return;
  state.scene = scene;
  state.clicks++;
  say(state, 'Wren', scene === 'lantern'
    ? 'Up the narrow stairs, round and round, to the lantern room.'
    : 'Back down to the cottage, where the fire is warm and the chest waits.');
}

/** Start over from the beginning. */
export function restartGame(state) {
  const fresh = createGameState();
  fresh.muted = state.muted;
  return fresh;
}
