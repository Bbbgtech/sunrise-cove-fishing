// The cove itself: sky, sun, hills, palms, turquoise water, the wooden dock
// and the angler. Palettes shift through the day so dawn, noon and golden
// hour each feel different and favour different fish.

import { drawFish } from './fish.js';

export const W = 1280;
export const H = 800;
export const WATER_Y = 468;
export const DOCK_END_X = 372;
export const DECK_Y = 512;
export const ANGLER_X = 296;

export const PHASES = [
  { id: 'dawn',    label: 'Dawn',        skyTop: '#8ec9e8', skyMid: '#f9d976', skyLow: '#ffb37a', sun: '#fff3b0', sunX: 1010, sunY: 392, waterTop: '#39c2c9', waterDeep: '#14707e', hillFar: '#7fb069', hillNear: '#4e937a' },
  { id: 'morning', label: 'Morning',     skyTop: '#6ec6f0', skyMid: '#bfe9f7', skyLow: '#fef9e7', sun: '#fff8d6', sunX: 900,  sunY: 210, waterTop: '#2ec4c6', waterDeep: '#0f7a8a', hillFar: '#8fca7d', hillNear: '#57a773' },
  { id: 'noon',    label: 'Midday',      skyTop: '#4aa8e0', skyMid: '#a5ddf5', skyLow: '#e8fbff', sun: '#ffffff', sunX: 640,  sunY: 110, waterTop: '#25b8c7', waterDeep: '#0b6e8c', hillFar: '#95d08a', hillNear: '#5cab7d' },
  { id: 'golden',  label: 'Golden hour', skyTop: '#7fb2dd', skyMid: '#f6bd60', skyLow: '#f2845c', sun: '#ffe29a', sunX: 1080, sunY: 408, waterTop: '#2aa8b5', waterDeep: '#125e74', hillFar: '#6f9e63', hillNear: '#41755c' },
];

