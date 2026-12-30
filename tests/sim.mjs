// Bots only, no human: node tests/sim.mjs — checks that matches finish and are balanced.
import { useMap, createMatch, tick, botsThink, isWalkable, MAP } from '../core.js';
useMap(+process.argv[3] || 0);
{
  const { level, boxH, COLS, ROWS } = MAP;
  for (let r = 0; r < ROWS; r++) console.log([...Array(COLS)].map((_, c) => { const i = r * COLS + c; return level[i] < 0 ? '#' : boxH[i] ? 'x' : level[i]; }).join(''));
}
for (const difficulty of ['easy', 'normal', 'hard']) {
  const why = {}, win = { A: 0, D: 0 }; let rounds = 0, T = 0, plants = 0, bad = 0, stuck = 0, ms = 0;
  for (let s = 1; s <= (+process.argv[2] || 25); s++) {
    const m = createMatch({ seed: s * 7919, difficulty, map: +process.argv[3] || 0 });
    m.players[0].bot = true;
    let t = 0; const t0 = performance.now();
    while (m.phase !== 'matchEnd' && t < 2000) {
      tick(m, 1 / 30); botsThink(m, 1 / 30); t += 1 / 30;
      for (const e of m.events) { if (e.type === 'roundEnd') { rounds++; win[e.winner]++; why[e.why] = (why[e.why] || 0) + 1; } if (e.type === 'planted') plants++; }
      m.events.length = 0;
      for (const p of m.players) if (!isWalkable(p.x, p.z)) bad++;
    }
    if (m.phase !== 'matchEnd') stuck++;
    T += t; ms += performance.now() - t0;
  }
  console.log(difficulty, { rounds, avg: (T / rounds).toFixed(1), win, why, plants, bad, stuck, usPerStep: (ms * 1000 / (T * 30)).toFixed(0) });
}
