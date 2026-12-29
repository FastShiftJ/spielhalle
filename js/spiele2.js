'use strict';
/* Schlange, Ping 72, Froschsprung, Fassalarm, Turbopiste */

/* ===== Schlange ===== */
{
  const T = 12, N = 20, W = T * N, H = T * N, D = [[0, -1], [-1, 0], [0, 1], [1, 0]], KEYS = ['up', 'left', 'down', 'right'];
  const apple = (c, x, y, r) => { c.fillStyle = '#ff4338'; c.beginPath(); c.arc(x - r * .35, y + r * .1, r * .72, 0, TAU); c.arc(x + r * .35, y + r * .1, r * .72, 0, TAU); c.fill(); c.fillStyle = 'rgba(255,255,255,.6)'; c.beginPath(); c.arc(x - r * .5, y - r * .15, r * .18, 0, TAU); c.fill(); c.strokeStyle = '#6b3a17'; c.lineWidth = r * .18; c.beginPath(); c.moveTo(x, y - r * .4); c.lineTo(x + r * .15, y - r); c.stroke(); c.fillStyle = '#2f8f3a'; c.beginPath(); c.ellipse(x + r * .5, y - r * .85, r * .38, r * .18, -.4, 0, TAU); c.fill(); };
  GAMES.push({
    id: 'schlange', title: 'Schlange', like: 'Fressen und wachsen', W, H, seed: 1800,
    col: { body: '#4aa52e', trim: '#ffe14d', deep: '#173a1c', pop: '#ff4338' },
    ctl: [['Pfeile', 'Lenken']], touch: { dirs: 1 },
    icon(c, x, y, s) { c.save(); c.lineCap = 'round'; c.lineJoin = 'round'; for (const [w, col] of [[.26, '#173a1c'], [.19, '#ffe14d']]) { c.lineWidth = s * w; c.strokeStyle = col; c.beginPath(); c.moveTo(x - s * .4, y + s * .34); c.bezierCurveTo(x + s * .6, y + s * .45, x - s * .6, y - s * .1, x + s * .28, y - s * .3); c.stroke(); } c.fillStyle = '#173a1c'; c.beginPath(); c.arc(x + s * .27, y - s * .33, s * .04, 0, TAU); c.fill(); c.restore(); },
    icon2(c, x, y, s) { apple(c, x, y, s * .42); },
    create({ sfx, ev }) {
      const g = { score: 0, lives: 0, over: false }, fx = new Sparks();
      let s = [[9, 12], [8, 12], [7, 12], [6, 12]], d = 3, q = [], grow = 0, t = 0, p = 0, food, gold = null, dead = 0, n = 0;
      const free = () => { let a, n = 0; do a = [irnd(0, N - 1), irnd(0, N - 1)]; while (++n < 4000 && s.some(b => b[0] === a[0] && b[1] === a[1]) || (n < 4000 && food && food[0] === a[0] && food[1] === a[1])); return a; };
      const same = (a, b) => a && b && a[0] === b[0] && a[1] === b[1];
      const bad = (x, y) => x < 0 || y < 0 || x >= N || y >= N || s.slice(0, grow ? undefined : -1).some(b => b[0] === x && b[1] === y);
      food = free();
      g.tick = pad => {
        t++; fx.tick(); if (dead) { if (--dead === 0) g.over = true; return; }
        KEYS.forEach((k, i) => { const l = q.length ? q[q.length - 1] : d; if (pad.hit[k] && i !== l && i !== (l + 2) % 4 && q.length < 3) q.push(i); });
        if (gold && --gold.t <= 0) gold = null;
        p += 1 / Math.max(4, 9.5 - n * .12); if (p < 1) return; p -= 1;
        if (q.length) d = q.shift();
        const h = [s[0][0] + D[d][0], s[0][1] + D[d][1]];
        if (bad(...h)) { dead = 70; sfx('die'); s.forEach(b => fx.burst(b[0] * T + 6, b[1] * T + 6, '#ffe14d', 3)); return; }
        s.unshift(h);
        if (same(h, food)) { n++; grow += 2; g.score += 10 + n; sfx('chomp', n % 2); fx.burst(h[0] * T + 6, h[1] * T + 6, '#ff4338'); food = free(); if (n % 5 === 0) gold = { at: free(), t: 420 }; }
        if (gold && same(h, gold.at)) { g.score += 50 + Math.round(gold.t / 5); gold = null; sfx('coin'); }
        if (grow) grow--; else s.pop(); if (s.length === 30) ev('lang');
      };
      g.draw = c => {
        for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { c.fillStyle = (x + y) % 2 ? '#1d4a24' : '#205229'; c.fillRect(x * T, y * T, T, T); }
        apple(c, food[0] * T + 6, food[1] * T + 6.5, 5.4);
        if (gold && (gold.t > 100 || t % 12 < 7)) { const [x, y] = gold.at; c.fillStyle = '#ffd23e'; c.beginPath(); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU - Math.PI / 2 + t * .03, r = i % 2 ? 2.6 : 6; c.lineTo(x * T + 6 + Math.cos(a) * r, y * T + 6 + Math.sin(a) * r); } c.fill(); }
        c.lineCap = c.lineJoin = 'round';
        if (!dead || t % 10 < 5) for (const [w, col] of [[11, '#0f2a14'], [8.5, '#ffe14d'], [2, '#f0a020']]) { c.lineWidth = w; c.strokeStyle = col; c.beginPath(); s.forEach((b, i) => c[i ? 'lineTo' : 'moveTo'](b[0] * T + 6, b[1] * T + 6)); c.stroke(); }
        const [hx, hy] = s[0], [dx, dy] = D[d]; c.fillStyle = '#0f2a14'; for (const k of [-1, 1]) { c.beginPath(); c.arc(hx * T + 6 + dx * 1.5 + dy * 2.6 * k, hy * T + 6 + dy * 1.5 + dx * 2.6 * k, 1.3, 0, TAU); c.fill(); }
        fx.draw(c);
      };
      g.bot = pad => {
        for (const k of KEYS) pad.set(k, false); if (p < .6 || q.length || dead) return;
        const room = (x, y) => { const seen = new Set([x + y * N]), o = [[x, y]]; for (const [a, b] of o) { if (o.length > 90) break; for (const [i, j] of D) { const u = a + i, v = b + j; if (!bad(u, v) && !seen.has(u + v * N)) { seen.add(u + v * N); o.push([u, v]); } } } return o.length; };
        const f = gold ? gold.at : food, o = [0, 1, 2, 3].filter(i => i !== (d + 2) % 4 && !bad(s[0][0] + D[i][0], s[0][1] + D[i][1])); if (!o.length) return;
        const v = i => { const x = s[0][0] + D[i][0], y = s[0][1] + D[i][1]; return Math.abs(x - f[0]) + Math.abs(y - f[1]) - Math.min(60, room(x, y)) * 2; };
        const b = o.reduce((a, i) => v(i) < v(a) ? i : a); if (b !== d) pad.set(KEYS[b], true);
      };
      return g;
    }
  });
}

