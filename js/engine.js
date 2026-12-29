'use strict';
/* Technikkern: Hilfsfunktionen, Ton, Eingabe und die Logik eines Automaten.
   Jedes Spiel läuft mit festen 60 Schritten pro Sekunde (tick) und zeichnet in seine eigene kleine Leinwand. */
const TAU = Math.PI * 2;
const rnd = (a, b) => a + Math.random() * (b - a);
const irnd = (a, b) => Math.floor(rnd(a, b + 1));
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const pick = a => a[Math.floor(Math.random() * a.length)];

const store = {
  get(k, d) { try { const v = localStorage.getItem('spielhalle.' + k); return v == null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem('spielhalle.' + k, JSON.stringify(v)); } catch { /* Speicher gesperrt: dann eben ohne */ } }
};

/* ---------- Ton ---------- */
const Snd = {
  ctx: null, bus: null, muted: store.get('muted', false),
  init() {
    if (this.ctx) { this.ctx.resume?.().catch?.(() => {}); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    try {
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = this.muted ? 0 : .7;
      const comp = this.ctx.createDynamicsCompressor();
      this.master.connect(comp); comp.connect(this.ctx.destination);
      this.room = this.ctx.createBiquadFilter(); this.room.type = 'lowpass'; this.room.frequency.value = 2600;
      this.music = this.ctx.createGain(); this.music.gain.value = 0;
      this.room.connect(this.music); this.music.connect(this.master);
      const n = this.ctx.createBuffer(1, this.ctx.sampleRate, this.ctx.sampleRate), d = n.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      this.nbuf = n;
      /* kurzer Raumhall für alles, was in der Halle klingt */
      const ir = this.ctx.createBuffer(2, this.ctx.sampleRate * .7, this.ctx.sampleRate);
      for (let ch = 0; ch < 2; ch++) { const q = ir.getChannelData(ch); for (let i = 0; i < q.length; i++) q[i] = (Math.random() * 2 - 1) * (1 - i / q.length) ** 3.2; }
      this.hall = this.ctx.createConvolver(); this.hall.buffer = ir; const wet = this.ctx.createGain(); wet.gain.value = .22; this.hall.connect(wet); wet.connect(this.master);
      this.room.connect(this.hall);
      this.surr = this.ctx.createOscillator(); this.surr.type = 'sawtooth'; this.surr.frequency.value = 50; const lp = this.ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 110; this.brumm = this.ctx.createGain(); this.brumm.gain.value = 0; this.surr.connect(lp); lp.connect(this.brumm); this.brumm.connect(this.master); this.surr.start();
    } catch { this.ctx = null; }
  },
  /* Ein Kanal pro Automat: leiser mit Abstand, links oder rechts geortet */
  kanal() {
    if (!this.ctx) return null; const g = this.ctx.createGain(), f = this.ctx.createBiquadFilter(), p = this.ctx.createStereoPanner?.(); g.gain.value = 0; f.type = 'lowpass'; f.frequency.value = 1500;
    g.connect(f); if (p) { f.connect(p); p.connect(this.master); p.connect(this.hall); } else f.connect(this.master); return { g, p };
  },
  ruhe(still) { if (!this.ctx) return; try { still ? this.ctx.suspend() : this.ctx.resume(); } catch { /* egal */ } },
  setMuted(m) { this.muted = m; store.set('muted', m); if (this.ctx) this.master.gain.setTargetAtTime(m ? 0 : .7, this.ctx.currentTime, .03); },
  tone(f, d, { type = 'square', v = .12, to = 0, at = 0, out } = {}) {
    if (!this.ctx) return;
    const t = (out ? at : this.ctx.currentTime + at), o = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t);
    if (to) o.frequency.exponentialRampToValueAtTime(Math.max(20, to), t + d);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + .005);
    g.gain.setValueAtTime(v, t + d * .5); g.gain.exponentialRampToValueAtTime(.0008, t + d);
    o.connect(g); g.connect(out || this.bus || this.master); o.start(t); o.stop(t + d + .02);
  },
  noise(d, { v = .2, f = 1200, to = 0, at = 0, type = 'lowpass', out } = {}) {
    if (!this.ctx) return;
    const t = (out ? at : this.ctx.currentTime + at), s = this.ctx.createBufferSource(), q = this.ctx.createBiquadFilter(), g = this.ctx.createGain();
    s.buffer = this.nbuf; s.loop = true; q.type = type; q.frequency.setValueAtTime(f, t);
    if (to) q.frequency.exponentialRampToValueAtTime(Math.max(30, to), t + d);
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0008, t + d);
    s.connect(q); q.connect(g); g.connect(out || this.bus || this.master); s.start(t, Math.random() * .5); s.stop(t + d + .02);
  }
};

