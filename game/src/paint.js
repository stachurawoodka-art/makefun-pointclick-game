// paint.js — every painted pixel of the two rooms and of Wren.
// One job: draw the scene for a given state and animation time.
// Hand-drawn canvas art only: gradients, shapes and light, no images.

import { hotspotsOf } from './scenes.js';

/** Shorthand: rounded rectangle path. */
export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/** Fill a vertical gradient rectangle. */
function vgrad(ctx, x, y, w, h, top, bottom) {
  const g = ctx.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, top);
  g.addColorStop(1, bottom);
  ctx.fillStyle = g;
  ctx.fillRect(x, y, w, h);
}

/** Wooden floor planks across the scene's foot. */
function paintFloor(ctx, y0, y1) {
  vgrad(ctx, 0, y0, 1280, y1 - y0, '#6b4a2f', '#4a2f1d');
  ctx.strokeStyle = 'rgba(30,16,8,0.55)';
  ctx.lineWidth = 2;
  for (let y = y0 + 14; y < y1; y += 16) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(1280, y);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(30,16,8,0.35)';
  for (let x = 90; x < 1280; x += 210) {
    ctx.beginPath();
    ctx.moveTo(x, y0);
    ctx.lineTo(x - 24, y1);
    ctx.stroke();
  }
}

/** Rain streaks inside a window rectangle, driven by time t. */
function paintRain(ctx, x, y, w, h, t) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  const sky = ctx.createLinearGradient(x, y, x, y + h);
  sky.addColorStop(0, '#1c2b4a');
  sky.addColorStop(0.6, '#2e3d5e');
  sky.addColorStop(1, '#4a5878');
  ctx.fillStyle = sky;
  ctx.fillRect(x, y, w, h);
  // Distant sea and a ship's tiny light.
  ctx.fillStyle = '#141f38';
  ctx.fillRect(x, y + h * 0.72, w, h * 0.28);
  ctx.fillStyle = '#f7c948';
  ctx.beginPath();
  ctx.arc(x + w * 0.68, y + h * 0.66, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(200,220,255,0.55)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 26; i++) {
    const rx = x + ((i * 53 + t * 160) % (w + 20)) - 10;
    const ry = y + ((i * 37 + t * 260) % (h + 30)) - 15;
    ctx.beginPath();
    ctx.moveTo(rx, ry);
    ctx.lineTo(rx - 5, ry + 13);
    ctx.stroke();
  }
  ctx.restore();
}

