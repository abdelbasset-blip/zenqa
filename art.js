// Zenqa — drawings: the eight faces and the paintings on the walls. Everything is drawn here with canvas,
// all characters and pictures are this game's own.
const INK = '#2b1c22';

// One per place in the match (same order as the names in core.js: a fruit, a spice or a flower each).
// Portraits are drawn around the middle of the face: eyes at y 6, chin at y 80. front, back: hair outlines.
export const CAST = [
  { name: 'فلفل', hair: '#b8202a', hi: '#ff7a5c', eye: '#d08a10', skin: '#d9a078', cut: 'choppy', stalk: true,
    front: 'M-72 6 L-78 -34 L-94 -42 L-74 -66 L-80 -96 L-46 -98 L-34 -124 L-6 -106 L26 -128 L38 -102 L72 -100 L68 -72 L92 -50 L74 -34 L70 8 L58 -30 L46 -4 L34 -42 L12 0 L2 -44 L-22 -6 L-30 -44 L-52 -2 L-56 -30Z', lines: ['M-34 -100 L-30 -70', 'M22 -100 L30 -70', 'M52 -84 L54 -56'] },
  { name: 'قرنفل', hair: '#a8286a', hi: '#f07ab0', eye: '#7a3aa0', skin: '#e6b48e', cut: 'tail', lash: true,
    back: 'M30 -92 Q104 -150 122 -60 Q128 20 96 96 Q92 30 62 -30Z', front: 'M-70 20 Q-84 -40 -56 -82 Q-20 -116 26 -108 Q74 -96 72 -20 L66 22 L58 -24 L44 -50 Q10 -30 -18 -44 L-40 -28 L-46 -48 L-58 -16Z', lines: ['M-40 -84 Q10 -104 50 -74', 'M-50 -62 Q0 -84 58 -48'] },
  { name: 'زيتون', hair: '#3c4420', hi: '#7f8f45', eye: '#6b7d24', skin: '#a96f45', cut: 'buzz', beard: true, brow: 6.5,
    front: 'M-66 -22 L-70 -62 Q-56 -108 0 -108 Q56 -108 70 -62 L66 -22 L58 -54 Q30 -68 0 -66 Q-30 -68 -58 -54Z', lines: [] },
  { name: 'تمرة', hair: '#4a2814', hi: '#a5683a', eye: '#8a5520', skin: '#bd8252', cut: 'curl',
    front: 'M-66 -10 Q-90 -26 -76 -50 Q-98 -72 -68 -88 Q-68 -118 -36 -108 Q-18 -132 8 -114 Q36 -130 50 -104 Q82 -104 76 -74 Q98 -54 76 -36 Q86 -14 66 -8 L58 -40 Q46 -52 34 -40 Q20 -56 4 -42 Q-12 -58 -26 -42 Q-42 -54 -56 -38Z', lines: ['M-46 -92 q12 8 4 22', 'M-8 -102 q14 8 4 24', 'M36 -96 q12 10 2 22'] },
  { name: 'ياسمين', hair: '#efe3c4', hi: '#ffffff', eye: '#1c8f86', skin: '#efc6a2', cut: 'long', lash: true, browc: '#a8925e', flower: true,
    back: 'M-74 -40 Q-96 60 -78 150 L78 150 Q96 60 74 -40Z', front: 'M-74 60 Q-90 -30 -66 -72 Q-30 -118 20 -108 Q78 -96 78 -10 L74 62 L60 20 L56 -28 L30 -56 Q0 -6 -34 -2 L-22 -34 L-54 -4 L-60 24Z', lines: ['M-10 -106 Q10 -80 30 -56', 'M-40 -92 Q-52 -60 -54 -4'] },
  { name: 'نعناع', hair: '#157a62', hi: '#5fe0b4', eye: '#147058', skin: '#c98d5e', cut: 'swept', glasses: true,
    front: 'M-66 -18 L-72 -54 L-60 -88 L-34 -112 L-10 -108 L10 -130 L30 -112 L66 -112 L62 -90 L84 -70 L70 -52 L66 -14 L58 -48 Q30 -66 -10 -56 L-40 -36 L-58 -50Z', lines: ['M-30 -106 Q10 -96 40 -62', 'M8 -112 Q40 -98 60 -66'] },
  { name: 'رمانة', hair: '#5c1030', hi: '#d8527a', eye: '#c21f48', skin: '#b97c50', cut: 'asym', lash: true, mole: true,
    back: 'M-76 -30 Q-88 40 -66 70 L66 70 Q88 40 76 -30Z', front: 'M-70 66 Q-92 -20 -62 -76 Q-20 -120 34 -104 Q84 -84 78 0 L72 68 L56 40 L58 -10 L40 -40 L36 -4 L14 -40 Q-10 10 -14 46 Q-40 30 -52 34Z', lines: ['M20 -104 Q-20 -60 -30 34', 'M30 -104 Q24 -70 14 -40'] },
  { name: 'لوزة', hair: '#a8733a', hi: '#edc78a', eye: '#5a7d8c', skin: '#e2ae84', cut: 'wave', lash: true,
    back: 'M-70 -30 Q-104 20 -82 60 Q-100 90 -74 116 L-40 80 L40 80 L74 116 Q100 90 82 60 Q104 20 70 -30Z', front: 'M-68 40 Q-96 -10 -72 -58 Q-44 -116 14 -108 Q76 -102 78 -36 Q92 4 68 42 L62 -4 Q48 -38 16 -62 Q-14 -26 -56 -14Z', lines: ['M14 -106 Q18 -80 16 -62', 'M-50 -80 Q-66 -50 -58 -16', 'M52 -84 Q66 -56 66 -20'] },
];
export const FACE = { w: 288, h: 200 };

