// Sunrise Cove: cast from the dock, watch the bobber, strike on the bite,
// then play the fish in without snapping the line. Sell the catch, upgrade
// rod, line and bait, and fill the album of twelve species across a day
// that cycles dawn, morning, midday and golden hour.

import { SPECIES, rollSpecies, rollWeight, fishValue, drawFish, makeSchool, updateSchool } from './fish.js';
import {
  W, H, WATER_Y, DECK_Y, DOCK_END_X, PHASES, paletteAt,
  drawSky, drawWater, drawDock, drawAngler, drawLineAndBobber,
  drawSplash, makeSplash, updateSplash,
} from './scene.js';
import {
  drawHud, drawPrompt, drawPowerGauge, drawTensionGauge, drawTitle,
  drawCatchCard, drawLog, drawShop, drawBiteAlert, drawToast,
} from './panels.js';
import { loadSave, storeSave, recordCatch, buyGear } from './save.js';
import { unlockAudio, setSoundEnabled, sfx } from './audio.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');

const params = new URLSearchParams(location.search);
function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rng = mulberry32(params.has('seed') ? Number(params.get('seed')) || 1 : (Math.random() * 1e9) | 0);

const save = loadSave();
setSoundEnabled(save.sound);

const game = {
  state: 'title',        // title idle charging casting waiting bite fight caught log shop
  returnTo: 'idle',
  time: 0,
  phaseIndex: 0,
  phaseTime: 0,
  dayCount: 1,
  school: makeSchool(rng, 11),
  particles: [],
  buttons: [],
  power: 0,
  powerDir: 1,
  castT: 0,
  castFrom: { x: 0, y: 0 },
  castToX: 800,
  bobber: { x: 560, y: WATER_Y + 30, inWater: false },
  waitT: 0,
  biteAt: 3,
  nibblesLeft: 2,
  shadowFish: null,
  hooked: null,          // { species, kg, coins }
  distance: 0,           // pixels from the dock end to the fish
  startDistance: 1,
  tension: 0,
  overTensionT: 0,
  surgeT: 2,
  surging: 0,
  holding: false,
  reelSpin: 0,
  caught: null,
  toast: null,
  toastT: 0,
  jumper: null,
  jumperT: 4,
  rodAngle: 0.62,
  rodBend: 0,
};

const PHASE_SECONDS = 80;
const PHASE_BLEND = 14;

function phase() {
  const blend = Math.max(0, (game.phaseTime - (PHASE_SECONDS - PHASE_BLEND)) / PHASE_BLEND);
  return paletteAt(game.phaseIndex, Math.min(1, blend));
}

function say(text) { statusEl.textContent = text; }
function toast(text) { game.toast = text; game.toastT = 2.6; say(text); }

function splash(x, y, count, power) {
  game.particles.push(...makeSplash(x, y, count, power, rng));
}

function startCharge() {
  game.state = 'charging';
  game.power = 0;
  game.powerDir = 1;
  say('Charging the cast. Release to throw.');
}

function releaseCast() {
  const rodBonus = save.gear.rod * 78;
  const sweet = game.power > 0.8 && game.power <= 0.96;
  game.castToX = Math.min(1215, 500 + game.power * (520 + rodBonus));
  game.castT = 0;
  game.state = 'casting';
  sfx.cast();
  if (sweet) toast('Sweet cast! Deep water, big fish.');
  say('Cast away.');
}

function landBobber() {
  game.bobber = { x: game.castToX, y: WATER_Y + 26, inWater: true };
  splash(game.castToX, WATER_Y + 22, 22, 0.8);
  sfx.splash();
  game.state = 'waiting';
  game.waitT = 0;
  game.biteAt = Math.max(1.6, 3.2 + rng() * 3.4 - save.gear.bait * 0.35);
  game.nibblesLeft = 1 + Math.floor(rng() * 3);
  const species = SPECIES[Math.floor(rng() * 6)];
  game.shadowFish = { species, x: game.castToX + 260, dir: -1, len: 74, phase: rng() * 6 };
  say('Waiting for a bite.');
}

