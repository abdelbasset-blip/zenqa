// Zenqa — help for people who are new: training, the way to the goal, quick messages. No DOM here.
import { MAP, findPath, isWalkable } from './core.js';
const cell = (c, r) => ({ x: (c + .5) * MAP.CELL, z: (r + .5) * MAP.CELL }), far = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);

/* ---------- Training ---------- */
export const LESSONS = [
  { id: 'look', text: 'جر صبعك في الجهة اليمنى باش تشوف حوالك', mouse: 'اضغط على الصورة وحرّك الـ souris باش تشوف حوالك', hint: 'right' },
  { id: 'walk', text: 'جر صبعك في الجهة اليسرى وامشي مع الأسهم', mouse: 'امشي بـ W A S D مع الأسهم', hint: 'left' },
  { id: 'shoot', text: 'هذا الخصم. حط العلامة عليه واضغط "ضرب"', mouse: 'هذا الخصم. حط العلامة عليه واضغط على الـ souris', hint: 'bFire' },
  { id: 'buy', text: 'في بداية كل round تشري سلاح. اختار واحد', mouse: 'في بداية كل round تشري سلاح. اختار واحد', hint: '' },
  { id: 'plant', text: 'أدّي القنبلة لـ A مع الأسهم، ثم خلّي صبعك على "ازرع"', mouse: 'أدّي القنبلة لـ A مع الأسهم، ثم خلّي E مضغوطة', hint: 'bAct' },
];
export function startTraining(m) {
  m.events.length = 0; m.phase = 'live'; m.clock = 99;
  for (const p of m.players) { p.bot = false; p.hasBomb = false; if (p.id && p.id !== 7) p.hp = 0; } // 7 stays far away so that the round goes on
  Object.assign(m.players[7], cell(14, 2));
  m.bomb.state = 'none';
  return { i: 0, turned: 0, goal: null, foe: 6, over: false };
}
export function lessonDone(m, c) {
  const p = m.players[0];
  switch (LESSONS[c.i]?.id) {
    case 'look': return c.turned > 1.4;
    case 'walk': return far(p, c.goal) < 2.4;
    case 'shoot': return m.players[c.foe].hp <= 0;
    case 'buy': return Object.keys(p.guns).length > 1;
    case 'plant': return m.bomb.state === 'planted';
  }
  return false;
}
export function nextLesson(m, c) {
  const p = m.players[0]; c.i++; c.goal = null;
  switch (LESSONS[c.i]?.id) {
    case 'walk': c.goal = cell(18, 23); break;
    case 'shoot': Object.assign(m.players[c.foe], cell(18, 18), { hp: 100, armor: 0, yaw: Math.PI }); break;
    case 'buy': m.phase = 'buy'; p.money = Math.max(p.money, 3500); break;
    case 'plant': m.phase = 'live'; p.hasBomb = true; m.bomb.state = 'carried'; c.goal = MAP.sites[0].center; break;
    default: c.over = true;
  }
  return LESSONS[c.i];
}

/* ---------- Where to go ---------- */
export function goalFor(m, id) {
  const p = m.players[id], b = m.bomb;
  if (b.state === 'planted' || (b.state === 'dropped' && p.team === 'A')) return { key: 'bomb', x: b.x, z: b.z };
  const s = MAP.sites[p.team === 'A' ? m.plan.site : (id + m.round) % 2];
  return { key: s.letter, ...s.center };
}
// Arrows on the ground, evenly spaced along the walk, only the next few metres.
export function trail(from, to, count = 9, gap = 1.7) {
  const way = findPath(from, to), points = []; let dist = 0, next = 2.2, a = from;
  if (far(from, to) < 3) return { points, dist: far(from, to) };
  for (const b of way.slice(1)) {
    const d = far(a, b);
    while (d > 0 && next <= dist + d && points.length < count) { const k = (next - dist) / d, x = a.x + (b.x - a.x) * k, z = a.z + (b.z - a.z) * k; if (isWalkable(x, z)) points.push({ x, z, a: Math.atan2(a.x - b.x, a.z - b.z) }); next += gap; }
    dist += d; a = b;
  }
  return { points, dist };
}
// A projected point (-1..1, z > 1 means behind) to pixels, kept clear of the buttons and the score.
export function onScreen(v, W, H) {
  const back = v.z > 1, x = back ? -v.x : v.x, y = back ? -1 : v.y, X = (x + 1) / 2 * W, Y = (1 - y) / 2 * H, L = 150, R = W - 230, T = 84, B = H - 96;
  if (!back && X > 0 && X < W && Y > 0 && Y < H) return { x: X, y: Math.max(T, Y), edge: false };
  return { x: back ? (x < 0 ? L : R) : Math.max(L, Math.min(R, X)), y: Math.max(T, Math.min(B, back ? H * .5 : Y)), edge: true };
}

/* ---------- Quick messages: friends read them, bots of the team obey them ---------- */
export const SAY = ['روحو لـ A', 'روحو لـ B', 'عاونوني!', 'راهم هنا!', 'غطّيني', 'مليح!'];
export function speak(m, id, v) {
  const p = m.players[id];
  if (!p || p.hp <= 0 || !Number.isInteger(v) || !SAY[v] || p.mute > 0) return false;
  p.mute = 2; m.events.push({ type: 'say', id, v, x: p.x, z: p.z });
  const bots = m.players.filter(q => q.bot && q.hp > 0 && q.team === p.team);
  if (v < 2) { if (p.team === 'A') m.plan.site = v; for (const q of bots) Object.assign(q.ai, p.team === 'A' ? { key: null, plant: null, spot2: null, via: null, help: null } : { key: null, post: v, hold: null, moved: true, help: null }); }
  if (v === 2) for (const q of bots) if (!q.hasBomb) q.ai.help = { x: p.x, z: p.z, until: m.clock - 9 };
  return true;
}
