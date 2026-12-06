// hud.js — the dense frame around the scene: title, quest strip,
// dialogue box, inventory strip, footer hints, win panel and menu.
// One job: draw every interface panel so each screenshot reads as a
// complete point-and-click game at a glance.

import { ITEMS, QUEST_STEPS, questDoneCount, formatTime, elapsedSeconds } from './state.js';
import { inventorySlots } from './scenes.js';
import { roundRect } from './paint.js';

/** The title bar: game name with its counts, room, clock and sound. */
export function paintTopBar(ctx, state) {
  ctx.fillStyle = '#141021';
  ctx.fillRect(0, 0, 1280, 52);
  ctx.fillStyle = '#f7c948';
  ctx.fillRect(0, 50, 1280, 2);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 21px Georgia, serif';
  ctx.fillText('THE LANTERN KEEPER', 16, 18);
  ctx.fillStyle = '#c9b48a';
  ctx.font = '13px Georgia, serif';
  ctx.fillText('2 Rooms  ·  7 Hotspots  ·  5 Clues  ·  1 Beacon to Light', 16, 40);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.fillText(state.scene === 'lantern' ? 'LANTERN ROOM — NIGHT' : 'COTTAGE — DUSK', 1264, 18);
  ctx.fillStyle = '#c9b48a';
  ctx.font = '13px Georgia, serif';
  ctx.fillText(`Time ${formatTime(elapsedSeconds(state))}   ·   Clicks ${state.clicks}   ·   Sound ${state.muted ? 'OFF [M]' : 'ON [M]'}`, 1264, 40);
}

/** The quest strip: all five steps in a row, checked off as Wren does them. */
export function paintQuestStrip(ctx, state) {
  ctx.fillStyle = '#efe3c2';
  ctx.fillRect(0, 52, 1280, 40);
  ctx.fillStyle = '#8a6a2f';
  ctx.fillRect(0, 90, 1280, 2);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#6b4f22';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.fillText(`QUEST  ${questDoneCount(state)}/5`, 16, 72);
  const x0 = 108;
  const stepW = 232;
  QUEST_STEPS.forEach((step, i) => {
    const done = state.flags[step.flag];
    const x = x0 + i * stepW;
    ctx.beginPath();
    ctx.arc(x + 12, 72, 10, 0, Math.PI * 2);
    ctx.fillStyle = done ? '#2f7a3a' : '#fff8e6';
    ctx.fill();
    ctx.strokeStyle = done ? '#2f7a3a' : '#8a6a2f';
    ctx.lineWidth = 2;
    ctx.stroke();
    if (done) {
      ctx.strokeStyle = '#fff8e6';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(x + 6, 72);
      ctx.lineTo(x + 11, 77);
      ctx.lineTo(x + 18, 66);
      ctx.stroke();
    }
    ctx.fillStyle = done ? '#2f7a3a' : '#4a3520';
    ctx.font = (done ? 'bold ' : '') + '14px Georgia, serif';
    ctx.fillText(`${i + 1}. ${step.label}`, x + 28, 72);
  });
}

/** Wrap text to a width; returns the lines. */
function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const trial = line === '' ? word : `${line} ${word}`;
    if (ctx.measureText(trial).width > maxWidth && line !== '') {
      lines.push(line);
      line = word;
    } else {
      line = trial;
    }
  }
  if (line !== '') lines.push(line);
  return lines;
}

// hud.js — part 2: dialogue box, inventory strip, footer, win and menu.