function startBite() {
  game.state = 'bite';
  game.waitT = 0;
  splash(game.bobber.x, WATER_Y + 20, 30, 1);
  sfx.bite();
  say('A fish bites! Press now!');
}

function hookFish() {
  const pal = phase();
  const species = rollSpecies(rng, pal.id, save.gear.bait);
  const kg = rollWeight(rng, species);
  game.hooked = { species, kg, coins: fishValue(species, kg) };
  game.distance = Math.max(180, game.bobber.x - DOCK_END_X);
  game.startDistance = game.distance;
  game.tension = 0.32;
  game.overTensionT = 0;
  game.surgeT = 1.6 + rng() * 1.6;
  game.surging = 0;
  game.state = 'fight';
  splash(game.bobber.x, WATER_Y + 18, 42, 1.25);
  sfx.splash(true);
  say(`Hooked a ${species.name}! Hold to reel, ease off when tension runs red.`);
}

function landFish() {
  const { species, kg, coins } = game.hooked;
  const isNew = !save.album[species.id];
  recordCatch(save, species, kg, coins, phase().label);
  game.caught = { species, kg, coins, isNew };
  game.state = 'caught';
  game.hooked = null;
  game.bobber.inWater = false;
  splash(DOCK_END_X + 30, WATER_Y + 24, 46, 1.3);
  sfx.caught();
  setTimeout(() => sfx.coin(), 420);
  say(`Caught a ${species.name}, ${kg.toFixed(1)} kilograms, sold for ${coins} coins.`);
}

function loseFish(reason) {
  game.hooked = null;
  game.state = 'idle';
  game.bobber.inWater = false;
  toast(reason);
}

