// Zenqa — drawings: the eight faces and the paintings on the walls. Everything is drawn here with canvas,
// all characters and pictures are this game's own.
const INK = '#2b1c22';

// One per place in the match (same order as the names in core.js: a fruit, a spice or a flower each).
export const CAST = [
  { name: 'فلفل',   hair: '#c8261c', hi: '#4f9a3a', eye: '#c98a12', skin: '#d99a6c', style: 'tuft',   eyes: 'sharp', extra: 'plaster' },
  { name: 'قرنفل',  hair: '#c22f63', hi: '#f0739c', eye: '#8d2f7a', skin: '#e8b48c', style: 'long',   eyes: 'round', extra: 'flower' },
  { name: 'زيتون',  hair: '#5c6b2a', hi: '#96a84a', eye: '#5b7a20', skin: '#b97c50', style: 'crop',   eyes: 'sleepy', extra: 'stubble' },
  { name: 'تمرة',   hair: '#5a3218', hi: '#9a5f33', eye: '#7a4a1e', skin: '#c98d5e', style: 'curls',  eyes: 'round', extra: 'freckles' },
  { name: 'ياسمين', hair: '#f3ead2', hi: '#ffffff', eye: '#2f8f86', skin: '#edc19c', style: 'braids', eyes: 'round', extra: 'star' },
  { name: 'نعناع',  hair: '#2fa884', hi: '#7fe0bd', eye: '#1b7c63', skin: '#dca577', style: 'sweep',  eyes: 'sharp', extra: 'glasses' },
  { name: 'رمانة',  hair: '#7d1430', hi: '#c43a56', eye: '#b3203c', skin: '#c98d5e', style: 'bun',    eyes: 'sharp', extra: 'mole' },
  { name: 'لوزة',   hair: '#c79a5c', hi: '#ecc88f', eye: '#6b4a2a', skin: '#edc19c', style: 'bob',    eyes: 'sleepy', extra: 'blush' },
];
export const FACE = { w: 288, h: 200 };

const dot = (g, x, y, rx, ry = rx, c) => { g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); if (c) { g.fillStyle = c; g.fill(); } };
const line = (g, w, c, ...pts) => { g.lineWidth = w; g.strokeStyle = c; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(...pts[0]); for (const p of pts.slice(1)) p.length === 4 ? g.quadraticCurveTo(...p) : g.lineTo(...p); g.stroke(); };