const dot = (g, x, y, rx, ry = rx, c) => { g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); if (c) { g.fillStyle = c; g.fill(); } };
const line = (g, w, c, ...pts) => { g.lineWidth = w; g.strokeStyle = c; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(...pts[0]); for (const p of pts.slice(1)) p.length === 4 ? g.quadraticCurveTo(...p) : g.lineTo(...p); g.stroke(); };
const ink = (g, d, w, c = INK) => { g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.strokeStyle = c; g.stroke(new Path2D(d)); };
const shape = (g, c, d, w = 5) => { g.fillStyle = c; g.fill(new Path2D(d)); if (w) ink(g, d, w); };

// Eyes, brows, nose and mouth. mood: 0 calm, 1 blink, 2 fighting, 3 knocked out
function features(g, c, mood) {
  for (const s of [-1, 1]) {
    g.save(); g.translate(s * 30, 6); g.scale(s, 1);
    if (mood === 3) { ink(g, 'M-13 -10 L13 10 M13 -10 L-13 10', 5.5); }
    else if (mood === 1) ink(g, 'M-20 3 Q2 14 25 0', 5);
    else {
      const top = mood === 2 ? -10 : -13, eye = `M-19 3 Q-10 ${top} 8 ${top} Q20 ${top + 2} 23 -5 Q17 13 0 13 Q-14 12 -19 3Z`;
      g.fillStyle = '#fff'; g.fill(new Path2D(eye)); g.save(); g.clip(new Path2D(eye));
      dot(g, 1, 0, 10, 14, c.eye); dot(g, 1, 1, 4.5, 7, INK); g.fillStyle = '#0005'; g.fillRect(-22, -16, 48, 9); dot(g, -3 * s, -5, 3.6, 3.6, '#fff'); g.restore();
      ink(g, `M-20 4 Q-10 ${top - 1} 8 ${top - 1} Q20 ${top + 1} 27 -9`, c.lash ? 6.5 : 5.5); ink(g, 'M-8 14 Q6 16 17 8', 2.5); if (c.lash) ink(g, 'M24 -7 L33 -14', 3.5);
    }
    ink(g, mood === 2 ? 'M-20 -12 Q2 -24 26 -31' : mood === 3 ? 'M-20 -26 Q2 -30 26 -20' : 'M-20 -20 Q2 -31 26 -26', c.brow || 5, c.browc || c.hair);
    if (c.glasses) { shape(g, '#c8f4ff2e', 'M-25 -10 h50 l-5 30 h-40Z', 3.6); }
    g.restore();
  }
  if (c.glasses) ink(g, 'M-6 -6 L6 -6', 3.6);
  ink(g, 'M3 22 L-3 34 L3 36', 3, '#7a3a30'); if (mood === 2) ink(g, 'M-4 -14 L-2 -6 M4 -14 L2 -6', 2.5, '#7a3a30');
  if (mood === 2) { shape(g, '#7a1a26', 'M-15 48 Q0 44 17 47 Q14 62 1 62 Q-11 62 -15 48Z', 3.4); g.fillStyle = '#fff'; g.fillRect(-10, 48.5, 21, 4); }
  else if (mood === 3) ink(g, 'M-13 56 Q-6 49 0 55 Q8 60 15 53', 3.6); else ink(g, 'M-13 53 Q2 58 16 50', 3.6);
  if (c.mole) dot(g, 30, 42, 3, 3, INK);
  if (c.beard) { g.fillStyle = '#2a2a1866'; g.fill(new Path2D('M-54 26 Q-44 34 -26 38 Q0 32 26 38 Q44 34 54 26 Q48 52 30 64 Q14 79 0 80 Q-14 79 -30 64 Q-48 52 -54 26Z M-15 46 Q0 41 17 45 L18 60 Q1 66 -15 60Z'), 'evenodd'); }
}
// The same features stretched over the front of the head in the game.
export function drawFace(g, c, mood = 0) { g.save(); g.translate(FACE.w / 2, 92); g.scale(1.95, 1.6); features(g, c, mood); g.restore(); }

