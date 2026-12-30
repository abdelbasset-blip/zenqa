// Zenqa — connects the phones of one room.
// Supabase Realtime introduces them to each other; then they talk directly (WebRTC).
// A phone that cannot connect directly goes through Supabase, more slowly. Nothing is stored.
import { relayRate } from './net.js';

const LIB = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.120.0/dist/umd/supabase.js';
const ICE = [{ urls: ['stun:stun.l.google.com:19302', 'stun:stun.cloudflare.com:3478'] }];
let lib = null;
const load = () => lib ??= new Promise((ok, no) => { const s = document.createElement('script'); s.src = LIB; s.onload = ok; s.onerror = () => { lib = null; no(new Error('lib')); }; document.head.append(s); });
const pack = o => JSON.stringify(o, (k, v) => typeof v === 'number' ? Math.round(v * 1000) / 1000 : v);

export async function openLink({ url, key, code, id, onLobby, onData, onWay }) {
  await load();
  const db = self.supabase.createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false }, realtime: { params: { eventsPerSecond: 40 } } });
  const channel = (name, on) => new Promise((ok, no) => {
    const c = db.channel('zenqa:' + code + name, { config: { broadcast: { self: false } } }), t = setTimeout(() => no(new Error('time')), 12000);
    c.on('broadcast', { event: 'm' }, e => { try { on(e.payload); } catch (x) { console.warn(x); } });
    c.subscribe(s => { if (s === 'SUBSCRIBED') { clearTimeout(t); ok(c); } else if (s === 'CHANNEL_ERROR') { clearTimeout(t); no(new Error('channel')); } });
  });
  const send = (c, payload) => c?.send({ type: 'broadcast', event: 'm', payload });

  let host = null, closed = false;
  const peers = new Map();                  // host: friend id -> peer. Friend: only the host.
  const relayed = new Map();                // friends that go through Supabase -> their input channel
  let snap = null, timer = 0, queue = [], latest = null, waiting = [];

  const say = (msg, to) => send(lobby, { ...msg, from: id, to });
  const lobby = await channel('', p => {
    if (closed || !p || p.from === id || (p.to && p.to !== id)) return;
    if (p.t === 'offer') return answer(p); if (p.t === 'answer') return peers.get(p.from)?.pc.setRemoteDescription({ type: 'answer', sdp: p.sdp }).catch(() => {});
    if (p.t === 'relay') return host === id && relayFor(p.from);
    onLobby(p);
  });

  /* direct */
  const drop = k => { const p = peers.get(k); peers.delete(k); try { p?.pc.close(); } catch {} };
  const gathered = pc => new Promise(ok => { if (pc.iceGatheringState === 'complete') return ok(); pc.addEventListener('icegatheringstatechange', () => pc.iceGatheringState === 'complete' && ok()); setTimeout(ok, 1800); });
  function wire(p, k, dc) {
    p[dc.label] = dc;
    dc.onmessage = e => { let d; try { d = JSON.parse(e.data); } catch { return; } onData(k, d); };
    dc.onopen = () => { if (p.safe?.readyState === 'open' && p.fast?.readyState === 'open') { p.open = true; if (host !== id) { clearTimeout(p.t); waiting.forEach(q => p.safe.send(pack(q))); waiting = []; onWay('direct'); } } };
  }
  async function answer(o) {
    if (host !== id) return;
    drop(o.from);
    const pc = new RTCPeerConnection({ iceServers: ICE }), p = { pc }; peers.set(o.from, p);
    pc.ondatachannel = e => wire(p, o.from, e.channel);
    try { await pc.setRemoteDescription({ type: 'offer', sdp: o.sdp }); await pc.setLocalDescription(await pc.createAnswer()); await gathered(pc); say({ t: 'answer', sdp: pc.localDescription.sdp }, o.from); } catch { drop(o.from); }
  }
  async function call(k) {
    const fail = () => { if (closed || host !== k || peers.get(k) !== p) return; drop(k); goRelay(k); };
    let p = {};
    if (!self.RTCPeerConnection) return goRelay(k);
    const pc = new RTCPeerConnection({ iceServers: ICE }); p.pc = pc; peers.set(k, p); p.t = setTimeout(() => !p.open && fail(), 8000);
    wire(p, k, pc.createDataChannel('safe')); wire(p, k, pc.createDataChannel('fast', { ordered: false, maxRetransmits: 0 }));
    pc.onconnectionstatechange = () => pc.connectionState === 'failed' && fail();
    p.safe.onclose = () => p.open && fail();
    try { await pc.setLocalDescription(await pc.createOffer()); await gathered(pc); say({ t: 'offer', sdp: pc.localDescription.sdp }, k); } catch { fail(); }
  }

  /* through Supabase: messages wait and leave together, at a rate the free plan allows */
  function flush() {
    if (closed) return;
    const n = host === id ? relayed.size + 1 : 4;
    timer = setTimeout(flush, 1000 / (host === id ? relayRate(n) : rate));
    const q = latest ? [...queue, latest] : queue; if (!q.length) return;
    queue = []; latest = null;
    if (host === id) { if (relayed.size) send(snap, { f: id, q: pack(q), n }); } else send(relayed.get(id), { f: id, q: pack(q) });
  }
  let rate = 8;
  const open = (from, p) => { if (p.f !== from) return; if (p.n >= 2 && p.n <= 8) rate = relayRate(p.n); for (const d of JSON.parse(p.q)) onData(from, d); };
  async function relayFor(k) { // host side
    if (relayed.has(k)) return; relayed.set(k, null);
    try { snap ??= await channel(':snap:' + id, () => {}); relayed.set(k, await channel(':in:' + k, p => open(k, p))); if (!timer) flush(); say({ t: 'relayed' }, k); } catch { relayed.delete(k); }
  }
  async function goRelay(k) { // friend side
    try {
      snap = await channel(':snap:' + k, p => open(k, p)); if (host !== k) return;
      if (!relayed.has(id)) relayed.set(id, await channel(':in:' + id, () => {}));
      say({ t: 'relay' }, k); queue.push(...waiting); waiting = []; clearTimeout(timer); flush(); onWay('relay');
    } catch { if (host === k && !closed) onWay('lost'); }
  }
  return {
    say,
    setHost(k) {
      if (host === k) return; host = k;
      for (const x of [...peers.keys()]) drop(x);
      clearTimeout(timer); timer = 0; queue = []; latest = null; waiting = [];
      if (snap) { db.removeChannel(snap); snap = null; } for (const c of relayed.values()) if (c) db.removeChannel(c); relayed.clear();
      if (k !== id) call(k);
    },
    // host -> every friend
    cast(msg, fast) { const s = pack(msg); for (const p of peers.values()) if (p.open) { const c = fast ? p.fast : p.safe; if (c.readyState === 'open' && (!fast || c.bufferedAmount < 20000)) c.send(s); } if (relayed.size) fast ? latest = msg : queue.push(msg); },
    // friend -> host
    send(msg, fast) { const p = peers.get(host); if (p?.open) { const c = fast ? p.fast : p.safe; if (c.readyState === 'open') c.send(pack(msg)); } else if (relayed.has(id)) fast ? latest = msg : queue.push(msg); else if (!fast && waiting.length < 40) waiting.push(msg); },
    forget(k) { drop(k); const c = relayed.get(k); if (c) db.removeChannel(c); relayed.delete(k); },
    close() { closed = true; clearTimeout(timer); for (const x of [...peers.keys()]) drop(x); db.removeAllChannels(); },
  };
}
