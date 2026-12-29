'use strict';
/* Mondflipper: ein richtiger Flippertisch. Gezeichnet wird von oben, in der Halle liegt das Bild unter Glas auf dem Tisch.
   Maße in Spielfeldpunkten: 200 breit, 360 lang, Kugelradius 5. */
{
  const W = 200, H = 360, R = 5, G = .062, SUB = 8;
  const FL = [{ x: 60, y: 319, s: 1 }, { x: 126, y: 319, s: -1 }], FLEN = 27, REST = .47, UP = -.52;
  const BUMP = [[66, 122, 13], [120, 116, 13], [93, 158, 13]], KR = [158, 178], LANE = [[72, 62], [97, 58], [122, 62]], TOR = [[14, 196], [14, 212], [14, 228]];
  /* feste Kanten: x1,y1,x2,y2,Federung */
  const SEG = []; const seg = (a, b, c, d, e = .35, k = '') => SEG.push({ a, b, c, d, e, k });
  for (let i = 0; i < 28; i++) { const p = Math.PI + i / 28 * Math.PI, q = Math.PI + (i + 1) / 28 * Math.PI; seg(100 + 96 * Math.cos(p), 100 + 96 * Math.sin(p), 100 + 96 * Math.cos(q), 100 + 96 * Math.sin(q), .2); }
  seg(4, 100, 4, 190); seg(4, 190, 9, 192); seg(9, 192, 9, 236); seg(9, 236, 4, 240); seg(4, 240, 4, 372); seg(196, 100, 196, 372); seg(182, 104, 182, 372);
  seg(20, 266, 20, 298); seg(20, 298, 58, 317, .15); seg(166, 266, 166, 298); seg(166, 298, 128, 317, .15);
  seg(35, 264, 35, 288); seg(35, 288, 55, 299); seg(35, 264, 55, 299, .5, 'L'); seg(151, 264, 151, 288); seg(151, 288, 131, 299); seg(151, 264, 131, 299, .5, 'R');
  for (const x of [59, 84, 110, 135]) seg(x, 52, x, 70, .4);
  seg(182, 150, 168, 164, .3); seg(182, 206, 170, 194, .3);
  const GATE = { a: 182, b: 104, c: 193, d: 74, e: .3, k: 'gate' };
  const near = (s, x, y) => { const dx = s.c - s.a, dy = s.d - s.b, t = clamp(((x - s.a) * dx + (y - s.b) * dy) / (dx * dx + dy * dy), 0, 1); return [s.a + dx * t, s.b + dy * t, t]; };
  const FONT = '"Bungee", "Arial Black", sans-serif';
  let boden;
  const feld = () => {
    if (boden) return boden; const S = 3; boden = document.createElement('canvas'); boden.width = W * S; boden.height = H * S; const c = boden.getContext('2d'); c.scale(S, S);
    const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#141a4d'); g.addColorStop(.55, '#3a2a7a'); g.addColorStop(1, '#8a2f6a'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    let s = 11; const r = (a, b) => (s = s * 16807 % 2147483647, a + s / 2147483647 * (b - a)); for (let i = 0; i < 120; i++) { c.fillStyle = pick(['#fff', '#ffe9a8', '#9fd6ff']); c.globalAlpha = r(.3, .9); const q = r(.4, 1.2); c.beginPath(); c.arc(r(6, 180), r(6, 260), q, 0, TAU); c.fill(); } c.globalAlpha = 1;
    /* Mond in der Mitte, Komet darüber */
    c.fillStyle = '#ffe2a0'; c.beginPath(); c.arc(93, 226, 37, 0, TAU); c.fill(); c.fillStyle = '#f2c469'; c.beginPath(); c.arc(93, 226, 37, .3, 2.4); c.arc(84, 214, 40, 1.9, .75, true); c.fill(); c.fillStyle = '#e0a94e'; for (const [x, y, q] of [[78, 212, 6], [104, 206, 4], [110, 232, 7], [88, 243, 5], [72, 234, 3]]) { c.beginPath(); c.arc(x, y, q, 0, TAU); c.fill(); }
    c.fillStyle = '#ff6fb1'; c.beginPath(); c.moveTo(28, 158); c.quadraticCurveTo(60, 92, 146, 88); c.quadraticCurveTo(76, 108, 40, 166); c.fill(); c.fillStyle = '#ffd23e'; c.beginPath(); c.moveTo(30, 160); c.quadraticCurveTo(66, 104, 130, 92); c.quadraticCurveTo(72, 114, 38, 164); c.fill(); c.fillStyle = '#fff6d8'; c.beginPath(); c.arc(33, 162, 7, 0, TAU); c.fill();
    c.fillStyle = '#0d1030'; c.fillRect(182, 104, 18, H); c.fillRect(0, 240, 4, 130);
    /* Rahmen außen */
    c.fillStyle = '#2a1408'; c.beginPath(); c.rect(0, 0, W, 104); c.moveTo(196, 100); c.arc(100, 100, 96, 0, Math.PI, true); c.lineTo(4, 104); c.lineTo(196, 104); c.fill('evenodd'); c.fillRect(0, 100, 4, H); c.fillRect(196, 100, 4, H); c.fillStyle = '#2a1408'; c.fillRect(0, 190, 9, 50);
    for (const T of [[[35, 264], [35, 288], [55, 299]], [[151, 264], [151, 288], [131, 299]]]) { c.fillStyle = '#ff7424'; c.beginPath(); T.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.fill(); }
    c.lineCap = 'round'; for (const [w, q] of [[4.4, '#6a7090'], [2, '#eef2ff']]) { c.lineWidth = w; c.strokeStyle = q; for (const e of SEG.slice(28)) { if (e.a === e.c && (e.a === 4 || e.a === 196)) continue; c.beginPath(); c.moveTo(e.a, e.b); c.lineTo(e.c, e.d); c.stroke(); } c.beginPath(); c.arc(100, 100, 97, Math.PI, 0); c.stroke(); }
    return boden;
  };
  GAMES.push({
    id: 'flipper', title: 'Mondflipper', like: 'Flippertisch', W, H, scale: 3, seed: 20000, bau: 'flipper',
    col: { body: '#3a2a7a', trim: '#ffd23e', deep: '#141a4d', pop: '#ff6fb1' },
    ctl: [['←', 'Linker Hebel'], ['→', 'Rechter Hebel'], ['Leertaste', 'Halten und loslassen: Kugel abschießen'], ['↑', 'Rütteln']], touch: { flip: 1, a: 'Schuss' },
    icon(c, x, y, s) { c.fillStyle = '#ffe2a0'; c.beginPath(); c.arc(x, y, s * .46, 0, TAU); c.fill(); c.fillStyle = '#e0a94e'; for (const [a, b, q] of [[-.17, -.14, .09], [.16, -.2, .06], [.2, .12, .11], [-.1, .2, .07]]) { c.beginPath(); c.arc(x + a * s, y + b * s, q * s, 0, TAU); c.fill(); } },
    icon2(c, x, y, s) { c.save(); c.lineCap = 'round'; for (const k of [-1, 1]) { c.strokeStyle = '#fff'; c.lineWidth = s * .2; c.beginPath(); c.moveTo(x + k * s * .4, y - s * .02); c.lineTo(x + k * s * .1, y + s * .22); c.stroke(); c.strokeStyle = '#ff4b3a'; c.lineWidth = s * .12; c.stroke(); } const g = c.createRadialGradient(x - s * .06, y - s * .3, 0, x, y - s * .24, s * .17); g.addColorStop(0, '#fff'); g.addColorStop(1, '#8b93ad'); c.fillStyle = g; c.beginPath(); c.arc(x, y - s * .24, s * .17, 0, TAU); c.fill(); c.restore(); },
    create({ sfx, ev }) {
      const g = { score: 0, lives: 3, over: false, flash: [0, 0, 0], arm: [REST, REST], zug: 0 }, fx = new Sparks();
      let t = 0, balls = [], lanes = [0, 0, 0], tor = [1, 1, 1], torT = 0, mult = 1, krater = 0, sperre = 0, hold = null, multi = false, retten = 0, sling = [0, 0], msg = null, kick = 0, ruettel = 0, tilt = 0, werfen = 0;
      const sag = (s, z = 90) => { msg = { s, t: z }; }, plus = n => { g.score += n * mult; };
      const neu = (extra = {}) => { const b = { x: 189, y: 344, vx: 0, vy: 0, im: false, still: 0, ...extra }; balls.push(b); return b; };
      const start = () => { balls = []; neu(); retten = 0; tilt = 0; sag('KUGEL ' + (4 - g.lives), 100); };
      start();
      const prall = (b, px, py, e, r = R, wx = 0, wy = 0) => { let nx = b.x - px, ny = b.y - py; const d = Math.hypot(nx, ny); if (d >= r || d < 1e-6) return 0; nx /= d; ny /= d; b.x = px + nx * r; b.y = py + ny * r; const vn = (b.vx - wx) * nx + (b.vy - wy) * ny; if (vn >= 0) return 0; b.vx -= (1 + e) * vn * nx; b.vy -= (1 + e) * vn * ny; return -vn; };
      const step = (b, om) => {
        b.vy += G / SUB; b.x += b.vx / SUB; b.y += b.vy / SUB; if (!b.im && b.x < 172) { b.im = true; if (!retten && !multi) retten = 540; }
        for (const s of SEG) { if (b.y < Math.min(s.b, s.d) - R || b.y > Math.max(s.b, s.d) + R || b.x < Math.min(s.a, s.c) - R || b.x > Math.max(s.a, s.c) + R) continue; const [px, py] = near(s, b.x, b.y), v = prall(b, px, py, s.e); if (v > .7 && (s.k === 'L' || s.k === 'R')) { const k = s.k === 'L' ? 0 : 1, l = 3.1; b.vx += (k ? -1 : 1) * .868 * l; b.vy -= .496 * l + rnd(-.2, .2); sling[k] = 10; plus(10); sfx('bump'); } }
        if (b.im) { const [px, py] = near(GATE, b.x, b.y); prall(b, px, py, .3); }
        BUMP.forEach(([x, y, r], i) => { const dx = b.x - x, dy = b.y - y; if (dx * dx + dy * dy < (r + R) ** 2) { const v = prall(b, x, y, .5, r + R), d = Math.hypot(dx, dy) || 1; if (v >= 0 && g.flash[i] < 9) { b.vx += dx / d * 2.5 + rnd(-.25, .25); b.vy += dy / d * 2.5 + rnd(-.25, .25); g.flash[i] = 14; plus(100); sfx('bump'); fx.burst(b.x, b.y, '#ffd23e', 5, 1.2); } } });
        TOR.forEach(([x, y], i) => { if (tor[i] && b.x - R < x && b.y > y - 8 && b.y < y + 8) { b.x = x + R; if (b.vx < 0) b.vx *= -.5; tor[i] = 0; plus(300); sfx('target'); fx.burst(x, y, '#ff6fb1', 8); if (!tor.some(Boolean)) { krater = 1; torT = 130; sag('KRATER OFFEN!', 130); sfx('power'); } } });
        FL.forEach((f, i) => { const a = g.arm[i], tx = f.x + f.s * Math.cos(a) * FLEN, ty = f.y + Math.sin(a) * FLEN, [px, py, u] = near({ a: f.x, b: f.y, c: tx, d: ty }, b.x, b.y), w = om[i] * f.s, r = R + 4.4 - u * 1.6; prall(b, px, py, om[i] < 0 ? .3 : .12, r, -(py - f.y) * w, (px - f.x) * w); });
        const v = Math.hypot(b.vx, b.vy); if (v > 10) { b.vx *= 10 / v; b.vy *= 10 / v; }
      };
      g.tick = pad => {
        t++; fx.tick(); if (msg && --msg.t <= 0) msg = null; for (let i = 0; i < 3; i++) if (g.flash[i]) g.flash[i]--; for (let i = 0; i < 2; i++) if (sling[i]) sling[i]--; if (sperre) sperre--; if (kick) kick--; if (torT && --torT === 0) tor = [1, 1, 1];
        const tot = tilt > 3; if (ruettel && --ruettel === 0 && tilt && !tot) tilt--;
        if (pad.hit.up && !tot) { tilt++; ruettel = 150; kick = 8; sfx('drop'); for (const b of balls) if (b.im) { b.vx += rnd(-1.1, 1.1); b.vy -= rnd(.5, 1.3); } if (tilt > 3) { sag('TILT!', 160); sfx('die'); } }
        const L = pad.left && !tot, Rr = pad.right && !tot; if (pad.hit.left && !tot) sfx('flip'); if (pad.hit.right && !tot) { sfx('flip'); lanes.unshift(lanes.pop()); }
        /* Abschuss */
        const wart = balls.find(b => !b.im && b.x > 183 && b.y > 330 && Math.abs(b.vy) < .6);
        if (wart) { if (pad.a || pad.down) g.zug = Math.min(1, g.zug + .02); else if (g.zug > 0) { wart.vy = -(4.3 + g.zug * 3.1 + rnd(0, .12)); g.zug = 0; sfx('shoot'); } else if (wart.auto) { wart.vy = -6.6; wart.auto = false; sfx('shoot'); } } else g.zug = 0;
        for (let k = 0; k < SUB; k++) {
          const om = [L, Rr].map((on, i) => { const z = on ? UP : REST, a = g.arm[i], n = a + clamp(z - a, -.21 / SUB, .15 / SUB); g.arm[i] = n; return (n - a) * SUB; });
          for (const b of balls) if (b !== hold?.b) { step(b, om); if (!b.im && b.y > 344) { b.y = 344; b.vy = Math.min(0, b.vy * -.2); } }
        }
        /* Kugeln stoßen sich gegenseitig ab */
        for (let i = 0; i < balls.length; i++) for (let j = i + 1; j < balls.length; j++) { const a = balls[i], b = balls[j], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy); if (d < 2 * R && d > .01) { const nx = dx / d, ny = dy / d, o = (2 * R - d) / 2, v = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny; a.x -= nx * o; a.y -= ny * o; b.x += nx * o; b.y += ny * o; if (v < 0) { a.vx += v * nx * .95; a.vy += v * ny * .95; b.vx -= v * nx * .95; b.vy -= v * ny * .95; } } }
        for (const b of balls) {
          LANE.forEach(([x, y], i) => { if (Math.abs(b.x - x) < 9 && Math.abs(b.y - y) < 5 && b.lane !== i) { b.lane = i; plus(50); if (!lanes[i]) { lanes[i] = 1; sfx('target'); if (lanes.every(Boolean)) { lanes = [0, 0, 0]; mult = Math.min(5, mult + 1); g.score += 1000; sag('PUNKTE MAL ' + mult); sfx('level'); } } } }); if (b.y > 80) b.lane = -1;
          if (!hold && !sperre && Math.hypot(b.x - KR[0], b.y - KR[1]) < 7 && Math.hypot(b.vx, b.vy) < 6.5) {
            hold = { b, t: 55 }; b.x = KR[0]; b.y = KR[1]; b.vx = b.vy = 0;
            if (multi) { plus(3000); sag('JACKPOT!', 110); sfx('level'); fx.burst(...KR, '#ffd23e', 40, 2.6); } else if (krater) { krater = 0; multi = true; werfen = 2; plus(1000); sag('MULTIBALL!', 130); sfx('level'); ev('multi'); } else { plus(500); sag('KRATER ' + 500 * mult); sfx('coin'); }
          }
          /* festhängende Kugel anstupsen */
          b.still = b !== hold?.b && b.im && Math.hypot(b.vx, b.vy) < .12 && !L && !Rr ? b.still + 1 : 0; if (b.still > 150) { b.vx += rnd(-2, 2); b.vy -= 2; b.still = 0; }
        }
        if (hold && --hold.t <= 0) { hold.b.vx = -2.4; hold.b.vy = 1.2; hold = null; sperre = 45; sfx('shoot'); }
        if (werfen && t % 50 === 0 && !balls.some(b => !b.im)) { neu({ auto: true }); werfen--; retten = 600; }
        if (retten && balls.some(b => b.im)) retten--;
        const vorher = balls.length; balls = balls.filter(b => { if (b.y < H + 8) return true; if (retten > 0 && !tot) { werfen++; sag('KUGEL GERETTET', 70); } return false; });
        if (balls.length < vorher) { if (multi && balls.length + werfen <= 1) multi = false; if (!balls.length && !werfen) { sfx('die'); mult = 1; lanes = [0, 0, 0]; tor = [1, 1, 1]; torT = krater = 0; multi = false; if (--g.lives <= 0) g.over = true; else start(); } }
        if (!g.lives) g.lives = 0;
      };
      const lamp = (c, x, y, r, q, on) => { c.globalAlpha = on ? 1 : .28; c.fillStyle = q; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); if (on) { c.globalAlpha = .3; c.beginPath(); c.arc(x, y, r * 2, 0, TAU); c.fill(); } c.globalAlpha = 1; };
      g.draw = c => {
        c.save(); if (kick) c.translate(rnd(-1.5, 1.5), rnd(-1.5, 1.5)); c.drawImage(feld(), 0, 0, W, H); const bl = t % 20 < 10;
        LANE.forEach(([x, y], i) => lamp(c, x, y + 15, 3.4, '#5ff0c8', lanes[i])); c.textAlign = 'center'; c.textBaseline = 'middle';
        for (let i = 2; i <= 5; i++) { lamp(c, 63 + (i - 2) * 20, 276, 7, '#ffd23e', mult >= i); c.fillStyle = '#2a1408'; c.font = '7px ' + FONT; c.fillText(i + 'x', 63 + (i - 2) * 20, 276.5); }
        TOR.forEach(([x, y], i) => { c.fillStyle = tor[i] ? '#ff6fb1' : '#5a2050'; c.fillRect(tor[i] ? x - 5 : x - 7, y - 7, 5, 14); lamp(c, x + 9, y, 2.6, '#ff6fb1', !tor[i]); });
        const [kx, ky] = KR; c.fillStyle = '#05060f'; c.beginPath(); c.arc(kx, ky, 9, 0, TAU); c.fill(); c.lineWidth = 2.4; c.strokeStyle = krater || multi ? bl ? '#fff' : '#ffd23e' : '#8b93ad'; c.stroke(); if (krater || multi) for (let i = 0; i < 3; i++) { c.globalAlpha = (Math.floor(t / 8) + i) % 3 ? .3 : 1; c.fillStyle = '#ffd23e'; c.beginPath(); const x = 142 - i * 9, y = 192 + i * 9; c.moveTo(x, y - 5); c.lineTo(x + 5, y); c.lineTo(x - 1, y + 1); c.fill(); } c.globalAlpha = 1;
        BUMP.forEach(([x, y, r], i) => { const f = g.flash[i] > 0; c.fillStyle = f ? '#fff' : '#ff4b3a'; c.beginPath(); c.arc(x, y, r + (f ? 1.5 : 0), 0, TAU); c.fill(); c.fillStyle = f ? '#ffd23e' : '#fff6d8'; c.beginPath(); c.arc(x, y, r * .72, 0, TAU); c.fill(); c.fillStyle = '#ff4b3a'; c.beginPath(); c.arc(x, y, r * .4, 0, TAU); c.fill(); });
        if (sling[0]) { c.strokeStyle = '#fff'; c.lineWidth = 3; c.beginPath(); c.moveTo(35, 264); c.quadraticCurveTo(52, 276, 55, 299); c.stroke(); } if (sling[1]) { c.strokeStyle = '#fff'; c.lineWidth = 3; c.beginPath(); c.moveTo(151, 264); c.quadraticCurveTo(134, 276, 131, 299); c.stroke(); }
        c.strokeStyle = '#eef2ff'; c.lineWidth = 2; c.beginPath(); c.moveTo(GATE.a, GATE.b); c.lineTo(GATE.c, GATE.d); c.stroke();
        c.lineCap = 'round'; FL.forEach((f, i) => { const a = g.arm[i], x = f.x + f.s * Math.cos(a) * FLEN, y = f.y + Math.sin(a) * FLEN; for (const [w, q] of [[9.4, '#fff'], [6, '#ff4b3a']]) { c.lineWidth = w; c.strokeStyle = q; c.beginPath(); c.moveTo(f.x, f.y); c.lineTo(x, y); c.stroke(); } c.fillStyle = '#ffd23e'; c.beginPath(); c.arc(f.x, f.y, 2.6, 0, TAU); c.fill(); });
        c.fillStyle = '#c8cede'; c.fillRect(186, 350 + g.zug * 7, 7, 12); c.fillStyle = '#ff4b3a'; c.fillRect(184, 350, 3, -g.zug * 90);
        for (const b of balls) { c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.arc(b.x + 2, b.y + 3, R, 0, TAU); c.fill(); const q = c.createRadialGradient(b.x - 1.6, b.y - 2, .3, b.x, b.y, R); q.addColorStop(0, '#fff'); q.addColorStop(.5, '#cdd3e2'); q.addColorStop(1, '#6d7590'); c.fillStyle = q; c.beginPath(); c.arc(b.x, b.y, R, 0, TAU); c.fill(); }
        if (retten && bl) lamp(c, 93, 342, 4, '#5ff0c8', 1); fx.draw(c);
        if (msg) { c.fillStyle = 'rgba(10,8,30,.78)'; c.fillRect(8, 236, 170, 24); txt(c, msg.s, 93, 244, '#ffd23e', 'center'); }
        else if (balls.some(b => !b.im && b.y > 330 && !b.auto) && bl) txt(c, 'HALTEN, LOSLASSEN', 90, 246, '#fff', 'center');
        c.restore();
      };
      let bt = 0; g.bot = pad => {
        const w = balls.some(b => !b.im && b.y > 330 && !b.auto); bt = w ? bt + 1 : 0; pad.set('a', bt > 30 && bt < 30 + 38 + (t % 9)); if (bt > 130) bt = 0; const n = i => balls.some(b => b.im && b.vy > -.5 && b.y > 306 && b.y < 334 && (i ? b.x > 96 && b.x < 128 : b.x > 58 && b.x < 91));
        pad.set('left', n(0) || (pad.left && t % 14)); pad.set('right', n(1) || (pad.right && t % 14));
      };
      return g;
    }
  });
}
