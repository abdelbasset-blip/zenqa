// Run: node --test tests/maps.test.mjs — every map must obey the same rules.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createMatch, tick, startAction, findPath, hasLineOfSight, isWalkable, siteAt, floorY, useMap, MAPS, MAP, RULES } from '../core.js';
import { createRoom, cleanRoom } from '../net.js';

const len = p => p.reduce((s, q, i) => i ? s + Math.hypot(q.x - p[i - 1].x, q.z - p[i - 1].z) : 0, 0);
test('there are two maps with their own names', () => { assert.equal(MAPS.length, 2); assert.equal(new Set(MAPS.map(m => m.name)).size, 2); });
MAPS.forEach((def, n) => {
  test(`${n}: places to start, to plant and to wait are on the street and joined together`, () => {
    useMap(n);
    const all = [...MAP.spawns.A, ...MAP.spawns.D, ...MAP.sites.flatMap(s => [s.center, ...s.doors, ...s.via])];
    for (const p of all) { assert.ok(isWalkable(p.x, p.z), JSON.stringify(p)); assert.ok(findPath(MAP.spawns.A[0], p).length, JSON.stringify(p)); assert.ok(findPath(p, MAP.spawns.D[0]).length); }
    MAP.sites.forEach((s, i) => assert.equal(siteAt(s.center.x, s.center.z), i));
  });
  test(`${n}: teams do not see each other at the start`, () => { useMap(n); for (const a of MAP.spawns.A) for (const d of MAP.spawns.D) assert.equal(hasLineOfSight(a, d), false); });
  test(`${n}: defenders reach each site before attackers`, () => { useMap(n); for (const s of MAP.sites) assert.ok(len(findPath(MAP.spawns.D[0], s.center)) + 6 < len(findPath(MAP.spawns.A[0], s.center))); });
  test(`${n}: a bomb can be planted on both sites`, () => {
    for (const i of [0, 1]) { const m = createMatch({ seed: 1, map: n }); assert.equal(m.map, n); tick(m, RULES.buyTime + .01); const c = m.players.find(p => p.hasBomb); Object.assign(c, MAP.sites[i].center); assert.ok(startAction(m, c.id, 'plant')); tick(m, RULES.plantTime + .01); assert.equal(m.bomb.site, i); }
  });
});
test('changing map and coming back gives the first one again', () => { useMap(0); const a = [...MAP.level], h = [...MAP.boxH]; useMap(1); assert.notDeepEqual([...MAP.level], a); useMap(0); assert.deepEqual([...MAP.level], a); assert.deepEqual([...MAP.boxH], h); });
test('an unknown map becomes the first one, in a match and in a room', () => {
  for (const v of [7, -1, 'x', '__proto__', null]) { assert.equal(createMatch({ seed: 1, map: v }).map, 0); assert.equal(cleanRoom({ ...createRoom('a', 'x'), map: v }).map, 0); }
  assert.equal(cleanRoom({ ...createRoom('a', 'x'), map: 1 }).map, 1);
});
