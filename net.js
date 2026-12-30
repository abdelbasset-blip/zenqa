// Zenqa — room rules for playing with friends. No network and no DOM here, so it runs in Node.
// One phone (the host) runs the match. The others send input and draw the snapshots they get back.
import { RULES, WEAPONS, createMatch, applyHit, damageFor, hasLineOfSight, isWalkable, startAction, stopAction, switchGun, reload, buy, wrap, isFace, isMap } from './core.js';
import { speak } from './guide.js';

/* ---------- Code and link ---------- */
const ABC = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; // no 0 O 1 I L
const CODE = /^[A-HJKMNP-Z2-9]{5}$/;
export function makeCode() { const a = crypto.getRandomValues(new Uint32Array(5)); return [...a].map(v => ABC[v % ABC.length]).join(''); }
export const cleanCode = s => String(s ?? '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 5);
export const isCode = s => CODE.test(s);
export const inviteLink = (page, code) => page.split(/[?#]/)[0] + '?s=' + code;
export function codeFromUrl(url) { const c = new URL(url).searchParams.get('s')?.toUpperCase(); return c && CODE.test(c) ? c : null; }
const cleanName = n => String(n ?? '').replace(/[\u0000-\u001f\u200e\u200f\u202a-\u202e]/g, '').trim().slice(0, 12) || 'لاعب';

/* ---------- Room ---------- */
const count = (r, t) => r.people.filter(p => p.team === t).length;
const faceOr = (f, d = 0) => (isFace(f) ? f : d);
export const createRoom = (id, name, face) => ({ host: id, started: false, toWin: 5, map: 0, people: [{ id, face: faceOr(face), name: cleanName(name), team: 'A', ready: false, slot: -1 }] });
export function join(r, id, name, m = null, face = 0) {
  if (r.people.some(p => p.id === id)) return true;
  if (r.people.length >= 8) return false;
  const p = { id: String(id).slice(0, 24), face: faceOr(face), name: cleanName(name), team: count(r, 'A') <= count(r, 'D') ? 'A' : 'D', ready: false, slot: -1 };
  if (m) { // a match is running: take the place of a bot, in the side that has fewer friends
    const people = t => m.players.filter(q => q.team === t && !q.bot).length, side = people('A') <= people('D') ? 'A' : 'D';
    const q = m.players.find(b => b.bot && b.team === side) || m.players.find(b => b.bot);
    if (!q) return false;
    p.slot = q.id; p.team = q.team; Object.assign(q, { bot: false, name: p.name, face: p.face, act: null, moving: 0, ai: {}, seq: 0 });
  }
  r.people.push(p);
  return true;
}
export function leave(r, id, m = null) {
  const p = r.people.find(q => q.id === id);
  if (!p) return;
  r.people = r.people.filter(q => q !== p);
  const q = m?.players[p.slot];
  if (q) Object.assign(q, { bot: true, act: null, moving: 0, ai: {} });
}
export const setReady = (r, id, v) => { const p = r.people.find(q => q.id === id); if (p) p.ready = !!v; };
export function setTeam(r, id, t) {
  const p = r.people.find(q => q.id === id);
  if (!p || r.started || (t !== 'A' && t !== 'D') || p.team === t || count(r, t) >= 4) return false;
  p.team = t; p.ready = false;
  return true;
}
export const setFace = (r, id, f) => { const p = r.people.find(q => q.id === id); if (p && !r.started && isFace(f)) p.face = f; };
export const canStart = r => r.people.length >= 2 && r.people.every(p => p.ready);
export const nextHost = r => r.people[0]?.id ?? null; // people are kept in order of arrival
export function startMatch(r, { seed, difficulty, toWin, map }) {
  const free = { A: 0, D: 4 }, humans = {}, faces = {};
  for (const p of r.people) { p.slot = free[p.team]++; humans[p.slot] = p.name; faces[p.slot] = p.face; }
  r.started = true;
  return createMatch({ seed, difficulty, side: 'A', humans, faces, toWin, map });
}
export function cleanRoom(r) { // a room that came over the network
  if (!r || !Array.isArray(r.people)) return null;
  return { host: String(r.host), started: !!r.started, toWin: r.toWin === 3 ? 3 : 5, map: isMap(r.map) ? r.map : 0, people: r.people.slice(0, 8).map(p => ({ id: String(p.id).slice(0, 24), face: faceOr(p.face), name: cleanName(p.name), team: p.team === 'D' ? 'D' : 'A', ready: !!p.ready, slot: Number.isInteger(p.slot) && p.slot >= 0 && p.slot < 8 ? p.slot : -1 })) };
}

/* ---------- What the host accepts from a friend ---------- */
const mine = (r, m, id) => m.players[r.people.find(p => p.id === id)?.slot];
const num = Number.isFinite;
export function applyInput(r, m, id, i, dt) {
  const p = mine(r, m, id);
  if (!p || p.hp <= 0 || (i.rd !== undefined && i.rd !== m.round)) return;
  if (num(i.yaw)) p.yaw = wrap(i.yaw);
  if (num(i.pitch)) p.pitch = Math.max(-1.4, Math.min(1.4, i.pitch));
  if (m.phase === 'buy' || m.phase === 'matchEnd') { p.moving = 0; return; }
  p.moving = num(i.mv) ? Math.max(0, Math.min(1, i.mv)) : 0;
  if (num(i.x) && num(i.z) && Math.hypot(i.x - p.x, i.z - p.z) < RULES.speed * 1.4 * Math.min(1, dt) + .7 && isWalkable(i.x, i.z)) { p.x = i.x; p.z = i.z; }
  if (i.a) startAction(m, p.id, p.team === 'A' ? 'plant' : 'defuse'); else if (p.act) stopAction(m, p.id);
}
export function applyDo(r, m, id, kind, v) {
  const p = mine(r, m, id);
  if (!p || p.hp <= 0) return;
  if (kind === 'buy') buy(m, p.id, String(v)); else if (kind === 'reload') reload(m, p.id); else if (kind === 'say') speak(m, p.id, v);
  else if (kind === 'gun' && Object.hasOwn(p.guns, v) && p.gun !== v) switchGun(m, p.id);
}
// The shooter's phone says what it hit; the host checks weapon, rhythm, ammo, sight and direction.
export function applyShot(r, m, id, s) {
  const p = mine(r, m, id);
  if (!p || !Number.isInteger(s.n) || s.n <= (p.seq || 0)) return false;
  p.seq = s.n;
  const w = WEAPONS[p.gun], g = p.guns[p.gun];
  if (m.phase !== 'live' || p.hp <= 0 || s.g !== p.gun || p.cool > .12 || p.reload > .3 || p.act || g.mag <= 0) return false;
  g.mag--; p.cool += w.rate; p.reload = 0;
  const rays = (Array.isArray(s.r) ? s.r : []).slice(0, w.pellets).filter(a => Array.isArray(a) && a.slice(0, 3).every(num))
    .map(a => ({ x: a[0], y: a[1], z: a[2], n: Array.isArray(a[3]) && a[3].every(num) ? a[3].slice(0, 3) : null, hit: null }));
  m.events.push({ type: 'shot', id: p.id, gun: p.gun, rays });
  const sum = {};
  for (const [v, part, t] of (Array.isArray(s.h) ? s.h : []).slice(0, w.pellets)) {
    const q = m.players[v];
    if (!q || q.team === p.team || q.hp <= 0 || !['head', 'body', 'legs'].includes(part) || !num(t)) continue;
    const d = Math.hypot(q.x - p.x, q.z - p.z), off = Math.abs(wrap(Math.atan2(p.x - q.x, p.z - q.z) - (num(s.y) ? s.y : p.yaw)));
    if (off > Math.atan2(2.5, d) + .2 || !(hasLineOfSight(p, q) || seen(p, q))) continue;
    const h = (sum[v] ??= { dmg: 0, head: false }); h.dmg += damageFor(p.gun, part, d); h.head ||= part === 'head';
  }
  for (const v in sum) if (applyHit(m, +v, sum[v].dmg, p.id)) m.events.push({ type: 'hit', by: p.id, id: +v, head: sum[v].head, dead: m.players[v].hp <= 0 });
  return true;
}
// Somebody who has just stepped behind a corner was still in sight on the shooter's screen.
const seen = (p, q) => [[1.2, 0], [-1.2, 0], [0, 1.2], [0, -1.2]].some(([a, b]) => isWalkable(q.x + a, q.z + b) && hasLineOfSight(p, { x: q.x + a, z: q.z + b }));

/* ---------- Snapshots: the whole match in a few hundred bytes ---------- */
const PH = ['buy', 'live', 'roundEnd', 'matchEnd'], BO = ['carried', 'dropped', 'planted', 'defused', 'exploded'], GU = Object.keys(WEAPONS), WHY = ['kill', 'bomb', 'defuse', 'time'];
const r2 = v => Math.round(v * 100) / 100, r3 = v => Math.round(v * 1000) / 1000;
export function snapshot(m) {
  const b = m.bomb, l = m.lastRound;
  return {
    h: [PH.indexOf(m.phase), r2(m.clock), m.round, m.score.A, m.score.D, l ? (l.winner === 'A' ? 1 : 2) : 0, l ? WHY.indexOf(l.why) : 0, m.plan.site],
    b: [BO.indexOf(b.state), r2(b.x), r2(b.z), r2(b.timer), b.site],
    p: m.players.map(p => {
      const g = p.guns[p.gun], extra = GU.findIndex(k => k !== 'pistol' && p.guns[k]);
      return [r2(p.x), r2(p.z), r3(p.yaw), r2(p.pitch), Math.ceil(p.hp), Math.ceil(p.armor), GU.indexOf(p.gun), extra, g?.mag ?? 0, g?.reserve ?? 0, p.money, p.kills, p.deaths,
        (p.team === 'D' ? 1 : 0) | (p.bot ? 2 : 0) | (p.hasBomb ? 4 : 0) | (p.act ? 8 : 0), r2(p.moving), r2(p.reload), p.seq || 0, p.face];
    }),
  };
}
export function applySnapshot(m, s) {
  const [ph, clock, round, a, d, win, why, site] = s.h, [bs, bx, bz, timer, bsite] = s.b;
  if (!PH[ph] || !BO[bs] || s.p.length !== 8 || ![clock, round, a, d, bx, bz, timer].every(num)) return false;
  Object.assign(m, { phase: PH[ph], clock, round, score: { A: a, D: d }, lastRound: win ? { winner: win === 1 ? 'A' : 'D', why: WHY[why] } : null, plan: { site: site ? 1 : 0 } });
  Object.assign(m.bomb, { state: BO[bs], x: bx, z: bz, timer, site: bsite === 1 ? 1 : bsite === 0 ? 0 : -1 });
  s.p.forEach((v, i) => {
    if (!v.every(num) || !GU[v[6]]) return;
    const p = m.players[i], [x, z, yaw, pitch, hp, armor, gun, extra, mag, reserve, money, kills, deaths, f, moving, rl, seq, face] = v, had = p.guns;
    p.guns = { pistol: had.pistol || { mag: WEAPONS.pistol.mag, reserve: WEAPONS.pistol.reserve } };
    if (GU[extra]) p.guns[GU[extra]] = had[GU[extra]] || { mag: WEAPONS[GU[extra]].mag, reserve: WEAPONS[GU[extra]].reserve };
    p.guns[GU[gun]] = { mag, reserve };
    const team = f & 1 ? 'D' : 'A';
    Object.assign(p, { x, z, yaw, pitch, hp, armor, gun: GU[gun], money, kills, deaths, team, bot: !!(f & 2), hasBomb: !!(f & 4), act: f & 8 ? p.act || { kind: team === 'A' ? 'plant' : 'defuse', t: 0 } : null, moving, reload: rl, seq, face: faceOr(face, p.face) });
  });
  return true;
}
export const blend = (a, b, k) => ({ x: a.x + (b.x - a.x) * k, z: a.z + (b.z - a.z) * k, yaw: wrap(a.yaw + wrap(b.yaw - a.yaw) * k) });

// Messages counted by the relay: one snapshot sent and received by the others, one input sent and received per friend.
export const relayRate = n => Math.min(12, Math.floor(80 / (n + 2 * (n - 1))));
