// main.js — the game's entry point: boot, render loop and input.
// One job: wire the canvas, the state, the painters and the sounds
// together, and answer the mouse and the keyboard at once.

import { createGameState, clickHotspot, clickInventory, goToScene, restartGame } from './state.js';
import { hotspotAt, inventorySlots } from './scenes.js';
import { paintScene } from './paint.js';
import { paintTopBar, paintQuestStrip, paintDialogueBox, paintInventoryStrip, paintFooter, paintWinPanel, paintMenuOverlay, menuButtons, winButton } from './hud.js';
import { SoundEngine } from './audio.js';
import { applyShot } from './shots.js';
import { runSelfTest, reportSelfTest } from './selftest.js';

/** The game's fixed canvas size: every screenshot is 1280x800. */
const VIEW_W = 1280;
const VIEW_H = 800;

/** Mouse position in canvas pixels, from a pointer event. */
function canvasPoint(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * VIEW_W,
    y: ((event.clientY - rect.top) / rect.height) * VIEW_H,
  };
}

/** The whole frame: scene first, then the HUD panels over it. */
function renderFrame(ctx, game, t) {
  ctx.clearRect(0, 0, VIEW_W, VIEW_H);
  paintScene(ctx, game.state, t);
  paintTopBar(ctx, game.state);
  paintQuestStrip(ctx, game.state);
  paintDialogueBox(ctx, game.state);
  paintInventoryStrip(ctx, game.state);
  paintFooter(ctx);
  if (game.state.flags.won) paintWinPanel(ctx, game.state);
  if (game.state.paused) paintMenuOverlay(ctx, game.state);
}

/** Answer a click at canvas coordinates: menu, win panel, inventory, hotspot. */
function handleClick(game, x, y) {
  const state = game.state;
  if (state.paused) {
    for (const b of menuButtons()) {
      if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) {
        if (b.id === 'resume') state.paused = false;
        if (b.id === 'restart') game.state = restartGame(state);
        if (b.id === 'mute') {
          state.muted = !state.muted;
          game.sound.muted = state.muted;
        }
        game.sound.play('blip');
        return;
      }
    }
    return;
  }
  if (state.flags.won) {
    const b = winButton();
    if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) {
      game.state = restartGame(state);
      game.sound.play('chime');
    }
    return;
  }
  for (const slot of inventorySlots(state)) {
    if (slot.item && x >= slot.x && x <= slot.x + slot.w && y >= slot.y && y <= slot.y + slot.h) {
      game.sound.play(clickInventory(state, slot.item).sound);
      return;
    }
  }
  const hotspot = hotspotAt(state, x, y);
  if (hotspot) game.sound.play(clickHotspot(state, hotspot.id).sound);
}

// main.js — part 2: boot, keyboard, the animation loop and shot mode.

/** Answer a key: Esc menu, M mute, 1/2 change room. */
function handleKey(game, event) {
  const state = game.state;
  if (event.key === 'Escape') {
    if (!state.flags.won) {
      state.paused = !state.paused;
      game.sound.play('blip');
    }
    return;
  }
  if (event.key === 'm' || event.key === 'M') {
    state.muted = !state.muted;
    game.sound.muted = state.muted;
    game.sound.play('blip');
    return;
  }
  if (event.key === '1') goToScene(state, 'cottage');
  if (event.key === '2') goToScene(state, 'lantern');
}

/** Boot the game on the page's canvas and start the loop. */
function boot() {
  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');
  const game = {
    state: createGameState(),
    sound: new SoundEngine(),
  };
  // Exposed for playtests and the ?test=1 self-test.
  window.__game = game;
  window.__clickAt = (x, y) => handleClick(game, x, y);

  const params = new URLSearchParams(window.location.search);
  const shot = Number(params.get('shot') || 0);
  let fixedTime = null;
  if (shot >= 1 && shot <= 4) fixedTime = applyShot(game.state, shot);

  canvas.addEventListener('pointerdown', (event) => {
    game.sound.ensure();
    const p = canvasPoint(canvas, event);
    handleClick(game, p.x, p.y);
  });
  canvas.addEventListener('pointermove', (event) => {
    const p = canvasPoint(canvas, event);
    game.state.mouse = p;
    game.state.hover = hotspotAt(game.state, p.x, p.y)?.id ?? null;
    canvas.style.cursor = game.state.hover ? 'pointer' : 'default';
  });
  window.addEventListener('keydown', (event) => {
    game.sound.ensure();
    handleKey(game, event);
  });

  const startedAt = performance.now();
  const loop = (now) => {
    const t = fixedTime !== null ? fixedTime : (now - startedAt) / 1000;
    renderFrame(ctx, game, t);
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);

  if (params.get('test') === '1') {
    reportSelfTest(runSelfTest());
  }
}

boot();
