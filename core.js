// Zenqa — game rules, map and bots. No Three.js and no DOM here, so it runs in Node.
// Teams: A = attackers (plant the bomb), D = defenders (defuse it).
// The whole match is plain JSON. Angles: yaw 0 looks towards -z, pitch up is positive.

export const RULES = {
  buyTime: 8, roundTime: 100, plantTime: 3, bombTime: 35, defuseTime: 6, endTime: 5,
  roundsToWin: 5, blast: 15, speed: 5.3, radius: 0.36,
  startMoney: 1500, winMoney: 3000, lossMoney: 1900, killMoney: 300, plantMoney: 500, maxMoney: 12000,
};

// dmg per bullet, rate = seconds between shots, spread in radians, fall = share of damage left at 60 m
export const WEAPONS = {
  pistol:  { name: 'سردينة', kind: 'مسدس',      price: 0,    dmg: 27, rate: .2,  mag: 12, reserve: 48, reload: 1.4, spread: .008, bloom: .012, fall: .55, pellets: 1, auto: false },
  smg:     { name: 'زرزور',  kind: 'رشاش خفيف', price: 1200, dmg: 21, rate: .078, mag: 30, reserve: 90, reload: 2,   spread: .016, bloom: .005, fall: .4,  pellets: 1, auto: true },
  shotgun: { name: 'بومة',   kind: 'خرطوش',     price: 1400, dmg: 13, rate: .85, mag: 6,  reserve: 24, reload: 2.6, spread: .06,  bloom: .01,  fall: .1,  pellets: 9, auto: false },
  rifle:   { name: 'صقر',    kind: 'بندقية',    price: 2600, dmg: 31, rate: .105, mag: 28, reserve: 84, reload: 2.3, spread: .006, bloom: .006, fall: .75, pellets: 1, auto: true },
  sniper:  { name: 'لقلاق',  kind: 'قناصة',     price: 4000, dmg: 88, rate: 1.35, mag: 5,  reserve: 20, reload: 3,   spread: .05,  bloom: .02,  fall: .95, pellets: 1, auto: false, scope: true },
};
export const ARMOR_PRICE = 700;
const PART = { head: 3.4, body: 1, legs: .7 };

export const DIFFICULTY = {
  easy:   { react: .75, error: .075, turn: 3.5, settle: .5, hold: [.42, .75] },
  normal: { react: .45, error: .048, turn: 5.5, settle: .9, hold: [.33, .62] },
  hard:   { react: .26, error: .03,  turn: 8,   settle: 1.4, hold: [.18, .42] },
};
export const botReaction = level => DIFFICULTY[level].react;