// Head and shoulders in a 256 x 256 square.
export function drawPortrait(g, c, mood = 0, coat = '#1f7a8c') {
  g.save(); g.translate(128, 136); g.scale(.86, .86);
  if (c.back) shape(g, c.hair, c.back);
  shape(g, coat, 'M-124 144 Q-100 96 -40 84 L40 84 Q100 96 124 144Z'); shape(g, c.skin, 'M-22 50 L-24 92 L0 112 L24 92 L22 50Z'); shape(g, '#0003', 'M-22 56 Q0 86 22 56 L22 72 Q0 92 -22 72Z', 0);
  for (const s of [-1, 1]) { g.save(); g.scale(s, 1); shape(g, '#fff4e0', 'M46 82 L22 78 L0 114 L14 134Z'); shape(g, c.skin, 'M60 -8 Q78 -18 74 8 Q70 28 57 26Z', 4); g.restore(); }
  const head = 'M-62 -40 Q-64 20 -50 42 Q-30 68 0 80 Q30 68 50 42 Q64 20 62 -40 Q40 -86 0 -86 Q-40 -86 -62 -40Z';
  shape(g, c.skin, head); g.save(); g.clip(new Path2D(head)); shape(g, '#a8483a38', 'M70 -90 L30 -60 Q44 10 12 84 L80 90Z', 0); shape(g, '#a8483a38', 'M-70 -70 L70 -70 L70 -22 Q0 -34 -70 -18Z', 0); g.restore();
  features(g, c, mood);
  shape(g, c.hair, c.front); g.save(); g.clip(new Path2D(c.front)); ink(g, 'M-52 -62 Q0 -92 50 -60', c.cut === 'buzz' ? 5 : 9, c.hi); g.restore(); for (const d of c.lines) ink(g, d, 2.6);
  if (c.stalk) shape(g, '#4f9a3a', 'M30 -112 Q34 -132 56 -134 L60 -124 Q46 -122 44 -106Z', 4);
  if (c.cut === 'tail') shape(g, '#ffc145', 'M36 -98 L58 -108 L66 -88 L46 -78Z', 4);
  if (c.flower) { for (let i = 0; i < 5; i++) { g.save(); g.translate(58, -62); g.rotate(i * 1.257); shape(g, '#fff', 'M0 -4 Q10 -12 18 0 Q10 12 0 4Z', 2.5); g.restore(); } dot(g, 58, -62, 5, 5, '#ffc145'); }
  g.restore();
}

