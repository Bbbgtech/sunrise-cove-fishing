// Screenshot staging: ?shot=cover|title|catch|log puts the real game into
// a representative moment (a fight, the title, a catch card, the log) with
// a believable day of progress, so captures show the game as it plays.

import { SPECIES } from './fish.js';

function species(id) { return SPECIES.find(s => s.id === id); }

function fillProgress(save) {
  save.coins = 342;
  save.catches = 17;
  save.totalEarned = 486;
  save.bestKg = 6.4;
  save.gear = { rod: 1, line: 1, bait: 1 };
  save.album = {
    sardine: { count: 5, bestKg: 0.4 },
    perch: { count: 4, bestKg: 1.0 },
    mullet: { count: 3, bestKg: 1.6 },
    snapper: { count: 2, bestKg: 2.4 },
    bass: { count: 1, bestKg: 2.9 },
    mackerel: { count: 1, bestKg: 1.8 },
    grouper: { count: 1, bestKg: 6.4 },
  };
  save.log = [
    { name: 'Rock Grouper', kg: 6.4, coins: 118, phase: 'Dawn' },
    { name: 'Coral Snapper', kg: 2.4, coins: 34, phase: 'Morning' },
    { name: 'Lagoon Bass', kg: 2.9, coins: 41, phase: 'Dawn' },
    { name: 'Sunny Perch', kg: 1.0, coins: 15, phase: 'Morning' },
  ];
}

export function stageShot(game, save, name, rng, helpers) {
  const { splash, WATER_Y } = helpers;
  fillProgress(save);
  game.time = 12.4;
  if (name === 'cover') {
    // Mid-fight on a bright morning: fish thrashing on the line, tension
    // gauge up, coins and catch count in the HUD.
    game.phaseIndex = 1;
    game.phaseTime = 20;
    game.state = 'fight';
    game.hooked = { species: species('snapper'), kg: 2.4, coins: 34 };
    game.distance = 470;
    game.startDistance = 760;
    game.tension = 0.58;
    game.surging = 0.45;
    game.holding = true;
    game.bobber = { x: 372 + 470, y: WATER_Y + 18, inWater: true };
    splash(842, WATER_Y + 16, 40, 1.2);
    splash(790, WATER_Y + 22, 18, 0.8);
  } else if (name === 'title') {
    game.phaseIndex = 0;
    game.phaseTime = 8;
    game.state = 'title';
    game.jumper = { x: 880, t: 0.42, species: species('mackerel') };
  } else if (name === 'catch') {
    game.phaseIndex = 3;
    game.phaseTime = 18;
    game.state = 'caught';
    game.caught = { species: species('koi'), kg: 2.7, coins: 268, isNew: true };
    save.album.koi = { count: 1, bestKg: 2.7 };
    save.catches = 18;
    save.coins = 610;
  } else if (name === 'log') {
    game.phaseIndex = 1;
    game.phaseTime = 26;
    game.state = 'log';
    save.album.parrot = { count: 1, bestKg: 1.9 };
    save.album.tuna = { count: 1, bestKg: 7.8 };
    save.catches = 19;
    save.bestKg = 7.8;
  }
}