/* ---------- Maps. floors: [col, row, col, row, level]; boxes: [col, row, height] ---------- */
const CELL = 2, COLS = 34, ROWS = 30, STEP = .4;
const level = new Int8Array(COLS * ROWS);     // -1 = building, else floor level
const boxH = new Float32Array(COLS * ROWS);   // height of a crate, stall or pool on the cell
const at = (c, r) => (c < 0 || r < 0 || c >= COLS || r >= ROWS ? -1 : r * COLS + c);
const mid = (c, r) => ({ x: (c + .5) * CELL, z: (r + .5) * CELL });
const idx = (x, z) => at(Math.floor(x / CELL), Math.floor(z / CELL));
export const MAPS = [
  { name: 'الحومة', yaw: { A: 0, D: Math.PI }, middle: mid(16, 16), // a hillside quarter: port below (south), upper square above (north)
    floors: [
      [13, 1, 20, 4, 4],                                                             // upper square (D spawn)
      [12, 25, 21, 28, 0],                                                           // port gate (A spawn)
      [2, 8, 10, 14, 2],                                                             // site 1: covered souk
      [23, 7, 31, 13, 4],                                                            // site 2: terrace
      [14, 5, 15, 7, 4], [14, 8, 15, 9, 3], [14, 10, 15, 11, 2],                     // upper alley stairs
      [14, 12, 19, 17, 2],                                                           // middle square
      [18, 18, 19, 19, 2], [18, 20, 19, 21, 1], [18, 22, 19, 24, 0],                 // lower alley stairs
      [8, 2, 12, 3, 4], [8, 4, 9, 4, 4], [8, 5, 9, 6, 3], [8, 7, 9, 7, 2],           // upper square > souk
      [21, 2, 27, 3, 4], [26, 4, 27, 6, 4],                                          // upper square > terrace
      [3, 26, 11, 27, 0], [3, 20, 4, 25, 0], [3, 17, 4, 19, 1], [3, 15, 4, 16, 2],   // port > souk
      [22, 26, 30, 27, 0], [29, 22, 30, 25, 0], [29, 20, 30, 21, 1], [29, 18, 30, 19, 2], [29, 16, 30, 17, 3], [29, 14, 30, 15, 4],
      [11, 13, 13, 14, 2],                                                           // middle > souk
      [20, 12, 20, 13, 2], [21, 12, 21, 13, 3], [22, 12, 22, 13, 4],                 // middle > terrace
      [5, 22, 17, 23, 0],                                                            // lower back street
    ],
    boxes: [
      [4, 10, 1.1], [8, 10, 1.1], [3, 12, 1.1], [9, 13, 2.2], [6, 9, 1.1], [2, 8, 2.2],   // souk stalls
      [25, 9, 1.1], [29, 9, 2.2], [27, 12, 1.1], [30, 12, 1.1], [24, 11, 1.1], [31, 7, 2.2],
      [16, 14, 1.1], [17, 14, 1.1], [16, 15, 1.1], [17, 15, 1.1],                    // fountain
      [13, 1, 1.1], [20, 4, 2.2], [12, 28, 2.2], [21, 25, 1.1], [7, 26, 1.1], [26, 27, 1.1], [11, 22, 1.1],
    ],
    sites: [
      { letter: 'A', rect: [2, 8, 10, 14], center: mid(6, 11), doors: [mid(3, 16), mid(12, 13), mid(8, 6)], via: [mid(3, 21), mid(15, 16)] },
      { letter: 'B', rect: [23, 7, 31, 13], center: mid(27, 10), doors: [mid(29, 16), mid(21, 12), mid(26, 5)], via: [mid(29, 22), mid(18, 16)] },
    ],
    spawns: { A: [mid(14, 27), mid(16, 27), mid(18, 27), mid(20, 27)], D: [mid(14, 2), mid(16, 2), mid(18, 2), mid(17, 3)] },
  },
  { name: 'القصر', yaw: { A: -Math.PI / 2, D: Math.PI / 2 }, middle: mid(14, 11), // a mud-brick town in the desert around a pool: gate in the west, granary north, palm garden south
    floors: [
      [1, 12, 4, 17, 0],                                                                        // west gate (A spawn)
      [26, 12, 29, 17, 0],                                                                      // east court (D spawn)
      [13, 11, 20, 18, 0],                                                                      // the pool
      [15, 2, 23, 8, 2],                                                                        // site 1: granary
      [14, 21, 22, 27, 0],                                                                      // site 2: palm garden
      [2, 6, 3, 11, 0], [2, 4, 6, 5, 0], [7, 4, 9, 5, 1], [10, 4, 14, 5, 2],                    // gate > granary, by the north
      [5, 12, 12, 13, 0],                                                                       // gate > pool, covered passage
      [2, 18, 3, 25, 0], [4, 24, 13, 25, 0],                                                    // gate > garden, by the south
      [17, 10, 18, 10, 1], [17, 9, 18, 9, 2],                                                   // pool > granary
      [16, 19, 17, 20, 0],                                                                      // pool > garden
      [21, 16, 25, 17, 0],                                                                      // pool > east court
      [27, 10, 28, 11, 0], [27, 8, 28, 9, 1], [27, 5, 28, 7, 2], [24, 5, 26, 6, 2],             // court > granary
      [27, 18, 28, 24, 0], [23, 23, 26, 24, 0],                                                 // court > garden
      [8, 6, 9, 9, 1], [8, 10, 9, 11, 0], [8, 14, 9, 23, 0],                                    // cross street in the west
    ],
    boxes: [
      [15, 13, .5], [16, 13, .5], [17, 13, .5], [18, 13, .5], [15, 14, .5], [16, 14, .5], [17, 14, .5], [18, 14, .5], [15, 15, .5], [16, 15, .5], [17, 15, .5], [18, 15, .5], // water
      [13, 15, 2.2], [20, 14, 2.2], [13, 17, 1.1], [20, 12, 1.1],
      [17, 4, 1.1], [21, 4, 1.1], [16, 7, 2.2], [22, 7, 1.1], [19, 2, 2.2], [20, 7, 1.1],       // granary jars and crates
      [16, 23, 1.1], [20, 23, 1.1], [16, 26, 2.2], [20, 26, 1.1], [18, 27, 1.1], [14, 21, 1.1], [22, 21, 2.2], // garden planters
      [1, 17, 1.1], [29, 12, 1.1], [8, 18, 1.1], [28, 20, 1.1], [6, 4, 1.1],
    ],
    sites: [
      { letter: 'A', rect: [15, 2, 23, 8], center: mid(19, 5), doors: [mid(12, 5), mid(17, 10), mid(25, 5)], via: [mid(5, 5), mid(15, 11)] },
      { letter: 'B', rect: [14, 21, 22, 27], center: mid(18, 24), doors: [mid(12, 24), mid(16, 19), mid(25, 23)], via: [mid(3, 23), mid(15, 17)] },
    ],
    spawns: { A: [mid(2, 13), mid(3, 14), mid(3, 15), mid(2, 16)], D: [mid(28, 13), mid(27, 14), mid(27, 15), mid(28, 16)] },
  },
];
export const MAP = { CELL, COLS, ROWS, STEP, level, boxH, sites: [], spawns: {}, yaw: {}, id: -1 };
export const isMap = n => Number.isInteger(n) && n >= 0 && n < MAPS.length;
// One map at a time is in use: the same arrays are filled again, so whoever holds MAP sees the new one.
export function useMap(n) {
  const id = isMap(n) ? n : 0, d = MAPS[id];
  if (MAP.id === id) return id;
  level.fill(-1); boxH.fill(0);
  for (const [c0, r0, c1, r1, l] of d.floors) for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) level[at(c, r)] = l;
  for (const [c, r, h] of d.boxes) boxH[at(c, r)] = h;
  Object.assign(MAP, { id, name: d.name, sites: d.sites, spawns: d.spawns, yaw: d.yaw, middle: d.middle });
  return id;
}
useMap(0);
export const floorY = (x, z) => { const i = idx(x, z); return i < 0 || level[i] < 0 ? 0 : level[i] * STEP; };
export const isWalkable = (x, z) => { const i = idx(x, z); return i >= 0 && level[i] >= 0 && !boxH[i]; };
export const siteAt = (x, z) => MAP.sites.findIndex(({ rect: [a, b, c, d] }) =>
  x >= a * CELL && z >= b * CELL && x < (c + 1) * CELL && z < (d + 1) * CELL);