/* ===== Ping 72 ===== */
{
  const W = 300, H = 224;
  GAMES.push({
    id: 'ping', title: 'Ping 72', like: 'Tennis mit zwei Strichen', W, H, seed: 1500,
    col: { body: '#c98a4b', trim: '#fff4dc', deep: '#2b1a10', pop: '#e8502a' },
    ctl: [['↑ ↓ oder Maus', 'Schläger']], touch: { dirs: 1 },
    icon(c, x, y, s) { c.fillStyle = '#fff4dc'; c.fillRect(x - s * .42, y - s * .4, s * .12, s * .5); c.fillRect(x + s * .3, y - s * .1, s * .12, s * .5); c.fillRect(x - s * .04, y - s * .12, s * .14, s * .14); },
    icon2(c, x, y, s) { c.fillStyle = '#e8502a'; c.fillRect(x - s * .22, y - s * .22, s * .44, s * .44); },
    create({ sfx, ev }) {
      const g = { score: 0, lives: 0, over: false }, PH = 34;
      let y = H / 2, cy = H / 2, b, wait, t = 0, me = 0, cpu = 0, ral = 0, aim = 0, flash = 0, trail = [];
      const serve = dir => { b = { x: W / 2, y: rnd(50, H - 50), vx: dir * 1.9, vy: rnd(-1, 1) }; wait = 60; ral = 0; trail = []; };
      serve(1);
      g.tick = pad => {
        t++; if (flash) flash--;
        if (pad.ptr?.moved) y = pad.ptr.y; y = clamp(y + (pad.down - pad.up) * 3, PH / 2 + 6, H - PH / 2 - 6);
        const cv = 1.45 + me * .16; if (b.vx > 0 && b.x > W * .3) { const d = b.y + aim - cy; if (Math.abs(d) > 3) cy += clamp(d, -cv, cv); } else cy += clamp(H / 2 - cy, -.7, .7);
        cy = clamp(cy, PH / 2 + 6, H - PH / 2 - 6);
        if (wait) { wait--; return; }
        trail.push([b.x, b.y]); if (trail.length > 7) trail.shift();
        for (let k = 0; k < 2; k++) {
          b.x += b.vx / 2; b.y += b.vy / 2;
          if (b.y < 9) { b.y = 9; b.vy = Math.abs(b.vy); sfx('blip', 230); } if (b.y > H - 9) { b.y = H - 9; b.vy = -Math.abs(b.vy); sfx('blip', 230); }
          const bat = (px, py, dir) => { if (Math.abs(b.x - px) < 6 && Math.abs(b.y - py) < PH / 2 + 4 && b.vx * dir < 0) { ral++; const v = Math.min(5.4, 2.3 + ral * .13), a = (b.y - py) / (PH / 2) * .85; b.vx = Math.cos(a) * v * dir; b.vy = Math.sin(a) * v; sfx('blip', 460); aim = rnd(-19, 19); return true; } };
          if (bat(16, y, 1)) g.score += 10; bat(W - 16, cy, -1);
        }
        if (b.x > W + 6) { me++; if (me === 3 && !cpu) ev('zunull'); g.score += 100; flash = 40; sfx('coin'); serve(-1); }
        if (b.x < -6) { cpu++; sfx('hit'); if (cpu >= 5) g.over = true; serve(1); }
      };
      g.draw = c => {
        c.fillStyle = '#140d08'; c.fillRect(0, 0, W, H); c.fillStyle = '#fff4dc'; c.fillRect(0, 2, W, 3); c.fillRect(0, H - 5, W, 3);
        for (let i = 12; i < H - 8; i += 12) c.fillRect(W / 2 - 1, i, 2, 6);
        c.globalAlpha = .55; txt(c, String(me), W / 2 - 24, 16, flash % 10 > 4 ? '#e8502a' : '#fff4dc', 'right', 32); txt(c, String(cpu), W / 2 + 28, 16, '#fff4dc', 'left', 32);
        txt(c, 'DU', W / 2 - 24, 54, '#fff4dc', 'right'); txt(c, 'BIS 5', W / 2 + 28, 54, '#fff4dc'); c.globalAlpha = 1;
        c.fillStyle = '#e8502a'; c.fillRect(12, y - PH / 2, 6, PH); c.fillStyle = '#fff4dc'; c.fillRect(W - 18, cy - PH / 2, 6, PH);
        trail.forEach(([a, e], i) => { c.globalAlpha = i / 18; c.fillRect(a - 3, e - 3, 6, 6); }); c.globalAlpha = 1; if (!wait || t % 12 < 7) c.fillRect(b.x - 3, b.y - 3, 6, 6);
      };
      g.bot = pad => { const ty = b.vx < 0 ? b.y + Math.sin(ral * 7) * 12 : H / 2; pad.set('up', ty < y - 4); pad.set('down', ty > y + 4); };
      return g;
    }
  });
}