/** The dialogue box: Wren's portrait, her name, and her line. */
export function paintDialogueBox(ctx, state) {
  ctx.fillStyle = '#1d1830';
  roundRect(ctx, 16, 566, 1248, 84, 10);
  ctx.fill();
  ctx.strokeStyle = '#f7c948';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  // Wren's portrait in a gold-ringed circle.
  ctx.save();
  ctx.beginPath();
  ctx.arc(62, 608, 30, 0, Math.PI * 2);
  ctx.clip();
  ctx.fillStyle = '#1f6f6b';
  ctx.fillRect(32, 578, 60, 60);
  ctx.fillStyle = '#f2c9a0';
  ctx.beginPath();
  ctx.arc(62, 606, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8a34c';
  ctx.beginPath();
  ctx.arc(62, 596, 12, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(62, 586, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2b2118';
  ctx.beginPath();
  ctx.arc(57, 606, 1.8, 0, Math.PI * 2);
  ctx.arc(67, 606, 1.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.strokeStyle = '#f7c948';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(62, 608, 30, 0, Math.PI * 2);
  ctx.stroke();
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#f7c948';
  ctx.font = 'bold 14px Georgia, serif';
  ctx.fillText(state.dialogue.speaker.toUpperCase(), 104, 588);
  ctx.fillStyle = '#f2ead8';
  ctx.font = '17px Georgia, serif';
  const lines = wrapText(ctx, state.dialogue.text, 1140);
  lines.slice(0, 2).forEach((line, i) => ctx.fillText(line, 104, 612 + i * 22));
}

/** One inventory item's little painted icon. */
function paintItemIcon(ctx, id, x, y) {
  ctx.save();
  ctx.translate(x + 44, y + 33);
  if (id === 'oil') {
    ctx.fillStyle = '#3d5a3a';
    roundRect(ctx, -20, -16, 40, 32, 8);
    ctx.fill();
    ctx.fillStyle = '#2b4229';
    ctx.beginPath();
    ctx.moveTo(20, -8);
    ctx.lineTo(34, -20);
    ctx.lineTo(34, -12);
    ctx.lineTo(20, 2);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#f7c948';
    ctx.beginPath();
    ctx.arc(0, 0, 6, 0, Math.PI * 2);
    ctx.fill();
  } else if (id === 'key') {
    ctx.save();
    ctx.translate(4, -7);
    ctx.strokeStyle = '#e8c84c';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-18, 10);
    ctx.lineTo(14, -14);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(-22, 14, 8, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(8, -8);
    ctx.lineTo(16, 0);
    ctx.moveTo(2, -2);
    ctx.lineTo(10, 6);
    ctx.stroke();
    ctx.restore();
  } else if (id === 'prism') {
    ctx.fillStyle = '#cfe8ff';
    ctx.beginPath();
    ctx.moveTo(0, -22);
    ctx.lineTo(18, 14);
    ctx.lineTo(-18, 14);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#fff6c9';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, -22);
    ctx.lineTo(0, 14);
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,246,201,0.9)';
    ctx.beginPath();
    ctx.moveTo(0, -22);
    ctx.lineTo(8, 14);
    ctx.lineTo(-8, 14);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

/** The inventory strip: always visible, two objects at least. */
export function paintInventoryStrip(ctx, state) {
  ctx.fillStyle = '#241a10';
  roundRect(ctx, 16, 656, 1248, 88, 10);
  ctx.fill();
  ctx.strokeStyle = '#8a6a2f';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#f7c948';
  ctx.font = 'bold 14px Georgia, serif';
  ctx.fillText('INVENTORY', 32, 682);
  ctx.fillStyle = '#c9b48a';
  ctx.font = '12px Georgia, serif';
  ctx.fillText('click an object,', 32, 706);
  ctx.fillText('then a hotspot', 32, 724);
  for (const slot of inventorySlots(state)) {
    ctx.fillStyle = slot.item ? '#3a2c18' : 'rgba(255,255,255,0.05)';
    roundRect(ctx, slot.x, slot.y, slot.w, slot.h, 8);
    ctx.fill();
    ctx.strokeStyle = state.selected === slot.item ? '#ffe9a8' : '#8a6a2f';
    ctx.lineWidth = state.selected === slot.item ? 3 : 1.5;
    if (!slot.item) ctx.setLineDash([5, 5]);
    ctx.stroke();
    ctx.setLineDash([]);
    if (slot.item) {
      paintItemIcon(ctx, slot.item, slot.x, slot.y);
      ctx.fillStyle = '#ffe9a8';
      ctx.font = 'bold 12px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText(ITEMS[slot.item].name, slot.x + slot.w / 2, slot.y + slot.h - 12);
    }
  }
  // A reminder of the goal, at the strip's right end.
  ctx.textAlign = 'right';
  ctx.fillStyle = '#f7c948';
  ctx.font = 'bold 14px Georgia, serif';
  ctx.fillText('GOAL: LIGHT THE BEACON', 1248, 682);
  ctx.fillStyle = '#c9b48a';
  ctx.font = '13px Georgia, serif';
  ctx.fillText(state.flags.beaconLit ? 'The light is lit — ships are safe!' : 'Oil the lens, fit the prism, light it.', 1248, 706);
  ctx.fillText(`Clues found: ${questDoneCount(state)} of 5`, 1248, 726);
}

/** The footer: controls and a word about the game. */
export function paintFooter(ctx) {
  ctx.fillStyle = '#141021';
  ctx.fillRect(0, 750, 1280, 50);
  ctx.fillStyle = '#f7c948';
  ctx.fillRect(0, 750, 1280, 2);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#c9b48a';
  ctx.font = '13px Georgia, serif';
  ctx.fillText('Click a hotspot to inspect  ·  Click an object, then a hotspot, to use it  ·  1 / 2  change room  ·  Esc  menu  ·  M  mute', 16, 776);
  ctx.textAlign = 'right';
  ctx.fillText('A point-and-click tale · painted & scored by hand', 1264, 776);
}

// hud.js — part 3: the win panel and the pause menu.

/** The win panel: the beacon is lit, with a summary of the run. */
export function paintWinPanel(ctx, state) {
  ctx.fillStyle = 'rgba(10,10,26,0.55)';
  ctx.fillRect(0, 92, 1280, 468);
  const px = 340;
  const py = 130;
  const pw = 600;
  const ph = 260;
  ctx.fillStyle = '#efe3c2';
  roundRect(ctx, px, py, pw, ph, 14);
  ctx.fill();
  ctx.strokeStyle = '#f7c948';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#8a6a2f';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.fillText('✦  THE BEACON IS LIT  ✦', 640, py + 28);
  ctx.fillStyle = '#2b2118';
  ctx.font = 'bold 26px Georgia, serif';
  ctx.fillText('The light is lit —', 640, py + 64);
  ctx.fillText('ships are safe tonight.', 640, py + 92);
  ctx.fillStyle = '#4a3520';
  ctx.font = '16px Georgia, serif';
  ctx.fillText(`All 5 clues found  ·  ${state.clicks} clicks  ·  ${formatTime(elapsedSeconds(state))} at the lamp`, 640, py + 136);
  ctx.fillText('Wren trims the wick, and the beam turns slow', 640, py + 162);
  ctx.fillText('and sure across the grey sea.', 640, py + 182);
  ctx.fillStyle = '#2f7a3a';
  roundRect(ctx, 520, py + 206, 240, 36, 10);
  ctx.fill();
  ctx.fillStyle = '#fff8e6';
  ctx.font = 'bold 17px Georgia, serif';
  ctx.fillText('▶  Play again', 640, py + 225);
}

/** The pause menu, opened with Esc. */
export function paintMenuOverlay(ctx, state) {
  ctx.fillStyle = 'rgba(10,10,26,0.72)';
  ctx.fillRect(0, 0, 1280, 800);
  const px = 440;
  const py = 230;
  const pw = 400;
  const ph = 300;
  ctx.fillStyle = '#efe3c2';
  roundRect(ctx, px, py, pw, ph, 14);
  ctx.fill();
  ctx.strokeStyle = '#f7c948';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#2b2118';
  ctx.font = 'bold 26px Georgia, serif';
  ctx.fillText('Paused', 640, py + 44);
  ctx.fillStyle = '#4a3520';
  ctx.font = '15px Georgia, serif';
  ctx.fillText('The storm waits. The lamp waits.', 640, py + 80);
  const buttons = [
    { id: 'resume', label: 'Resume the tale' },
    { id: 'restart', label: 'Start over' },
    { id: 'mute', label: state.muted ? 'Sound: OFF — turn on' : 'Sound: ON — mute' },
  ];
  buttons.forEach((b, i) => {
    const by = py + 118 + i * 56;
    ctx.fillStyle = '#2f7a3a';
    roundRect(ctx, px + 50, by, pw - 100, 42, 9);
    ctx.fill();
    ctx.fillStyle = '#fff8e6';
    ctx.font = 'bold 16px Georgia, serif';
    ctx.fillText(b.label, 640, by + 22);
  });
}

/** The menu buttons' rectangles, for click handling. */
export function menuButtons() {
  return [
    { id: 'resume', x: 490, y: 348, w: 300, h: 42 },
    { id: 'restart', x: 490, y: 404, w: 300, h: 42 },
    { id: 'mute', x: 490, y: 460, w: 300, h: 42 },
  ];
}

/** The win panel's play-again button rectangle. */
export function winButton() {
  return { x: 520, y: 336, w: 240, h: 36 };
}