const topOf = i => (i < 0 || level[i] < 0 ? 99 : level[i] * STEP + boxH[i]);

// Distance along a ray to the first wall, crate or floor.
export function castWorld(o, d, max) {
  let c = Math.floor(o.x / CELL), r = Math.floor(o.z / CELL), t = 0, n = [0, 1, 0];
  const sc = d.x > 0 ? 1 : -1, sr = d.z > 0 ? 1 : -1;
  const ix = Math.abs(CELL / (d.x || 1e-9)), iz = Math.abs(CELL / (d.z || 1e-9));
  let tx = ((d.x > 0 ? c + 1 : c) * CELL - o.x) / (d.x || (sc * 1e-9)), tz = ((d.z > 0 ? r + 1 : r) * CELL - o.z) / (d.z || (sr * 1e-9));
  while (t < max) {
    const top = topOf(at(c, r)), next = Math.min(tx, tz, max);
    if (o.y + d.y * t < top - 1e-6) return { t, n };
    if (o.y + d.y * next < top) return { t: (top - o.y) / d.y, n: [0, 1, 0] };
    if (next >= max) break;
    t = next;
    if (tx < tz) { c += sc; tx += ix; n = [-sc, 0, 0]; } else { r += sr; tz += iz; n = [0, 0, -sr]; }
  }
  return { t: max, n: null };
}
export const EYE = 1.6;
export function hasLineOfSight(a, b) {
  const o = { x: a.x, y: floorY(a.x, a.z) + EYE, z: a.z };
  const v = { x: b.x - a.x, y: floorY(b.x, b.z) + 1.4 - o.y, z: b.z - a.z };
  const len = Math.hypot(v.x, v.y, v.z) || 1e-6;
  return castWorld(o, { x: v.x / len, y: v.y / len, z: v.z / len }, len).n === null;
}

// Circle against the grid, one axis at a time so players slide along walls.
const fits = (x, z, from) => {
  const R = RULES.radius;
  for (const [a, b] of [[-R, -R], [R, -R], [-R, R], [R, R]]) {
    const i = idx(x + a, z + b);
    if (i < 0 || level[i] < 0 || boxH[i] || Math.abs(level[i] - from) > 1) return false;
  }
  return true;
};
export function move(p, dx, dz) {
  const from = level[idx(p.x, p.z)], x = p.x, z = p.z;
  if (fits(p.x + dx, p.z, from)) p.x += dx;
  if (fits(p.x, p.z + dz, from)) p.z += dz;
  return Math.hypot(p.x - x, p.z - z);
}

