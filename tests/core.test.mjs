// Run: node --test tests/core.test.mjs
// core.js = game rules only (no Three.js, no DOM), so it runs in Node.
// A = attackers (plant), D = defenders (defuse).
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  RULES, WEAPONS, MAP,
  createMatch, tick, startAction, stopAction, buy, applyHit,
  damageFor, hasLineOfSight, findPath, assistAim, botReaction, isWalkable,
} from '../core.js';

const live = () => { const m = createMatch({ seed: 1 }); tick(m, RULES.buyTime + 0.01); return m; };
const team = (m, t) => m.players.filter(p => p.team === t);
const killAll = (m, t) => team(m, t).forEach(p => applyHit(m, p.id, 999, null));
const carrier = m => m.players.find(p => p.hasBomb);
const plant = m => {
  const c = carrier(m);
  Object.assign(c, MAP.sites[0].center);
  startAction(m, c.id, 'plant');
  tick(m, RULES.plantTime + 0.01);
  return c;
};

// --- Rounds
test('match starts in buy phase, 4v4, one bomb carrier among attackers', () => {
  const m = createMatch({ seed: 1 });
  assert.equal(m.phase, 'buy');
  assert.equal(team(m, 'A').length, 4);
  assert.equal(team(m, 'D').length, 4);
  assert.deepEqual(m.players.filter(p => p.hasBomb).map(p => p.team), ['A']);
});
test('buy phase becomes live', () => assert.equal(live().phase, 'live'));
test('time out without a plant: defenders win', () => {
  const m = live(); tick(m, RULES.roundTime + 0.01);
  assert.equal(m.lastRound.winner, 'D');
});
test('all defenders down: attackers win', () => {
  const m = live(); killAll(m, 'D');
  assert.equal(m.lastRound.winner, 'A');
});
test('all attackers down before plant: defenders win', () => {
  const m = live(); killAll(m, 'A');
  assert.equal(m.lastRound.winner, 'D');
});
test('a round is scored once only', () => {
  const m = live(); killAll(m, 'D'); tick(m, 0.01); tick(m, 0.01);
  assert.equal(m.score.A + m.score.D, 1);
});
test('match ends at roundsToWin', () => {
  const m = live(); m.score.A = RULES.roundsToWin - 1; killAll(m, 'D');
  assert.equal(m.phase, 'matchEnd');
});

// --- Bomb
test('cannot plant outside a site', () => {
  const m = live(), c = carrier(m);
  Object.assign(c, MAP.spawns.A[0]);
  assert.equal(startAction(m, c.id, 'plant'), false);
});
test('releasing the button cancels the plant', () => {
  const m = live(), c = carrier(m);
  Object.assign(c, MAP.sites[0].center);
  startAction(m, c.id, 'plant'); tick(m, RULES.plantTime / 2);
  stopAction(m, c.id); tick(m, RULES.plantTime);
  assert.equal(m.bomb.state, 'carried');
});
test('bomb goes off: attackers win', () => {
  const m = live(); plant(m); assert.equal(m.bomb.state, 'planted');
  tick(m, RULES.bombTime + 0.01);
  assert.equal(m.lastRound.winner, 'A');
});
test('attackers down after plant: round continues', () => {
  const m = live(); plant(m); killAll(m, 'A');
  assert.equal(m.phase, 'live');
});
test('defuse: defenders win', () => {
  const m = live(); plant(m);
  const d = team(m, 'D')[0]; Object.assign(d, { x: m.bomb.x, z: m.bomb.z });
  startAction(m, d.id, 'defuse'); tick(m, RULES.defuseTime + 0.01);
  assert.equal(m.lastRound.winner, 'D');
});
test('carrier down: bomb drops where he fell', () => {
  const m = live(), c = carrier(m), { x, z } = c;
  applyHit(m, c.id, 999, null);
  assert.deepEqual([m.bomb.state, m.bomb.x, m.bomb.z], ['dropped', x, z]);
});

// --- Shop
test('buying takes the price, and is refused without money or outside buy phase', () => {
  const m = createMatch({ seed: 1 }), p = m.players[0], id = 'rifle';
  p.money = WEAPONS[id].price;
  assert.equal(buy(m, p.id, id), true);
  assert.equal(p.money, 0);
  assert.equal(buy(m, p.id, 'sniper'), false);
  const l = live(); l.players[0].money = 99999;
  assert.equal(buy(l, l.players[0].id, id), false);
});

// --- Damage
test('head > body > legs, and damage drops with distance', () => {
  const d = (part, dist) => damageFor('rifle', part, dist);
  assert.ok(d('head', 5) > d('body', 5) && d('body', 5) > d('legs', 5));
  assert.ok(d('body', 5) > d('body', 60));
});
test('no friendly fire', () => {
  const m = live(), [a, b] = team(m, 'A');
  applyHit(m, b.id, 50, a.id);
  assert.equal(b.hp, 100);
});

// --- Map and bots
test('both sites reachable from both spawns, by walkable cells only', () => {
  for (const t of ['A', 'D']) for (const s of MAP.sites) {
    const path = findPath(MAP.spawns[t][0], s.center);
    assert.ok(path.length > 0);
    assert.ok(path.every(p => isWalkable(p.x, p.z)));
  }
});
test('walls block sight: spawns never see each other', () => {
  for (const a of MAP.spawns.A) for (const d of MAP.spawns.D)
    assert.equal(hasLineOfSight(a, d), false);
});
test('bot reaction is human, and faster on hard', () => {
  assert.ok(botReaction('easy') > botReaction('hard'));
  assert.ok(botReaction('hard') >= 0.2);
});

// --- Touch aim assist
test('aim assist nudges, never snaps, and ignores far-off targets', () => {
  const near = assistAim(0, 0.05, 1 / 60), far = assistAim(0, 0.8, 1 / 60);
  assert.ok(near > 0 && near < 0.05);
  assert.equal(far, 0);
});

// --- Match length
test('a quick match ends at 3 and changes sides after 2 rounds', () => {
  const m = createMatch({ seed: 1, toWin: 3 }), t0 = m.players[0].team;
  for (let i = 0; i < 2; i++) { tick(m, RULES.buyTime + .01); killAll(m, i ? 'A' : 'D'); tick(m, RULES.endTime + .01); }
  assert.notEqual(m.players[0].team, t0);
  tick(m, RULES.buyTime + .01); m.score.A = 2; killAll(m, 'D');
  assert.equal(m.phase, 'matchEnd');
});
test('any other length falls back to the normal one', () => assert.equal(createMatch({ seed: 1, toWin: 99 }).toWin, RULES.roundsToWin));
