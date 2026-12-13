// Progress that survives a reload: coins, gear levels, the catch log and
// the album of species found. Kept in localStorage, no network involved.

const KEY = 'sunrise-cove-save-v1';

export const GEAR = [
  {
    id: 'rod', name: 'Rod', icon: 'rod',
    blurb: 'A longer rod casts further, where the big fish cruise.',
    levels: ['Bamboo Rod', 'Cedar Rod', 'Carbon Rod', 'Tournament Rod'],
    prices: [0, 60, 180, 450],
  },
  {
    id: 'line', name: 'Line', icon: 'line',
    blurb: 'Stronger line forgives a heavy hand on the reel.',
    levels: ['Cotton Line', 'Braided Line', 'Titanium Line', 'Deep-Sea Line'],
    prices: [0, 50, 150, 380],
  },
  {
    id: 'bait', name: 'Bait', icon: 'bait',
    blurb: 'Finer bait draws rarer species to your hook.',
    levels: ['Bread Crumb', 'Fresh Shrimp', 'Glow Lure', 'Moonlight Lure'],
    prices: [0, 70, 200, 520],
  },
];

export function freshSave() {
  return {
    coins: 25,
    gear: { rod: 0, line: 0, bait: 0 },
    catches: 0,
    totalEarned: 0,
    bestKg: 0,
    album: {},   // species id -> { count, bestKg }
    log: [],     // newest first: { name, kg, coins, phase }
    sound: true,
  };
}

export function loadSave() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return freshSave();
    const parsed = JSON.parse(raw);
    const base = freshSave();
    return { ...base, ...parsed, gear: { ...base.gear, ...(parsed.gear || {}) } };
  } catch {
    return freshSave();
  }
}

export function storeSave(save) {
  try { localStorage.setItem(KEY, JSON.stringify(save)); } catch { /* private mode */ }
}

export function recordCatch(save, species, kg, coins, phaseLabel) {
  save.coins += coins;
  save.catches += 1;
  save.totalEarned += coins;
  save.bestKg = Math.max(save.bestKg, kg);
  const entry = save.album[species.id] || { count: 0, bestKg: 0 };
  entry.count += 1;
  entry.bestKg = Math.max(entry.bestKg, kg);
  save.album[species.id] = entry;
  save.log.unshift({ name: species.name, kg: Math.round(kg * 10) / 10, coins, phase: phaseLabel });
  save.log = save.log.slice(0, 30);
  storeSave(save);
}

export function buyGear(save, gearId) {
  const gear = GEAR.find(g => g.id === gearId);
  const level = save.gear[gearId];
  if (!gear || level >= gear.levels.length - 1) return false;
  const price = gear.prices[level + 1];
  if (save.coins < price) return false;
  save.coins -= price;
  save.gear[gearId] = level + 1;
  storeSave(save);
  return true;
}