export function findPath(from, to) {
  const s = idx(from.x, from.z), g = idx(to.x, to.z);
  if (s < 0 || g < 0) return [];
  const dist = new Map([[s, 0]]), prev = new Map(), open = [s], done = new Set();
  while (open.length) {
    let b = 0;
    for (let i = 1; i < open.length; i++) if (dist.get(open[i]) < dist.get(open[b])) b = i;
    const u = open.splice(b, 1)[0];
    if (u === g) break;
    if (done.has(u)) continue;
    done.add(u);
    const c = u % COLS, r = (u / COLS) | 0;
    const ok = (cc, rr) => { const i = at(cc, rr); return i >= 0 && level[i] >= 0 && !boxH[i] && Math.abs(level[i] - level[u]) <= 1; };
    for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
      if ((!dr && !dc) || !ok(c + dc, r + dr)) continue;
      if (dr && dc && (!ok(c + dc, r) || !ok(c, r + dr))) continue;
      const v = at(c + dc, r + dr), nd = dist.get(u) + Math.hypot(dr, dc);
      if (nd < (dist.get(v) ?? Infinity)) { dist.set(v, nd); prev.set(v, u); open.push(v); }
    }
  }
  if (!dist.has(g)) return [];
  const out = [];
  for (let u = g; u !== undefined; u = prev.get(u)) out.push(mid(u % COLS, (u / COLS) | 0));
  return out.reverse();
}