function update(dt) {
  game.time += dt;
  const t = game.time;
  updateSchool(game.school, dt, t);
  game.particles = updateSplash(game.particles, dt);
  if (game.toastT > 0) game.toastT -= dt;

  // day cycle
  game.phaseTime += dt;
  if (game.phaseTime >= PHASE_SECONDS) {
    game.phaseTime = 0;
    game.phaseIndex = (game.phaseIndex + 1) % PHASES.length;
    if (game.phaseIndex === 0) game.dayCount += 1;
    toast(`${PHASES[game.phaseIndex].label} on the cove. New fish are moving.`);
  }

  // a background fish leaps now and then, just for joy
  game.jumperT -= dt;
  if (!game.jumper && game.jumperT <= 0) {
    game.jumper = { x: 620 + rng() * 520, t: 0, species: SPECIES[Math.floor(rng() * 8)] };
    game.jumperT = 5 + rng() * 6;
  }
  if (game.jumper) {
    game.jumper.t += dt * 1.5;
    if (game.jumper.t >= 1) {
      splash(game.jumper.x + 90, WATER_Y + 20, 18, 0.8);
      game.jumper = null;
    }
  }

  // rod pose follows the action
  const targetAngle = game.state === 'charging' ? 0.95
    : game.state === 'fight' ? 0.78
    : game.state === 'waiting' || game.state === 'bite' ? 0.5
    : 0.62;
  game.rodAngle += (targetAngle - game.rodAngle) * Math.min(1, dt * 7);
  const targetBend = game.state === 'fight' ? game.tension * 0.9
    : game.state === 'charging' ? game.power * 0.35 : 0.06;
  game.rodBend += (targetBend - game.rodBend) * Math.min(1, dt * 8);
  if (game.state === 'fight' && game.holding) game.reelSpin += dt * 14;

  switch (game.state) {
    case 'charging': {
      game.power += game.powerDir * dt * 0.95;
      if (game.power >= 1) { game.power = 1; game.powerDir = -1; }
      if (game.power <= 0) { game.power = 0; game.powerDir = 1; }
      break;
    }
    case 'casting': {
      game.castT += dt / 0.85;
      const k = Math.min(1, game.castT);
      const from = game.castFrom;
      game.bobber.x = from.x + (game.castToX - from.x) * k;
      game.bobber.y = from.y + (WATER_Y + 26 - from.y) * k - Math.sin(k * Math.PI) * 190;
      game.bobber.inWater = false;
      if (k >= 1) landBobber();
      break;
    }
    case 'waiting': {
      game.waitT += dt;
      game.bobber.y = WATER_Y + 26 + Math.sin(t * 2.4) * 3;
      if (game.shadowFish) {
        const target = game.bobber.x + 46;
        game.shadowFish.x += (target - game.shadowFish.x) * Math.min(1, dt * 0.9);
      }
      const nibbleAt = game.biteAt * (1 - game.nibblesLeft / 4);
      if (game.nibblesLeft > 0 && game.waitT > nibbleAt) {
        game.nibblesLeft -= 1;
        game.bobber.y += 9;
        splash(game.bobber.x, WATER_Y + 20, 8, 0.45);
        sfx.nibble();
      }
      if (game.waitT >= game.biteAt) startBite();
      break;
    }
    case 'bite': {
      game.waitT += dt;
      game.bobber.y = WATER_Y + 40 + Math.sin(t * 16) * 4;
      if (game.waitT > 0.9) {
        game.state = 'waiting';
        game.waitT = 0;
        game.biteAt = 2.4 + rng() * 2.6;
        game.nibblesLeft = 1;
        toast('Too slow, it slipped the hook. Stay ready.');
      }
      break;
    }
    case 'fight': {
      const { species } = game.hooked;
      const lineForgiveness = 1 - save.gear.line * 0.16;
      game.surgeT -= dt;
      if (game.surgeT <= 0) {
        game.surging = 0.85;
        game.surgeT = 2.1 + rng() * 1.8;
        splash(DOCK_END_X + game.distance, WATER_Y + 16, 26, 1.1);
        sfx.splash(true);
      }
      if (game.surging > 0) game.surging -= dt;
      const surgePull = game.surging > 0 ? species.fight * 46 : 0;
      if (game.holding) {
        const reelRate = 118 + save.gear.rod * 16;
        game.distance -= (reelRate - species.fight * 34 - surgePull) * dt;
        game.tension += (0.34 + species.fight * 0.3 + (game.surging > 0 ? 0.34 : 0)) * lineForgiveness * dt;
        if (Math.random() < dt * 9) sfx.reelClick();
        if (game.tension > 0.85 && Math.random() < dt * 3) sfx.strain();
      } else {
        game.tension -= 0.62 * dt;
        game.distance += (species.fight * 22 + surgePull) * dt;
      }
      game.tension = Math.max(0.08, game.tension);
      game.distance = Math.min(game.startDistance + 130, game.distance);
      const fishX = DOCK_END_X + game.distance;
      game.bobber.x = fishX;
      game.bobber.y = WATER_Y + 18 + Math.sin(t * 9) * 5;
      if (Math.random() < dt * 7) splash(fishX + (rng() - 0.5) * 60, WATER_Y + 18, 5, 0.7);
      if (game.tension >= 1) {
        game.overTensionT += dt;
        if (game.overTensionT > 0.32) {
          sfx.snap();
          loseFish('Snap! The line broke. Ease off when tension runs red.');
          break;
        }
      } else {
        game.overTensionT = Math.max(0, game.overTensionT - dt * 2);
      }
      if (game.distance <= 64) landFish();
      break;
    }
    default:
      break;
  }
}