// Eyes, brows and mouth on a clear ground. mood: 0 calm, 1 blink, 2 fighting, 3 knocked out
export function drawFace(g, c, mood = 0) {
  g.save();
  if (c.extra === 'freckles') for (const x of [-1, 1]) for (const [a, b] of [[58, 38], [70, 45], [82, 38]]) dot(g, 144 + x * a, 100 + b, 3.4, 3.4, '#8a4a2a99');
  if (c.extra === 'blush' || c.extra === 'flower') for (const x of [-1, 1]) dot(g, 144 + x * 82, 142, 20, 9, '#e8604f66');
  for (const s of [-1, 1]) {
    g.save(); g.translate(144 + s * 53, 98); g.scale(s, 1); // drawn as the eye on the right, outer corner at +x
    if (mood === 3) { line(g, 9, INK, [-17, -17], [17, 17]); line(g, 9, INK, [17, -17], [-17, 17]); }
    else if (mood === 1) line(g, 8, INK, [-25, 4], [0, 20, 27, 2]);
    else {
      const top = { round: -33, sharp: -25, sleepy: -14 }[c.eyes], low = c.eyes === 'round' ? 30 : 26, tilt = c.eyes === 'sharp' ? -9 : 0;
      const shape = () => { g.beginPath(); g.moveTo(-25, 2); g.quadraticCurveTo(-14, top - 4, 6, top); g.quadraticCurveTo(24, top + 4, 29, 2 + tilt); g.quadraticCurveTo(20, low, 0, low); g.quadraticCurveTo(-18, low, -25, 2); g.closePath(); };
      shape(); g.fillStyle = '#fff'; g.fill(); g.save(); g.clip();
      dot(g, 1, 0, 18, 27, c.eye); g.fillStyle = '#0004'; g.fillRect(-30, top - 6, 62, 20); dot(g, 1, 3, 8, 13, INK); dot(g, 1, 19, 10, 6, '#ffffff55'); dot(g, -5 * s, -10, 7, 8, '#fff'); dot(g, 7 * s, 12, 3.4, 3.4, '#fff');
      g.restore(); line(g, 9, INK, [-26, 3], [-14, top - 4, 6, top], [24, top + 3, 32, tilt]); line(g, 5, INK, [27, 0 + tilt], [35, -9 + tilt]);
    }
    const y = mood === 2 ? [-34, -50] : mood === 3 ? [-46, -36] : [-46, -47]; line(g, 8, c.style === 'braids' ? '#b9a67c' : c.hair, [-22, y[0]], [4, y[1] - 7, 28, y[1]]);
    g.restore();
  }
  line(g, 3.5, '#0004', [142, 128], [147, 132]);
  if (mood === 2) { g.beginPath(); g.moveTo(122, 150); g.quadraticCurveTo(144, 144, 166, 150); g.quadraticCurveTo(160, 176, 144, 176); g.quadraticCurveTo(128, 176, 122, 150); g.fillStyle = '#8e1f2c'; g.fill(); g.lineWidth = 5; g.strokeStyle = INK; g.stroke(); g.fillStyle = '#fff'; g.fillRect(128, 150, 32, 6); }
  else if (mood === 3) line(g, 6, INK, [126, 162], [132, 152, 138, 162], [144, 170, 150, 162], [156, 152, 162, 162]);
  else line(g, 6, INK, [126, 154], [146, c.eyes === 'sleepy' ? 158 : 168, 164, 151]);
  if (c.extra === 'plaster') { g.translate(222, 142); g.rotate(-.35); g.fillStyle = '#f4d9a8'; g.beginPath(); g.roundRect(-22, -8, 44, 16, 7); g.fill(); g.fillStyle = '#d9b277'; g.fillRect(-7, -8, 14, 16); }
  if (c.extra === 'glasses') for (const s of [-1, 1]) { g.lineWidth = 6; g.strokeStyle = '#17333a'; g.beginPath(); g.roundRect(144 + s * 53 - 38, 62, 76, 72, 24); g.fillStyle = '#bff3ff26'; g.fill(); g.stroke(); if (s > 0) line(g, 6, '#17333a', [129, 92], [144, 86, 159, 92]); }
  if (c.extra === 'mole') dot(g, 176, 142, 4, 4, INK);
  if (c.extra === 'star') { g.fillStyle = '#2f8f86'; g.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, r = i % 2 ? 5 : 12; g.lineTo(66 + Math.cos(a) * r, 142 + Math.sin(a) * r); } g.fill(); }
  if (c.extra === 'stubble') for (let i = 0; i < 26; i++) dot(g, 104 + (i % 13) * 6.6, 176 + (i > 12 ? 8 : 0) - Math.abs(i % 13 - 6) * 1.6, 1.8, 1.8, '#3a2a1a88');
  g.restore();
}