const seq = (notes, step, o = {}) => notes.forEach((n, i) => n && Snd.tone(n, step * 1.1, { ...o, at: i * step }));
const SFX = {
  blip: (f = 440) => Snd.tone(f, .05, { v: .08 }),
  chomp: n => Snd.tone(n ? 330 : 247, .06, { type: 'triangle', v: .22, to: n ? 220 : 370 }),
  shoot: () => Snd.tone(980, .14, { v: .07, to: 180 }),
  boom: (big = 1) => Snd.noise(.25 + .2 * big, { v: .28, f: 1800, to: 90 }),
  hit: () => { Snd.noise(.09, { v: .16, f: 3000, to: 500 }); Snd.tone(200, .08, { v: .07, to: 90 }); },
  die: () => { seq([520, 440, 370, 311, 247, 196, 147], .08, { type: 'sawtooth', v: .1 }); },
  jump: () => Snd.tone(240, .16, { v: .09, to: 620 }),
  power: () => seq([392, 523, 659, 784], .055, { v: .09 }),
  coin: () => { Snd.tone(988, .07, { v: .11 }); Snd.tone(1319, .28, { v: .11, at: .07 }); },
  level: () => seq([523, 659, 784, 1047, 784, 1047], .08, { v: .1 }),
  start: () => seq([262, 330, 392, 523, 392, 523, 659], .075, { v: .1 }),
  over: () => seq([392, 370, 349, 330, 0, 262, 0, 196], .12, { type: 'triangle', v: .2 }),
  drop: () => { Snd.noise(.06, { v: .2, f: 500 }); Snd.tone(110, .07, { v: .1, to: 60 }); },
  march: n => Snd.tone([98, 87, 78, 73][n], .09, { v: .16 }),
  thrust: () => Snd.noise(.09, { v: .09, f: 420 }),
  engine: s => Snd.tone(50 + s * 130, .1, { type: 'sawtooth', v: .035 }),
  skid: () => Snd.noise(.25, { v: .12, f: 2400, to: 900, type: 'bandpass' }),
  bump: () => { Snd.tone(620, .09, { v: .13, to: 240 }); Snd.noise(.04, { v: .12, f: 3200 }); },
  flip: () => Snd.noise(.045, { v: .2, f: 900 }),
  target: () => { Snd.tone(1175, .06, { v: .09 }); Snd.tone(1568, .1, { v: .08, at: .05 }); },
  motor: () => Snd.tone(74, .1, { type: 'sawtooth', v: .05, to: 82 }),
  tickets: n => { for (let i = 0; i < Math.min(12, n); i++) Snd.noise(.025, { v: .13, f: 2600, type: 'bandpass', at: .1 + i * .06 }); },
  clunk: () => { Snd.noise(.08, { v: .3, f: 700 }); Snd.noise(.14, { v: .35, f: 350, at: .22 }); Snd.tone(90, .12, { v: .16, at: .22 }); }
};