function draw() {
  const pal = phase();
  const t = game.time;
  const horizonPx = view.offsetY + WATER_Y * view.scale;
  const bg = ctx.createLinearGradient(0, 0, 0, canvas.height);
  bg.addColorStop(0, pal.skyTop);
  bg.addColorStop(Math.max(0, Math.min(1, horizonPx / canvas.height)), pal.skyLow);
  bg.addColorStop(Math.max(0, Math.min(1, horizonPx / canvas.height)), pal.waterTop);
  bg.addColorStop(1, pal.waterDeep);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.save();
  ctx.translate(view.offsetX, view.offsetY);
  ctx.scale(view.scale, view.scale);

  drawSky(ctx, pal, t);
  drawWater(ctx, pal, t, game.school);

  // the curious shadow fish circling the bobber
  if ((game.state === 'waiting' || game.state === 'bite') && game.shadowFish) {
    const f = game.shadowFish;
    ctx.save();
    ctx.translate(f.x, WATER_Y + 74 + Math.sin(t * 2 + f.phase) * 5);
    ctx.scale(-1, 1);
    drawFish(ctx, f.species, f.len, t * 7, 0.92);
    ctx.restore();
  }

  // background leaper
  if (game.jumper) {
    const j = game.jumper;
    const x = j.x + j.t * 180;
    const y = WATER_Y + 16 - Math.sin(j.t * Math.PI) * 118;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(-0.7 + j.t * 1.5);
    drawFish(ctx, j.species, 92, t * 10);
    ctx.restore();
  }

  drawDock(ctx, t);
  const tip = drawAngler(ctx, t, game.rodAngle, game.rodBend, game.reelSpin);
  game.castFrom = { x: tip.x, y: tip.y };

  const lineStates = ['casting', 'waiting', 'bite', 'fight'];
  if (lineStates.includes(game.state)) {
    drawLineAndBobber(ctx, tip, game.bobber, game.state === 'fight' ? 6 : 42, t);
  } else if (game.state === 'idle' || game.state === 'charging' || game.state === 'title') {
    drawLineAndBobber(ctx, tip, { x: tip.x + 6, y: tip.y + 58 + Math.sin(t * 2) * 4, inWater: false }, 4, t);
  }

  // the hooked fish thrashing at the surface, half out of the water
  if (game.state === 'fight' && game.hooked) {
    const fishX = DOCK_END_X + game.distance;
    const leap = game.surging > 0 ? Math.sin((0.85 - game.surging) / 0.85 * Math.PI) * 64 : 0;
    ctx.save();
    ctx.translate(fishX, WATER_Y + 8 - leap + Math.sin(t * 11) * 4);
    ctx.rotate(-0.32 + Math.sin(t * 9) * 0.16 - (game.surging > 0 ? 0.35 : 0));
    ctx.scale(-1, 1);
    drawFish(ctx, game.hooked.species, 118 + game.hooked.kg * 7, t * 13);
    ctx.restore();
  }

  drawSplash(ctx, game.particles);

  game.buttons = [];
  drawHud(ctx, game.buttons, save, pal.label, game.dayCount);

  if (game.state === 'title') drawTitle(ctx, game.buttons, save, t);
  if (game.state === 'idle') drawPrompt(ctx, 'Hold SPACE or press and hold to cast');
  if (game.state === 'charging') drawPowerGauge(ctx, game.power);
  if (game.state === 'waiting') drawPrompt(ctx, 'Watch the bobber... press the instant it dives');
  if (game.state === 'bite') {
    drawBiteAlert(ctx, game.bobber.x, game.bobber.y, t);
    drawPrompt(ctx, 'IT BITES! Press now!');
  }
  if (game.state === 'fight' && game.hooked) {
    drawTensionGauge(ctx, game.tension, game.distance / game.startDistance, game.hooked.species.name);
    drawPrompt(ctx, game.tension > 0.82 ? 'Ease off! The line is about to snap' : 'Hold to reel in');
  }
  if (game.state === 'caught' && game.caught) drawCatchCard(ctx, game.buttons, game.caught, t);
  if (game.state === 'log') drawLog(ctx, game.buttons, save);
  if (game.state === 'shop') drawShop(ctx, game.buttons, save);
  if (game.toast && game.toastT > 0 && game.state !== 'caught') {
    drawToast(ctx, game.toast, Math.min(1, game.toastT));
  }

  ctx.restore();
}