/* ===== Froschsprung: durchs Gartenbeet und über den Teich zu den Seerosen ===== */
{
  const T = 16, W = 224, H = 224, mk = (s, pal, f) => sprite(s.replaceAll('|', '\n'), pal, f);
  const FU = '.g........g.|gg...gg...gg|.g.wggggw.g.|.ggkggggkgg.|..gggggggg..|...gyyyyg...|..ggyyyygg..|.ggggyygggg.|gg.gggggg.gg|g...gggg...g|gg........gg|.g........g.';
  const FROG = mk(FU, { g: '#5fdc4a', w: '#fff', k: '#123', y: '#d8f77a' });
  const o = (c, x, y, a, b, f, w = 0) => { c.fillStyle = f; c.beginPath(); c.ellipse(x, y, a, b, w, 0, TAU); c.fill(); };
  /* alles, was sich bewegt: x links, y oben, l Länge, d Richtung */
  const DING = {
    matte(c, x, y, l) { for (let i = 0; i < l; i += 8) { c.fillStyle = i % 16 ? '#fff6e0' : '#ff7a5a'; c.beginPath(); c.roundRect(x + i, y + 2, Math.min(8.4, l - i), 12, 3.4); c.fill(); } c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(x + 3, y + 4, l - 6, 1.5); },
    ente(c, x, y, l, d) { o(c, x + l / 2, y + 9, l / 2 - 1, 6, '#ffd23e'); const k = d > 0 ? x + l - 8 : x + 8; o(c, k, y + 6, 5, 5, '#ffe06a'); o(c, k + d * 6, y + 7, 3, 1.7, '#ff8a2a'); o(c, k + d * 1.5, y + 5, 1.1, 1.3, '#2a1420'); o(c, x + l / 2 - d * 4, y + 9, 6, 3, '#f0b820'); },
    blatt(c, x, y, l, d, m) { for (let a = 0; a < l; a += 16) { c.fillStyle = m ? '#b8a84a' : '#3fae5a'; c.beginPath(); c.moveTo(x + a + 8, y + 8); c.arc(x + a + 8, y + 8, 7.4, .5 + a, TAU + a); c.fill(); o(c, x + a + 8, y + 8, 4, 4, m ? '#cabb62' : '#56c470'); if (a === 16) { o(c, x + a + 8, y + 7, 3, 2.4, '#ff9ac8'); o(c, x + a + 8, y + 7, 1.2, 1.2, '#ffe06a'); } } },
    igel(c, x, y, l, d) { const k = d > 0 ? x + l - 4 : x + 4; c.fillStyle = '#5a3a24'; c.beginPath(); for (let i = 0; i <= 18; i++) { const a = i / 18 * TAU, q = i % 2 ? 6.6 : 5; c.lineTo(x + l / 2 - d + Math.cos(a) * q * 1.1, y + 8 + Math.sin(a) * q); } c.fill(); o(c, k, y + 9, 3.6, 2.8, '#e0b080'); o(c, k + d * 3.4, y + 9, 1, 1, '#2a1420'); o(c, k, y + 7.6, .8, .8, '#2a1420'); },
    schnecke(c, x, y, l, d) { o(c, x + l / 2, y + 12, l / 2, 2.4, '#e8c070'); const k = d > 0 ? x + l - 2 : x + 2; o(c, k, y + 9, 1.8, 3.4, '#e8c070'); o(c, k, y + 5.4, 1, 1, '#2a1420'); o(c, x + l / 2 - d * 2, y + 7, 5, 5, '#d85a8a'); o(c, x + l / 2 - d * 2, y + 7, 3, 3, '#ff9ac0'); o(c, x + l / 2 - d * 2, y + 7, 1.3, 1.3, '#d85a8a'); },
    kaefer(c, x, y, l, d) { const q = x + l / 2; c.fillStyle = '#20182a'; for (const i of [-4, 0, 4]) c.fillRect(q + i - .5, y + 2, 1.2, 12); o(c, q + d * 5, y + 8, 3.4, 3.6, '#20182a'); o(c, q - d, y + 8, 6, 5, '#e8382c'); c.fillStyle = '#20182a'; c.fillRect(q - 6 - d, y + 7.6, 11, .9); for (const [a, b] of [[-3, -2], [2, -2.4], [-3, 2.4], [2, 2.4]]) o(c, q - d + a, y + 8 + b, 1.2, 1.2, '#20182a'); },
    bahn(c, x, y, l, d) { const w = l / 3; for (let i = 0; i < 3; i++) { const f = d > 0 ? i === 2 : i === 0; c.fillStyle = f ? '#2a7ad8' : ['#ffb52e', '#8a5ae0', '#ffb52e'][i]; c.beginPath(); c.roundRect(x + i * w + .7, y + 3, w - 1.4, 9, 2.4); c.fill(); c.fillStyle = '#20182a'; o(c, x + i * w + 4, y + 13, 1.8, 1.8, '#20182a'); o(c, x + (i + 1) * w - 4, y + 13, 1.8, 1.8, '#20182a'); if (f) { c.fillStyle = '#fff6e0'; c.fillRect(x + i * w + w / 2 - 2, y + 5, 4, 3); } } }
  };
  const LANES = [
    { r: 1, v: -.5, len: 48, gap: 36, n: 3, k: 'blatt' }, { r: 2, v: .62, len: 28, gap: 32, n: 4, k: 'ente' }, { r: 3, v: -.85, len: 88, gap: 60, n: 2, k: 'matte' }, { r: 4, v: .72, len: 48, gap: 38, n: 3, k: 'blatt' }, { r: 5, v: -.42, len: 56, gap: 40, n: 3, k: 'matte' },
    { r: 7, v: 1.05, len: 42, gap: 128, n: 2, k: 'bahn' }, { r: 8, v: -.36, len: 16, gap: 44, n: 4, k: 'schnecke' }, { r: 9, v: .85, len: 14, gap: 84, n: 3, k: 'kaefer' }, { r: 10, v: -.6, len: 15, gap: 62, n: 3, k: 'igel' }, { r: 11, v: .48, len: 14, gap: 56, n: 4, k: 'kaefer' }];
  const HOME = [22, 67, 112, 157, 202];
  GAMES.push({
    id: 'frosch', title: 'Froschsprung', like: 'Über Beet und Teich', W, H, seed: 4000,
    col: { body: '#1b8f8a', trim: '#b9f04a', deep: '#0c3a4a', pop: '#ff6fb1' },
    ctl: [['Pfeile', 'Hüpfen']], touch: { dirs: 1 },
    icon(c, x, y, s) { big(c, FROG, x, y, s); }, icon2(c, x, y, s) { c.save(); c.translate(x, y); c.scale(s / 16, s / 16); DING.kaefer(c, -7, -8, 14, 1); c.restore(); },
    create({ sfx, ev }) {
      const g = { score: 0, lives: 4, over: false };
      let t = 0, f, best, time, home = [0, 0, 0, 0, 0], lvl = 1, dead = null, fly = -1, msg = null;
      const spawn = () => { f = { x: W / 2, r: 12, hop: 0, ox: W / 2, or: 12, a: 0 }; best = 12; time = 1800; };
      const vel = l => l.v * (1 + (lvl - 1) * .14);
      let off = LANES.map(() => rnd(0, 200));
      const things = (l, i, dt = 0) => { const p = l.len + l.gap, span = Math.max(p * l.n, W + l.len + 10); return Array.from({ length: l.n }, (_, k) => (((off[i] + vel(l) * dt + k * span / l.n) % span) + span) % span - l.len); };
      const lane = r => LANES.findIndex(l => l.r === r);
      const dive = (l, k) => l.k === 'blatt' && k === 0 ? (t + l.r * 90) % 420 : 0;
      const on = (r, x, dt = 0, pad = 0) => { const i = lane(r); if (i < 0) return null; const l = LANES[i]; return things(l, i, dt).findIndex((a, k) => x > a - pad && x < a + l.len + pad && !(dive(l, k) > 340)); };
      const kill = why => { dead = { t: 70, x: f.x, r: f.r, why }; sfx(why === 'wasser' ? 'boom' : 'die', .4); };
      spawn();
      g.tick = pad => {
        t++; LANES.forEach((l, i) => off[i] += vel(l)); if (msg && --msg.t <= 0) msg = null;
        if (t % 500 === 0) fly = Math.random() < .6 ? pick([0, 1, 2, 3, 4].filter(i => !home[i])) : -1;
        if (dead) { if (--dead.t <= 0) { dead = null; if (--g.lives <= 0) g.over = true; else spawn(); } return; }
        if (--time <= 0) return kill('zeit');
        if (f.hop) f.hop--;
        const i = lane(f.r), l = LANES[i];
        if (!f.hop) {
          let dx = 0, dy = 0; if (pad.hit.up) dy = -1; else if (pad.hit.down) dy = 1; else if (pad.hit.left) dx = -1; else if (pad.hit.right) dx = 1;
          if ((dx || dy) && f.r + dy <= 12) { f.ox = f.x; f.or = f.r; f.x = clamp(f.x + dx * T, 8, W - 8); f.r += dy; f.hop = 8; f.a = dx ? dx * Math.PI / 2 : dy > 0 ? Math.PI : 0; sfx('jump'); if (f.r < best) { best = f.r; g.score += 10; } }
          else if (l && l.r < 6) { if (on(f.r, f.x, 0, 3) < 0) return kill('wasser'); f.x += vel(l); if (f.x < 0 || f.x > W) return kill('wasser'); }
        }
        if (f.r === 0 && f.hop < 2) {
          const h = HOME.findIndex(x => Math.abs(x - f.x) < 12); if (h < 0 || home[h]) return kill('wasser');
          home[h] = 1; let v = 50 + Math.floor(time / 30) * 2; if (h === fly) { v += 200; fly = -1; } g.score += v; msg = { x: HOME[h], s: '+' + v, t: 60 }; sfx('power');
          if (home.every(Boolean)) { home = [0, 0, 0, 0, 0]; g.score += 1000; lvl++; sfx('level'); ev('heim'); } spawn(); return;
        }
        if (l && l.r > 6 && f.hop < 5 && on(f.r, f.x, 0, 4) >= 0) kill('beet');
      };
      g.draw = c => {
        c.fillStyle = '#1c8a9a'; c.fillRect(0, 0, W, 6 * T); c.fillStyle = '#3aaab4'; for (let r = 1; r < 6; r++) for (let x = 0; x < W; x += 34) { c.beginPath(); c.ellipse(x + r * 13 % 34 + Math.sin(t * .03 + r) * 4, r * T + 8 + r % 3 * 2, 7, 1, 0, 0, TAU); c.fill(); }
        c.fillStyle = '#2a7a3a'; for (let x = 0; x < W; x += 4) if (!HOME.some(h => Math.abs(x + 2 - h) < 12)) { const q = 9 + x * 7 % 6; c.fillRect(x, 0, 3, q); c.fillStyle = '#7a4a24'; if (x % 12 === 0) c.fillRect(x, q - 2, 3, 6); c.fillStyle = '#2a7a3a'; } for (const h of HOME) { o(c, h, 9, 11, 6, '#3fae5a'); o(c, h, 9, 8, 4, '#56c470'); }
        c.fillStyle = '#6a4228'; c.fillRect(0, 7 * T, W, 5 * T); for (let r = 7; r < 12; r++) { c.fillStyle = '#7c5034'; c.fillRect(0, r * T + 1, W, 3); c.fillStyle = '#58361f'; c.fillRect(0, r * T + 14, W, 2); for (let x = r * 17 % 30; x < W; x += 34) o(c, x, r * T + 9, 1.6, 1, '#8a6040'); } c.fillStyle = '#b8bcc8'; c.fillRect(0, 7 * T + 13, W, 1);
        for (const r of [6, 12]) { c.fillStyle = '#7cc04a'; c.fillRect(0, r * T, W, T); for (let x = 5; x < W; x += 15) { const y = r * T + 4 + x * 7 % 8; o(c, x, y, 2.4, 2.4, x % 2 ? '#fff' : '#ffb0d0'); o(c, x, y, 1, 1, '#ffd23e'); } }
        HOME.forEach((h, i) => { if (home[i]) put(c, FROG, h - 6, 3); else if (i === fly) { const y = 8 + Math.sin(t * .15) * 2; o(c, h - 3, y, 3, 2, 'rgba(255,255,255,.9)', .5); o(c, h + 3, y, 3, 2, 'rgba(255,255,255,.9)', -.5); o(c, h, y + 1, 1.4, 3, '#ff5aa0'); } });
        LANES.forEach((l, i) => things(l, i).forEach((x, k) => { const y = l.r * T, d = dive(l, k); if (d > 340) { for (let a = 8; a < l.len; a += 16) { c.strokeStyle = '#8ad8dc'; c.lineWidth = 1; c.beginPath(); c.arc(x + a, y + 8, 2 + d % 20 / 5, 0, TAU); c.stroke(); } } else DING[l.k](c, x, y, l.len, Math.sign(l.v), d > 270 && t % 10 < 5); }));
        if (dead) { txt(c, dead.why === 'wasser' ? 'PLATSCH' : dead.why === 'zeit' ? 'ZU SPÄT' : 'QUATSCH', clamp(dead.x, 30, W - 30), Math.max(0, dead.r * T + 4), '#fff', 'center'); }
        else { const k = f.hop / 8, x = lerp(f.x, f.ox, k), y = lerp(f.r, f.or, k) * T + 8 - Math.sin(k * Math.PI) * 4; c.save(); c.translate(Math.round(x), Math.round(y)); c.rotate(f.a); c.drawImage(FROG, -6, -6); c.restore(); }
        if (msg) txt(c, msg.s, clamp(msg.x, 20, W - 20), 20, '#ffd23e', 'center');
        c.fillStyle = '#0c3a4a'; c.fillRect(0, 13 * T, W, 16); c.fillStyle = time < 450 ? '#ff4b3a' : '#b9f04a'; c.fillRect(50, 13 * T + 5, time / 1800 * 164, 6); txt(c, 'ZEIT', 8, 13 * T + 4, '#fff');
      };
      g.bot = pad => {
        for (const k of PADKEYS) pad.set(k, false); if (dead || f.hop || t % 7) return;
        const safe = (r, x) => { if (r === 6 || r === 12) return true; if (r === 0) return HOME.some((h, i) => !home[i] && Math.abs(h - x) < 9); if (r < 6) return on(r, x, 8, -4) >= 0; return [4, 10, 18, 26].every(d => on(r, x, d, 9) < 0); };
        if (safe(f.r - 1, f.x)) pad.set('up', true);
        else if (f.r > 6 && !safe(f.r, f.x)) { if (safe(f.r, f.x - T)) pad.set('left', true); else if (safe(f.r, f.x + T)) pad.set('right', true); else if (f.r < 12) pad.set('down', true); }
        else if (f.r < 6 && (f.x < 30 || f.x > W - 30 || (f.r === 1 && t % 21 === 0))) { const k = f.x < W / 2 ? 1 : -1; if (on(f.r, f.x + k * T, 8, -3) >= 0) pad.set(k > 0 ? 'right' : 'left', true); }
      };
      return g;
    }
  });
}