/* ---------- Paintings, 640 x 380 ---------- */
const text = (g, s, x, y, size, c, edge = INK, w = 14) => { g.font = `400 ${size}px Lalezar, Tajawal, sans-serif`; g.textAlign = 'center'; g.lineJoin = 'round'; g.lineWidth = w; g.strokeStyle = edge; g.strokeText(s, x, y); g.fillStyle = c; g.fillText(s, x, y); };
const who = (g, i, x, y, k, mood, coat) => { g.save(); g.translate(x, y); g.scale(k, k); drawPortrait(g, CAST[i], mood, coat); g.restore(); };
const sea = (g, y, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(0, y); for (let x = 0; x <= 640; x += 40) g.quadraticCurveTo(x + 20, y + (x / 40 % 2 ? 16 : -16), x + 40, y); g.lineTo(640, 380); g.lineTo(0, 380); g.fill(); };
const jasmine = (g, x, y, r) => { for (let i = 0; i < 5; i++) { const a = i * 1.257 + x; g.save(); g.translate(x, y); g.rotate(a); dot(g, r * .62, 0, r * .5, r * .27, '#fffdf4'); g.restore(); } dot(g, x, y, r * .2, r * .2, '#ffc145'); };
export const MURALS = [
  g => { g.fillStyle = '#ffc145'; g.fillRect(0, 0, 640, 380); g.fillStyle = '#e5482d'; for (let i = 0; i < 12; i++) { g.beginPath(); g.moveTo(320, 400); g.arc(320, 400, 640, i * .27 - 3.2, i * .27 - 3.07); g.fill(); } text(g, 'زنقة', 330, 250, 230, '#fff8e8', '#07323c', 34); sea(g, 330, '#1f7a8c'); },
  g => { // a desert fox with a pair of headphones
    g.fillStyle = '#f08a4b'; g.fillRect(0, 0, 640, 380); dot(g, 320, 190, 172, 172, '#ffe2b0');
    for (const s of [-1, 1]) { g.save(); g.translate(320, 0); g.scale(s, 1); g.fillStyle = '#e8b777'; g.beginPath(); g.moveTo(34, 176); g.quadraticCurveTo(70, 20, 176, 14); g.quadraticCurveTo(178, 130, 104, 214); g.fill(); g.lineWidth = 7; g.strokeStyle = INK; g.stroke(); g.fillStyle = '#f6c9bd'; g.beginPath(); g.moveTo(66, 160); g.quadraticCurveTo(92, 60, 152, 42); g.quadraticCurveTo(150, 124, 104, 182); g.fill(); g.restore(); }
    g.beginPath(); g.moveTo(206, 206); g.quadraticCurveTo(320, 100, 434, 206); g.quadraticCurveTo(410, 300, 320, 344); g.quadraticCurveTo(230, 300, 206, 206); g.fillStyle = '#e8b777'; g.fill(); g.lineWidth = 7; g.strokeStyle = INK; g.stroke();
    for (const s of [-1, 1]) { dot(g, 320 + s * 52, 268, 54, 40, '#fff4e0'); dot(g, 320 + s * 56, 222, 17, 22, INK); dot(g, 320 + s * 56 - 5, 214, 6, 7, '#fff'); dot(g, 320 + s * 122, 214, 24, 36, '#1f7a8c'); } dot(g, 320, 298, 17, 12, INK); line(g, 6, INK, [300, 316], [310, 326, 320, 312], [330, 326, 340, 316]); line(g, 15, '#07323c', [202, 186], [320, 60, 438, 186]); },
  g => { g.fillStyle = '#1f7a8c'; g.fillRect(0, 0, 640, 380); for (let i = 0; i < 26; i++) jasmine(g, (i * 97) % 640, (i * 151) % 380, 24 + (i * 7) % 16); who(g, 4, 300, 30, 1.38, 0, '#e5482d'); text(g, 'ياسمين', 160, 300, 108, '#fff8e8', '#07323c'); },
  g => { const l = g.createLinearGradient(0, 0, 0, 260); l.addColorStop(0, '#e5482d'); l.addColorStop(1, '#ffc97a'); g.fillStyle = l; g.fillRect(0, 0, 640, 380); dot(g, 430, 200, 74, 74, '#fff0c4'); sea(g, 236, '#1b6b80');
    g.fillStyle = '#fff8e8'; g.beginPath(); g.moveTo(238, 40); g.quadraticCurveTo(330, 120, 236, 222); g.fill(); g.beginPath(); g.moveTo(222, 66); g.quadraticCurveTo(150, 150, 128, 222); g.lineTo(222, 222); g.fillStyle = '#ffc145'; g.fill(); line(g, 9, INK, [230, 30], [230, 250]); g.beginPath(); g.moveTo(96, 240); g.quadraticCurveTo(226, 268, 356, 236); g.quadraticCurveTo(330, 306, 230, 306); g.quadraticCurveTo(130, 306, 96, 240); g.fillStyle = '#b3203c'; g.fill(); g.lineWidth = 7; g.strokeStyle = INK; g.stroke(); sea(g, 296, '#124f60'); text(g, 'المرسى', 480, 356, 84, '#fff8e8', '#07323c'); },
  g => { g.fillStyle = '#7d1430'; g.fillRect(0, 0, 640, 380); g.fillStyle = '#2fa884'; g.beginPath(); g.moveTo(0, 0); g.lineTo(380, 0); g.lineTo(260, 380); g.lineTo(0, 380); g.fill(); g.fillStyle = '#ffc145'; g.beginPath(); for (const p of [[372, 0], [300, 170], [350, 170], [250, 380], [270, 380], [392, 146], [338, 146], [396, 0]]) g.lineTo(...p); g.fill(); who(g, 5, 8, 78, 1.22, 2, '#07323c'); who(g, 6, 326, 78, 1.22, 2, '#2a2422'); },
  g => { // tiles, with a cat asleep on them
    g.fillStyle = '#fff4e0'; g.fillRect(0, 0, 640, 380); for (let y = 0; y < 4; y++) for (let x = 0; x < 6; x++) { g.save(); g.translate(x * 110 + 45, y * 110 + 25); for (const [r, c] of [[48, ['#1f7a8c', '#e5482d'][(x + y) % 2]], [31, '#fff4e0'], [20, '#ffc145']]) for (const a of [0, .785]) { g.save(); g.rotate(a); g.fillStyle = c; g.fillRect(-r * .72, -r * .72, r * 1.44, r * 1.44); g.restore(); } g.restore(); }
    dot(g, 330, 262, 176, 82, '#2a2422'); dot(g, 196, 226, 64, 56, '#2a2422'); for (const s of [-1, 1]) { g.beginPath(); g.moveTo(196 + s * 14, 184); g.lineTo(196 + s * 56, 146); g.lineTo(196 + s * 58, 214); g.fill(); line(g, 6, '#ffc145', [196 + s * 14, 226], [196 + s * 26, 238, 196 + s * 40, 226]); } dot(g, 196, 246, 7, 5, '#f6a0a0'); line(g, 34, '#2a2422', [470, 290], [600, 330, 560, 210]); text(g, 'سسست…', 470, 160, 72, '#07323c', '#fff8e8'); },
  g => { g.fillStyle = '#fff4e0'; g.fillRect(0, 0, 640, 380); for (let i = 0; i < 30; i++) { const x = (i * 131) % 640, y = (i * 83) % 380; dot(g, x, y, 25, 25, '#f08a1d'); dot(g, x - 8, y - 8, 7, 5, '#ffc97a'); g.save(); g.translate(x + 9, y - 25); g.rotate(-.5); dot(g, 9, 0, 17, 8, '#3f7d3a'); g.restore(); } text(g, 'حومتنا', 320, 254, 190, '#1f7a8c', '#fff8e8', 36); },
  g => { g.fillStyle = '#07323c'; g.fillRect(0, 0, 640, 380); g.fillStyle = '#e5482d'; g.beginPath(); for (let i = 0; i < 28; i++) { const a = i * Math.PI / 14, r = i % 2 ? 190 : 330; g.lineTo(230 + Math.cos(a) * r, 190 + Math.sin(a) * r * .8); } g.fill(); who(g, 0, 40, 28, 1.42, 2, '#ffc145'); text(g, 'هيا!', 510, 250, 150, '#ffc145', '#fff8e8', 20); },
  g => { // a stork on her nest above the roofs
    const l = g.createLinearGradient(0, 0, 0, 380); l.addColorStop(0, '#2f86b8'); l.addColorStop(1, '#ffe2b0'); g.fillStyle = l; g.fillRect(0, 0, 640, 380); for (let i = 0; i < 9; i++) { g.fillStyle = ['#fffaf0', '#f7dfba', '#fdeccb'][i % 3]; const h = 60 + (i * 47) % 70; g.fillRect(i * 74 - 10, 380 - h, 78, h); g.fillStyle = '#1c6f8f'; g.fillRect(i * 74 + 20, 400 - h, 18, 26); }
    for (let i = 0; i < 9; i++) line(g, 9, '#7a5327', [226 + i * 5, 268 + i % 3 * 9], [420 - i * 6, 262 + (i * 5) % 26]); line(g, 8, '#e5482d', [310, 200], [306, 262]); line(g, 8, '#e5482d', [340, 200], [346, 262]); dot(g, 330, 160, 78, 46, '#fff'); g.fillStyle = '#2a2422'; g.beginPath(); g.moveTo(330, 140); g.quadraticCurveTo(440, 130, 464, 192); g.quadraticCurveTo(390, 204, 330, 180); g.fill(); line(g, 26, '#fff', [272, 146], [226, 120, 244, 72]); dot(g, 242, 62, 25, 21, '#fff'); g.fillStyle = '#e5482d'; g.beginPath(); g.moveTo(226, 52); g.lineTo(130, 78); g.lineTo(228, 74); g.fill(); dot(g, 240, 58, 5, 5, INK); },
];
// Paint edges: worn away in small spots so that the picture belongs to the wall.
export function paintMural(g, i) {
  g.clearRect(0, 0, 640, 380); MURALS[i](g); g.save(); g.globalCompositeOperation = 'destination-out';
  let s = i * 977 + 3; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let k = 0; k < 260; k++) { const side = k % 4, t = rnd(); dot(g, side < 2 ? t * 640 : side === 2 ? 0 : 640, side < 2 ? side * 380 : t * 380, 4 + rnd() * 15, 4 + rnd() * 12, '#000'); }
  for (let k = 0; k < 120; k++) dot(g, rnd() * 640, rnd() * 380, 1 + rnd() * 3.4, 1 + rnd() * 3, '#000b');
  g.restore();
}
