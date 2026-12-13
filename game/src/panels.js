// Interface drawn on the canvas: the top bar with coins and day phase,
// big readable gauges for casting and line tension, the title card, the
// catch card, the fishing log with its species album, and the gear shop.

import { SPECIES, RARITY_STYLE, drawFish } from './fish.js';
import { GEAR } from './save.js';
import { W, H } from './scene.js';

const FONT = 'Verdana, Geneva, sans-serif';
const INK = '#16323f';

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function panel(ctx, x, y, w, h, alpha = 0.94) {
  ctx.save();
  ctx.shadowColor = 'rgba(10,50,66,0.35)';
  ctx.shadowBlur = 18;
  ctx.shadowOffsetY = 5;
  ctx.fillStyle = `rgba(255,253,245,${alpha})`;
  roundRect(ctx, x, y, w, h, 16);
  ctx.fill();
  ctx.restore();
  ctx.strokeStyle = 'rgba(22,50,63,0.18)';
  ctx.lineWidth = 2;
  roundRect(ctx, x, y, w, h, 16);
  ctx.stroke();
}

function button(ctx, buttons, id, x, y, w, h, label, opts = {}) {
  const { fill = '#ff8c42', text = '#ffffff', size = 21, disabled = false } = opts;
  ctx.save();
  ctx.shadowColor = 'rgba(10,50,66,0.3)';
  ctx.shadowBlur = 8;
  ctx.shadowOffsetY = 3;
  ctx.fillStyle = disabled ? '#b9c6cb' : fill;
  roundRect(ctx, x, y, w, h, 11);
  ctx.fill();
  ctx.restore();
  ctx.fillStyle = text;
  ctx.font = `bold ${size}px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, x + w / 2, y + h / 2 + 1);
  if (!disabled) buttons.push({ id, x, y, w, h });
}

function coinIcon(ctx, x, y, r) {
  ctx.fillStyle = '#ffc93c';
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#d9930d'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.arc(x, y, r - 2.5, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#a86e00';
  ctx.font = `bold ${r * 1.15}px ${FONT}`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('c', x, y + 1);
}

export function drawHud(ctx, buttons, save, phaseLabel, dayCount) {
  panel(ctx, 18, 16, 356, 58, 0.92);
  coinIcon(ctx, 52, 45, 17);
  ctx.fillStyle = INK;
  ctx.font = `bold 27px ${FONT}`;
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillText(String(save.coins), 80, 46);
  ctx.font = `bold 16px ${FONT}`;
  ctx.fillStyle = '#4a6b78';
  ctx.fillText(`coins`, 80 + ctx.measureText(String(save.coins)).width + 34, 48);
  ctx.fillStyle = INK;
  ctx.font = `bold 19px ${FONT}`;
  ctx.fillText(`${phaseLabel} · Day ${dayCount}`, 192, 46);

  panel(ctx, 18, 84, 356, 46, 0.88);
  ctx.fillStyle = INK;
  ctx.font = `bold 18px ${FONT}`;
  ctx.fillText(`Caught ${save.catches}`, 36, 108);
  ctx.fillStyle = '#4a6b78';
  ctx.font = `16px ${FONT}`;
  ctx.fillText(`best ${save.bestKg ? save.bestKg.toFixed(1) + ' kg' : 'none yet'}`, 176, 108);

  button(ctx, buttons, 'log', W - 352, 16, 104, 52, 'Log  L', { fill: '#2a9d8f' });
  button(ctx, buttons, 'shop', W - 236, 16, 104, 52, 'Shop  B', { fill: '#e4572e' });
  button(ctx, buttons, 'sound', W - 120, 16, 102, 52, save.sound ? 'Sound on' : 'Muted', { fill: '#457b9d', size: 18 });
}

export function drawPrompt(ctx, text) {
  ctx.font = `bold 25px ${FONT}`;
  const w = Math.min(920, ctx.measureText(text).width + 64);
  panel(ctx, (W - w) / 2, H - 74, w, 56, 0.94);
  ctx.fillStyle = INK;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(text, W / 2, H - 45);
}

// Casting power: green sweet spot near the top, red overcharge at the end.
export function drawPowerGauge(ctx, power) {
  const x = W / 2 - 260, y = H - 152, w = 520, h = 34;
  panel(ctx, x - 18, y - 44, w + 36, h + 66, 0.94);
  ctx.fillStyle = INK;
  ctx.font = `bold 20px ${FONT}`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('CAST POWER - release to throw', W / 2, y - 22);
  ctx.fillStyle = '#dcebee';
  roundRect(ctx, x, y, w, h, 9); ctx.fill();
  const grad = ctx.createLinearGradient(x, 0, x + w, 0);
  grad.addColorStop(0, '#7bc96f');
  grad.addColorStop(0.68, '#ffc93c');
  grad.addColorStop(0.88, '#ff8c42');
  grad.addColorStop(1, '#e63946');
  ctx.fillStyle = grad;
  roundRect(ctx, x, y, Math.max(14, w * power), h, 9); ctx.fill();
  ctx.fillStyle = 'rgba(22,50,63,0.75)';
  ctx.fillRect(x + w * 0.88 - 2, y - 5, 4, h + 10);
  ctx.font = `bold 15px ${FONT}`;
  ctx.fillText('sweet spot', x + w * 0.79, y + h + 16);
}

// Line tension while fighting: keep the needle out of the red.
export function drawTensionGauge(ctx, tension, distance01, speciesName) {
  const x = W / 2 - 280, y = 96, w = 560, h = 32;
  panel(ctx, x - 18, y - 46, w + 36, h + 118, 0.95);
  ctx.fillStyle = INK;
  ctx.font = `bold 21px ${FONT}`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(`${speciesName} on the line!`, W / 2, y - 24);
  ctx.fillStyle = '#dcebee';
  roundRect(ctx, x, y, w, h, 9); ctx.fill();
  const grad = ctx.createLinearGradient(x, 0, x + w, 0);
  grad.addColorStop(0, '#7bc96f');
  grad.addColorStop(0.55, '#ffc93c');
  grad.addColorStop(0.8, '#ff8c42');
  grad.addColorStop(1, '#e63946');
  ctx.fillStyle = grad;
  roundRect(ctx, x, y, Math.max(14, w * Math.min(1, tension)), h, 9); ctx.fill();
  ctx.fillStyle = INK;
  ctx.font = `bold 16px ${FONT}`;
  ctx.fillText('LINE TENSION', x + 74, y + h + 18);
  ctx.textAlign = 'right';
  ctx.fillText(tension > 0.82 ? 'EASE OFF!' : 'hold to reel, release to rest', x + w, y + h + 18);
  // distance-to-dock bar
  const dy = y + h + 34;
  ctx.fillStyle = '#dcebee';
  roundRect(ctx, x, dy, w, 14, 7); ctx.fill();
  ctx.fillStyle = '#2a9d8f';
  roundRect(ctx, x, dy, Math.max(12, w * (1 - distance01)), 14, 7); ctx.fill();
  ctx.fillStyle = INK;
  ctx.font = `bold 14px ${FONT}`;
  ctx.textAlign = 'left';
  ctx.fillText('to the dock', x, dy + 30);
}

export function drawTitle(ctx, buttons, save, time) {
  const x = W / 2 - 330, y = 92, w = 660, h = 400;
  panel(ctx, x, y, w, h, 0.93);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#e4572e';
  ctx.font = `bold 76px ${FONT}`;
  ctx.fillText('Sunrise Cove', W / 2, y + 78);
  ctx.fillStyle = '#2a9d8f';
  ctx.font = `bold 27px ${FONT}`;
  ctx.fillText('a tiny fishing day', W / 2, y + 132);
  ctx.fillStyle = INK;
  ctx.font = `21px ${FONT}`;
  const lines = [
    'Hold SPACE or press and hold to charge your cast.',
    'Release to throw. Press fast when a fish bites!',
    'Hold to reel in, ease off before the line snaps.',
    'Sell your catch, upgrade your gear, fill the album:',
    'twelve species, from sardine to the dawn Moonfish.',
  ];
  lines.forEach((line, i) => ctx.fillText(line, W / 2, y + 182 + i * 32));
  const pulse = 1 + Math.sin(time * 4) * 0.02;
  ctx.save();
  ctx.translate(W / 2, y + 356);
  ctx.scale(pulse, pulse);
  button(ctx, buttons, 'start', -150, -30, 300, 60, 'Start fishing', { size: 27 });
  ctx.restore();
  if (save.catches > 0) {
    ctx.fillStyle = '#4a6b78';
    ctx.font = `bold 17px ${FONT}`;
    ctx.fillText(`Welcome back: ${save.catches} fish caught so far, ${save.coins} coins in your pocket.`, W / 2, y + h + 30);
  }
}

export function drawCatchCard(ctx, buttons, caught, time) {
  const { species, kg, coins, isNew } = caught;
  const x = W / 2 - 300, y = 120, w = 600, h = 440;
  panel(ctx, x, y, w, h, 0.97);
  const rarity = RARITY_STYLE[species.rarity];
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = rarity.color;
  ctx.font = `bold 22px ${FONT}`;
  ctx.fillText(isNew ? `NEW SPECIES - ${rarity.label.toUpperCase()}` : rarity.label.toUpperCase(), W / 2, y + 42);
  ctx.fillStyle = INK;
  ctx.font = `bold 46px ${FONT}`;
  ctx.fillText(species.name, W / 2, y + 92);
  // the fish itself, big and proud, gently flapping
  ctx.save();
  ctx.translate(W / 2, y + 212);
  ctx.rotate(Math.sin(time * 3.2) * 0.05);
  drawFish(ctx, species, 330, time * 7);
  ctx.restore();
  ctx.fillStyle = INK;
  ctx.font = `bold 30px ${FONT}`;
  ctx.fillText(`${kg.toFixed(1)} kg`, W / 2 - 110, y + 330);
  coinIcon(ctx, W / 2 + 52, y + 330, 19);
  ctx.textAlign = 'left';
  ctx.fillText(`+${coins}`, W / 2 + 82, y + 331);
  ctx.textAlign = 'center';
  button(ctx, buttons, 'keep', W / 2 - 140, y + 366, 280, 54, 'Keep fishing', { size: 24, fill: '#2a9d8f' });
}

export function drawLog(ctx, buttons, save) {
  const x = 120, y = 66, w = W - 240, h = H - 140;
  panel(ctx, x, y, w, h, 0.97);
  ctx.fillStyle = INK;
  ctx.font = `bold 38px ${FONT}`;
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillText('Fishing log', x + 36, y + 48);
  ctx.font = `bold 19px ${FONT}`;
  ctx.fillStyle = '#4a6b78';
  const found = Object.keys(save.album).length;
  ctx.fillText(`${save.catches} fish caught · ${save.totalEarned} coins earned · album ${found} of ${SPECIES.length} species`, x + 36, y + 88);
  button(ctx, buttons, 'close', x + w - 150, y + 24, 114, 48, 'Close', { fill: '#457b9d', size: 20 });

  // album grid, four across
  const cellW = (w - 72 - 3 * 16) / 4;
  const cellH = 128;
  SPECIES.forEach((species, i) => {
    const cx = x + 36 + (i % 4) * (cellW + 16);
    const cy = y + 116 + Math.floor(i / 4) * (cellH + 14);
    const entry = save.album[species.id];
    ctx.fillStyle = entry ? '#eefaf6' : '#e8eef0';
    roundRect(ctx, cx, cy, cellW, cellH, 12); ctx.fill();
    ctx.strokeStyle = 'rgba(22,50,63,0.14)'; ctx.lineWidth = 2;
    roundRect(ctx, cx, cy, cellW, cellH, 12); ctx.stroke();
    ctx.save();
    ctx.translate(cx + cellW / 2, cy + 44);
    if (entry) drawFish(ctx, species, 128, 1.2);
    else drawFish(ctx, { ...species, body: '#9db4bd', belly: '#c3d2d8', fin: '#8299a2', stripe: '#8299a2' }, 128, 1.2, 0.55);
    ctx.restore();
    ctx.textAlign = 'center';
    ctx.fillStyle = entry ? INK : '#7d97a1';
    ctx.font = `bold 18px ${FONT}`;
    ctx.fillText(entry ? species.name : '???', cx + cellW / 2, cy + 88);
    ctx.font = `15px ${FONT}`;
    ctx.fillStyle = RARITY_STYLE[species.rarity].color;
    ctx.fillText(entry
      ? `${RARITY_STYLE[species.rarity].label} · x${entry.count} · best ${entry.bestKg.toFixed(1)} kg`
      : `${RARITY_STYLE[species.rarity].label} · not found yet`, cx + cellW / 2, cy + 110);
  });

  // latest catches strip
  const ly = y + h - 74;
  ctx.textAlign = 'left';
  ctx.fillStyle = INK;
  ctx.font = `bold 18px ${FONT}`;
  ctx.fillText('Latest catches:', x + 36, ly);
  ctx.font = `17px ${FONT}`;
  ctx.fillStyle = '#33555f';
  const recent = save.log.slice(0, 3)
    .map(e => `${e.name} ${e.kg} kg (+${e.coins}c, ${e.phase})`)
    .join('   ·   ') || 'nothing yet today, cast a line!';
  ctx.fillText(recent, x + 36, ly + 30);
}

export function drawShop(ctx, buttons, save) {
  const x = 190, y = 84, w = W - 380, h = 560;
  panel(ctx, x, y, w, h, 0.97);
  ctx.fillStyle = INK;
  ctx.font = `bold 38px ${FONT}`;
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillText('Tackle shop', x + 40, y + 52);
  coinIcon(ctx, x + w - 220, y + 52, 18);
  ctx.font = `bold 28px ${FONT}`;
  ctx.fillText(String(save.coins), x + w - 190, y + 53);
  button(ctx, buttons, 'close', x + w - 140, y + 28, 104, 48, 'Close', { fill: '#457b9d', size: 20 });

  GEAR.forEach((gear, i) => {
    const gy = y + 108 + i * 142;
    const level = save.gear[gear.id];
    const maxed = level >= gear.levels.length - 1;
    ctx.fillStyle = '#f4fbf7';
    roundRect(ctx, x + 36, gy, w - 72, 126, 14); ctx.fill();
    ctx.strokeStyle = 'rgba(22,50,63,0.14)'; ctx.lineWidth = 2;
    roundRect(ctx, x + 36, gy, w - 72, 126, 14); ctx.stroke();
    drawGearIcon(ctx, gear.icon, x + 104, gy + 63);
    ctx.fillStyle = INK;
    ctx.font = `bold 26px ${FONT}`;
    ctx.fillText(`${gear.name}: ${gear.levels[level]}`, x + 176, gy + 36);
    ctx.font = `18px ${FONT}`;
    ctx.fillStyle = '#4a6b78';
    ctx.fillText(gear.blurb, x + 176, gy + 68);
    // level pips
    for (let p = 0; p < gear.levels.length; p++) {
      ctx.fillStyle = p <= level ? '#2a9d8f' : '#cfdde1';
      ctx.beginPath();
      ctx.arc(x + 188 + p * 30, gy + 100, 9, 0, Math.PI * 2);
      ctx.fill();
    }
    if (maxed) {
      ctx.fillStyle = '#2a9d8f';
      ctx.font = `bold 21px ${FONT}`;
      ctx.textAlign = 'center';
      ctx.fillText('Best gear!', x + w - 150, gy + 63);
      ctx.textAlign = 'left';
    } else {
      const price = gear.prices[level + 1];
      button(ctx, buttons, `buy-${gear.id}`, x + w - 262, gy + 34, 196, 58,
        `${gear.levels[level + 1]} · ${price}c`,
        { size: 18, fill: save.coins >= price ? '#ff8c42' : '#b9c6cb', disabled: save.coins < price });
    }
  });
  ctx.fillStyle = '#4a6b78';
  ctx.font = `17px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText('Every fish you catch is sold at the dock. Rarer fish, bigger coins.', W / 2, y + h - 28);
}