// Head and shoulders in a 256 x 256 square.
export function drawPortrait(g, c, mood = 0, coat = '#1f7a8c') {
  const fill = (col, path) => { g.beginPath(); path(); g.closePath(); g.fillStyle = col; g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.lineJoin = 'round'; g.stroke(); };
  const S = c.style; g.save();
  if (S === 'long') fill(c.hair, () => { g.moveTo(40, 130); g.bezierCurveTo(24, 20, 232, 20, 216, 130); g.quadraticCurveTo(214, 200, 236, 250); g.lineTo(20, 250); g.quadraticCurveTo(42, 200, 40, 130); });
  if (S === 'bob') fill(c.hair, () => { g.moveTo(38, 196); g.bezierCurveTo(14, 10, 242, 10, 218, 196); g.quadraticCurveTo(200, 216, 176, 206); g.lineTo(80, 206); g.quadraticCurveTo(56, 216, 38, 196); });
  if (S === 'braids') for (const s of [-1, 1]) for (let i = 0; i < 4; i++) fill(c.hair, () => g.ellipse(128 + s * (94 + i * 2), 158 + i * 25, 18 - i * 2, 16, 0, 0, 7));
  if (S === 'bun') fill(c.hair, () => g.ellipse(128, 34, 38, 30, 0, 0, 7));
  if (S === 'curls') for (let i = 0; i < 11; i++) { const a = Math.PI * (.92 + i * .116); fill(c.hair, () => g.ellipse(128 + Math.cos(a) * 82, 128 + Math.sin(a) * 78, 27, 27, 0, 0, 7)); }
  if (S === 'tuft') { // a red pepper: smooth, leaning to one side, with its green stalk
    fill(c.hi, () => { g.moveTo(176, 34); g.quadraticCurveTo(186, 6, 216, 2); g.lineTo(222, 16); g.quadraticCurveTo(202, 20, 198, 44); });
    fill(c.hair, () => { g.moveTo(44, 140); g.bezierCurveTo(20, 60, 90, 24, 160, 26); g.quadraticCurveTo(214, 22, 222, 60); g.quadraticCurveTo(228, 100, 212, 140); });
  }
  fill(coat, () => { g.moveTo(14, 262); g.quadraticCurveTo(34, 220, 104, 214); g.lineTo(152, 214); g.quadraticCurveTo(222, 220, 242, 262); });
  fill(c.skin, () => { g.moveTo(108, 196); g.lineTo(110, 222); g.quadraticCurveTo(128, 236, 146, 222); g.lineTo(148, 196); });
  for (const s of [-1, 1]) fill(c.skin, () => g.ellipse(128 + s * 78, 146, 12, 18, 0, 0, 7));
  fill(c.skin, () => { g.moveTo(52, 118); g.bezierCurveTo(50, 40, 206, 40, 204, 118); g.quadraticCurveTo(206, 172, 172, 194); g.quadraticCurveTo(146, 214, 128, 214); g.quadraticCurveTo(110, 214, 84, 194); g.quadraticCurveTo(50, 172, 52, 118); });
  g.save(); g.translate(128 - 144 * .6, 148 - 100 * .6); g.scale(.6, .6); drawFace(g, c, mood); g.restore();
  const bangs = { // the front of the hair
    tuft: () => { g.moveTo(44, 132); g.bezierCurveTo(34, 40, 120, 28, 170, 34); g.quadraticCurveTo(222, 44, 212, 128); g.quadraticCurveTo(206, 96, 184, 84); g.quadraticCurveTo(110, 122, 62, 92); g.quadraticCurveTo(50, 108, 44, 132); },
    long: () => { g.moveTo(42, 150); g.bezierCurveTo(34, 22, 222, 22, 214, 150); g.quadraticCurveTo(206, 104, 176, 82); g.quadraticCurveTo(130, 108, 78, 98); g.quadraticCurveTo(52, 112, 42, 150); },
    crop: () => { g.moveTo(48, 122); g.bezierCurveTo(38, 26, 218, 26, 208, 122); g.lineTo(196, 88); g.quadraticCurveTo(128, 70, 60, 88); },
    curls: () => { g.moveTo(52, 118); for (const [x, y] of [[64, 82], [96, 98], [128, 80], [160, 98], [192, 82], [206, 118]]) g.quadraticCurveTo(x - 16, y + 20, x, y); g.bezierCurveTo(206, 30, 50, 30, 52, 118); },
    braids: () => { g.moveTo(44, 142); g.bezierCurveTo(30, 24, 226, 24, 212, 142); g.quadraticCurveTo(200, 98, 128, 62); g.quadraticCurveTo(56, 98, 44, 142); },
    sweep: () => { g.moveTo(46, 128); g.bezierCurveTo(24, 40, 96, 14, 150, 28); g.quadraticCurveTo(232, 30, 214, 132); g.quadraticCurveTo(204, 96, 178, 90); g.quadraticCurveTo(120, 112, 66, 84); g.quadraticCurveTo(50, 100, 46, 128); },
    bun: () => { g.moveTo(48, 130); g.bezierCurveTo(36, 28, 220, 28, 208, 130); g.quadraticCurveTo(196, 84, 128, 74); g.quadraticCurveTo(60, 84, 48, 130); },
    bob: () => { g.moveTo(42, 160); g.bezierCurveTo(28, 20, 228, 20, 214, 160); g.lineTo(204, 100); g.lineTo(52, 100); },
  };
  fill(c.hair, bangs[S]); line(g, 8, S === 'tuft' ? '#f0705a' : c.hi, [84, 58], [120, 40, 160, 52]);
  if (S === 'long') for (let i = 0; i < 5; i++) dot(g, 196 + Math.cos(i * 1.257) * 11, 84 + Math.sin(i * 1.257) * 11, 9, 9, '#fff');
  if (S === 'long') dot(g, 196, 84, 7, 7, '#ffc145');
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
