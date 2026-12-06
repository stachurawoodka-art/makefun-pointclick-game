// shots.js — the four deterministic screenshot states.
// One job: put the game into a fixed, readable pose for each ?shot=.
// Every shot shows the scene, Wren, labelled hotspots, a dialogue
// line and an inventory strip holding at least two objects.

/**
 * Apply a shot number (1–4) to a fresh state and return the fixed
 * animation time the render loop should use for that shot, so the
 * screenshots are stable from run to run.
 */
export function applyShot(state, shot) {
  const f = state.flags;
  switch (shot) {
    case 1: {
      // Cover: the cottage, key already found, chest still locked.
      state.scene = 'cottage';
      f.drawerOpen = true;
      f.hasKey = true;
      state.inventory = ['oil', 'key'];
      state.dialogue = {
        speaker: 'Wren',
        text: 'The key! Cold brass, warm with luck. The sea-chest waits — and the great lens upstairs waits for its prism.',
      };
      return 2.0;
    }
    case 2: {
      // The lantern room: the great lens, still dark, oil at hand.
      state.scene = 'lantern';
      f.drawerOpen = true;
      f.hasKey = true;
      state.inventory = ['oil', 'key'];
      state.dialogue = {
        speaker: 'Wren',
        text: 'The great lens waits above the storm. It needs oil, a prism, and a steady hand — the logbook knows where the prism hides.',
      };
      return 3.1;
    }
    case 3: {
      // Mid-puzzle: the chest stands open, the prism is in hand.
      state.scene = 'cottage';
      f.drawerOpen = true;
      f.hasKey = true;
      f.chestOpen = true;
      f.hasPrism = true;
      state.inventory = ['oil', 'key', 'prism'];
      state.dialogue = {
        speaker: 'Wren',
        text: 'The prism! It catches the firelight and throws rainbows on the wall. Upstairs now — the lens is waiting.',
      };
      return 1.4;
    }
    case 4: {
      // The win: the beacon is lit, the summary panel is up.
      state.scene = 'lantern';
      f.drawerOpen = true;
      f.hasKey = true;
      f.chestOpen = true;
      f.hasPrism = true;
      f.lanternOiled = true;
      f.prismFitted = true;
      f.beaconLit = true;
      f.won = true;
      f.logbookRead = true;
      f.crankTurned = true;
      state.inventory = ['oil', 'key', 'prism'];
      state.clicks = 14;
      state.dialogue = {
        speaker: 'Wren',
        text: 'The light is lit — ships are safe tonight.',
      };
      return 2.6;
    }
    default:
      return null;
  }
}
