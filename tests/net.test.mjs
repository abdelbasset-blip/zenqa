// Run: node --test tests/net.test.mjs
// net.js = room rules only (no Supabase, no WebRTC, no DOM). One phone (the host) runs the match;
// the others send their input and draw the snapshots they receive.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createMatch, tick, RULES, nameOf } from '../core.js';
import { makeCode, cleanCode, inviteLink, codeFromUrl, createRoom, join, leave, setReady, setFace, cleanRoom, canStart, startMatch,
  applyInput, applyShot, snapshot, applySnapshot, nextHost, blend, relayRate } from '../net.js';

const roomOf = n => { const r = createRoom('p0', 'Host'); for (let i = 1; i < n; i++) join(r, 'p' + i, 'P' + i); return r; };
const started = n => { const r = roomOf(n); for (const p of r.people) setReady(r, p.id, true); return { r, m: startMatch(r, { seed: 1, difficulty: 'normal' }) }; };
const slot = (r, id) => r.people.find(p => p.id === id).slot;

// --- Code and link
test('a code has 5 easy characters, no 0 O 1 I L', () => {
  for (let i = 0; i < 300; i++) assert.match(makeCode(), /^[A-HJKMNP-Z2-9]{5}$/);
});
test('a typed code is forgiving about case and spaces', () => assert.equal(cleanCode(' ab c2k '), 'ABC2K'));
test('the invite link carries the code', () => assert.equal(codeFromUrl(inviteLink('https://x.io/zenqa/', 'ABC2K')), 'ABC2K'));
test('a link without a valid code gives nothing', () => assert.equal(codeFromUrl('https://x.io/zenqa/?s=%3Cb%3E'), null));

// --- Room
test('teams stay balanced as friends join', () => {
  const r = roomOf(5), a = r.people.filter(p => p.team === 'A').length;
  assert.ok(Math.abs(a - (5 - a)) <= 1);
});
test('a ninth player is refused', () => { const r = roomOf(8); assert.equal(join(r, 'p8', 'late'), false); });
test('names are cut to 12 characters', () => { const r = roomOf(1); join(r, 'x', 'a'.repeat(50)); assert.equal(r.people[1].name.length, 12); });
test('starts with 2 people or more, all ready', () => {
  const r = roomOf(2); assert.equal(canStart(r), false);
  setReady(r, 'p0', true); assert.equal(canStart(r), false);
  setReady(r, 'p1', true); assert.equal(canStart(r), true);
});
test('bots fill the empty places, up to 4v4', () => {
  const { m } = started(3);
  assert.equal(m.players.length, 8);
  assert.equal(m.players.filter(p => !p.bot).length, 3);
});
test('a bot takes over when a friend leaves', () => {
  const { r, m } = started(3), s = slot(r, 'p1');
  leave(r, 'p1', m);
  assert.equal(m.players[s].bot, true);
});

// --- Input: the host checks everything
const live = n => { const x = started(n); tick(x.m, RULES.buyTime + .01); return x; };
test('a player can only move his own character', () => {
  const { r, m } = live(2), h = m.players[slot(r, 'p0')], x = h.x;
  applyInput(r, m, 'p1', { slot: slot(r, 'p0'), x: x + 1, z: h.z, yaw: 0, pitch: 0 }, .1);
  assert.equal(h.x, x);
});
test('a jump across the map is refused', () => {
  const { r, m } = live(2), p = m.players[slot(r, 'p1')], { x, z } = p;
  applyInput(r, m, 'p1', { x: x + 30, z, yaw: 0, pitch: 0 }, .1);
  assert.ok(Math.hypot(p.x - x, p.z - z) < 2);
});
test('broken input changes nothing', () => {
  const { r, m } = live(2), p = m.players[slot(r, 'p1')], { x, yaw } = p;
  applyInput(r, m, 'p1', { x: NaN, z: 'a', yaw: Infinity }, .1);
  assert.deepEqual([p.x, p.yaw], [x, yaw]);
});

