// The fish of Sunrise Cove: twelve species with their own colours, sizes,
// values and habits, plus the drawing routine that paints each one.

export const SPECIES = [
  { id: 'sardine',  name: 'Silver Sardine',  rarity: 'common',    body: '#cfe6ef', belly: '#ffffff', fin: '#8fb8c9', stripe: '#7fa8bd', minKg: 0.1, maxKg: 0.4,  value: 4,   phases: ['dawn', 'morning', 'noon', 'golden'], fight: 0.35 },
  { id: 'perch',    name: 'Sunny Perch',     rarity: 'common',    body: '#f6c453', belly: '#fff3cf', fin: '#e08a2e', stripe: '#b96a1b', minKg: 0.3, maxKg: 1.1,  value: 8,   phases: ['morning', 'noon'], fight: 0.5 },
  { id: 'mullet',   name: 'Grey Mullet',     rarity: 'common',    body: '#9db4b8', belly: '#eef6f4', fin: '#6e8b90', stripe: '#5d7a80', minKg: 0.5, maxKg: 1.8,  value: 10,  phases: ['dawn', 'morning', 'noon', 'golden'], fight: 0.55 },
  { id: 'snapper',  name: 'Coral Snapper',   rarity: 'uncommon',  body: '#f2784b', belly: '#ffd9c4', fin: '#c94f2a', stripe: '#a83e20', minKg: 0.8, maxKg: 2.6,  value: 18,  phases: ['morning', 'golden'], fight: 0.7 },
  { id: 'bass',     name: 'Lagoon Bass',     rarity: 'uncommon',  body: '#5da271', belly: '#e6f2d8', fin: '#3c7a4e', stripe: '#2c5c3a', minKg: 1.0, maxKg: 3.4,  value: 24,  phases: ['dawn', 'golden'], fight: 0.85 },
  { id: 'mackerel', name: 'Swift Mackerel',  rarity: 'uncommon',  body: '#3e9db8', belly: '#dff6fb', fin: '#26738c', stripe: '#17586e', minKg: 0.6, maxKg: 2.0,  value: 22,  phases: ['noon', 'morning'], fight: 0.95 },
  { id: 'parrot',   name: 'Parrot Wrasse',   rarity: 'rare',      body: '#2ec4a6', belly: '#d8fff2', fin: '#f2784b', stripe: '#f6c453', minKg: 0.7, maxKg: 2.2,  value: 45,  phases: ['noon'], fight: 0.8 },
  { id: 'grouper',  name: 'Rock Grouper',    rarity: 'rare',      body: '#8a6d4f', belly: '#e8dcc8', fin: '#5f4832', stripe: '#4a3826', minKg: 2.5, maxKg: 7.5,  value: 60,  phases: ['dawn', 'morning', 'golden'], fight: 1.15 },
  { id: 'tuna',     name: 'Bluefin Runner',  rarity: 'rare',      body: '#2b6cb0', belly: '#e3f2fd', fin: '#1a4a7a', stripe: '#123a61', minKg: 3.0, maxKg: 9.0,  value: 80,  phases: ['morning', 'noon'], fight: 1.35 },
  { id: 'koi',      name: 'Golden Koi',      rarity: 'epic',      body: '#ffb703', belly: '#fff7dd', fin: '#fb8500', stripe: '#ffffff', minKg: 1.2, maxKg: 3.0,  value: 150, phases: ['dawn', 'golden'], fight: 0.9 },
  { id: 'marlin',   name: 'Cove Marlin',     rarity: 'epic',      body: '#4361ee', belly: '#e0e7ff', fin: '#2f3fa3', stripe: '#9db4ff', minKg: 6.0, maxKg: 16.0, value: 220, phases: ['noon', 'golden'], fight: 1.6 },
  { id: 'moonfish', name: 'Moonfish',        rarity: 'legendary', body: '#f1fa8c', belly: '#ffffff', fin: '#ffd166', stripe: '#f4a261', minKg: 2.0, maxKg: 5.0,  value: 500, phases: ['dawn'], fight: 1.2 },
];

export const RARITY_STYLE = {
  common:    { label: 'Common',    color: '#5b7a85', weight: 46 },
  uncommon:  { label: 'Uncommon',  color: '#2e8b57', weight: 30 },
  rare:      { label: 'Rare',      color: '#2470a8', weight: 15 },
  epic:      { label: 'Epic',      color: '#c2571b', weight: 7 },
  legendary: { label: 'Legendary', color: '#b8860b', weight: 2 },
};