/* ---------- Musikbox ---------- */
const N = s => s.trim().split(/\s+/).map(x => x === '.' ? 0 : +x);
const TRACKS = [
  { name: 'Neonregen', bpm: 112, ch: [[57, 0], [53, 1], [60, 1], [55, 1]], lead: N(`
    76 . . 74 . . 72 . 74 . . . 69 . . .   72 . . 71 . . 69 . 72 . . . 65 . 69 .
    67 . . 72 . . 76 . 79 . . . 76 . 74 .  74 . . 71 . . 67 . 71 . 74 . 79 . . .`) },
  { name: 'Münzregen', bpm: 144, ch: [[60, 1], [57, 0], [53, 1], [55, 1]], lead: N(`
    72 . 76 . 79 . 76 . 84 . . 83 . 79 . .  81 . 76 . 72 . 76 . 81 . . 79 . 76 . .
    77 . 72 . 69 . 72 . 77 . 79 . 81 . . .  79 . 74 . 71 . 74 . 79 . 77 . 74 . 71 .`) },
  { name: 'Letzte Runde', bpm: 92, ch: [[62, 0], [58, 1], [60, 1], [57, 1]], lead: N(`
    . . 69 . 74 . . 77 . . 76 . 74 . . .   . . 70 . 74 . . 77 . . 74 . 70 . . .
    . . 67 . 72 . . 76 . . 79 . 76 . . .   . . 69 . 73 . . 76 . . 73 . 69 . . .`) }
];
const Juke = {
  track: 0, step: 0, next: 0, level: 0,
  hz: m => 440 * 2 ** ((m - 69) / 12),
  pump() {
    const c = Snd.ctx; if (!c || c.state !== 'running') return;
    Snd.music.gain.setTargetAtTime(this.track < 0 ? 0 : this.level, c.currentTime, .15);
    if (this.track < 0) return;
    const T = TRACKS[this.track], len = 60 / T.bpm / 4, o = { out: Snd.room };
    if (this.next < c.currentTime) this.next = c.currentTime + .05;
    while (this.next < c.currentTime + .3) {
      const s = this.step % 64, i = s % 16, [root, maj] = T.ch[s >> 4], at = this.next, tri = [0, maj ? 4 : 3, 7, 12];
      if (i % 2 === 0) Snd.tone(this.hz(root - 24 + (i % 4 === 2 ? 12 : 0)), len * 1.7, { ...o, at, type: 'sawtooth', v: .16 });
      Snd.tone(this.hz(root + 12 + tri[[0, 1, 2, 3, 2, 1, 2, 3][i % 8]]), len * .8, { ...o, at, v: .035 });
      if (T.lead[s] && this.step % 128 >= 0) Snd.tone(this.hz(T.lead[s]), len * 2.6, { ...o, at, v: .085 });
      if (i % 8 === 0) Snd.tone(130, .14, { ...o, at, type: 'sine', v: .5, to: 42 });
      if (i % 8 === 4) Snd.noise(.12, { ...o, at, v: .2, f: 1600, type: 'bandpass' });
      if (i % 2 === 0) Snd.noise(.03, { ...o, at, v: .06, f: 6000, type: 'highpass' });
      this.step++; this.next += len;
    }
  },
  skip() { this.track = this.track + 1 >= TRACKS.length ? -1 : this.track + 1; this.step = 0; return this.track < 0 ? null : TRACKS[this.track].name; }
};
setInterval(() => Juke.pump(), 90);

/* ---------- Eingabe ---------- */
const PADKEYS = ['left', 'right', 'up', 'down', 'a', 'b'];
class Pad {
  constructor() { this.hit = {}; this.ptr = null; this.clear(); }
  clear() { for (const k of PADKEYS) this[k] = false; this.hit = {}; this.ptr = null; }
  set(k, on) { if (on && !this[k]) this.hit[k] = true; this[k] = !!on; }
  end() { this.hit = {}; if (this.ptr) this.ptr.moved = false; }
}

/* ---------- Zeichenhilfen ---------- */
const PIX = '"Press Start 2P", monospace';
function txt(c, s, x, y, col = '#fff', al = 'left', sz = 8) {
  c.font = sz + 'px ' + PIX; c.textAlign = al; c.textBaseline = 'top'; c.fillStyle = col; c.fillText(s, Math.round(x), Math.round(y));
}
function sprite(art, pal, flip) {
  const rows = art.trim().split('\n').map(r => r.trim()), w = Math.max(...rows.map(r => r.length)), cv = document.createElement('canvas');
  cv.width = w; cv.height = rows.length; const c = cv.getContext('2d');
  rows.forEach((r, y) => [...r].forEach((ch, x) => { if (pal[ch]) { c.fillStyle = pal[ch]; c.fillRect(flip ? w - 1 - x : x, y, 1, 1); } }));
  return cv;
}
const put = (c, s, x, y) => c.drawImage(s, Math.round(x), Math.round(y));
/* Sprite groß und kantig, für Seitenkunst und Leuchtschilder */
function big(c, s, x, y, size) {
  const k = size / Math.max(s.width, s.height); c.save(); c.imageSmoothingEnabled = false;
  c.drawImage(s, x - s.width * k / 2, y - s.height * k / 2, s.width * k, s.height * k); c.restore();
}
class Sparks {
  constructor() { this.p = []; }
  burst(x, y, col, n = 12, v = 1.6) { for (let i = 0; i < n; i++) { const a = rnd(0, TAU), s = rnd(.3, v); this.p.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, t: irnd(14, 34), col }); } }
  tick() { this.p = this.p.filter(p => (p.x += p.vx, p.y += p.vy, --p.t > 0)); }
  draw(c) { for (const p of this.p) { c.fillStyle = p.col; c.fillRect(p.x, p.y, 1.5, 1.5); } }
}

