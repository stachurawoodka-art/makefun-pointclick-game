// selftest.js — the game's own logic test, run in the browser with ?test=1.
// One job: click through the whole puzzle the way a player would and
// check every rule, then report pass/fail into the page and the console.
// It uses only the public state functions, never the renderer.

import {
  createGameState, clickHotspot, clickInventory, goToScene,
  questDoneCount, ITEMS,
} from './state.js';
import { hotspotAt, hotspotsOf } from './scenes.js';

/** Run every check; returns { passed, failed, lines }. */
export function runSelfTest() {
  const lines = [];
  let passed = 0;
  let failed = 0;
  const check = (name, ok) => {
    lines.push(`${ok ? 'PASS' : 'FAIL'} ${name}`);
    if (ok) passed++;
    else failed++;
  };

  // 1. A fresh game starts in the cottage with the oil can alone.
  const s = createGameState();
  check('fresh game starts in the cottage', s.scene === 'cottage');
  check('fresh inventory holds only the oil can', s.inventory.join(',') === 'oil');
  check('fresh quest is 0 of 5', questDoneCount(s) === 0);
  check('fresh dialogue is non-empty', s.dialogue.text.length > 20);

  // 2. The chest will not open without the key, and says so.
  clickHotspot(s, 'chest');
  check('locked chest stays shut without the key', !s.flags.chestOpen);
  check('locked chest explains the key', /key/i.test(s.dialogue.text));

  // 3. The drawer gives the key; the chest then opens and gives the prism.
  clickHotspot(s, 'drawer');
  check('drawer gives the brass key', s.flags.hasKey && s.inventory.includes('key'));
  clickHotspot(s, 'chest');
  check('chest opens with the key', s.flags.chestOpen);
  check('chest gives the lens prism', s.flags.hasPrism && s.inventory.includes('prism'));
  check('inventory now holds three objects', s.inventory.length === 3);
  check('quest is 3 of 5 after chest', questDoneCount(s) === 3);

  // 4. The stairs carry Wren to the lantern room; the logbook remembers.
  clickHotspot(s, 'stairs');
  check('stairs switch to the lantern room', s.scene === 'lantern');
  clickHotspot(s, 'logbook');
  check('logbook names the chest and the key', /sea-chest/i.test(s.dialogue.text) && /drawer/i.test(s.dialogue.text));
  check('logbook is remembered', s.flags.logbookRead);

  // 5. The lens takes oil, then the prism, then lights the beacon.
  clickHotspot(s, 'lens');
  check('first lens click oils the lantern', s.flags.lanternOiled && !s.flags.prismFitted);
  clickHotspot(s, 'lens');
  check('second lens click fits the prism', s.flags.prismFitted && !s.flags.beaconLit);
  clickHotspot(s, 'lens');
  check('third lens click lights the beacon and wins', s.flags.beaconLit && s.flags.won);
  check('quest is 5 of 5 at the win', questDoneCount(s) === 5);
  check('win line is the beacon line', s.dialogue.text === 'The light is lit — ships are safe tonight.');

  // 6. Inventory clicks select and describe; keyboard scene switch works.
  const t = createGameState();
  clickInventory(t, 'oil');
  check('inventory click selects the oil can', t.selected === 'oil');
  check('inventory click describes the item', t.dialogue.text === ITEMS.oil.hint);
  goToScene(t, 'lantern');
  check('key 2 switches to the lantern room', t.scene === 'lantern');
  goToScene(t, 'cottage');
  check('key 1 switches back to the cottage', t.scene === 'cottage');

  // 7. Hotspot hit-testing: every hotspot answers at its centre, and
  // the cottage scene really holds five hotspots, the lantern room four.
  const c = createGameState();
  check('cottage holds 5 hotspots', hotspotsOf(c).length === 5);
  const everyCentreHits = hotspotsOf(c).every((h) => hotspotAt(c, h.x, h.y)?.id === h.id);
  check('every cottage hotspot answers at its centre', everyCentreHits);
  goToScene(c, 'lantern');
  check('lantern room holds 4 hotspots', hotspotsOf(c).length === 4);
  const lanternCentresHit = hotspotsOf(c).every((h) => hotspotAt(c, h.x, h.y)?.id === h.id);
  check('every lantern hotspot answers at its centre', lanternCentresHit);
  check('empty floor answers no hotspot', hotspotAt(c, 640, 540) === null);

  // 8. No NaN anywhere in the numbers the renderer reads.
  const nums = [s.clicks, questDoneCount(s)];
  check('no NaN in the counted numbers', nums.every((n) => Number.isFinite(n)));

  return { passed, failed, lines };
}

/** Write the results into the page (for headless --dump-dom) and the console. */
export function reportSelfTest(result) {
  const summary = `SELFTEST ${result.passed} passed, ${result.failed} failed`;
  const pre = document.createElement('pre');
  pre.id = 'test-results';
  pre.textContent = [summary, ...result.lines].join('\n');
  document.body.appendChild(pre);
  document.title = summary;
  console.log(summary);
  for (const line of result.lines) console.log(line);
  window.__testDone = true;
  window.__testFailed = result.failed;
}