// --- Shots
const duel = () => { const x = live(2), a = x.m.players[slot(x.r, 'p1')], b = x.m.players[slot(x.r, 'p0')]; Object.assign(b, { x: 38, z: 38 }); Object.assign(a, { x: 38, z: 46, yaw: 0 }); return { ...x, a, b }; };
const shot = (n, o) => ({ n, g: 'pistol', y: 0, r: [[38, 1, 38, null]], h: [[0, 'body', 8]], ...o });
test('a fair shot hurts, and the same shot sent twice counts once', () => {
  const { r, m, b } = duel(); assert.equal(applyShot(r, m, 'p1', shot(1, { h: [[b.id, 'body', 8]] })), true);
  const hp = b.hp; assert.ok(hp < 100); applyShot(r, m, 'p1', shot(1, { h: [[b.id, 'body', 8]] })); assert.equal(b.hp, hp);
});
test('no hit when aiming away, through walls, with another gun, or too fast', () => {
  let d = duel(); applyShot(d.r, d.m, 'p1', shot(1, { y: 3, h: [[d.b.id, 'head', 8]] })); assert.equal(d.b.hp, 100);
  d = duel(); Object.assign(d.b, { x: 29, z: 5 }); applyShot(d.r, d.m, 'p1', shot(1, { h: [[d.b.id, 'head', 8]] })); assert.equal(d.b.hp, 100);
  d = duel(); assert.equal(applyShot(d.r, d.m, 'p1', shot(1, { g: 'sniper' })), false);
  d = duel(); for (let n = 1; n < 9; n++) applyShot(d.r, d.m, 'p1', shot(n)); assert.ok(d.a.guns.pistol.mag >= 11);
});
test('a friend who arrives during the match takes the place of a bot', () => {
  const { r, m } = started(2); assert.equal(join(r, 'late', 'Late', m), true);
  assert.equal(m.players[slot(r, 'late')].bot, false); assert.equal(m.players.filter(p => !p.bot).length, 3);
});

// --- Snapshots
test('a snapshot restores what the others see, and is small', () => {
  const { r, m } = live(4), s = snapshot(m), copy = createMatch({ seed: 9 });
  m.score.A = 2; applySnapshot(copy, JSON.parse(JSON.stringify(snapshot(m))));
  assert.equal(copy.score.A, 2);
  copy.players.forEach((p, i) => assert.ok(Math.abs(p.x - m.players[i].x) < .02 && p.hp === Math.ceil(m.players[i].hp)));
  assert.ok(JSON.stringify(s).length < 1200);
});
test('movement between two snapshots is smooth, and yaw takes the short way', () => {
  assert.equal(blend({ x: 0, z: 0, yaw: 0 }, { x: 2, z: 0, yaw: 0 }, .5).x, 1);
  assert.ok(Math.abs(Math.abs(blend({ x: 0, z: 0, yaw: 3.1 }, { x: 0, z: 0, yaw: -3.1 }, .5).yaw) - Math.PI) < .01);
});

// --- Host leaves, relay budget
test('when the host leaves, the earliest friend takes over, the same one for everybody', () => {
  const r = roomOf(3); leave(r, 'p0'); assert.equal(nextHost(r), 'p1');
});
test('the relay stays under 80 messages per second for any room size', () => {
  for (let n = 2; n <= 8; n++) { const hz = relayRate(n); assert.ok(hz * n + 2 * hz * (n - 1) <= 80 && hz >= 3, n + ' players'); }
});

// --- Characters
test('a player gets the character he chose, bots share the ones that are left', () => {
  const m = createMatch({ seed: 1, faces: { 0: 5 } });
  assert.equal(m.players[0].face, 5);
  assert.deepEqual(m.players.map(p => p.face).sort(), [0, 1, 2, 3, 4, 5, 6, 7]);
  for (const p of m.players) if (p.bot) assert.equal(p.name, nameOf(p.face));
});
test('two friends may choose the same character, no bot has it', () => {
  const m = createMatch({ seed: 1, humans: { 0: 'a', 4: 'b' }, faces: { 0: 3, 4: 3 } });
  assert.deepEqual([m.players[0].face, m.players[4].face], [3, 3]); assert.ok(m.players.every(p => !p.bot || p.face !== 3));
});
test('a wrong character number is ignored', () => {
  for (const f of [99, -1, 1.5, 'x', '__proto__', null]) { const r = createRoom('p0', 'H', f); assert.ok(r.people[0].face >= 0 && r.people[0].face < 8); setFace(r, 'p0', 4); setFace(r, 'p0', f); assert.equal(r.people[0].face, 4); }
  assert.equal(cleanRoom({ host: 'a', people: [{ id: 'a', name: 'x', face: 42 }] }).people[0].face, 0);
});
test('the choice follows the friend into the match, also when he arrives late, and into snapshots', () => {
  const r = createRoom('p0', 'H', 2); join(r, 'p1', 'F', null, 6); for (const p of r.people) setReady(r, p.id, true);
  const m = startMatch(r, { seed: 1, difficulty: 'easy' }); assert.equal(m.players[slot(r, 'p1')].face, 6);
  setFace(r, 'p1', 1); assert.equal(r.people[1].face, 6);
  join(r, 'p2', 'L', m, 7); assert.equal(m.players[slot(r, 'p2')].face, 7);
  const c = createMatch({ seed: 9 }); applySnapshot(c, JSON.parse(JSON.stringify(snapshot(m)))); assert.deepEqual(c.players.map(p => p.face), m.players.map(p => p.face));
});