// Pick a species for a bite: rarity roll first (bait shifts it), then a
// species that is awake in this phase of the day.
export function rollSpecies(rng, phase, baitLevel) {
  const luck = 1 + baitLevel * 0.45;
  let total = 0;
  const weights = Object.entries(RARITY_STYLE).map(([rarity, s]) => {
    const w = rarity === 'common' ? s.weight : s.weight * luck;
    total += w;
    return [rarity, w];
  });
  let roll = rng() * total;
  let rarity = 'common';
  for (const [name, w] of weights) { roll -= w; if (roll <= 0) { rarity = name; break; } }
  let pool = SPECIES.filter(s => s.rarity === rarity && s.phases.includes(phase));
  if (!pool.length) pool = SPECIES.filter(s => s.phases.includes(phase));
  if (!pool.length) pool = SPECIES;
  return pool[Math.floor(rng() * pool.length)];
}

export function rollWeight(rng, species) {
  const t = Math.pow(rng(), 1.6); // most fish are modest, a few are trophies
  return species.minKg + (species.maxKg - species.minKg) * t;
}

export function fishValue(species, kg) {
  const sizeBonus = 1 + (kg - species.minKg) / Math.max(0.1, species.maxKg - species.minKg);
  return Math.max(1, Math.round(species.value * sizeBonus));
}

// Draw one fish centred on (0,0), facing +x, `len` pixels nose to tail.
// `swim` is a phase in radians for the tail beat; `alpha` for underwater fish.
export function drawFish(ctx, species, len, swim, alpha = 1) {
  const h = len * 0.34;
  const bend = Math.sin(swim) * len * 0.06;
  ctx.save();
  ctx.globalAlpha = alpha;
  // tail fin
  ctx.fillStyle = species.fin;
  ctx.beginPath();
  ctx.moveTo(-len * 0.38, bend * 0.4);
  ctx.quadraticCurveTo(-len * 0.58, -h * 0.85 + bend, -len * 0.52, bend);
  ctx.quadraticCurveTo(-len * 0.58, h * 0.85 + bend, -len * 0.38, bend * 0.4);
  ctx.fill();
  // body
  const grad = ctx.createLinearGradient(0, -h / 2, 0, h / 2);
  grad.addColorStop(0, species.body);
  grad.addColorStop(0.55, species.body);
  grad.addColorStop(1, species.belly);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(len * 0.5, 0);
  ctx.quadraticCurveTo(len * 0.28, -h * 0.62, -len * 0.05, -h * 0.52);
  ctx.quadraticCurveTo(-len * 0.34, -h * 0.4, -len * 0.42, bend * 0.4);
  ctx.quadraticCurveTo(-len * 0.34, h * 0.4, -len * 0.05, h * 0.52);
  ctx.quadraticCurveTo(len * 0.28, h * 0.62, len * 0.5, 0);
  ctx.fill();
  // stripes, clipped to the body
  ctx.clip();
  ctx.fillStyle = species.stripe;
  ctx.globalAlpha = alpha * 0.55;
  for (let i = 0; i < 3; i++) {
    const x = len * (0.18 - i * 0.2);
    ctx.beginPath();
    ctx.ellipse(x, 0, len * 0.045, h * 0.62, 0.25, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = alpha;
  // dorsal fin
  ctx.fillStyle = species.fin;
  ctx.beginPath();
  ctx.moveTo(len * 0.12, -h * 0.5);
  ctx.quadraticCurveTo(-len * 0.05, -h * 0.95, -len * 0.24, -h * 0.46);
  ctx.quadraticCurveTo(-len * 0.05, -h * 0.34, len * 0.12, -h * 0.5);
  ctx.fill();
  // pectoral fin
  ctx.beginPath();
  ctx.ellipse(len * 0.16, h * 0.22, len * 0.1, h * 0.16, 0.7 + Math.sin(swim * 1.4) * 0.2, 0, Math.PI * 2);
  ctx.fill();
  // eye and mouth
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(len * 0.36, -h * 0.14, len * 0.045, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#16323f';
  ctx.beginPath(); ctx.arc(len * 0.375, -h * 0.14, len * 0.024, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(22,50,63,0.55)';
  ctx.lineWidth = Math.max(1.2, len * 0.012);
  ctx.beginPath();
  ctx.arc(len * 0.44, h * 0.08, len * 0.05, Math.PI * 0.9, Math.PI * 1.7);
  ctx.stroke();
  ctx.restore();
}

// A small school of decorative fish cruising under the surface so the water
// always looks alive in play and in screenshots.
export function makeSchool(rng, count) {
  const school = [];
  for (let i = 0; i < count; i++) {
    const species = SPECIES[Math.floor(rng() * 8)];
    school.push({
      species,
      x: 420 + rng() * 820,
      depth: 0.25 + rng() * 0.65, // fraction of the water band
      len: 34 + rng() * 46,
      dir: rng() < 0.5 ? -1 : 1,
      speed: 14 + rng() * 26,
      phase: rng() * Math.PI * 2,
    });
  }
  return school;
}

export function updateSchool(school, dt, time) {
  for (const f of school) {
    f.x += f.dir * f.speed * dt;
    if (f.x > 1330) { f.x = 1330; f.dir = -1; }
    if (f.x < 360) { f.x = 360; f.dir = 1; }
    f.swim = time * 6 + f.phase;
  }
}
