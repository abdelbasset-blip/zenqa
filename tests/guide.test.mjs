// Run: node --test tests/guide.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { createMatch, tick, botsThink, applyHit, hasLineOfSight, isWalkable, findPath, startAction, buy, MAP, RULES } from '../core.js';
import { LESSONS, startTraining, lessonDone, nextLesson, goalFor, trail, onScreen, SAY, speak } from '../guide.js';

const live = side => { const m = createMatch({ seed: 3, side }); tick(m, RULES.buyTime + .01); m.events.length = 0; return m; };

// --- Training
test('training goes look, walk, shoot, buy, plant, and each step can be finished', () => {
  const m = createMatch({ seed: 1, difficulty: 'easy', side: 'A' }), c = startTraining(m), p = m.players[0];
  assert.deepEqual(LESSONS.map(l => l.id), ['look', 'walk', 'shoot', 'buy', 'plant']);
  const act = {
    look: () => { c.turned = 2; }, walk: () => { assert.ok(findPath(p, c.goal).length); Object.assign(p, { x: c.goal.x, z: c.goal.z }); },
    shoot: () => { const f = m.players[c.foe]; assert.ok(hasLineOfSight(p, f)); applyHit(m, f.id, 999, 0); assert.equal(m.phase, 'live'); },
    buy: () => assert.ok(buy(m, 0, 'rifle')), plant: () => { assert.ok(findPath(p, c.goal).length); Object.assign(p, { x: c.goal.x, z: c.goal.z }); assert.ok(startAction(m, 0, 'plant')); tick(m, RULES.plantTime + .01); },
  };
  for (const l of LESSONS) { assert.equal(lessonDone(m, c), false, l.id); act[l.id](); assert.equal(lessonDone(m, c), true, l.id); nextLesson(m, c); }
  assert.equal(c.over, true);
});
test('nobody attacks during training', () => {
  const m = createMatch({ seed: 1, side: 'A' }); startTraining(m);
  for (let i = 0; i < 600; i++) { tick(m, .05); botsThink(m, .05); }
  assert.equal(m.players[0].hp, 100);
});

// --- The way
test('attackers are led to the site of the plan, everybody to a planted bomb', () => {
  const m = live('A'), s = MAP.sites[m.plan.site];
  assert.equal(goalFor(m, 0).key, s.letter);
  Object.assign(m.bomb, { state: 'planted', x: 13, z: 23, site: 0 });
  assert.equal(goalFor(m, 0).key, 'bomb'); assert.equal(goalFor(m, 5).key, 'bomb');
});
test('a dropped bomb is shown to attackers and never to defenders', () => {
  const m = live('A'); Object.assign(m.bomb, { state: 'dropped', x: 37, z: 47 });
  assert.equal(goalFor(m, 0).key, 'bomb'); assert.notEqual(goalFor(m, 5).key, 'bomb');
});
test('the trail starts near the player, stays on the street and gives the walking distance', () => {
  const t = trail({ x: 29, z: 55 }, MAP.sites[0].center);
  assert.ok(t.points.length > 3 && t.points.length <= 9 && t.points.every(p => isWalkable(p.x, p.z)));
  assert.ok(Math.hypot(t.points[0].x - 29, t.points[0].z - 55) < 4);
  assert.ok(t.dist >= Math.hypot(29 - 13, 55 - 23));
});
test('no trail once arrived', () => assert.equal(trail({ x: 13, z: 23 }, { x: 13.5, z: 23 }).points.length, 0));
test('a goal behind the player is kept at the edge of the screen', () => {
  const a = onScreen({ x: .2, y: .1, z: 1.4 }, 800, 360), b = onScreen({ x: .2, y: .1, z: .9 }, 800, 360);
  assert.equal(a.edge, true); assert.equal(b.edge, false);
  for (const v of [a, b]) assert.ok(v.x >= 0 && v.x <= 800 && v.y >= 0 && v.y <= 360);
});

// --- Quick messages
test('a message goes out once, then waits, and the dead stay silent', () => {
  const m = live('A');
  assert.equal(speak(m, 0, 3), true); assert.equal(speak(m, 0, 3), false);
  tick(m, 2.1); assert.equal(speak(m, 0, 3), true);
  tick(m, 2.1); m.players[0].hp = 0; assert.equal(speak(m, 0, 3), false);
  assert.equal(speak(m, 1, 99), false); assert.equal(speak(m, 1, '__proto__'), false);
});
test('bots of the same team follow "go to A / B", the others do not', () => {
  for (const [v, s] of [[0, 0], [1, 1]]) { const m = live('A'), before = m.players[5].ai.post; speak(m, 0, v); assert.equal(m.plan.site, s); assert.equal(m.players[5].ai.post, before); }
  const d = live('D'); const plan = d.plan.site; speak(d, 0, 1); assert.equal(d.plan.site, plan); assert.ok(d.players.slice(1, 4).every(p => p.ai.post === 1));
});
test('bots come when a friend asks for help', () => {
  const m = live('D'), p = m.players[0]; Object.assign(p, { x: 35, z: 27 }); m.players.slice(4).forEach(q => { q.hp = 0; }); m.players[4].hp = 100; Object.assign(m.players[4], { bot: false, x: 29, z: 55 });
  speak(m, 0, 2); for (let i = 0; i < 160; i++) botsThink(m, .05);
  assert.ok(m.players.slice(1, 4).some(q => Math.hypot(q.x - p.x, q.z - p.z) < 5)); assert.equal(SAY.length, 6);
});