/* ===== Fassalarm: Eine Krake rollt Fässer über ein schwankendes Schiff, die Maus will zur Glocke ===== */
{
  const W = 224, H = 240, OBEN = 5, KX = 208;
  /* Decks: links, Höhe, rechts. Leitern: Deck, Ort */
  const PL = [[0, 226, 224], [24, 183, 224], [0, 140, 200], [24, 97, 224], [0, 54, 224], [66, 26, 118]], LAD = [[0, 36], [0, 128], [1, 88], [1, 196], [2, 30], [2, 150], [3, 176], [3, 74], [4, 92]];
  PL[4][0] = 24; PL[3][0] = 0; PL[3][2] = 200; PL[2][0] = 24; PL[2][2] = 224; PL[1][0] = 0; PL[1][2] = 200;
  const maus = (c, x, y, f, pose, st) => {
    c.save(); c.translate(x, y); if (f) c.scale(-1, 1); const o = (a, b, q, w, col) => { c.fillStyle = col; c.beginPath(); c.ellipse(a, b, q, w, 0, 0, TAU); c.fill(); }, k = pose === 'c' ? (st % 14 < 7 ? 1 : -1) : pose === 'j' ? 2 : Math.sin(st * .5) * 2;
    c.strokeStyle = '#e8a0a8'; c.lineWidth = 1; c.beginPath(); c.moveTo(-3, -3); c.quadraticCurveTo(-8, -2, -7, -7); c.stroke(); o(-1.6 - k, -1, 2, 1.2, '#24406a'); o(1.6 + k, -1, 2, 1.2, '#24406a'); c.fillStyle = '#2a8ac0'; c.beginPath(); c.moveTo(-2.2, -9); c.lineTo(2.4, -9); c.lineTo(4, -1.8); c.lineTo(-4, -1.8); c.fill(); c.fillStyle = '#fff'; c.fillRect(-3.4, -4.6, 6.8, 1);
    o(-2.8, -13.6, 2.5, 2.5, '#9a94a8'); o(-2.8, -13.6, 1.4, 1.4, '#ffb8c0'); o(0, -11, 3.7, 3.1, '#b8b2c6'); if (pose !== 'c') { o(3.4, -10.4, 1.9, 1.4, '#d8d2e2'); o(5, -10.6, .8, .8, '#e85a7a'); o(1.6, -11.6, .8, .9, '#1a1428'); } o(2, -14, 2.4, 2.4, '#9a94a8'); o(2, -14, 1.3, 1.3, '#ffb8c0'); c.fillStyle = '#fff'; c.fillRect(-3.4, -8.9, 6.6, 1.5); c.fillStyle = '#e85a7a'; c.fillRect(-1, -8.6, 2, 2.4); if (pose === 'c') { o(-4, -9 - k, 1.3, 1.3, '#b8b2c6'); o(4, -9 + k, 1.3, 1.3, '#b8b2c6'); } c.restore();
  };
  const krake = (c, x, y, r, t, wurf) => {
    c.save(); c.translate(x, y); c.scale(r, r); c.lineCap = 'round'; for (let i = 0; i < 6; i++) { const q = i - 2.5, h = wurf && i < 2; c.strokeStyle = i % 2 ? '#5a3ab8' : '#6f4ad0'; c.lineWidth = .24; c.beginPath(); c.moveTo(q * .22, .3); h ? c.quadraticCurveTo(-1, .2, -1.15 + i * .1, -.55 + i * .2) : c.quadraticCurveTo(q * .34, .75, q * .44 + Math.sin(t * .08 + i) * .08, .92); c.stroke(); }
    c.fillStyle = '#7f5ae0'; c.beginPath(); c.ellipse(0, -.2, .72, .74, 0, 0, TAU); c.fill(); c.fillStyle = '#9f80f0'; for (const [a, b, q] of [[-.36, -.62, .12], [-.1, -.76, .08], [.42, -.5, .1]]) { c.beginPath(); c.arc(a, b, q, 0, TAU); c.fill(); } for (const q of [-1, 1]) { c.fillStyle = '#fff'; c.beginPath(); c.ellipse(q * .27, -.12, .2, .24, 0, 0, TAU); c.fill(); c.fillStyle = '#1a1038'; c.beginPath(); c.arc(q * .27 - .05, -.08, .11, 0, TAU); c.fill(); c.strokeStyle = '#3a2080'; c.lineWidth = .08; c.beginPath(); c.moveTo(q * .1, -.34); c.lineTo(q * .5, -.48); c.stroke(); } c.strokeStyle = '#3a2080'; c.beginPath(); c.arc(0, .3, .16, .3, Math.PI - .3); c.stroke();
    c.fillStyle = '#20305a'; c.beginPath(); c.ellipse(0, -.84, .46, .14, 0, 0, TAU); c.fill(); c.beginPath(); c.arc(0, -.86, .3, Math.PI, 0); c.fill(); c.fillStyle = '#ffd23e'; c.fillRect(-.07, -1.06, .14, .14); c.restore();
  };
  const barrel = (c, x, y, r, a) => { c.save(); c.translate(x, y); c.rotate(a); c.scale(r, r); c.fillStyle = '#0f5a58'; c.beginPath(); c.arc(0, 0, 1, 0, TAU); c.fill(); c.fillStyle = '#2ab0a0'; c.beginPath(); c.arc(0, 0, .76, 0, TAU); c.fill(); c.strokeStyle = '#178078'; c.lineWidth = .12; for (const q of [-.3, .1, .5]) { c.beginPath(); c.moveTo(q - .1, -.66); c.lineTo(q - .1, .66); c.stroke(); } c.fillStyle = '#ffe9c2'; c.beginPath(); c.arc(-.3, -.28, .2, 0, TAU); c.fill(); c.restore(); };
  GAMES.push({
    id: 'fass', title: 'Fassalarm', like: 'Maus gegen Krake auf hoher See', W, H, seed: 15000,
    col: { body: '#22508c', trim: '#ffd23e', deep: '#14203f', pop: '#9f80f0' },
    ctl: [['← →', 'Laufen'], ['↑ ↓', 'Klettern'], ['Leertaste', 'Springen']], touch: { dirs: 1, a: 'Sprung' },
    icon(c, x, y, s) { krake(c, x, y, s * .48, 0); }, icon2(c, x, y, s) { barrel(c, x, y, s * .42, .5); },
    create({ sfx, ev }) {
      const g = { score: 0, lives: 3, over: false }, fx = new Sparks();
      let t = 0, neig = 0, h, bar, lvl = 0, bonus, dead = 0, win = 0, ham, msg = null, cd, thr = 0;
      const yAt = (i, x) => PL[i][1] + (x - W / 2) * neig; /* das ganze Schiff schwankt */
      const spawn = () => { h = { x: 14, y: 226, p: 0, m: 'g', vx: 0, vy: 0, f: 0, ham: 0, st: 0 }; bar = []; cd = 60; ham = [[118, 3], [150, 1]].map(([x, p]) => ({ x, p, on: 1 })); bonus = 5000; };
      const next = () => { lvl++; spawn(); };
      const pop = (x, y, s) => { msg = { x, y, s: String(s), t: 45 }; g.score += s; };
      next();
      const barrels = () => {
        if (--cd <= 0) { cd = Math.max(70, 165 - lvl * 16) + irnd(0, 40); thr = 26; bar.push({ x: KX - 16, y: yAt(4, KX - 16) - 5, p: 4, m: 'r', a: 0, vy: 0 }); }
        if (thr) thr--;
        bar = bar.filter(b => {
          if (b.m === 'l') { b.y += 1.1; b.a += .1; if (b.y >= yAt(b.p, b.x) - 5) { b.m = 'r'; } return true; }
          const dir = b.p % 2 ? 1 : -1, v = Math.max(.6, 1.05 + lvl * .09 + dir * neig * 14);
          if (b.m === 'f') { b.vy += .16; b.y += b.vy; b.x += dir * -.3; b.a += .15; if (b.y >= yAt(b.p, clamp(b.x, PL[b.p][0], PL[b.p][2])) - 5) { b.m = 'r'; b.vy = 0; } return true; }
          const ox = b.x; b.x += dir * v; b.a += dir * .2; b.y = yAt(b.p, b.x) - 5;
          const l = b.p > 0 && LAD.find(l => l[0] === b.p - 1 && (l[1] - ox) * (l[1] - b.x) <= 0);
          if (l && Math.random() < .24 && h.y > b.y) { b.x = l[1]; b.m = 'l'; b.p--; return true; }
          if (b.p === 0) return b.x > -8;
          if (b.x > PL[b.p][2] + 3 || b.x < PL[b.p][0] - 3) { b.m = 'f'; b.p--; b.vy = 0; }
          return true;
        });
      };
      g.tick = pad => {
        t++; neig = Math.sin(t * .011) * Math.min(.05, .026 + lvl * .006); fx.tick(); if (msg && --msg.t <= 0) msg = null;
        if (win) { if (--win === 0) next(); return; }
        if (dead) { if (--dead === 0) { if (--g.lives <= 0) g.over = true; else spawn(); } return; }
        if (t % 6 === 0 && bonus > 0) bonus -= 10; if (bonus <= 0) { dead = 80; sfx('die'); return; }
        barrels(); const dx = pad.right - pad.left; if (h.ham) h.ham--;
        if (h.m === 'g') {
          if (dx) { h.x = clamp(h.x + dx * 1.15, 5, W - 5); h.f = dx < 0 ? 1 : 0; if (++h.st % 14 === 0) sfx('blip', 150); } else h.st = 0;
          const P = PL[h.p]; if (h.x < P[0] - 3 || h.x > P[2] + 3) { h.m = 'j'; h.vy = 0; h.vx = dx * .7; } else h.y = yAt(h.p, h.x);
          const up = LAD.find(l => l[0] === h.p && Math.abs(l[1] - h.x) < 6), dn = LAD.find(l => l[0] === h.p - 1 && Math.abs(l[1] - h.x) < 6);
          if (h.m === 'g' && !h.ham && pad.up && up) { h.m = 'c'; h.l = up; h.x = up[1]; } else if (h.m === 'g' && !h.ham && pad.down && dn) { h.m = 'c'; h.l = dn; h.x = dn[1]; h.y += 2; }
          else if (h.m === 'g' && pad.hit.a && !h.ham) { h.m = 'j'; h.vy = -2.15; h.vx = dx * 1.15; h.did = new Set(); sfx('jump'); }
        } else if (h.m === 'c') {
          const v = (pad.down - pad.up) * .85; h.y += v; if (v) h.st++; const top = yAt(h.l[0] + 1, h.x), bot = yAt(h.l[0], h.x);
          if (h.y <= top) { h.m = 'g'; h.p = h.l[0] + 1; h.y = top; h.st = 0; if (h.p === OBEN) { win = 130; pop(h.x, h.y - 24, 1000 + bonus); sfx('level'); ev('katze'); } } else if (h.y >= bot) { h.m = 'g'; h.p = h.l[0]; h.y = bot; h.st = 0; }
        } else {
          const oy = h.y; h.vy += .125; h.y += h.vy; h.x = clamp(h.x + h.vx, 5, W - 5);
          if (h.vy > 0) for (let i = 0; i < PL.length; i++) { const P = PL[i], y = yAt(i, h.x); if (h.x >= P[0] - 3 && h.x <= P[2] + 3 && oy <= y + 2.5 && h.y >= y) { h.m = 'g'; h.p = i; h.y = y; break; } }
          for (const b of bar) if (h.did && !h.did.has(b) && Math.abs(b.x - h.x) < 5 && b.y > h.y && b.y - h.y < 26) { h.did.add(b); pop(h.x, h.y - 24, 100); sfx('coin'); }
        }
        for (const k of ham) if (k.on && Math.abs(k.x - h.x) < 8 && Math.abs(yAt(k.p, k.x) - 14 - (h.y - 7)) < 13) { k.on = 0; h.ham = 480; sfx('power'); }
        for (const b of [...bar]) {
          const ex = b.x - h.x, ey = b.y - (h.y - 7);
          if (h.ham && Math.abs(ey) < 14 && Math.abs(ex + (h.f ? 9 : -9)) < 11) { bar.splice(bar.indexOf(b), 1); fx.burst(b.x, b.y, '#2ab0a0', 18); pop(b.x, b.y - 14, 300); sfx('boom', .4); continue; }
          if (Math.abs(ex) < 7 && Math.abs(ey) < 10) { dead = 90; sfx('die'); return; }
        }
        if (h.p === 4 && h.x > KX - 18 && Math.abs(h.y - yAt(4, h.x)) < 16) { dead = 90; sfx('die'); }
      };
      g.draw = c => {
        const him = c.createLinearGradient(0, 0, 0, H); him.addColorStop(0, '#14203f'); him.addColorStop(.7, '#3a4a86'); him.addColorStop(1, '#e88a6a'); c.fillStyle = him; c.fillRect(0, 0, W, H); c.fillStyle = '#ffe9c2'; c.beginPath(); c.arc(176, 24, 9, 0, TAU); c.fill(); for (let i = 0; i < 26; i++) c.fillRect(i * 61 % W, i * 37 % 110, 1, 1);
        c.save(); c.translate(W / 2, 0); c.transform(1, neig, -neig, 1, 0, 0); c.translate(-W / 2, 0); c.fillStyle = '#4a2c1c'; c.fillRect(109, 0, 6, 226); c.fillStyle = 'rgba(255,233,194,.13)'; for (const [a, b, d] of [[34, 60, 72], [122, 60, 72], [30, 146, 78], [120, 146, 80]]) { c.beginPath(); c.moveTo(a, b); c.quadraticCurveTo(a + d / 2, b + 12, a + d, b); c.lineTo(a + d - 6, b + 66); c.quadraticCurveTo(a + d / 2, b + 78, a + 6, b + 66); c.fill(); } c.restore();
        c.strokeStyle = '#d8b888'; c.lineWidth = 1.2; for (const [i, x] of LAD) { const a = yAt(i + 1, x), b = yAt(i, x); c.beginPath(); c.moveTo(x - 5, a); c.quadraticCurveTo(x - 4, (a + b) / 2, x - 5, b); c.moveTo(x + 5, a); c.quadraticCurveTo(x + 4, (a + b) / 2, x + 5, b); for (let y = b - 5; y > a; y -= 6) { c.moveTo(x - 5, y); c.quadraticCurveTo(x, y + 1.6, x + 5, y); } c.stroke(); }
        PL.forEach(([a, , d], i) => { for (let x = a; x < d; x += 8) { const y = yAt(i, x + 4); c.fillStyle = (x / 8 + i) % 3 < 1 ? '#b8743c' : '#a8642f'; c.fillRect(x, y, 7.6, 5); c.fillStyle = '#d89a5a'; c.fillRect(x, y, 7.6, 1.2); c.fillStyle = '#5a3018'; c.fillRect(x, y + 5, 8, 1.6); } });
        for (let i = 0; i < 3; i++) barrel(c, 218 - i % 2 * 9, yAt(4, 216) - 5 - (i > 1 ? 8 : 0), 4.6, 0); krake(c, KX - 7, yAt(4, KX) - 11, 12, t, thr > 10);
        const gy = yAt(OBEN, 78); c.strokeStyle = '#5a3018'; c.lineWidth = 2; c.beginPath(); c.moveTo(71, gy); c.lineTo(71, gy - 19); c.lineTo(80, gy - 19); c.stroke(); c.save(); c.translate(79, gy - 18); c.rotate(win ? Math.sin(t * .4) * .7 : -neig * 5); c.fillStyle = '#ffd23e'; c.beginPath(); c.moveTo(-2, 0); c.quadraticCurveTo(-3, 6, -6, 10); c.lineTo(6, 10); c.quadraticCurveTo(3, 6, 2, 0); c.fill(); c.fillStyle = '#c88a10'; c.fillRect(-6, 9, 12, 1.6); c.beginPath(); c.arc(0, 12, 1.7, 0, TAU); c.fill(); c.restore(); if (win) txt(c, 'DING DONG!', 122, 12, '#ffd23e');
        const schirm = (x, y, a, q) => { c.save(); c.translate(x, y); c.rotate(a); c.strokeStyle = '#5a3018'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(0, -7); c.lineTo(0, 5); c.stroke(); for (let i = 0; i < 4; i++) { c.fillStyle = i % 2 ? '#fff6e0' : '#ff5a8a'; c.beginPath(); c.moveTo(0, -7 - q); c.arc(0, -5, 7 + q, Math.PI + i * Math.PI / 4, Math.PI + (i + 1) * Math.PI / 4); c.fill(); } c.restore(); };
        for (const k of ham) if (k.on) schirm(k.x, yAt(k.p, k.x) - 8, 0, 0); for (const b of bar) barrel(c, b.x, b.y, 5, b.a);
        if (!dead || t % 12 < 6) { maus(c, h.x, h.y, h.f, h.m, h.st); if (h.ham && (h.ham > 90 || t % 8 < 5)) schirm(h.x + (h.f ? -9 : 9), h.y - 7, (h.f ? -1 : 1) * (1.5 + Math.sin(t * .5) * .3), 2); }
        c.fillStyle = 'rgba(30,110,150,.85)'; c.beginPath(); c.moveTo(0, H); for (let x = 0; x <= W; x += 6) c.lineTo(x, 235 + Math.sin(x * .09 + t * .05) * 1.6); c.lineTo(W, H); c.fill();
        fx.draw(c); if (msg) txt(c, msg.s, clamp(msg.x, 20, W - 20), msg.y, '#fff', 'center');
        txt(c, 'STUFE ' + lvl, 5, 6, '#ffd23e'); txt(c, String(bonus), 5, 18, '#fff');
      };
      g.bot = pad => {
        for (const k of PADKEYS) pad.set(k, false); if (dead || win) return;
        if (h.m === 'c') { pad.set('up', true); return; }
        const l = LAD.filter(l => l[0] === h.p).reduce((a, b) => !a || Math.abs(b[1] - h.x) < Math.abs(a[1] - h.x) ? b : a, null); if (!l) return;
        const near = bar.find(b => Math.abs(b.y - (h.y - 5)) < 12 && Math.abs(b.x - h.x) < 23 && Math.abs(b.x - h.x) > 9);
        if (near && h.m === 'g') { pad.set('a', true); pad.set(near.x > h.x ? 'right' : 'left', true); return; }
        if (Math.abs(l[1] - h.x) < 3) { if (!bar.some(b => Math.abs(b.x - h.x) < 14 && b.y < h.y - 8 && b.y > h.y - 50)) pad.set('up', true); } else pad.set(l[1] > h.x ? 'right' : 'left', true);
      };
      return g;
    }
  });
}