/** A flickering fire: layered teardrop flames whose heights wobble with t. */
export function paintFire(ctx, x, y, w, h, t) {
  ctx.save();
  ctx.translate(x + w / 2, y + h);
  for (let layer = 0; layer < 3; layer++) {
    const flick = Math.sin(t * 9 + layer * 2.1) * 0.12 + Math.sin(t * 17 + layer) * 0.06;
    const fh = h * (0.95 - layer * 0.22) * (1 + flick);
    const fw = w * (0.9 - layer * 0.22);
    ctx.fillStyle = ['#ff9d2e', '#ffc93c', '#fff3b0'][layer];
    ctx.beginPath();
    ctx.moveTo(-fw / 2, 0);
    ctx.quadraticCurveTo(-fw * 0.55, -fh * 0.55, 0, -fh);
    ctx.quadraticCurveTo(fw * 0.55, -fh * 0.55, fw / 2, 0);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

// paint.js — part 2: Wren, the keeper, and the cottage interior.

/** Wren, the young keeper: teal cloak, amber hair in a bun, brass lamp-belt. */
export function paintWren(ctx, x, yBase, s, t, blink) {
  ctx.save();
  ctx.translate(x, yBase + Math.sin(t * 1.6) * 2 * s);
  ctx.scale(s, s);
  // Cloak: a long teal bell with a warm lining.
  ctx.fillStyle = '#1f6f6b';
  ctx.beginPath();
  ctx.moveTo(-34, -118);
  ctx.quadraticCurveTo(-40, -60, -46, 0);
  ctx.lineTo(46, 0);
  ctx.quadraticCurveTo(40, -60, 34, -118);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f7c948';
  ctx.beginPath();
  ctx.moveTo(-34, -118);
  ctx.lineTo(34, -118);
  ctx.lineTo(30, -104);
  ctx.lineTo(-30, -104);
  ctx.closePath();
  ctx.fill();
  // Belt with a tiny brass lamp.
  ctx.fillStyle = '#8a5a2b';
  ctx.fillRect(-32, -46, 64, 9);
  ctx.fillStyle = '#f7c948';
  ctx.beginPath();
  ctx.arc(24, -40, 7, 0, Math.PI * 2);
  ctx.fill();
  // Head and amber bun.
  ctx.fillStyle = '#f2c9a0';
  ctx.beginPath();
  ctx.arc(0, -138, 17, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8a34c';
  ctx.beginPath();
  ctx.arc(0, -152, 15, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, -164, 8, 0, Math.PI * 2);
  ctx.fill();
  // Eyes: two dark dots, closed to a line while blinking.
  ctx.fillStyle = '#2b2118';
  if (blink) {
    ctx.fillRect(-9, -140, 7, 1.6);
    ctx.fillRect(3, -140, 7, 1.6);
  } else {
    ctx.beginPath();
    ctx.arc(-6, -140, 2.2, 0, Math.PI * 2);
    ctx.arc(6, -140, 2.2, 0, Math.PI * 2);
    ctx.fill();
  }
  // Cheeks and a small smile.
  ctx.fillStyle = 'rgba(230,120,110,0.55)';
  ctx.beginPath();
  ctx.arc(-11, -133, 3.4, 0, Math.PI * 2);
  ctx.arc(11, -133, 3.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#7a4a30';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(0, -132, 5, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
  // One arm raised toward the lantern, waving gently.
  ctx.strokeStyle = '#1f6f6b';
  ctx.lineWidth = 11;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(28, -104);
  ctx.quadraticCurveTo(52, -118, 56 + Math.sin(t * 2.2) * 4, -138);
  ctx.stroke();
  ctx.restore();
}

/** The cottage interior at dusk: stairs, storm window, sea-chest, lantern, bench, fire. */
export function paintCottage(ctx, state, t) {
  // Plaster wall, warm from the fire; wainscot below.
  vgrad(ctx, 0, 92, 1280, 468, '#7a5a3c', '#5d4128');
  ctx.fillStyle = '#4a2f1d';
  ctx.fillRect(0, 400, 1280, 160);
  paintFloor(ctx, 500, 560);
  // Ceiling beam.
  ctx.fillStyle = '#3d2716';
  ctx.fillRect(0, 92, 1280, 18);
  // Stairs up, far left, to a warm door.
  ctx.fillStyle = '#54371f';
  for (let i = 0; i < 6; i++) {
    ctx.fillRect(28, 520 - i * 58, 150 - i * 8, 58);
  }
  ctx.fillStyle = '#8a6a2f';
  for (let i = 0; i < 6; i++) {
    ctx.fillRect(28, 520 - i * 58, 150 - i * 8, 5);
  }
  // Door frame, so the warm door sits in the wall, not adrift.
  ctx.fillStyle = '#3d2716';
  roundRect(ctx, 44, 142, 82, 108, 8);
  ctx.fill();
  ctx.fillStyle = '#f7c948';
  roundRect(ctx, 52, 150, 66, 92, 8);
  ctx.fill();
  ctx.fillStyle = '#3d2716';
  ctx.fillRect(52, 150, 66, 8);
  ctx.fillStyle = '#2b1a0c';
  ctx.beginPath();
  ctx.arc(108, 198, 4, 0, Math.PI * 2);
  ctx.fill();
  // Storm window.
  ctx.fillStyle = '#2b1a0c';
  roundRect(ctx, 246, 128, 220, 200, 10);
  ctx.fill();
  paintRain(ctx, 258, 140, 196, 176, t);
  ctx.strokeStyle = '#2b1a0c';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(356, 140);
  ctx.lineTo(356, 316);
  ctx.moveTo(258, 228);
  ctx.lineTo(454, 228);
  ctx.stroke();
  // Sea-chest, centre-left; lid lifts and glows once opened.
  const chestOpen = state.flags.chestOpen;
  ctx.fillStyle = '#6b4423';
  roundRect(ctx, 330, 448, 204, 92, 12);
  ctx.fill();
  ctx.fillStyle = '#8a5a2b';
  ctx.fillRect(330, 448, 204, 14);
  ctx.fillStyle = '#c9a227';
  ctx.fillRect(352, 452, 12, 84);
  ctx.fillRect(500, 452, 12, 84);
  ctx.fillStyle = '#e8c84c';
  roundRect(ctx, 420, 486, 24, 30, 6);
  ctx.fill();
  if (chestOpen) {
    ctx.save();
    ctx.translate(330, 452);
    ctx.rotate(-0.65);
    ctx.fillStyle = '#7a4f27';
    roundRect(ctx, 0, -46, 204, 46, 10);
    ctx.fill();
    ctx.restore();
    const glow = ctx.createRadialGradient(432, 452, 8, 432, 452, 130);
    glow.addColorStop(0, 'rgba(255,220,120,0.75)');
    glow.addColorStop(1, 'rgba(255,220,120,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(300, 330, 264, 150);
  } else {
    ctx.fillStyle = '#7a4f27';
    roundRect(ctx, 330, 414, 204, 40, 12);
    ctx.fill();
  }
  // Workbench, right of centre, with drawer and tools.
  ctx.fillStyle = '#5d4128';
  ctx.fillRect(838, 372, 240, 16);
  ctx.fillStyle = '#4a2f1d';
  ctx.fillRect(852, 388, 14, 152);
  ctx.fillRect(1050, 388, 14, 152);
  ctx.fillStyle = '#6b4423';
  roundRect(ctx, 862, 396, 130, 62, 8);
  ctx.fill();
  ctx.fillStyle = state.flags.drawerOpen ? '#2b1a0c' : '#8a5a2b';
  roundRect(ctx, 872, 404, 110, 46, 6);
  ctx.fill();
  if (state.flags.drawerOpen) {
    ctx.fillStyle = '#f7c948';
    ctx.beginPath();
    ctx.arc(927, 427, 9, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#c9a227';
  ctx.beginPath();
  ctx.arc(927, 427, 5, 0, Math.PI * 2);
  ctx.fill();
  // Tools on the bench: a hammer, a coil of rope, a small oil funnel.
  ctx.strokeStyle = '#3d2716';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(1010, 372);
  ctx.lineTo(1040, 340);
  ctx.stroke();
  ctx.fillStyle = '#c9a227';
  ctx.fillRect(1032, 330, 18, 12);
  ctx.strokeStyle = '#d9c9a8';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(1000, 360, 12, 0, Math.PI * 2);
  ctx.stroke();
  // Hanging brass lantern, swaying gently.
  const sway = Math.sin(t * 0.9) * 6;
  ctx.strokeStyle = '#2b1a0c';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(636 + sway, 110);
  ctx.lineTo(636 + sway, 150);
  ctx.stroke();
  const lg = ctx.createRadialGradient(636 + sway, 190, 6, 636 + sway, 190, 90);
  lg.addColorStop(0, 'rgba(255,205,90,0.55)');
  lg.addColorStop(1, 'rgba(255,205,90,0)');
  ctx.fillStyle = lg;
  ctx.fillRect(536 + sway, 90, 200, 200);
  ctx.fillStyle = '#c9a227';
  ctx.beginPath();
  ctx.moveTo(622 + sway, 150);
  ctx.lineTo(650 + sway, 150);
  ctx.lineTo(656 + sway, 168);
  ctx.lineTo(616 + sway, 168);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffe9a8';
  roundRect(ctx, 620 + sway, 168, 32, 44, 8);
  ctx.fill();
  ctx.fillStyle = '#c9a227';
  ctx.fillRect(616 + sway, 212, 40, 8);
  // Fireplace, far right, stone and flame.
  ctx.fillStyle = '#7d7468';
  roundRect(ctx, 1096, 196, 168, 344, 10);
  ctx.fill();
  ctx.fillStyle = '#2b1a0c';
  roundRect(ctx, 1124, 380, 112, 160, 8);
  ctx.fill();
  paintFire(ctx, 1140, 430, 80, 96, t);
  const fg = ctx.createRadialGradient(1180, 470, 10, 1180, 470, 190);
  fg.addColorStop(0, 'rgba(255,150,50,0.35)');
  fg.addColorStop(1, 'rgba(255,150,50,0)');
  ctx.fillStyle = fg;
  ctx.fillRect(1000, 300, 280, 260);
  // Woven rug under Wren.
  ctx.fillStyle = '#8a2f3c';
  ctx.beginPath();
  ctx.ellipse(742, 542, 150, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#c9a227';
  ctx.beginPath();
  ctx.ellipse(742, 542, 110, 11, 0, 0, Math.PI * 2);
  ctx.fill();
  // Wren stands between the lantern and the bench.
  const blink = (t % 3.4) < 0.14;
  paintWren(ctx, 742, 540, 1.0, t, blink);
}

// paint.js — part 3: the lantern room, hotspot markers, and the dispatcher.

/** The lantern room: the great lens, crank, logbook and spare oil. */
export function paintLanternRoom(ctx, state, t) {
  // Curved tower wall, deep night blue; arched windows with storm.
  vgrad(ctx, 0, 92, 1280, 468, '#232c4a', '#141b31');
  for (const wx of [120, 1080]) {
    ctx.fillStyle = '#0e1424';
    ctx.beginPath();
    ctx.moveTo(wx, 340);
    ctx.lineTo(wx, 180);
    ctx.quadraticCurveTo(wx + 70, 110, wx + 140, 180);
    ctx.lineTo(wx + 140, 340);
    ctx.closePath();
    ctx.fill();
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(wx, 340);
    ctx.lineTo(wx, 180);
    ctx.quadraticCurveTo(wx + 70, 110, wx + 140, 180);
    ctx.lineTo(wx + 140, 340);
    ctx.closePath();
    ctx.clip();
    paintRain(ctx, wx, 120, 140, 220, t + wx);
    ctx.restore();
  }
  paintFloor(ctx, 500, 560);
  // The great lens: brass frame, glass panels, and the prism's seat.
  const lit = state.flags.beaconLit;
  const cx = 640;
  const cy = 300;
  if (lit) {
    const beamAngle = -0.5 + Math.sin(t * 0.35) * 0.45;
    const beam = ctx.createLinearGradient(cx, cy, cx + 620, cy + Math.tan(beamAngle) * 620);
    beam.addColorStop(0, 'rgba(255,240,170,0.85)');
    beam.addColorStop(1, 'rgba(255,240,170,0)');
    ctx.fillStyle = beam;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(beamAngle);
    ctx.beginPath();
    ctx.moveTo(0, -26);
    ctx.lineTo(640, -150);
    ctx.lineTo(640, 150);
    ctx.lineTo(0, 26);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    const halo = ctx.createRadialGradient(cx, cy, 10, cx, cy, 260);
    halo.addColorStop(0, 'rgba(255,235,150,0.6)');
    halo.addColorStop(1, 'rgba(255,235,150,0)');
    ctx.fillStyle = halo;
    ctx.fillRect(cx - 260, cy - 260, 520, 520);
  }
  // Brass frame and ribs.
  ctx.fillStyle = '#8a6a2f';
  ctx.beginPath();
  ctx.arc(cx, cy, 128, 0, Math.PI * 2);
  ctx.arc(cx, cy, 108, 0, Math.PI * 2, true);
  ctx.fill();
  ctx.fillStyle = state.flags.prismFitted || lit ? '#ffe9a8' : '#9fc4d8';
  ctx.beginPath();
  ctx.arc(cx, cy, 106, 0, Math.PI * 2);
  ctx.fill();
  // Glass facets.
  ctx.strokeStyle = 'rgba(60,80,110,0.6)';
  ctx.lineWidth = 3;
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + t * 0.02;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(a) * 106, cy + Math.sin(a) * 106);
    ctx.stroke();
  }
  ctx.strokeStyle = '#c9a227';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(cx, cy, 106, 0, Math.PI * 2);
  ctx.stroke();
  // The prism's seat: empty ring, or the glittering prism.
  if (state.flags.prismFitted || lit) {
    ctx.fillStyle = '#fff6c9';
    ctx.beginPath();
    ctx.moveTo(cx, cy - 34);
    ctx.lineTo(cx + 26, cy + 18);
    ctx.lineTo(cx - 26, cy + 18);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.beginPath();
    ctx.moveTo(cx, cy - 34);
    ctx.lineTo(cx + 12, cy + 18);
    ctx.lineTo(cx - 12, cy + 18);
    ctx.closePath();
    ctx.fill();
  } else {
    ctx.strokeStyle = '#e8c84c';
    ctx.setLineDash([6, 6]);
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(cx, cy, 34, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  // Brass pedestal under the lens.
  ctx.fillStyle = '#6b4f22';
  ctx.beginPath();
  ctx.moveTo(cx - 70, 428);
  ctx.lineTo(cx + 70, 428);
  ctx.lineTo(cx + 44, 540);
  ctx.lineTo(cx - 44, 540);
  ctx.closePath();
  ctx.fill();
  // Logbook pedestal, left.
  ctx.fillStyle = '#54371f';
  ctx.fillRect(238, 420, 66, 120);
  ctx.fillStyle = '#6b4423';
  ctx.fillRect(218, 404, 106, 18);
  ctx.fillStyle = '#f2e6c9';
  ctx.beginPath();
  ctx.moveTo(232, 404);
  ctx.lineTo(271, 384);
  ctx.lineTo(310, 404);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#8a7a5c';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(240, 392 + i * 5);
    ctx.lineTo(264, 388 + i * 5);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(278, 388 + i * 5);
    ctx.lineTo(302, 392 + i * 5);
    ctx.stroke();
  }
  // Lens crank, right.
  ctx.fillStyle = '#54371f';
  ctx.fillRect(896, 420, 30, 120);
  ctx.strokeStyle = '#c9a227';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(912, 420, 46, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = '#8a6a2f';
  ctx.lineWidth = 6;
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + (state.flags.crankTurned ? t * 0.4 : 0);
    ctx.beginPath();
    ctx.moveTo(912, 420);
    ctx.lineTo(912 + Math.cos(a) * 44, 420 + Math.sin(a) * 44);
    ctx.stroke();
  }
  // Spare oil can on its shelf, far right.
  ctx.fillStyle = '#54371f';
  ctx.fillRect(1024, 470, 130, 12);
  ctx.fillStyle = '#3d5a3a';
  roundRect(ctx, 1052, 420, 56, 50, 8);
  ctx.fill();
  ctx.fillStyle = '#2b4229';
  ctx.beginPath();
  ctx.moveTo(1108, 432);
  ctx.lineTo(1132, 414);
  ctx.lineTo(1132, 424);
  ctx.lineTo(1108, 444);
  ctx.closePath();
  ctx.fill();
  // Wren, left of the lens, looking up at it.
  const blink = (t % 3.4) < 0.14;
  paintWren(ctx, 420, 540, 0.95, t, blink);
}

/** Pulsing gold rings and label chips over the current scene's hotspots. */
export function paintHotspotMarkers(ctx, state, t) {
  const list = hotspotsOf(state);
  for (const h of list) {
    const pulse = 1 + Math.sin(t * 3 + h.x) * 0.08;
    const hovered = state.hover === h.id;
    ctx.save();
    ctx.strokeStyle = hovered ? '#ffe9a8' : 'rgba(247,201,72,0.9)';
    ctx.lineWidth = hovered ? 4 : 2.5;
    ctx.beginPath();
    ctx.arc(h.x, h.y, h.r * pulse, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(247,201,72,0.45)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(h.x, h.y, (h.r + 10) * pulse, 0, Math.PI * 2);
    ctx.stroke();
    // A small star marker at the ring's top.
    ctx.fillStyle = '#f7c948';
    ctx.beginPath();
    ctx.arc(h.x, h.y - h.r, 5, 0, Math.PI * 2);
    ctx.fill();
    // Label chip under the ring.
    ctx.font = 'bold 15px Georgia, serif';
    const label = `${h.verb} — ${h.label}`;
    const w = ctx.measureText(label).width + 18;
    const lx = Math.max(8, Math.min(1272 - w, h.x - w / 2));
    const ly = h.y + h.r + 8;
    ctx.fillStyle = 'rgba(20,16,10,0.82)';
    roundRect(ctx, lx, ly, w, 26, 8);
    ctx.fill();
    ctx.strokeStyle = 'rgba(247,201,72,0.7)';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.fillStyle = '#ffe9a8';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, lx + w / 2, ly + 14);
    ctx.restore();
  }
}

/** Paint the whole scene region for the current state and time. */
export function paintScene(ctx, state, t) {
  if (state.scene === 'lantern') paintLanternRoom(ctx, state, t);
  else paintCottage(ctx, state, t);
  paintHotspotMarkers(ctx, state, t);
}