function drawGearIcon(ctx, icon, x, y) {
  ctx.save();
  ctx.translate(x, y);
  if (icon === 'rod') {
    ctx.strokeStyle = '#8a5a33'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-34, 34); ctx.quadraticCurveTo(6, -6, 40, -38); ctx.stroke();
    ctx.strokeStyle = 'rgba(22,50,63,0.65)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(40, -38); ctx.quadraticCurveTo(46, -8, 40, 14); ctx.stroke();
    ctx.fillStyle = '#e63946';
    ctx.beginPath(); ctx.arc(40, 18, 7, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#264653';
    ctx.beginPath(); ctx.arc(-16, 22, 10, 0, Math.PI * 2); ctx.fill();
  } else if (icon === 'line') {
    ctx.strokeStyle = '#457b9d'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(0, 0, 30, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = '#2a9d8f'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(0, 0, 19, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = '#16323f'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(24, 18); ctx.quadraticCurveTo(44, 30, 40, 44); ctx.stroke();
    ctx.fillStyle = '#e63946';
    ctx.beginPath(); ctx.arc(40, 46, 5, 0, Math.PI * 2); ctx.fill();
  } else {
    drawFish(ctx, SPECIES[6], 92, 1.0);
    ctx.fillStyle = '#ffd166';
    ctx.beginPath(); ctx.arc(26, -22, 6, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(40, -32, 4, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

export function drawBiteAlert(ctx, x, y, time) {
  const bounce = Math.abs(Math.sin(time * 9)) * 14;
  ctx.save();
  ctx.translate(x, y - 74 - bounce);
  ctx.fillStyle = '#e63946';
  ctx.beginPath(); ctx.arc(0, 0, 27, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(0, 0, 27, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.font = `bold 40px ${FONT}`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('!', 0, 2);
  ctx.restore();
}

export function drawToast(ctx, text, alpha) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.font = `bold 24px ${FONT}`;
  const w = ctx.measureText(text).width + 56;
  panel(ctx, (W - w) / 2, 150, w, 54, 0.95);
  ctx.fillStyle = INK;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(text, W / 2, 178);
  ctx.restore();
}