/* ---------- Match ---------- */
const rnd = m => { m.seed = (m.seed + 0x6D2B79F5) | 0; let t = Math.imul(m.seed ^ (m.seed >>> 15), 1 | m.seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const gauss = m => (rnd(m) + rnd(m) + rnd(m) - 1.5) * 1.15;
const pick = (m, a) => a[Math.floor(rnd(m) * a.length)];
const emit = (m, type, o) => m.events.push({ type, ...o });
const NAMES = ['قرنفل', 'زيتون', 'تمرة', 'ياسمين', 'نعناع', 'رمانة', 'لوزة', 'فلفل'];

const give = (p, id) => { const w = WEAPONS[id]; p.guns[id] = { mag: w.mag, reserve: w.reserve }; p.gun = id; p.reload = 0; };
export const nameOf = face => NAMES[(face + 7) % 8];
export const isFace = f => Number.isInteger(f) && f >= 0 && f < 8;
export function createMatch({ seed = 1, difficulty = 'normal', side = 'A', humans = { 0: 'أنت' }, faces = {}, toWin = RULES.roundsToWin, map = 0 } = {}) {
  map = useMap(map);
  const other = side === 'A' ? 'D' : 'A';
  const m = { seed, difficulty, map, toWin: toWin === 3 ? 3 : RULES.roundsToWin, phase: 'buy', clock: 0, round: 0, score: { A: 0, D: 0 }, lastRound: null, bomb: null, events: [], plan: null, alert: null, players: [] };
  const face = i => (isFace(faces[i]) ? faces[i] : i), taken = Object.keys(humans).map(i => face(+i)), left = [0, 1, 2, 3, 4, 5, 6, 7].filter(f => !taken.includes(f));
  for (let i = 0; i < 8; i++) { const human = i in humans, f = human ? face(i) : left.includes(i) ? left.splice(left.indexOf(i), 1)[0] : left.pop(); m.players.push({
    id: i, face: f, name: human ? humans[i] : nameOf(f), bot: !human, team: i < 4 ? side : other,
    money: RULES.startMoney, hp: 0, armor: 0, guns: {}, gun: 'pistol', kills: 0, deaths: 0,
    x: 0, z: 0, yaw: 0, pitch: 0, cool: 0, bloom: 0, reload: 0, moving: 0, hasBomb: false, act: null, ai: {},
  }); }
  newRound(m);
  return m;
}

function newRound(m) {
  m.round++; m.phase = 'buy'; m.clock = RULES.buyTime; m.alert = null;
  m.plan = { site: rnd(m) < .5 ? 0 : 1 };
  for (const t of ['A', 'D']) m.players.filter(p => p.team === t).forEach((p, i) => {
    if (p.hp <= 0 || !p.guns.pistol) { p.guns = {}; p.armor = 0; give(p, 'pistol'); }
    for (const id in p.guns) p.guns[id] = { mag: WEAPONS[id].mag, reserve: WEAPONS[id].reserve };
    Object.assign(p, MAP.spawns[t][i], { hp: 100, yaw: MAP.yaw[t], pitch: 0, cool: 0, bloom: 0, reload: 0, moving: 0, hasBomb: false, act: null, ai: {} });
    if (p.bot) botBuy(m, p);
  });
  const c = pick(m, m.players.filter(p => p.team === 'A'));
  c.hasBomb = true;
  m.bomb = { state: 'carried', x: c.x, z: c.z, timer: 0, site: -1 };
  emit(m, 'round', { round: m.round });
}

function endRound(m, winner, why) {
  if (m.phase !== 'live') return;
  m.score[winner]++;
  m.lastRound = { winner, why };
  for (const p of m.players) { p.act = null; p.money = Math.min(RULES.maxMoney, p.money + (p.team === winner ? RULES.winMoney : RULES.lossMoney)); }
  m.phase = m.score[winner] >= m.toWin ? 'matchEnd' : 'roundEnd';
  m.clock = RULES.endTime;
  emit(m, 'roundEnd', { winner, why });
}
function checkAlive(m) {
  if (m.phase !== 'live') return;
  const alive = t => m.players.some(p => p.team === t && p.hp > 0);
  if (!alive('D')) endRound(m, 'A', 'kill');
  else if (!alive('A') && m.bomb.state !== 'planted') endRound(m, 'D', 'kill');
}
function swapSides(m) {
  m.score = { A: m.score.D, D: m.score.A };
  for (const p of m.players) { p.team = p.team === 'A' ? 'D' : 'A'; p.money = RULES.startMoney; p.hp = 0; }
  emit(m, 'swap', {});
}

export function tick(m, dt) {
  for (const p of m.players) {
    if (p.mute > 0) p.mute -= dt;
    p.cool = Math.max(0, p.cool - dt); p.bloom = Math.max(0, p.bloom - dt * .09);
    if (p.reload > 0 && p.hp > 0 && (p.reload -= dt) <= 0) {
      const g = p.guns[p.gun], n = Math.min(WEAPONS[p.gun].mag - g.mag, g.reserve);
      g.mag += n; g.reserve -= n; p.reload = 0;
    }
  }
  m.clock -= dt;
  if (m.phase === 'buy') { if (m.clock <= 0) { m.phase = 'live'; m.clock = RULES.roundTime; emit(m, 'live', {}); } return; }
  if (m.phase === 'roundEnd') {
    if (m.clock <= 0) { if (m.score.A + m.score.D === m.toWin - 1) swapSides(m); newRound(m); }
    return;
  }
  if (m.phase !== 'live') return;
  const b = m.bomb;
  for (const p of m.players) {
    if (p.hp <= 0) continue;
    if (b.state === 'dropped' && p.team === 'A' && Math.hypot(p.x - b.x, p.z - b.z) < 1.3) { b.state = 'carried'; p.hasBomb = true; emit(m, 'pickup', { id: p.id }); }
    if (!p.act) continue;
    if (!canAct(m, p, p.act.kind)) { p.act = null; continue; }
    p.act.t += dt;
    if (p.act.kind === 'plant' && p.act.t >= RULES.plantTime) {
      p.act = null; p.hasBomb = false; p.money += RULES.plantMoney;
      Object.assign(b, { state: 'planted', x: p.x, z: p.z, site: siteAt(p.x, p.z), timer: RULES.bombTime });
      emit(m, 'planted', { site: b.site });
      return;
    }
    if (p.act.kind === 'defuse' && p.act.t >= RULES.defuseTime) { b.state = 'defused'; emit(m, 'defused', { id: p.id }); return endRound(m, 'D', 'defuse'); }
  }
  if (b.state === 'planted') {
    if ((b.timer -= dt) <= 0) {
      b.state = 'exploded';
      endRound(m, 'A', 'bomb');
      emit(m, 'explode', { x: b.x, z: b.z });
      for (const p of m.players) if (p.hp > 0 && Math.hypot(p.x - b.x, p.z - b.z) < RULES.blast) { p.hp = 0; p.deaths++; emit(m, 'death', { id: p.id, by: null }); }
    }
  } else if (m.clock <= 0) endRound(m, 'D', 'time');
}

/* ---------- Actions ---------- */
export function canAct(m, p, kind) {
  if (m.phase !== 'live' || p.hp <= 0) return false;
  if (kind === 'plant') return p.hasBomb && siteAt(p.x, p.z) >= 0;
  return p.team === 'D' && m.bomb.state === 'planted' && Math.hypot(p.x - m.bomb.x, p.z - m.bomb.z) < 1.9;
}
export function startAction(m, id, kind) {
  const p = m.players[id];
  if (!canAct(m, p, kind)) return false;
  if (p.act?.kind !== kind) { p.act = { kind, t: 0 }; p.reload = 0; emit(m, 'act', { id, kind }); }
  return true;
}
export const stopAction = (m, id) => { m.players[id].act = null; };

export function buy(m, id, item) {
  const p = m.players[id], price = item === 'armor' ? ARMOR_PRICE : WEAPONS[item]?.price;
  if (m.phase !== 'buy' || price === undefined || p.money < price) return false;
  if (item === 'armor') { if (p.armor >= 100) return false; p.armor = 100; }
  else {
    if (p.guns[item]) return false;
    for (const k in p.guns) if (k !== 'pistol') delete p.guns[k];
    give(p, item);
  }
  p.money -= price;
  return true;
}
function botBuy(m, p) {
  if (Object.keys(p.guns).length < 2) {
    const can = ['rifle', 'rifle', 'sniper', 'smg', 'shotgun'].filter(k => WEAPONS[k].price <= p.money);
    if (can.length) buy(m, p.id, can.includes('rifle') ? pick(m, can.slice(0, 3)) : pick(m, can));
  } else p.gun = Object.keys(p.guns).find(k => k !== 'pistol');
  buy(m, p.id, 'armor');
}
export function switchGun(m, id) {
  const p = m.players[id], k = Object.keys(p.guns);
  if (k.length > 1) { p.gun = k[(k.indexOf(p.gun) + 1) % k.length]; p.reload = 0; p.cool = Math.max(p.cool, .35); }
}
export function reload(m, id) {
  const p = m.players[id], g = p.guns[p.gun], w = WEAPONS[p.gun];
  if (p.hp <= 0 || p.reload || g.mag >= w.mag || !g.reserve) return false;
  p.reload = w.reload; emit(m, 'reload', { id });
  return true;
}

export const damageFor = (gun, part, dist) => {
  const w = WEAPONS[gun];
  return w.dmg * PART[part] * (1 - (1 - w.fall) * Math.min(1, dist / 60));
};
export function applyHit(m, id, dmg, by) {
  const p = m.players[id], s = by === null ? null : m.players[by];
  if (m.phase !== 'live' || p.hp <= 0 || (s && s.team === p.team)) return false;
  if (p.armor > 0) { const a = Math.min(p.armor, dmg * .4); p.armor -= a; dmg -= a; }
  p.hp = Math.max(0, p.hp - dmg);
  emit(m, 'hurt', { id, by, dmg });
  if (s && p.bot && !p.ai.target) p.ai.look = Math.atan2(p.x - s.x, p.z - s.z);
  if (p.hp > 0) return true;
  p.deaths++; p.act = null;
  if (s) { s.kills++; s.money = Math.min(RULES.maxMoney, s.money + RULES.killMoney); }
  if (p.hasBomb) { p.hasBomb = false; Object.assign(m.bomb, { state: 'dropped', x: p.x, z: p.z }); emit(m, 'dropped', {}); }
  emit(m, 'death', { id, by, gun: s?.gun });
  checkAlive(m);
  return true;
}

// First enemy on a ray, with the body part. Team mates do not stop bullets.
export function castPlayers(m, team, o, d, max) {
  let best = null;
  for (const p of m.players) {
    if (p.hp <= 0 || p.team === team) continue;
    const y0 = floorY(p.x, p.z), fx = p.x - o.x, fz = p.z - o.z;
    const hy = y0 + 1.66 - o.y, k = fx * d.x + hy * d.y + fz * d.z;
    const q = fx * fx + hy * hy + fz * fz - k * k;
    if (k > 0 && q < .0484 && k < max) { max = k; best = { id: p.id, part: 'head', t: k }; continue; }
    const a = d.x * d.x + d.z * d.z || 1e-9, b = fx * d.x + fz * d.z, c = fx * fx + fz * fz - .1, disc = b * b - a * c;
    if (disc < 0) continue;
    const t = (b - Math.sqrt(disc)) / a, y = o.y + d.y * t - y0;
    if (t > 0 && t < max && y > 0 && y < 1.5) { max = t; best = { id: p.id, part: y > .75 ? 'body' : 'legs', t }; }
  }
  return best;
}
export const dirOf = (yaw, pitch) => ({ x: -Math.sin(yaw) * Math.cos(pitch), y: Math.sin(pitch), z: -Math.cos(yaw) * Math.cos(pitch) });

export function fire(m, id, { scoped = false, dry = false } = {}) {
  const p = m.players[id], w = WEAPONS[p.gun], g = p.guns[p.gun];
  if (m.phase !== 'live' || p.hp <= 0 || p.cool > 0 || p.reload || p.act) return false;
  if (!g.mag) { if (!reload(m, id)) { p.cool = .4; emit(m, 'empty', { id }); if (!g.reserve) switchGun(m, id); } return false; }
  g.mag--; p.cool = w.rate;
  const sp = (scoped && w.scope ? .0015 : w.spread * (scoped ? .6 : 1)) + p.bloom + p.moving * .018, o = { x: p.x, y: floorY(p.x, p.z) + EYE, z: p.z }, rays = [];
  const hits = {}, parts = [];
  for (let i = 0; i < w.pellets; i++) {
    const d = dirOf(p.yaw + gauss(m) * sp, p.pitch + gauss(m) * sp);
    const wall = castWorld(o, d, 90), hit = castPlayers(m, p.team, o, d, wall.t), t = hit ? hit.t : wall.t;
    rays.push({ x: o.x + d.x * t, y: o.y + d.y * t, z: o.z + d.z * t, n: hit ? null : wall.n, hit: hit?.id ?? null });
    if (hit) { parts.push([hit.id, hit.part, t]); const h = (hits[hit.id] ??= { dmg: 0, head: false }); h.dmg += damageFor(p.gun, hit.part, t); h.head ||= hit.part === 'head'; }
  }
  p.bloom = Math.min(.07, p.bloom + w.bloom);
  emit(m, 'shot', { id, gun: p.gun, rays });
  if (dry) return { rays, parts }; // a friend's phone only shows the shot, the host decides
  for (const k in hits) { if (applyHit(m, +k, hits[k].dmg, id)) emit(m, 'hit', { by: id, id: +k, head: hits[k].head, dead: m.players[k].hp <= 0 }); }
  for (const q of m.players) if (q.bot && q.hp > 0 && q.team !== p.team && !q.ai.target && Math.hypot(q.x - p.x, q.z - p.z) < 20) q.ai.look = Math.atan2(q.x - p.x, q.z - p.z);
  return true;
}

// Touch help: a small pull towards a target that is already near the crosshair.
export function assistAim(current, target, dt, cone = .11, strength = 4.5) {
  const d = wrap(target - current);
  return Math.abs(d) > cone ? 0 : d * Math.min(.5, strength * dt);
}
export const wrap = a => { a = (a + Math.PI) % (2 * Math.PI); return (a < 0 ? a + 2 * Math.PI : a) - Math.PI; };

/* ---------- Bots ---------- */
const spotIn = (m, s) => {
  const [a, b, c, d] = MAP.sites[s].rect;
  for (let i = 0; i < 40; i++) { const p = mid(a + Math.floor(rnd(m) * (c - a + 1)), b + Math.floor(rnd(m) * (d - b + 1))); if (isWalkable(p.x, p.z)) return p; }
  return MAP.sites[s].center;
};
const go = (p, key, ...stops) => {
  const ai = p.ai;
  if (ai.key === key) return;
  ai.key = key; ai.path = [];
  let from = p;
  for (const s of stops) { ai.path.push(...findPath(from, s).slice(1)); from = s; }
};

function botGoal(m, p, mates) {
  const ai = p.ai, b = m.bomb, seed = p.id;
  if (ai.help) { if (b.state !== 'planted' && m.clock > ai.help.until) return go(p, 'help' + ai.help.until, ai.help); ai.help = null; }
  if (p.team === 'A') {
    if (b.state === 'planted') { ai.spot ??= spotIn(m, b.site); return go(p, 'guard', ai.spot); }
    if (b.state === 'dropped') {
      const near = mates.filter(q => q.bot).sort((x, y) => Math.hypot(x.x - b.x, x.z - b.z) - Math.hypot(y.x - b.x, y.z - b.z))[0];
      if (near === p) return go(p, 'fetch' + b.x + b.z, b);
    }
    const site = MAP.sites[m.plan.site];
    if (p.hasBomb) { ai.plant ??= spotIn(m, m.plan.site); return go(p, 'plant', site.via[ai.via ??= rnd(m) < .5 ? 0 : 1], ai.plant); }
    ai.spot2 ??= spotIn(m, m.plan.site);
    return go(p, 'attack', site.via[ai.via ??= seed % 2], ai.spot2);
  }
  if (b.state === 'planted') {
    const bots = mates.filter(q => q.bot).sort((x, y) => Math.hypot(x.x - b.x, x.z - b.z) - Math.hypot(y.x - b.x, y.z - b.z));
    if (bots[0] === p) return go(p, 'defuse', b);
    ai.cover ??= spotIn(m, b.site);
    return go(p, 'cover', ai.cover);
  }
  ai.post ??= (seed + m.round) % 2;
  if (m.alert && m.alert.site !== ai.post && !ai.moved) { ai.moved = true; if (rnd(m) < .85) { ai.post = m.alert.site; ai.hold = null; } }
  ai.hold ??= spotIn(m, ai.post);
  go(p, 'hold' + ai.post, ai.hold);
}

export function botsThink(m, dt) {
  const L = DIFFICULTY[m.difficulty];
  for (const p of m.players) {
    if (!p.bot || p.hp <= 0) { if (p.bot) p.moving = 0; continue; }
    p.moving = 0;
    if (m.phase !== 'live') { p.act = null; continue; }
    const ai = p.ai, mates = m.players.filter(q => q.team === p.team && q.hp > 0);

    // See: line of sight is checked a few times per second, not every frame.
    if ((ai.eye = (ai.eye ?? rnd(m) * .15) - dt) <= 0) {
      ai.eye = .13;
      let best = null, bd = 1e9;
      for (const q of m.players) {
        if (q.team === p.team || q.hp <= 0) continue;
        const d = Math.hypot(q.x - p.x, q.z - p.z);
        const off = Math.abs(wrap(Math.atan2(p.x - q.x, p.z - q.z) - p.yaw));
        if (d < bd && (off < 1.15 || d < 2.5) && hasLineOfSight(p, q)) { best = q; bd = d; }
      }
      if ((best?.id ?? null) !== (ai.target ?? null)) { ai.target = best?.id ?? null; ai.seen = 0; ai.set = !ai.path?.length; }
      if (best) { const s = siteAt(best.x, best.z); if (p.team === 'D' && s >= 0) m.alert = { site: s }; ai.last = { x: best.x, z: best.z }; }
    }
    const foe = ai.target != null ? m.players[ai.target] : null;
    let want = null, pitch = 0;

    if (foe && foe.hp > 0) {
      ai.seen += dt;
      const dx = foe.x - p.x, dz = foe.z - p.z, d = Math.hypot(dx, dz);
      if ((ai.wob = (ai.wob ?? 0) - dt) <= 0) { // new aiming error a few times per second
        ai.wob = .22;
        const e = L.error * (ai.set && p.team === 'D' ? L.hold[1] : 1) * (1 + foe.moving * .5) / (1 + ai.seen * L.settle);
        ai.ex = gauss(m) * e; ai.ey = gauss(m) * e * .7;
      }
      want = Math.atan2(-dx, -dz) + ai.ex;
      pitch = Math.atan2(floorY(foe.x, foe.z) + 1.25 - floorY(p.x, p.z) - EYE, d) + ai.ey;
      p.act = null;
      const w = WEAPONS[p.gun];
      if (ai.seen > L.react * (!ai.set ? 1 : p.team === 'D' ? L.hold[0] : .6) && // a bot already holding an angle reacts sooner
         Math.abs(wrap(want - p.yaw)) < .12) {
        if ((ai.burst = (ai.burst ?? 0) - dt) < -.5 - Math.min(1.2, d * .03)) ai.burst = w.auto ? .35 + rnd(m) * .35 : .1;
        if (ai.burst > 0 || (!w.auto && ai.burst > -.05)) fire(m, p.id, { scoped: w.scope });
      }
      if ((ai.st = (ai.st ?? 0) - dt) <= 0) { ai.st = .5 + rnd(m) * .8; ai.side = pick(m, [-1, 0, 1]); }
      const s = ai.side * RULES.speed * .55 * dt;
      const close = p.gun === 'shotgun' && d > 7 ? RULES.speed * .8 * dt / d : 0;
      p.moving = Math.min(1, move(p, (dz / d) * s + dx * close, (-dx / d) * s + dz * close) / (RULES.speed * dt || 1));
      ai.key = null; // path is stale after a fight
    } else {
      if (p.guns[p.gun].mag < WEAPONS[p.gun].mag * .4) reload(m, p.id);
      botGoal(m, p, mates);
      const next = ai.path?.[0];
      if (next) {
        const dx = next.x - p.x, dz = next.z - p.z, d = Math.hypot(dx, dz);
        if (d < .45) ai.path.shift();
        else {
          const s = RULES.speed * .92 * dt / d, done = move(p, dx * Math.min(s, 1), dz * Math.min(s, 1));
          p.moving = 1;
          ai.stuck = done < RULES.speed * dt * .2 ? (ai.stuck ?? 0) + dt : 0;
          if (ai.stuck > .6) { ai.key = null; ai.stuck = 0; Object.assign(p, mid(Math.floor(p.x / CELL), Math.floor(p.z / CELL))); }
          want = Math.atan2(-dx, -dz);
        }
        p.act = null;
      } else {
        const b = m.bomb;
        if (p.team === 'A' && p.hasBomb) startAction(m, p.id, 'plant');
        else if (ai.key === 'defuse') { if (!startAction(m, p.id, 'defuse')) ai.key = null; }
        if ((ai.scan = (ai.scan ?? 0) - dt) <= 0) { // watch the entrances in turn
          ai.scan = 1.4 + rnd(m) * 2;
          const s = b.state === 'planted' ? b.site : siteAt(p.x, p.z);
          const door = pick(m, MAP.sites[s < 0 ? m.plan.site : s].doors);
          ai.face = Math.atan2(p.x - door.x, p.z - door.z);
        }
        want = ai.face;
      }
      if (ai.look != null) { want = ai.look; if ((ai.lookT = (ai.lookT ?? 1) - dt) <= 0) { ai.look = null; ai.lookT = 1; } }
    }
    if (want != null) { const d = wrap(want - p.yaw), k = L.turn * dt; p.yaw = wrap(p.yaw + Math.max(-k, Math.min(k, d))); }
    p.pitch += (pitch - p.pitch) * Math.min(1, dt * 10);
    // keep a little space between team mates
    for (const q of mates) if (q !== p && !p.act) { const dx = p.x - q.x, dz = p.z - q.z, d = Math.hypot(dx, dz); if (d < .8 && d > .001) move(p, dx / d * dt, dz / d * dt); }
  }
}