function mix(a, b, t) {
  const pa = [1, 3, 5].map(i => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map(i => parseInt(b.slice(i, i + 2), 16));
  const c = pa.map((v, i) => Math.round(v + (pb[i] - v) * t));
  return `rgb(${c[0]},${c[1]},${c[2]})`;
}

export function paletteAt(phaseIndex, blend) {
  const a = PHASES[phaseIndex % PHASES.length];
  const b = PHASES[(phaseIndex + 1) % PHASES.length];
  const out = { id: blend < 0.5 ? a.id : b.id, label: blend < 0.5 ? a.label : b.label };
  for (const key of ['skyTop', 'skyMid', 'skyLow', 'sun', 'waterTop', 'waterDeep', 'hillFar', 'hillNear']) {
    out[key] = mix(a[key], b[key], blend);
  }
  out.sunX = a.sunX + (b.sunX - a.sunX) * blend;
  out.sunY = a.sunY + (b.sunY - a.sunY) * blend;
  return out;
}

function cloud(ctx, x, y, s, alpha) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = '#ffffff';
  for (const [dx, dy, r] of [[0, 0, 34], [38, 6, 26], [-40, 8, 24], [12, -14, 26]]) {
    ctx.beginPath();
    ctx.ellipse(x + dx * s, y + dy * s, r * s, r * 0.55 * s, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function palm(ctx, x, y, s, lean, sway) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.strokeStyle = '#8a5a33';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(lean * 30, -70, lean * 62, -128);
  ctx.stroke();
  const topX = lean * 62, topY = -128;
  ctx.strokeStyle = '#2e8b57';
  ctx.lineWidth = 6;
  for (let i = 0; i < 7; i++) {
    const ang = Math.PI * (0.08 + i * 0.15) + sway * 0.03;
    const len = 74 - Math.abs(i - 3) * 7;
    ctx.beginPath();
    ctx.moveTo(topX, topY);
    ctx.quadraticCurveTo(
      topX + Math.cos(ang) * len * 0.6, topY - Math.sin(ang) * len * 0.55 - 12,
      topX + Math.cos(ang) * len, topY - Math.sin(ang) * len * 0.3 + 26,
    );
    ctx.stroke();
  }
  ctx.fillStyle = '#6b4423';
  ctx.beginPath(); ctx.arc(topX - 7, topY + 8, 7, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(topX + 8, topY + 9, 6, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

export function drawSky(ctx, pal, time) {
  const grad = ctx.createLinearGradient(0, 0, 0, WATER_Y);
  grad.addColorStop(0, pal.skyTop);
  grad.addColorStop(0.62, pal.skyMid);
  grad.addColorStop(1, pal.skyLow);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, WATER_Y + 2);
  // sun with a soft halo
  const halo = ctx.createRadialGradient(pal.sunX, pal.sunY, 10, pal.sunX, pal.sunY, 190);
  halo.addColorStop(0, 'rgba(255,244,190,0.85)');
  halo.addColorStop(1, 'rgba(255,244,190,0)');
  ctx.fillStyle = halo;
  ctx.fillRect(pal.sunX - 200, pal.sunY - 200, 400, 400);
  ctx.fillStyle = pal.sun;
  ctx.beginPath(); ctx.arc(pal.sunX, pal.sunY, 44, 0, Math.PI * 2); ctx.fill();
  cloud(ctx, 210 + Math.sin(time * 0.05) * 14, 96, 1.15, 0.92);
  cloud(ctx, 560 + Math.sin(time * 0.04 + 2) * 18, 64, 0.85, 0.85);
  cloud(ctx, 1120 + Math.sin(time * 0.045 + 4) * 12, 150, 1.0, 0.8);
  // birds
  ctx.strokeStyle = 'rgba(38,70,83,0.75)';
  ctx.lineWidth = 2.4;
  ctx.lineCap = 'round';
  for (let i = 0; i < 4; i++) {
    const bx = 760 + i * 64 + Math.sin(time * 0.3 + i) * 10;
    const by = 120 + (i % 2) * 26 + Math.cos(time * 0.8 + i * 1.7) * 5;
    const flap = Math.sin(time * 7 + i * 1.3) * 5;
    ctx.beginPath();
    ctx.moveTo(bx - 13, by + flap);
    ctx.quadraticCurveTo(bx - 4, by - 5, bx, by);
    ctx.quadraticCurveTo(bx + 4, by - 5, bx + 13, by + flap);
    ctx.stroke();
  }
  // layered hills
  ctx.fillStyle = pal.hillFar;
  ctx.beginPath();
  ctx.moveTo(0, WATER_Y);
  ctx.quadraticCurveTo(240, 330, 520, 412);
  ctx.quadraticCurveTo(820, 322, 1080, 404);
  ctx.quadraticCurveTo(1200, 372, 1280, 420);
  ctx.lineTo(1280, WATER_Y);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = pal.hillNear;
  ctx.beginPath();
  ctx.moveTo(0, WATER_Y);
  ctx.quadraticCurveTo(160, 396, 380, 442);
  ctx.quadraticCurveTo(760, 388, 1040, 448);
  ctx.quadraticCurveTo(1180, 424, 1280, 452);
  ctx.lineTo(1280, WATER_Y);
  ctx.closePath(); ctx.fill();
  palm(ctx, 1180, 462, 0.92, -0.7, Math.sin(time * 0.9));
  palm(ctx, 1246, 468, 0.72, -0.9, Math.sin(time * 0.9 + 1));
  palm(ctx, 70, 458, 0.8, 0.65, Math.sin(time * 0.8 + 2));
}

export function drawWater(ctx, pal, time, school) {
  const grad = ctx.createLinearGradient(0, WATER_Y, 0, H);
  grad.addColorStop(0, pal.waterTop);
  grad.addColorStop(1, pal.waterDeep);
  ctx.fillStyle = grad;
  ctx.fillRect(0, WATER_Y, W, H - WATER_Y);
  // sun glitter path
  ctx.save();
  ctx.globalAlpha = 0.5;
  ctx.fillStyle = '#fff6cf';
  for (let i = 0; i < 46; i++) {
    const yy = WATER_Y + 12 + i * 7;
    const spread = 26 + i * 2.6;
    const xx = pal.sunX + Math.sin(i * 12.9898) * spread + Math.sin(time * 2.2 + i) * 7;
    const wlen = 16 + ((i * 37) % 30);
    ctx.fillRect(xx - wlen / 2, yy, wlen, 2.6);
  }
  ctx.restore();
  // cruising fish under the surface, bright enough to read at a glance
  for (const f of school) {
    const y = WATER_Y + 52 + f.depth * (H - WATER_Y - 120);
    ctx.save();
    ctx.translate(f.x, y + Math.sin(time * 1.6 + f.phase) * 5);
    ctx.scale(f.dir, 1);
    drawFish(ctx, f.species, f.len, f.swim || 0, 0.88);
    ctx.restore();
  }
  // surface wavelets
  ctx.strokeStyle = 'rgba(255,255,255,0.5)';
  ctx.lineWidth = 2;
  ctx.lineCap = 'round';
  for (let i = 0; i < 26; i++) {
    const x = ((i * 173 + Math.sin(time * 0.7 + i) * 16) % 1300) - 10;
    const y = WATER_Y + 16 + (i % 6) * 44 + Math.cos(time + i * 2.1) * 3;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + 14, y - 4, x + 30, y);
    ctx.stroke();
  }
  // bright surface line
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.fillRect(0, WATER_Y - 1.5, W, 3);
  // lily pads and a flower near the dock
  for (const [x, y, r] of [[452, 560, 30], [512, 596, 22], [1096, 622, 34], [1160, 588, 24]]) {
    ctx.fillStyle = '#3d9970';
    ctx.beginPath();
    ctx.ellipse(x, y + Math.sin(time * 1.4 + x) * 2, r, r * 0.36, 0, 0.35, Math.PI * 2 - 0.35);
    ctx.lineTo(x, y);
    ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = '#ff8fab';
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 + time * 0.1;
    ctx.beginPath();
    ctx.ellipse(452 + Math.cos(a) * 8, 552 + Math.sin(a) * 4, 8, 5, a, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#ffd166';
  ctx.beginPath(); ctx.arc(452, 552, 5, 0, Math.PI * 2); ctx.fill();
}

export function drawDock(ctx, time) {
  // posts
  ctx.fillStyle = '#7a4e2a';
  for (const x of [36, 150, 264, 352]) {
    ctx.fillRect(x, DECK_Y + 6, 20, 210);
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.fillRect(x - 4, WATER_Y + 66 + Math.sin(time * 2 + x) * 2, 28, 3);
    ctx.fillStyle = '#7a4e2a';
  }
  // deck planks
  for (let i = 0; i < 9; i++) {
    ctx.fillStyle = i % 2 ? '#a06a3b' : '#b07a45';
    ctx.fillRect(i * 42 - 6, DECK_Y - 14, 40, 22);
  }
  ctx.fillStyle = '#8a5a33';
  ctx.fillRect(0, DECK_Y + 8, DOCK_END_X + 8, 10);
  // crate, bucket and lantern on the dock
  ctx.fillStyle = '#c98d54';
  ctx.fillRect(58, DECK_Y - 58, 52, 44);
  ctx.strokeStyle = '#8a5a33'; ctx.lineWidth = 3;
  ctx.strokeRect(58, DECK_Y - 58, 52, 44);
  ctx.beginPath(); ctx.moveTo(58, DECK_Y - 58); ctx.lineTo(110, DECK_Y - 14); ctx.stroke();
  ctx.fillStyle = '#e4572e';
  ctx.beginPath();
  ctx.moveTo(150, DECK_Y - 14); ctx.lineTo(156, DECK_Y - 48); ctx.lineTo(192, DECK_Y - 48); ctx.lineTo(198, DECK_Y - 14);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffd9c4';
  ctx.fillRect(154, DECK_Y - 52, 40, 7);
  // a fish tail sticking out of the bucket
  ctx.fillStyle = '#3e9db8';
  ctx.beginPath();
  ctx.moveTo(174, DECK_Y - 50);
  ctx.quadraticCurveTo(160, DECK_Y - 78, 150, DECK_Y - 84);
  ctx.quadraticCurveTo(172, DECK_Y - 76, 188, DECK_Y - 86);
  ctx.quadraticCurveTo(186, DECK_Y - 66, 182, DECK_Y - 50);
  ctx.closePath(); ctx.fill();
}

// The angler: straw hat, teal shirt, rod held at `rodAngle` radians from
// horizontal. Returns the rod tip position for the line.
export function drawAngler(ctx, time, rodAngle, rodBend, reelSpin) {
  const x = ANGLER_X, feetY = DECK_Y - 14;
  const bob = Math.sin(time * 2) * 1.6;
  ctx.save();
  ctx.translate(x, feetY + bob);
  // legs and shoes
  ctx.fillStyle = '#31556e';
  ctx.fillRect(-13, -58, 11, 52);
  ctx.fillRect(4, -58, 11, 52);
  ctx.fillStyle = '#5b3a1e';
  ctx.fillRect(-16, -8, 18, 8);
  ctx.fillRect(2, -8, 18, 8);
  // shirt
  ctx.fillStyle = '#14b8a6';
  ctx.beginPath();
  ctx.moveTo(-17, -58);
  ctx.quadraticCurveTo(-20, -104, -8, -112);
  ctx.lineTo(14, -112);
  ctx.quadraticCurveTo(22, -100, 18, -58);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#0f766e';
  ctx.fillRect(-17, -66, 36, 8);
  // head and straw hat
  ctx.fillStyle = '#f2c094';
  ctx.beginPath(); ctx.arc(4, -128, 16, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#16323f';
  ctx.beginPath(); ctx.arc(11, -130, 2.4, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#b96a1b'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(10, -121, 5, 0.2, Math.PI - 0.6); ctx.stroke();
  ctx.fillStyle = '#f6d186';
  ctx.beginPath(); ctx.ellipse(4, -140, 30, 7, -0.06, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(4, -146, 17, 10, 0, Math.PI, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e4572e';
  ctx.fillRect(-13, -148, 34, 5);
  // arms reaching to the rod grip
  const gripX = 34, gripY = -88;
  ctx.strokeStyle = '#f2c094';
  ctx.lineWidth = 10;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(12, -104); ctx.quadraticCurveTo(30, -96, gripX, gripY); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(10, -96); ctx.quadraticCurveTo(24, -84, gripX - 6, gripY + 8); ctx.stroke();
  ctx.restore();

  // rod, drawn in world space so the tip can anchor the line
  const grip = { x: x + 34, y: feetY + bob - 88 };
  const rodLen = 252;
  const tip = {
    x: grip.x + Math.cos(rodAngle) * rodLen,
    y: grip.y - Math.sin(rodAngle) * rodLen + rodBend * 46,
  };
  const mid = {
    x: grip.x + Math.cos(rodAngle) * rodLen * 0.55,
    y: grip.y - Math.sin(rodAngle) * rodLen * 0.55 + rodBend * 12,
  };
  ctx.strokeStyle = '#6b4423';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(grip.x - 26, grip.y + 12); ctx.lineTo(grip.x + 14, grip.y - 4); ctx.stroke();
  ctx.strokeStyle = '#8a5a33';
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.moveTo(grip.x, grip.y);
  ctx.quadraticCurveTo(mid.x, mid.y, tip.x, tip.y);
  ctx.stroke();
  // reel
  ctx.save();
  ctx.translate(grip.x + 8, grip.y + 14);
  ctx.fillStyle = '#264653';
  ctx.beginPath(); ctx.arc(0, 0, 13, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(Math.cos(reelSpin) * 17, Math.sin(reelSpin) * 17);
  ctx.stroke();
  ctx.fillStyle = '#ffd166';
  ctx.beginPath(); ctx.arc(Math.cos(reelSpin) * 17, Math.sin(reelSpin) * 17, 4, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  return tip;
}

export function drawLineAndBobber(ctx, tip, bobber, sag, time) {
  ctx.strokeStyle = 'rgba(255,255,255,0.9)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(tip.x, tip.y);
  ctx.quadraticCurveTo((tip.x + bobber.x) / 2, Math.max(tip.y, bobber.y) + sag, bobber.x, bobber.y);
  ctx.stroke();
  // ripples around the bobber
  if (bobber.inWater) {
    for (let i = 0; i < 3; i++) {
      const r = 14 + ((time * 26 + i * 18) % 54);
      ctx.strokeStyle = `rgba(255,255,255,${0.55 - r / 130})`;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.ellipse(bobber.x, bobber.y + 6, r, r * 0.3, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
  // bobber: red top, white bottom
  ctx.save();
  ctx.translate(bobber.x, bobber.y);
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(0, 0, 11, 0, Math.PI); ctx.fill();
  ctx.fillStyle = '#e63946';
  ctx.beginPath(); ctx.arc(0, 0, 11, Math.PI, Math.PI * 2); ctx.fill();
  ctx.fillRect(-2, -20, 4, 10);
  ctx.fillStyle = '#ffd166';
  ctx.beginPath(); ctx.arc(0, -21, 4, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

export function drawSplash(ctx, particles) {
  ctx.fillStyle = 'rgba(255,255,255,0.92)';
  for (const p of particles) {
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function makeSplash(x, y, count, power, rng) {
  const particles = [];
  for (let i = 0; i < count; i++) {
    particles.push({
      x, y,
      vx: (rng() - 0.5) * 260 * power,
      vy: -(120 + rng() * 260) * power,
      r: 2 + rng() * 4.5,
      life: 0.55 + rng() * 0.4,
    });
  }
  return particles;
}

export function updateSplash(particles, dt) {
  for (const p of particles) {
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 900 * dt;
    p.life -= dt;
  }
  return particles.filter(p => p.life > 0);
}