/* ===== Turbopiste ===== */
{
  const W = 320, H = 232, SEG = 200, ROAD = 1000, CAMY = 1000, DEP = .84, VIS = 110, MAX = 118, PZ = CAMY * DEP;
  const mkcv = (w, h, f) => { const v = document.createElement('canvas'); v.width = w; v.height = h; f(v.getContext('2d')); return v; };
  const carArt = (col, dark) => mkcv(64, 36, c => {
    c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(2, 31, 60, 5); c.fillStyle = '#0d0d12'; c.fillRect(4, 22, 13, 13); c.fillRect(47, 22, 13, 13);
    c.fillStyle = dark; c.beginPath(); c.moveTo(14, 13); c.lineTo(20, 2); c.lineTo(44, 2); c.lineTo(50, 13); c.fill(); c.fillStyle = '#1b2b45'; c.beginPath(); c.moveTo(17, 13); c.lineTo(22, 4); c.lineTo(42, 4); c.lineTo(47, 13); c.fill(); c.fillStyle = '#4a6b95'; c.fillRect(24, 5, 6, 3);
    c.fillStyle = col; c.beginPath(); c.roundRect(3, 12, 58, 15, 4); c.fill(); c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(6, 13, 52, 2); c.fillStyle = dark; c.fillRect(3, 23, 58, 4);
    c.fillStyle = '#ff2a2a'; c.fillRect(6, 17, 11, 5); c.fillRect(47, 17, 11, 5); c.fillStyle = '#ffd8a0'; c.fillRect(8, 18, 3, 3); c.fillRect(53, 18, 3, 3); c.fillStyle = '#f4f4f4'; c.fillRect(25, 18, 14, 5); c.fillStyle = '#333'; c.fillRect(27, 20, 10, 1);
  });
  const ME = carArt('#ff4a2a', '#b8260f'), CARS = [carArt('#ffd23e', '#c08a10'), carArt('#3aa0ff', '#1b5fb0'), carArt('#f4f4f4', '#a8a8b8'), carArt('#3ac07a', '#1a7a4a')];
  const PALM = mkcv(60, 90, c => { c.strokeStyle = '#7a4a2a'; c.lineWidth = 5; c.beginPath(); c.moveTo(28, 90); c.quadraticCurveTo(24, 50, 32, 24); c.stroke(); for (const [x, y] of [[4, 34], [8, 14], [28, 4], [52, 12], [58, 32], [44, 42]]) { c.strokeStyle = '#1f7a4a'; c.lineWidth = 6; c.beginPath(); c.moveTo(32, 24); c.quadraticCurveTo((32 + x) / 2, Math.min(24, y) - 6, x, y); c.stroke(); c.strokeStyle = '#3fb06a'; c.lineWidth = 2; c.stroke(); } });
  const BUSH = mkcv(48, 26, c => { c.fillStyle = '#2a6a3a'; for (const [x, y, r] of [[12, 16, 11], [26, 12, 12], [38, 17, 10]]) { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); } c.fillStyle = '#4a9a4a'; for (const [x, y, r] of [[11, 12, 5], [25, 7, 6], [38, 13, 4]]) { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); } });
  const SIGN = d => mkcv(48, 48, c => { c.fillStyle = '#555'; c.fillRect(8, 26, 4, 22); c.fillRect(36, 26, 4, 22); c.fillStyle = '#d02a2a'; c.fillRect(0, 2, 48, 26); c.fillStyle = '#fff'; for (const x of [8, 22, 36]) { c.beginPath(); c.moveTo(x - 4 * d, 6); c.lineTo(x + 5 * d, 15); c.lineTo(x - 4 * d, 24); c.lineTo(x - 9 * d + 4 * d, 24); c.lineTo(x, 15); c.lineTo(x - 5 * d, 6); c.fill(); } });
  const SR = SIGN(1), SL = SIGN(-1);
  const GATE = mkcv(200, 80, c => { c.fillStyle = '#ddd'; c.fillRect(0, 0, 8, 80); c.fillRect(192, 0, 8, 80); c.fillStyle = '#ffd23e'; c.fillRect(0, 0, 200, 24); for (let i = 0; i < 25; i++) for (let j = 0; j < 2; j++) { c.fillStyle = (i + j) % 2 ? '#111' : '#fff'; c.fillRect(i * 8, 24 + j * 5, 8, 5); } txt(c, 'KONTROLLE', 100, 5, '#b8260f', 'center', 16); });
  const SKY = mkcv(640, 130, c => {
    const s = c.createLinearGradient(0, 0, 0, 130); s.addColorStop(0, '#2b2a6b'); s.addColorStop(.45, '#c04a7a'); s.addColorStop(.8, '#ff9a4a'); s.addColorStop(1, '#ffd98a'); c.fillStyle = s; c.fillRect(0, 0, 640, 130);
    c.fillStyle = '#fff0b0'; c.beginPath(); c.arc(330, 92, 26, 0, TAU); c.fill(); c.fillStyle = '#ff9a4a'; for (let i = 0; i < 4; i++) c.fillRect(300, 92 + i * 7, 60, 1 + i);
    for (const [col, b, a, f] of [['#8a3a74', 104, 14, 5], ['#5a2a62', 116, 10, 9]]) { c.fillStyle = col; c.beginPath(); c.moveTo(0, 130); for (let x = 0; x <= 640; x += 8) c.lineTo(x, b - Math.abs(Math.sin(x / 640 * Math.PI * f)) * a - Math.abs(Math.sin(x / 640 * Math.PI * f * 2)) * 6); c.lineTo(640, 130); c.fill(); }
  });
  GAMES.push({
    id: 'turbo', title: 'Turbopiste', like: 'Rennen im Abendrot', W, H, seed: 6000,
    col: { body: '#ff6a3a', trim: '#ffd98a', deep: '#2b2a6b', pop: '#c04a7a' },
    ctl: [['← →', 'Lenken'], ['↑ / Leertaste', 'Gas'], ['↓', 'Bremse']], touch: { dirs: 1, a: 'Gas', b: 'Bremse' },
    icon(c, x, y, s) { big(c, ME, x, y, s); }, icon2(c, x, y, s) { big(c, PALM, x, y, s); },
    create({ sfx, ev }) {
      const g = { score: 0, lives: 0, over: false }, road = [];
      const add = (n, cu, hi) => { const y0 = road.length ? road[road.length - 1].y : 0; for (let i = 0; i < n; i++) { const k = i / n, e = Math.sin(k * Math.PI); road.push({ c: cu * Math.min(1, e * 1.6), y: y0 + hi * (1 - Math.cos(k * Math.PI)) / 2, o: [] }); } };
      add(60, 0, 0); let cl = 0;
      for (let i = 0; i < 26; i++) { const h = Math.abs(cl) > 2600 ? -Math.sign(cl) * 1400 : pick([0, 0, 900, -900, 1500, -1500]); cl += h; add(irnd(40, 80), pick([0, 2.2, -2.2, 3.4, -3.4, 4.6, -4.6]), h); } add(70, 0, -cl); add(40, 0, 0);
      const L = road.length, LEN = L * SEG;
      road.forEach((s, i) => { if (i % 7 === 0) s.o.push([PALM, (i % 14 ? 1 : -1) * rnd(1.35, 1.9), 620]); if (i % 5 === 2) s.o.push([BUSH, pick([1, -1]) * rnd(1.5, 3.6), 560]); if (Math.abs(s.c) > 2 && i % 10 === 5) s.o.push([s.c > 0 ? SR : SL, s.c > 0 ? -1.32 : 1.32, 420]); });
      const CP = [1, 2, 3].map(k => Math.floor(L * k / 3) - 20); CP.forEach(i => road[i].o.push([GATE, 0, 2500]));
      const cars = Array.from({ length: 26 }, () => ({ z: rnd(30, L) * SEG, x: pick([-.62, 0, .62]) + rnd(-.08, .08), v: rnd(42, 72), s: pick(CARS) }));
      let z = 0, x = 0, v = 0, t = 0, time = 45 * 60, dist = 0, laps = 0, sky = 0, wait = 100, msg = null, tilt = 0, shake = 0;
      const at = q => road[((Math.floor(q / SEG) % L) + L) % L];
      g.tick = pad => {
        t++; if (msg && --msg.t <= 0) msg = null; if (shake) shake--;
        for (const k of cars) k.z = (k.z + k.v) % LEN;
        if (wait > 0) { if (wait % 33 === 1) sfx('blip', wait > 2 ? 440 : 880); wait--; return; }
        const s = at(z + PZ), r = v / MAX, gas = pad.up || pad.a, br = pad.down || pad.b;
        v += gas ? .75 * (1.12 - r) : -.35; if (br) v -= 1.9; if (Math.abs(x) > 1.05 && v > 38) v -= 2.4; v = clamp(v, 0, MAX);
        const st = pad.right - pad.left; tilt = lerp(tilt, st, .2); x = clamp(x + st * .036 * Math.min(1, r * 1.8) - s.c * .0062 * r * r, -2.1, 2.1); if (Math.abs(s.c) > 3 && st && r > .85 && t % 16 === 0) sfx('skid');
        const old = Math.floor((z + PZ) / SEG) % L; z += v; sky += s.c * r * .35; if (z >= LEN) { z -= LEN; laps++; if (laps === 1) ev('runde'); }
        const now = Math.floor((z + PZ) / SEG) % L;
        for (const c of CP) if ((now - old + L) % L < 5 && old !== now && (c - old + L) % L > 0 && (c - old + L) % L <= (now - old + L) % L) { const add = Math.max(9, 16 - laps * 2); time += add * 60; g.score += 500; msg = { s: '+' + add + ' SEKUNDEN', t: 100 }; sfx('level'); }
        dist += v; if (dist > 400) { g.score += Math.floor(dist / 400); dist %= 400; }
        for (const c of cars) { const d = ((c.z - z - PZ) % LEN + LEN) % LEN; if ((d < 170 || d > LEN - 60) && Math.abs(c.x - x) < .43 && v > c.v) { v = c.v * .45; shake = 16; c.z = (c.z + 260) % LEN; sfx('boom', .6); } }
        if (t % 6 === 0) sfx('engine', r);
        if (--time <= 0) g.over = true;
      };
      g.draw = c => {
        const jx = shake ? rnd(-3, 3) : 0; c.save(); c.translate(jx, 0);
        const sx = ((sky * 2) % 640 + 640) % 640; c.drawImage(SKY, -sx, 0); c.drawImage(SKY, 640 - sx, 0);
        const b = Math.floor(z / SEG), pc = (z % SEG) / SEG, pz = z + PZ, ps = at(pz), pn = at(pz + SEG), camY = CAMY + lerp(ps.y, pn.y, (pz % SEG) / SEG);
        let cx = 0, dx = -at(z).c * pc, maxy = H; const prj = [];
        const P = (wy, wz, off) => { const k = DEP / Math.max(1, wz); return { x: W / 2 + k * (off - x * ROAD) * W / 2, y: Math.round(H / 2 - k * (wy - camY) * H / 2), w: k * ROAD * W / 2, k }; };
        c.fillStyle = '#c98a4a'; c.fillRect(-4, 129, W + 8, H);
        for (let n = 0; n < VIS; n++) {
          const i = (b + n) % L, s = road[i], nx = road[(i + 1) % L], z1 = (n - pc) * SEG, p1 = P(s.y, z1, cx), p2 = P(nx.y, z1 + SEG, cx + dx);
          prj[n] = { p: p1, clip: maxy, s, i }; cx += dx; dx += s.c;
          if (z1 < 60 || p2.y >= maxy || p2.y >= p1.y) continue;
          const q = Math.floor((b + n) / 3) % 2, y1 = Math.min(p1.y, maxy + 2), po = (a, e, col) => { c.fillStyle = col; c.beginPath(); c.moveTo(p1.x + p1.w * a, p1.y); c.lineTo(p1.x + p1.w * e, p1.y); c.lineTo(p2.x + p2.w * e, p2.y); c.lineTo(p2.x + p2.w * a, p2.y); c.fill(); };
          c.fillStyle = q ? '#e0a45a' : '#d6974c'; c.fillRect(-4, p2.y, W + 8, y1 - p2.y);
          po(-1.14, 1.14, q ? '#f4f4f4' : '#d8362a'); po(-1, 1, q ? '#55505f' : '#5b5666'); if (q) { po(-.345, -.32, '#f4f4f4'); po(.32, .345, '#f4f4f4'); }
          maxy = p2.y;
        }
        const spr = (im, px, w, py, clip) => { const h = w * im.height / im.width, y = py - h; if (y >= clip || w < 1 || px > W + w || px < -w) return; const vis = Math.min(h, clip - y); c.drawImage(im, 0, 0, im.width, im.height * vis / h, px - w / 2, y, w, vis); };
        c.imageSmoothingEnabled = false;
        for (let n = VIS - 1; n > 1; n--) {
          const { p, clip, s, i } = prj[n]; if ((n - pc) * SEG < 120) continue;
          for (const [im, o, w] of s.o) spr(im, p.x + p.w * o, p.k * w * W / 2, p.y, clip);
          for (const k of cars) if (Math.floor(k.z / SEG) === i) { const f = (k.z % SEG) / SEG, q = prj[n + 1]?.p || p; spr(k.s, lerp(p.x, q.x, f) + lerp(p.w, q.w, f) * k.x, lerp(p.k, q.k, f) * 440 * W / 2, lerp(p.y, q.y, f), clip + 1); }
        }
        const bob = v > 5 && t % 6 < 3 ? 1 : 0; c.save(); c.translate(W / 2 + tilt * 5, H - 26); c.transform(1, tilt * .05, -tilt * .12, 1, 0, 0); c.drawImage(ME, -37, -20 + bob, 74, 42); c.restore(); c.restore();
        txt(c, 'ZEIT', W / 2, 6, '#fff', 'center'); txt(c, String(Math.ceil(time / 60)), W / 2, 17, time < 600 && t % 30 < 15 ? '#ff4b3a' : '#ffd23e', 'center', 16); txt(c, Math.round(v / MAX * 260) + ' KM/H', W - 6, 6, '#fff', 'right'); txt(c, 'RUNDE ' + (laps + 1), 6, 6, '#fff');
        if (wait > 0) txt(c, String(Math.ceil(wait / 33)), W / 2, 62, '#fff', 'center', 32); else if (t < 160) txt(c, 'LOS!', W / 2, 62, '#ffd23e', 'center', 32); if (msg) txt(c, msg.s, W / 2, 56, '#ffd23e', 'center', 16);
      };
      g.bot = pad => { let tx = 0; const s = at(z + PZ + 600); for (const c of cars) { const d = ((c.z - z - PZ) % LEN + LEN) % LEN; if (d < 2600 && Math.abs(c.x - x) < .55) tx = c.x > 0 ? c.x - .75 : c.x + .75; } tx = clamp(tx + s.c * .06, -.85, .85); pad.set('left', x > tx + .06); pad.set('right', x < tx - .06); pad.set('a', true); };
      return g;
    }
  });
}