/* ---------- Ein Automat ---------- */
const GAMES = [];
const BAR = 16;
const HOUSE = ['KAI', 'UWE', 'EVA', 'TOM', 'IDA', 'BEA', 'JAN', 'LEO'];
class Machine {
  constructor(def, i) {
    this.def = def; this.S = def.scale || 1;
    this.cv = document.createElement('canvas');
    this.cv.width = def.W * this.S; this.cv.height = (def.H + BAR) * this.S;
    this.ctx = this.cv.getContext('2d'); this.ctx.imageSmoothingEnabled = false;
    this.pad = new Pad(); this.botPad = new Pad();
    const saved = store.get('hi.' + def.id, null), gut = Array.isArray(saved) ? saved.filter(e => e && typeof e.n === 'string' && Number.isFinite(e.s)).slice(0, 5) : [];
    this.scores = gut.length ? gut : [1, .7, .45, .25, .1].map((k, j) => ({ n: HOUSE[(i * 3 + j) % 8], s: Math.round(def.seed * k / 10) * 10 }));
    this.owed = 0; this.t = irnd(0, 500); this.paused = false; this.onScore = null;
    this.attract();
  }
  attract() { this.mode = 'attract'; this.make(true); }
  make(demo) {
    this.paid = false; this.won = 0;
    this.game = this.def.create({ demo, ev: demo ? () => {} : n => Profil.erfolg(n), sfx: demo ? (n, ...a) => this.summen(n, a) : (n, ...a) => SFX[n]?.(...a) });
  }
  /* Vorführung: leise in den Raum hinein, nur wenn man in der Nähe steht */
  summen(n, a) {
    if (!this.nah || !this.kanal || Snd.muted || performance.now() - (this.letzt || 0) < 130) return; this.letzt = performance.now();
    Snd.bus = this.kanal.g; try { SFX[n]?.(...a); } finally { Snd.bus = null; }
  }
  /* Tickets genau einmal pro Spiel */
  abrechnen() { if (this.paid) return; this.paid = true; this.rank = this.game.score > 0 ? this.scores.findIndex(e => this.game.score > e.s) : -1; this.won = Profil.abrechnen(this.def, this.game.score, this.rank); if (this.won) SFX.tickets(this.won); }
  start() { this.mode = 'play'; this.t = 0; this.paused = false; this.pad.clear(); this.make(false); SFX.start(); }
  tick() {
    this.t++;
    const g = this.game, p = this.pad;
    if (this.mode === 'attract') {
      if (this.t % 1200 < 850) { g.bot(this.botPad); g.tick(this.botPad); this.botPad.end(); if (g.over) this.make(true); }
      return;
    }
    if (this.paused) { if (p.hit.a) this.paused = false; p.end(); return; }
    if (this.mode === 'play') {
      g.tick(p);
      if (g.over) {
        this.t = 0; this.mode = 'over'; SFX.over(); this.abrechnen();
      }
    } else if (this.mode === 'over') {
      if (this.t > 110) {
        this.t = 0;
        if (this.rank >= 0) { this.mode = 'name'; this.name = this.kuerzel(); this.cur = 0; SFX.level(); } else this.mode = 'table';
      }
    } else if (this.mode === 'name') {
      const rep = k => p.hit[k] || (p[k] && this.t % 7 === 0 && (this.hold = (this.hold || 0) + 1) > 3);
      if (!p.up && !p.down) this.hold = 0;
      const AB = 'ABCDEFGHIJKLMNOPQRSTUVWXYZÄÖÜ0123456789-', i = AB.indexOf(this.name[this.cur]);
      if (rep('up')) { this.name[this.cur] = AB[(i + 1) % AB.length]; SFX.blip(660); }
      else if (rep('down')) { this.name[this.cur] = AB[(i + AB.length - 1) % AB.length]; SFX.blip(550); }
      if (p.hit.left) this.cur = Math.max(0, this.cur - 1);
      if (p.hit.right) this.cur = Math.min(2, this.cur + 1);
      if (p.hit.a) { if (this.cur < 2) { this.cur++; SFX.blip(880); } else this.saveScore(); }
    } else if (this.mode === 'table' && p.hit.a && this.t > 20) { SFX.coin(); this.start(); }
    p.end();
  }
  kuerzel() { const n = store.get('name', 'AAA'); return [...(typeof n === 'string' ? n : 'AAA').padEnd(3, 'A')].slice(0, 3); }
  saveScore() {
    if (this.mode !== 'name') return;
    const n = this.name.join('');
    this.scores.splice(this.rank, 0, { n, s: this.game.score }); this.scores.length = Math.min(5, this.scores.length);
    store.set('name', n); store.set('hi.' + this.def.id, this.scores);
    this.mode = 'table'; this.t = 0; SFX.coin(); this.onScore?.();
  }
  /* Weggehen darf nichts kosten: Punkte zählen, ein Rekord wird mit dem letzten Kürzel eingetragen */
  leave() {
    if (this.mode === 'play' || this.mode === 'over') { this.abrechnen(); if (this.rank >= 0) { this.mode = 'name'; this.name = this.kuerzel(); this.gerettet = this.rank + 1; } }
    this.saveScore(); this.pad.clear(); this.paused = false; this.t = 0; this.attract(); }
  draw() {
    const { ctx: c, def: d, game: g, S } = this, W = d.W, H = d.H, m = this.mode, blink = this.t % 50 < 32;
    c.setTransform(S, 0, 0, S, 0, 0);
    c.fillStyle = '#000'; c.fillRect(0, 0, W, H + BAR);
    const table = m === 'table' || (m === 'attract' && this.t % 1200 >= 850);
    c.save(); c.beginPath(); c.rect(0, BAR, W, H); c.clip(); c.translate(0, BAR);
    if (table) this.drawTable(c, W, H, blink); else g.draw(c);
    c.restore();
    txt(c, String(g.score).padStart(5, '0'), 4, 4, '#fff');
    txt(c, 'HI ' + Math.max(this.scores[0].s, m === 'attract' ? 0 : g.score), W / 2 + 4, 4, d.col.trim, 'center');
    for (let i = 0; i < Math.min(5, g.lives || 0); i++) { c.fillStyle = d.col.trim; c.fillRect(W - 9 - i * 8, 5, 5, 6); }
    const mid = BAR + H / 2, box = (h, y = mid) => { c.fillStyle = 'rgba(0,0,0,.82)'; c.fillRect(0, y - h / 2, W, h); };
    if (m === 'attract' && !table) {
      box(16, H + BAR - 14);
      if (blink) txt(c, 'MÜNZE EINWERFEN', W / 2, H + BAR - 18, '#fff', 'center');
    }
    if (m === 'over') { box(56); txt(c, 'GAME OVER', W / 2, mid - 17, '#ff5340', 'center', 16); if (this.won) txt(c, '+' + this.won + ' TICKETS', W / 2, mid + 9, '#ffd23e', 'center'); }
    if (m === 'name') {
      box(112); txt(c, 'NEUER REKORD', W / 2, mid - 46, d.col.trim, 'center'); txt(c, 'PLATZ ' + (this.rank + 1) + ': ' + g.score, W / 2, mid - 30, '#fff', 'center');
      this.name.forEach((ch, i) => { const x = W / 2 + (i - 1) * 30; txt(c, ch, x, mid - 6, i === this.cur ? '#ffd23e' : '#fff', 'center', 24); if (i === this.cur && blink) { c.fillStyle = '#ffd23e'; c.fillRect(x - 12, mid + 22, 24, 3); } });
      txt(c, 'KNOPF = WEITER', W / 2, mid + 38, '#9aa', 'center');
    }
    if (this.paused) { box(44); txt(c, 'PAUSE', W / 2, mid - 7, '#fff', 'center', 16); }
  }
  drawTable(c, W, H, blink) {
    const d = this.def, y0 = H / 2 - 84;
    txt(c, d.title.toUpperCase(), W / 2, y0, d.col.trim, 'center', d.title.length * 16 < W - 10 ? 16 : 12);
    txt(c, 'DIE BESTEN FÜNF', W / 2, y0 + 30, '#fff', 'center');
    this.scores.forEach((e, i) => {
      const y = y0 + 54 + i * 17, col = this.mode === 'table' && i === this.rank && blink ? '#fff' : ['#ffd23e', '#ff9a3d', '#ff6f61', '#59d0c0', '#8fb7ff'][i];
      txt(c, (i + 1) + '. ' + e.n, W / 2 - 78, y, col); txt(c, String(e.s), W / 2 + 78, y, col, 'right');
    });
    if (blink) txt(c, this.mode === 'table' ? 'KNOPF = NOCHMAL' : 'MÜNZE EINWERFEN', W / 2, y0 + 154, '#fff', 'center');
  }
}