// ---- input ---------------------------------------------------------------

const view = { scale: 1, offsetX: 0, offsetY: 0 };
function resize() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.floor(window.innerWidth * dpr);
  canvas.height = Math.floor(window.innerHeight * dpr);
  view.scale = Math.min(canvas.width / W, canvas.height / H);
  view.offsetX = (canvas.width - W * view.scale) / 2;
  view.offsetY = (canvas.height - H * view.scale) / 2;
}
window.addEventListener('resize', resize);
resize();

function toGameCoords(event) {
  const rect = canvas.getBoundingClientRect();
  const px = (event.clientX - rect.left) * (canvas.width / rect.width);
  const py = (event.clientY - rect.top) * (canvas.height / rect.height);
  return { x: (px - view.offsetX) / view.scale, y: (py - view.offsetY) / view.scale };
}

function pressButton(id) {
  sfx.ui();
  if (id === 'start') { game.state = 'idle'; say('Hold to charge your cast.'); }
  else if (id === 'keep') { game.state = 'idle'; game.caught = null; }
  else if (id === 'log') { game.returnTo = game.state === 'log' ? 'idle' : game.state; game.state = 'log'; }
  else if (id === 'shop') { game.returnTo = game.state === 'shop' ? 'idle' : game.state; game.state = 'shop'; }
  else if (id === 'close') { game.state = ['log', 'shop'].includes(game.returnTo) ? 'idle' : game.returnTo; }
  else if (id === 'sound') {
    save.sound = !save.sound;
    setSoundEnabled(save.sound);
    storeSave(save);
  } else if (id.startsWith('buy-')) {
    if (buyGear(save, id.slice(4))) { sfx.coin(); toast('New gear, ready to fish.'); }
    else sfx.denied();
  }
}

function pressDown() {
  unlockAudio();
  game.holding = true;
  if (game.state === 'idle') startCharge();
  else if (game.state === 'bite') hookFish();
  else if (game.state === 'title') { /* the Start button handles it */ }
}

function pressUp() {
  game.holding = false;
  if (game.state === 'charging') releaseCast();
}

canvas.addEventListener('pointerdown', event => {
  unlockAudio();
  const p = toGameCoords(event);
  const hit = game.buttons.find(b => p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h);
  if (hit) { pressButton(hit.id); return; }
  pressDown();
});
window.addEventListener('pointerup', pressUp);
canvas.addEventListener('contextmenu', event => event.preventDefault());

window.addEventListener('keydown', event => {
  if (event.repeat) return;
  unlockAudio();
  if (event.code === 'Space') {
    event.preventDefault();
    if (game.state === 'title') pressButton('start');
    else if (game.state === 'caught') pressButton('keep');
    else pressDown();
  } else if (event.code === 'KeyL') {
    if (game.state === 'log') pressButton('close'); else pressButton('log');
  } else if (event.code === 'KeyB') {
    if (game.state === 'shop') pressButton('close'); else pressButton('shop');
  } else if (event.code === 'Escape') {
    if (game.state === 'log' || game.state === 'shop') pressButton('close');
  } else if (event.code === 'KeyM') {
    pressButton('sound');
  }
});
window.addEventListener('keyup', event => {
  if (event.code === 'Space') pressUp();
});

// ---- screenshot staging and the main loop --------------------------------

if (params.has('shot')) {
  stageShot(game, save, params.get('shot'), rng, { splash, WATER_Y });
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  update(dt);
  draw();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
window.sunriseCove = game; // handy for play-testing and screen readers
say('Sunrise Cove. Press Start fishing, then hold to charge your cast.');
