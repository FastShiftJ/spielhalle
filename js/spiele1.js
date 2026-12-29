'use strict';
/* Mampfer, Alien-Angriff, Kristallsturm, Mauerbrecher, Blockfall */

/* ===== Mampfer: Ein Hamster plündert den Heckengarten, vier Mähroboter passen auf ===== */
{
  const T = 12, C = 19, R = 19, W = C * T, H = R * T;
  const D = [[0, -1], [-1, 0], [0, 1], [1, 0]], KEYS = ['up', 'left', 'down', 'right'];
  /* Jeder Garten wächst neu: zufälliges Labyrinth ohne Sackgassen, oben die Garage (h) mit Tor (-) */
  const wachsen = () => {
    const m = Array.from({ length: R }, () => Array(C).fill('#')), tabu = (c, r) => r === 1 && c > 5 && c < 13, da = (c, r) => c > 0 && r > 0 && c < C - 1 && r < R - 1 && !tabu(c, r), weg = [[9, 3]]; m[3][9] = '.';
    while (weg.length) { const [c, r] = weg[weg.length - 1], o = D.filter(([x, y]) => da(c + 2 * x, r + 2 * y) && m[r + 2 * y][c + 2 * x] === '#'); if (!o.length) { weg.pop(); continue; } const [x, y] = pick(o); m[r + y][c + x] = m[r + 2 * y][c + 2 * x] = '.'; weg.push([c + 2 * x, r + 2 * y]); }
    const auf = (c, r, max) => { const zu = D.filter(([x, y]) => da(c + 2 * x, r + 2 * y) && m[r + y][c + x] === '#'); if (4 - zu.length > max || !zu.length) return; const [x, y] = pick(zu); m[r + y][c + x] = '.'; };
    for (let r = 1; r < R; r += 2) for (let c = 1; c < C; c += 2) if (da(c, r)) while (D.filter(([x, y]) => m[r + y][c + x] === '.').length < 2) auf(c, r, 4);
    for (let n = 0; n < 12; n++) auf(1 + 2 * irnd(0, 8), 3 + 2 * irnd(0, 7), 4);
    for (let c = 7; c < 12; c++) m[1][c] = 'h'; m[2][9] = '-'; for (const [c, r] of [[1, 1], [17, 1], [1, 17], [17, 17]]) m[r][c] = 'o';
    return m;
  };
  const BLUETE = [['#fff', '#ffd23e'], ['#ff8ac0', '#fff0a0'], ['#ffb04a', '#a03a10'], ['#c8a0ff', '#fff']];
  const malen = (m, lvl) => {
    const v = document.createElement('canvas'); v.width = W; v.height = H; const c = v.getContext('2d'), B = BLUETE[(lvl - 1) % 4], kreis = (x, y, q, f) => { c.fillStyle = f; c.beginPath(); c.arc(x, y, q, 0, TAU); c.fill(); };
    for (let x = 0; x < C; x++) { c.fillStyle = x % 2 ? '#a5d668' : '#97ca5a'; c.fillRect(x * T, 0, T, H); }
    const hecke = (f, q, dy) => { for (let y = 0; y < R; y++) for (let x = 0; x < C; x++) if (m[y][x] === '#') { kreis(x * T + 6, y * T + 6 + dy, q, f); if (m[y][x + 1] === '#') kreis(x * T + 12, y * T + 6 + dy, q, f); if (m[y + 1]?.[x] === '#') kreis(x * T + 6, y * T + 12 + dy, q, f); } };
    hecke('rgba(30,60,20,.35)', 5, 2); hecke('#1d6a3c', 5, 0); hecke('#2f8a4a', 3.4, -1); for (let y = 0; y < R; y++) for (let x = 0; x < C; x++) if (m[y][x] === '#' && (x * 7 + y * 13) % 9 === 0) { for (const [a, b] of D) kreis(x * T + 6 + a * 1.7, y * T + 5 + b * 1.7, 1.3, B[0]); kreis(x * T + 6, y * T + 5, 1, B[1]); }
    c.fillStyle = '#8b8f9e'; c.fillRect(7 * T - 2, T - 1, 5 * T + 4, T + 2); c.fillStyle = '#a4a8b6'; for (let x = 0; x < 5; x++) c.fillRect((7 + x) * T, T, T - 1, T); for (let x = 0; x < 4; x++) { c.fillStyle = x % 2 ? '#fff' : '#e8503a'; c.fillRect(9 * T + x * 3, 2 * T + 5, 3, 3); } return v;
  };
  const COL = ['#ff5a4a', '#3a7bff', '#ff9a2e', '#a05ae0'];
  /* Hamster von vorn; die Backen füllen sich beim Kauen */
  const hamster = (c, x, y, r, dx, dy, k) => {
    const o = (a, b, q, w, f) => { c.fillStyle = f; c.beginPath(); c.ellipse(x + a * r, y + b * r, q * r, w * r, 0, 0, TAU); c.fill(); }, s = Math.sin(k * TAU) * .12;
    o(-.45, .92 + s, .24, .16, '#e88a7a'); o(.45, .92 - s, .24, .16, '#e88a7a'); for (const q of [-1, 1]) { o(q * .62, -.72, .3, .32, '#a8602a'); o(q * .62, -.7, .16, .18, '#ffb8a8'); }
    o(0, .08, .95, .92, '#d98a42'); o(0, -.48, .26, .42, '#fff3dc'); const b = .4 + Math.abs(Math.sin(k * TAU)) * .16; o(-.42 + dx * .1, .32, b, b * .86, '#fff3dc'); o(.42 + dx * .1, .32, b, b * .86, '#fff3dc'); o(dx * .1, .62, .5, .34, '#fff3dc');
    for (const q of [-1, 1]) { o(q * .4 + dx * .18, -.16 + dy * .14, .15, .19, '#2a1420'); o(q * .4 + dx * .18 - .05, -.23 + dy * .14, .055, .06, '#fff'); } o(dx * .16, .1 + dy * .08, .13, .09, '#e8607a'); o(-.07 + dx * .14, .34, .07, .13, '#fff'); o(.07 + dx * .14, .34, .07, .13, '#fff');
  };
  /* Mähroboter von oben, Messer in Fahrtrichtung */
  const roboter = (c, x, y, r, col, a, k, leer) => {
    c.save(); c.translate(x, y); c.rotate(a); c.scale(r, r); c.fillStyle = '#20242e'; for (const [u, v] of [[-.7, -.95], [.25, -.95], [-.7, .65], [.25, .65]]) c.fillRect(u, v, .5, .3); c.fillStyle = '#d8dee8'; c.fillRect(.72, -.72, .3, 1.44); c.fillStyle = '#6a7280'; for (let i = 0; i < 4; i++) c.fillRect(.86, -.7 + i * .38 + k * .14, .24, .14);
    c.fillStyle = col; c.beginPath(); c.roundRect(-.95, -.74, 1.72, 1.48, .5); c.fill(); c.fillStyle = 'rgba(255,255,255,.3)'; c.beginPath(); c.roundRect(-.8, -.6, .5, 1.2, .24); c.fill(); c.fillStyle = '#20242e'; c.beginPath(); c.roundRect(.02, -.5, .56, 1, .2); c.fill(); c.fillStyle = leer ? '#7a8290' : '#d8ff6a'; c.fillRect(.18, -.36, .26, .24); c.fillRect(.18, .12, .26, .24); c.restore();
  };
  GAMES.push({
    id: 'mampfer', title: 'Mampfer', like: 'Hamster im Heckengarten', W, H, seed: 6000,
    col: { body: '#4fa548', trim: '#ffe08a', deep: '#17402a', pop: '#ff9a3d' },
    ctl: [['Pfeile', 'Laufen']], touch: { dirs: 1 },
    icon(c, x, y, s) { hamster(c, x, y, s * .46, 0, 0, .12); },
    icon2(c, x, y, s) { roboter(c, x, y, s * .44, '#ff5a4a', -.6, 0); },
    create({ sfx, ev }) {
      const g = { score: 0, lives: 3, over: false };
      let MAP, toExit, toHome, bild;
      const wall = (c, r, door) => { const ch = MAP[r]?.[c]; return ch === undefined || ch === '#' || (ch === '-' && !door); };
      const bfs = (tc, tr, block) => {
        const m = MAP.map(() => Array(C).fill(999)), q = [[tc, tr]]; m[tr][tc] = 0;
        for (const [c, r] of q) for (const [dx, dy] of D) { const x = c + dx, y = r + dy; if (!wall(x, y, !block) && m[y][x] === 999 && !block?.(x, y)) { m[y][x] = m[r][c] + 1; q.push([x, y]); } }
        return m;
      };
      let bonus = 10000, dots, left, me, gh, t = 0, lvl = 0, scare = 0, combo, wait, dying = 0, fruit, pop = null, ch = 0;
      const board = () => { lvl++; MAP = wachsen(); toExit = bfs(9, 3); toHome = bfs(9, 1); bild = malen(MAP, lvl); dots = MAP.map(r => r.map(x => x === '.' ? 1 : x === 'o' ? 2 : 0)); left = dots.flat().filter(Boolean).length; place(); };
      const place = () => {
        me = { c: 9, r: 15, d: 1, p: 0, want: 1, stop: true, face: 1 }; scare = 0; fruit = null; wait = 90; dots[15][9] && (dots[15][9] = 0, left--);
        gh = [[9, 3, 'roam', 0], [8, 1, 'wait', 90], [10, 1, 'wait', 300], [11, 1, 'wait', 540]].map(([c, r, st, w], i) => ({ i, c, r, d: 1, p: 0, st, w, fear: false, ziel: null }));
      };
      const pos = e => [(e.c + D[e.d][0] * e.p + .5) * T, (e.r + D[e.d][1] * e.p + .5) * T];
      const step = (e, sp, choose) => { e.p += sp; if (e.p >= 1) { e.p -= 1; e.c += D[e.d][0]; e.r += D[e.d][1]; choose(e); } };
      /* jeder Roboter hat eine eigene Aufgabe */
      const target = e => {
        const nah = Math.hypot(me.c - e.c, me.r - e.r), streife = () => { if (!e.ziel || Math.hypot(e.ziel[0] - e.c, e.ziel[1] - e.r) < 2 || Math.random() < .02) e.ziel = [1 + 2 * irnd(0, 8), 3 + 2 * irnd(0, 7)]; return e.ziel; };
        if (t % 1300 < 330) return streife();
        if (e.i === 0) return [me.c, me.r]; /* Verfolger */
        if (e.i === 1) { let b = null, q = 99; for (const [c, r] of [[1, 1], [17, 1], [1, 17], [17, 17]]) if (dots[r][c]) { const k = Math.hypot(me.c - c, me.r - r); if (k < q) { q = k; b = [c, r]; } } return b && nah > 5 ? b : [me.c, me.r]; } /* bewacht Möhren */
        if (e.i === 2) return nah < 7 ? [me.c, me.r] : streife(); /* Wächter: jagt nur, wen er sieht */
        return t % 600 < 300 ? [me.c, me.r] : streife(); /* launisch */
      };
      const steer = e => {
        if (e.st === 'eyes' && e.c === 9 && e.r === 1) { e.st = 'leave'; e.fear = false; }
        if (e.st === 'leave' && e.c === 9 && e.r === 3) e.st = 'roam';
        const free = e.st !== 'roam', m = e.st === 'eyes' ? toHome : toExit;
        let o = [0, 1, 2, 3].filter(d => !wall(e.c + D[d][0], e.r + D[d][1], free) && (free || d !== (e.d + 2) % 4));
        if (!o.length) o = [(e.d + 2) % 4];
        if (!free && e.fear) { e.d = pick(o); return; }
        const [tx, ty] = target(e), cost = d => { const x = (e.c + D[d][0] + C) % C, y = e.r + D[d][1]; return free ? m[y][x] : (x - tx) ** 2 + (y - ty) ** 2; };
        e.d = o.reduce((a, b) => cost(b) < cost(a) ? b : a);
      };
      const eat = () => {
        const v = dots[me.r][me.c]; if (!v) return;
        dots[me.r][me.c] = 0; left--; g.score += v === 2 ? 50 : 10; sfx('chomp', ch ^= 1);
        if (v === 2) { scare = Math.max(150, 420 - lvl * 40); combo = 200; sfx('power'); gh.forEach(e => { if (e.st !== 'eyes') { e.fear = true; if (e.st === 'roam' && e.p > 0) { e.c += D[e.d][0]; e.r += D[e.d][1]; e.p = 1 - e.p; e.d = (e.d + 2) % 4; } } }); }
        if (left === 70) fruit = { t: 560 };
        if (!left) { sfx('level'); g.score += 500; board(); }
      };
      board();
      g.tick = pad => {
        t++; if (pop && --pop.t <= 0) pop = null;
        if (g.score >= bonus) { bonus += 10000; g.lives = Math.min(5, g.lives + 1); sfx('power'); }
        KEYS.forEach((k, i) => { if (pad.hit[k] || (pad[k] && !KEYS.some(o => pad.hit[o]))) me.want = i; });
        if (dying) { if (--dying === 0) { if (--g.lives <= 0) g.over = true; else place(); } return; }
        if (wait > 0) { wait--; return; }
        if (scare && --scare === 0) gh.forEach(e => e.fear = false);
        if (!me.stop && me.want === (me.d + 2) % 4 && me.p > 0) { me.c += D[me.d][0]; me.r += D[me.d][1]; me.p = 1 - me.p; me.d = me.want; }
        const turn = () => { if (!wall(me.c + D[me.want][0], me.r + D[me.want][1])) { me.d = me.want; me.stop = false; } else if (wall(me.c + D[me.d][0], me.r + D[me.d][1])) { me.stop = true; me.p = 0; } };
        if (me.stop) turn(); else step(me, .098 + Math.min(lvl, 6) * .003, () => { eat(); turn(); });
        const [mx, my] = pos(me);
        if (fruit && --fruit.t <= 0) fruit = null;
        if (fruit && me.c === 9 && me.r === 9) { const v = 200 + lvl * 100; g.score += v; pop = { x: 9.5 * T, y: 9 * T, s: v, t: 60 }; fruit = null; sfx('coin'); }
        for (const e of gh) {
          if (e.st === 'wait') { if (--e.w <= 0) { e.st = 'leave'; steer(e); } continue; }
          step(e, e.st === 'eyes' ? .22 : e.fear ? .05 : Math.min(.106, .071 + lvl * .0055), steer);
          const [x, y] = pos(e);
          if (e.st !== 'eyes' && Math.hypot(x - mx, y - my) < 8) {
            if (e.fear) { e.st = 'eyes'; e.fear = false; g.score += combo; pop = { x, y, s: combo, t: 50 }; if (combo === 1600) ev('geister'); combo *= 2; sfx('coin'); }
            else { dying = 80; sfx('die'); return; }
          }
        }
      };
      const moehre = (c, x, y, s) => { c.save(); c.translate(x, y); c.rotate(.7); c.scale(s, s); c.fillStyle = '#2f9a4a'; for (const q of [-1.6, 0, 1.6]) { c.beginPath(); c.ellipse(q * .7, -5, 1, 2.4, q * .25, 0, TAU); c.fill(); } c.fillStyle = '#ff7a1a'; c.beginPath(); c.moveTo(-2.6, -3); c.quadraticCurveTo(0, -4.4, 2.6, -3); c.lineTo(0, 5.4); c.fill(); c.fillStyle = '#c84a08'; c.fillRect(-1.6, -1, 1.8, .7); c.fillRect(-.2, 1, 1.4, .7); c.restore(); };
      g.draw = c => {
        c.drawImage(bild, 0, 0);
        for (let r = 0; r < R; r++) for (let x = 0; x < C; x++) { const v = dots[r][x]; if (v === 1) { c.fillStyle = '#4a2a16'; c.beginPath(); c.ellipse(x * T + 6, r * T + 6, 1.1, 2, (x + r) % 2 ? .6 : -.6, 0, TAU); c.fill(); } else if (v === 2) moehre(c, x * T + 6, r * T + 6 + Math.sin(t * .1) * .8, 1); }
        if (fruit) { const x = 9.5 * T, y = 9.5 * T; c.fillStyle = '#7a4a20'; c.beginPath(); c.ellipse(x, y + 1, 3.6, 4.4, 0, 0, TAU); c.fill(); c.fillStyle = '#c08a50'; c.beginPath(); c.ellipse(x, y - 2, 4.4, 2.2, 0, 0, TAU); c.fill(); }
        const [x, y] = pos(me), [dx, dy] = D[me.d];
        if (dying) { const k = 1 - dying / 80; if (k < .95) { c.save(); c.translate(x, y); c.rotate(k * 9); c.scale(1 - k, 1 - k); hamster(c, 0, 0, 6.6, 0, 0, 0); c.restore(); } }
        else hamster(c, x, y + (me.stop ? 0 : Math.sin(t * .4) * .5), 6.6, dx, dy, me.stop ? 0 : t * .03 % 1);
        if (!dying) for (const e of gh) { const [gx, gy] = pos(e), a = Math.atan2(D[e.d][1], D[e.d][0]); if (e.st === 'eyes') { roboter(c, gx, gy, 3.6, '#9aa2b0', a, 0, 1); if (t % 8 < 4) { c.fillStyle = 'rgba(60,60,70,.5)'; c.beginPath(); c.arc(gx, gy - 5, 1.8, 0, TAU); c.fill(); } } else { const blink = e.fear && scare < 110 && t % 20 < 10; roboter(c, gx, gy, 6, e.fear && !blink ? '#aab0bc' : COL[e.i], a, t % 8 < 4 ? 1 : 0, e.fear); if (e.fear && t % 40 < 24) txt(c, 'LEER', gx, gy - 14, '#20242e', 'center', 6); } }
        if (pop) txt(c, String(pop.s), pop.x, pop.y - 4, '#7a1f33', 'center');
        if (wait > 0) { c.fillStyle = '#17402a'; c.fillRect(W / 2 - 38, 9 * T - 1, 76, 14); txt(c, 'BEREIT!', W / 2, 9 * T + 2, '#ffe08a', 'center'); }
      };
      g.bot = pad => {
        if (t % 5) return;
        const jagd = gh.filter(e => !e.fear && (e.st === 'roam' || e.st === 'leave')), danger = (x, y) => jagd.some(e => Math.abs(e.c - x) + Math.abs(e.r - y) < 3 || (Math.abs(e.c + D[e.d][0] * 2 - x) + Math.abs(e.r + D[e.d][1] * 2 - y) < 2));
        const m = bfs(me.c, me.r, (x, y) => danger(x, y)); let best = null, bd = 999;
        for (let r = 0; r < R; r++) for (let x = 0; x < C; x++) if (dots[r][x] && m[r][x] < bd && m[r][x] > 0) { bd = m[r][x]; best = [x, r]; }
        const flucht = i => { const x = me.c + D[i][0], y = me.r + D[i][1]; return wall(x, y) ? -9 : Math.min(...jagd.map(e => Math.hypot(e.c - x, e.r - y)), 20); }; let d = [0, 1, 2, 3].reduce((a, b) => flucht(b) > flucht(a) ? b : a);
        if (best) { let [x, y] = best; for (let n = 0; n < 200 && m[y][x] > 0; n++) for (let k = 0; k < 4; k++) { const nx = (x - D[k][0] + C) % C, ny = y - D[k][1]; if (m[ny]?.[nx] === m[y][x] - 1) { d = k; x = nx; y = ny; break; } } }
        KEYS.forEach((k, i) => pad.set(k, i === d));
      };
      return g;
    }
  });
}

/* ===== Alien-Angriff: Weltraumquallen, Augensterne und Ringlinge tanzen in Formationen heran ===== */
{
  const W = 224, H = 240, FARBE = ['#ff8ae0', '#7fe8ff', '#ffc04a'], PUNKTE = [30, 20, 10];
  const wesen = (c, k, x, y, r, t) => {
    c.save(); c.translate(x, y); c.scale(r, r); c.lineCap = 'round'; const auge = (a, b, q) => { c.fillStyle = '#fff'; c.beginPath(); c.arc(a, b, q, 0, TAU); c.fill(); c.fillStyle = '#1a1038'; c.beginPath(); c.arc(a, b + q * .25, q * .5, 0, TAU); c.fill(); };
    if (k === 0) { c.strokeStyle = '#c85ab8'; c.lineWidth = .17; for (let i = -2; i < 3; i++) { c.beginPath(); c.moveTo(i * .34, .1); c.quadraticCurveTo(i * .34 + Math.sin(t * .12 + i) * .3, .55, i * .4 + Math.sin(t * .12 + i + 1) * .22, 1); c.stroke(); } c.fillStyle = FARBE[0]; c.beginPath(); c.arc(0, .05, .88, Math.PI, 0); c.quadraticCurveTo(0, .55, -.88, .05); c.fill(); auge(-.3, -.2, .22); auge(.3, -.2, .22); }
    else if (k === 1) { c.rotate(Math.sin(t * .05) * .5); c.fillStyle = FARBE[1]; c.beginPath(); for (let i = 0; i <= 40; i++) { const a = i / 40 * TAU, q = .66 + .32 * Math.cos(a * 5 + Math.PI / 2 * 0); c.lineTo(Math.cos(a - Math.PI / 2) * q, Math.sin(a - Math.PI / 2) * q); } c.fill(); auge(0, 0, .4); }
    else { c.strokeStyle = '#ff7a4a'; c.lineWidth = .24; c.beginPath(); c.ellipse(0, .05, 1.05, .36, Math.sin(t * .06) * .4, 0, TAU); c.stroke(); c.fillStyle = FARBE[2]; c.beginPath(); c.arc(0, 0, .66, 0, TAU); c.fill(); auge(-.22, -.1, .18); auge(.22, -.1, .18); c.fillStyle = '#7a3010'; c.fillRect(-.2, .26, .4, .12); }
    c.restore();
  };
  const rakete = (c, x, y, r) => { c.save(); c.translate(x, y); c.scale(r, r); c.fillStyle = '#ffe9c2'; for (const q of [-1, 1]) { c.beginPath(); c.moveTo(q * .35, .1); c.quadraticCurveTo(q * 1.2, .2, q * 1.05, .95); c.lineTo(q * .3, .7); c.fill(); } c.fillStyle = '#ff7424'; c.beginPath(); c.moveTo(0, -1.15); c.bezierCurveTo(.75, -.5, .62, .5, .4, .85); c.lineTo(-.4, .85); c.bezierCurveTo(-.62, .5, -.75, -.5, 0, -1.15); c.fill(); c.fillStyle = '#ffe9c2'; c.beginPath(); c.arc(0, -.12, .3, 0, TAU); c.fill(); c.fillStyle = '#2a6ad8'; c.beginPath(); c.arc(0, -.12, .19, 0, TAU); c.fill(); c.restore(); };
  /* Drei Tänze: Gegenläufige Ringe, Wellenbänder, Spirale. (i, t) -> Ort um die Mitte */
  const TANZ = [
    { n: 30, k: i => i < 14 ? 2 : i < 24 ? 1 : 0, p: (i, t) => { const [q, n, r, s] = i < 14 ? [i, 14, 50, .006] : i < 24 ? [i - 14, 10, 32, -.009] : [i - 24, 6, 15, .014], a = q / n * TAU + t * s; return [Math.cos(a) * r * 1.25, Math.sin(a) * r * .8]; } },
    { n: 33, k: i => i % 3, p: (i, t) => { const b = i % 3, q = Math.floor(i / 3); return [(q - 5) * 14, (b - 1) * 26 + Math.sin(q * .7 + t * .03 + b * 2) * 10]; } },
    { n: 32, k: i => i < 6 ? 0 : i < 17 ? 1 : 2, p: (i, t) => { const q = 10 + i * 1.75, a = i * .58 + t * .008; return [Math.cos(a) * q * 1.1, Math.sin(a) * q * .72]; } }];
  GAMES.push({
    id: 'aliens', title: 'Alien-Angriff', like: 'Quallen aus dem All', W, H, seed: 3000,
    col: { body: '#2a1a5e', trim: '#7fe8ff', deep: '#140c34', pop: '#ff8ae0' },
    ctl: [['← →', 'Bewegen'], ['Leertaste', 'Schießen']], touch: { dirs: 1, a: 'Feuer' },
    icon(c, x, y, s) { wesen(c, 0, x, y, s * .46, 4); }, icon2(c, x, y, s) { wesen(c, 1, x, y, s * .48, 0); },
    create({ sfx, ev }) {
      const g = { score: 0, lives: 3, over: false }, fx = new Sparks(), stars = Array.from({ length: 46 }, () => [irnd(0, W), irnd(0, H), pick(['#4a3a8a', '#6a5ab0', '#a898e0'])]);
      let al, tanz, tief, t = 0, wave = 0, x = W / 2, shot = null, bombs = [], sh, komet = null, dead = 0;
      const next = () => {
        tanz = TANZ[wave++ % 3]; tief = 0; bombs = []; shot = null; al = Array.from({ length: tanz.n }, (_, i) => ({ i, k: tanz.k(i), x: 0, y: -40, vx: 0 }));
        sh = []; for (const b of [46, 112, 178]) for (let j = -7; j < 8; j++) for (let i = -9; i < 10; i++) if ((i / 9.4) ** 2 + (j / 7.4) ** 2 < .82 + Math.sin(i * 1.3 + j * .9 + b) * .16) sh.push({ x: b + i * 2, y: 190 + j * 1.6, h: (i + j * 2) % 5 === 0 });
      };
      const bite = (px, py, r) => { if (!sh.some(s => Math.abs(s.x + 1 - px) < 2 && Math.abs(s.y + 1 - py) < 3)) return false; sh = sh.filter(s => Math.hypot(s.x + 1 - px, s.y + 1 - py) > r || Math.random() < .15); return true; };
      const die = () => { dead = 90; fx.burst(x, 222, '#ff7424', 40, 2.4); sfx('boom', 1.5); bombs = []; };
      next();
      g.tick = pad => {
        t++; fx.tick();
        if (dead) { if (--dead === 0 && --g.lives <= 0) g.over = true; return; }
        x = clamp(x + (pad.right - pad.left) * 1.7, 10, W - 10);
        if (pad.a && !shot) { shot = { x, y: 212 }; sfx('shoot'); }
        tief += .014 + wave * .004 + (tanz.n - al.length) * .0007; const mx = W / 2 + Math.sin(t * .011) * 34, my = 72 + tief + Math.sin(t * .02) * 4;
        for (const a of al) { const [u, v] = tanz.p(a.i, t); const nx = clamp(mx + u, 9, W - 9); a.vx = nx - a.x; a.x = nx; a.y = lerp(a.y, my + v, a.y < 0 ? .05 : .2); if (a.y > 172) sh = sh.filter(s => Math.abs(s.x - a.x) > 7 || Math.abs(s.y - a.y) > 6); }
        if (al.some(a => a.y > 210)) { g.lives = 1; die(); return; }
        if (shot) for (let k = 0; k < 2 && shot; k++) {
          shot.y -= 2.4; const hit = al.find(a => Math.hypot(a.x - shot.x, a.y - shot.y) < 7.5);
          if (hit) { al.splice(al.indexOf(hit), 1); g.score += PUNKTE[hit.k]; fx.burst(hit.x, hit.y, FARBE[hit.k]); sfx('hit'); shot = null; }
          else if (komet && Math.abs(komet.x - shot.x) < 10 && Math.abs(komet.y - shot.y) < 8) { const v = 100 + 50 * irnd(0, 4); g.score += v; fx.burst(komet.x, komet.y, '#ffd23e', 30); komet = null; shot = null; sfx('coin'); ev('ufo'); }
          else if (shot.y < 4 || bite(shot.x, shot.y, 4)) shot = null;
        }
        if (!al.length) { sfx('level'); g.score += 100; next(); return; }
        if (bombs.length < 2 + Math.min(wave, 4) && Math.random() < .018 + wave * .004) { const a = Math.random() < .4 ? al.reduce((p, q) => Math.abs(q.x - x) < Math.abs(p.x - x) ? q : p) : pick(al); if (a.y > 0) bombs.push({ x: a.x, y: a.y + 6, k: a.k }); }
        bombs = bombs.filter(b => { b.y += 1.3 + wave * .08; if (bite(b.x, b.y, 4.5)) return false; if (Math.abs(b.x - x) < 7 && b.y > 213 && b.y < 228) b.kill = 1; return b.y < H - 6; });
        if (bombs.some(b => b.kill)) die();
        if (!komet && t % 1000 === 640) komet = { x: -10, y: 14, v: .95 }; if (komet) { komet.x += komet.v; komet.y = 14 + Math.sin(komet.x * .05) * 6; if (t % 18 === 0) sfx('blip', 880 + t % 4 * 60); if (komet.x > W + 14) komet = null; }
      };
      g.draw = c => {
        const q = c.createLinearGradient(0, 0, 0, H); q.addColorStop(0, '#140c34'); q.addColorStop(1, '#3a1a5a'); c.fillStyle = q; c.fillRect(0, 0, W, H); for (const [a, b, f] of stars) { c.fillStyle = f; c.fillRect(a, b, 1, 1); }
        c.fillStyle = '#241040'; c.beginPath(); c.moveTo(0, H); for (let i = 0; i <= W; i += 8) c.lineTo(i, H - 9 - Math.sin(i * .05) * 3 - Math.sin(i * .13) * 2); c.lineTo(W, H); c.fill();
        for (const a of al) wesen(c, a.k, a.x, a.y, 6.6, t + a.i * 9); for (const s of sh) { c.fillStyle = s.h ? '#fff' : '#9fd8f0'; c.fillRect(s.x, s.y, 2, 2); }
        if (komet) { c.fillStyle = '#ffd23e'; for (let i = 1; i < 6; i++) { c.globalAlpha = .5 - i * .08; c.beginPath(); c.arc(komet.x - i * 5, komet.y + Math.sin(i + t * .3), 5 - i * .7, 0, TAU); c.fill(); } c.globalAlpha = 1; c.beginPath(); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU + t * .08, r = i % 2 ? 3.4 : 8; c.lineTo(komet.x + Math.cos(a) * r, komet.y + Math.sin(a) * r); } c.fill(); }
        if (!dead) { rakete(c, x, 221, 7.5); if (t % 6 < 3) { c.fillStyle = '#ffd23e'; c.fillRect(x - 1.5, 228, 3, 4); } }
        if (shot) { c.fillStyle = '#ffd23e'; c.beginPath(); c.ellipse(shot.x, shot.y, 1.4, 3.6, 0, 0, TAU); c.fill(); } for (const b of bombs) { c.fillStyle = FARBE[b.k]; c.beginPath(); c.arc(b.x, b.y, 2.3, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.fillRect(b.x - 1, b.y - 1.4, 1, 1); } fx.draw(c);
      };
      g.bot = pad => {
        const b = bombs.find(b => Math.abs(b.x - x) < 12 && b.y > 150), a = al.reduce((p, q) => Math.abs(q.x - x) < Math.abs(p.x - x) ? q : p, al[0]), tx = b ? x + (b.x > x ? -20 : 20) : a.x + a.vx * 26;
        pad.set('left', tx < x - 2); pad.set('right', tx > x + 2); pad.set('a', t % 20 < 10);
      };
      return g;
    }
  });
}

/* ===== Kristallsturm (Speicherplatz heißt weiter 'asteroiden', damit alte Rekorde bleiben) ===== */
{
  const W = 300, H = 224;
  const path = (c, pts, x, y, r, a, close = true) => { c.beginPath(); pts.forEach(([q, w], i) => { const X = x + (q * Math.cos(a) - w * Math.sin(a)) * r, Y = y + (q * Math.sin(a) + w * Math.cos(a)) * r; i ? c.lineTo(X, Y) : c.moveTo(X, Y); }); if (close) c.closePath(); };
  const JUWEL = [['#ff6fb1', '#ffb8da', '#b8306e'], ['#4ad8d0', '#b8fff6', '#177a7e'], ['#a880ff', '#e0d0ff', '#5a34b0'], ['#ffb83e', '#ffe8a8', '#b06a10']];
  /* geschliffener Stein: Umriss, dazu Facetten zur Mitte */
  const juwel = (c, pts, x, y, r, a, f) => { path(c, pts, x, y, r, a); c.fillStyle = f[0]; c.fill(); const P = pts.map(([q, w]) => [x + (q * Math.cos(a) - w * Math.sin(a)) * r, y + (q * Math.sin(a) + w * Math.cos(a)) * r]), n = pts.length; for (let i = 0; i < n; i++) { const [ax, ay] = P[i], [bx, by] = P[(i + 1) % n], m = Math.atan2((ay + by) / 2 - y, (ax + bx) / 2 - x), l = Math.cos(m + 2.2); c.fillStyle = l > 0 ? f[1] : f[2]; c.globalAlpha = Math.abs(l) * .85; c.beginPath(); c.moveTo(ax, ay); c.lineTo(bx, by); c.lineTo(lerp(bx, x, .45), lerp(by, y, .45)); c.lineTo(lerp(ax, x, .45), lerp(ay, y, .45)); c.fill(); } c.globalAlpha = 1; };
  /* Libelle: Flügel schlagen, der Kopf zeigt nach vorn */
  const libelle = (c, x, y, r, a, k) => { c.save(); c.translate(x, y); c.rotate(a); c.scale(r, r); c.fillStyle = 'rgba(190,240,255,.8)'; for (const q of [-1, 1]) for (const u of [.2, -.25]) { c.beginPath(); c.ellipse(u, q * .62, .26, .62 + k * .1, q * (u > 0 ? .3 : -.35), 0, TAU); c.fill(); } c.strokeStyle = '#2f9a5a'; c.lineWidth = .3; c.lineCap = 'round'; c.beginPath(); c.moveTo(.3, 0); c.lineTo(-1.15, 0); c.stroke(); c.fillStyle = '#d8ff6a'; for (const u of [-.35, -.7, -1.05]) c.fillRect(u, -.15, .12, .3); c.fillStyle = '#5fd07a'; c.beginPath(); c.arc(.28, 0, .32, 0, TAU); c.fill(); c.fillStyle = '#ff5340'; for (const q of [-1, 1]) { c.beginPath(); c.arc(.66, q * .2, .24, 0, TAU); c.fill(); } c.restore(); };
  const rockShape = () => Array.from({ length: 7 }, (_, i) => { const a = i / 7 * TAU, r = rnd(.86, 1.08); return [Math.cos(a) * r, Math.sin(a) * r]; });
  const FIX = [[0, -1], [.8, -.55], [.95, .2], [.45, .95], [-.45, .95], [-.95, .2], [-.8, -.55]];
  GAMES.push({
    id: 'asteroiden', title: 'Kristallsturm', like: 'Libelle im Edelsteinregen', W, H, scale: 3, seed: 9000,
    col: { body: '#f2efe6', trim: '#ff6fb1', deep: '#1a1648', pop: '#4ad8d0' },
    ctl: [['← →', 'Drehen'], ['↑', 'Schub'], ['Leertaste', 'Schießen'], ['X', 'Zeitsprung']], touch: { dirs: 1, a: 'Feuer', b: 'Sprung' },
    icon(c, x, y, s) { juwel(c, FIX, x, y, s * .46, 0, JUWEL[0]); },
    icon2(c, x, y, s) { libelle(c, x, y, s * .44, -Math.PI / 4, 0); },
    create({ sfx, ev }) {
      const g = { score: 0, lives: 3, over: false }, fx = new Sparks();
      let rocks = [], shots = [], s, t = 0, wave = 0, dead = 0, ufo = null, bonus = 5000;
      const wrap = o => { o.x = (o.x + W) % W; o.y = (o.y + H) % H; };
      const near = (a, b, r) => { let dx = Math.abs(a.x - b.x), dy = Math.abs(a.y - b.y); dx = Math.min(dx, W - dx); dy = Math.min(dy, H - dy); return dx * dx + dy * dy < r * r; };
      const rock = (x, y, k) => { const a = rnd(0, TAU), v = rnd(.25, .5) * [0, 2.2, 1.5, 1][k] * (1 + wave * .05); return { x, y, k, r: [0, 6, 11, 20][k], vx: Math.cos(a) * v, vy: Math.sin(a) * v, a: 0, w: rnd(-.02, .02), pts: rockShape(), f: irnd(0, 3) }; };
      const spawn = () => { s = { x: W / 2, y: H / 2, vx: 0, vy: 0, a: -Math.PI / 2, safe: 150, th: 0 }; };
      const next = () => { wave++; for (let i = 0; i < 2 + Math.min(wave, 7); i++) { const e = Math.random() < .5; rocks.push(rock(e ? rnd(0, W) : 0, e ? 0 : rnd(0, H), 3)); } };
      const crack = r => { rocks.splice(rocks.indexOf(r), 1); g.score += [0, 90, 50, 25][r.k]; fx.burst(r.x, r.y, JUWEL[r.f][1], 8 + r.k * 4); sfx('boom', r.k / 3); if (r.k > 1) for (let i = 0; i < 2; i++) rocks.push(rock(r.x, r.y, r.k - 1)); };
      const die = () => { dead = 120; fx.burst(s.x, s.y, '#ff8a5c', 40, 2.4); sfx('boom', 2); };
      spawn(); next();
      g.tick = pad => {
        t++; fx.tick();
        for (const r of rocks) { r.x += r.vx; r.y += r.vy; r.a += r.w; wrap(r); }
        shots = shots.filter(b => { b.x += b.vx; b.y += b.vy; wrap(b); return --b.t > 0; });
        for (const b of [...shots]) {
          if (b.foe) { if (!dead && !s.safe && near(b, s, 6)) { b.t = 0; die(); } continue; }
          const r = rocks.find(r => near(b, r, r.r + 1)); if (r) { b.t = 0; crack(r); }
          else if (ufo && near(b, ufo, 9)) { b.t = 0; g.score += 300; fx.burst(ufo.x, ufo.y, '#ffd84a', 24); ufo = null; sfx('coin'); }
        }
        shots = shots.filter(b => b.t > 0);
        if (g.score >= bonus) { bonus += 5000; g.lives++; sfx('power'); }
        if (!rocks.length) { sfx('level'); next(); if (wave === 3) ev('welle'); }
        if (!ufo && t % 1300 === 1100) ufo = { x: 0, y: rnd(30, H - 30), v: rnd(.7, 1.1), p: rnd(0, 9) };
        if (ufo) { ufo.x += ufo.v; ufo.y += Math.sin(t * .03 + ufo.p) * .6; if (t % 75 === 0 && !dead) { const a = Math.atan2(s.y - ufo.y, s.x - ufo.x) + rnd(-.3, .3); shots.push({ x: ufo.x, y: ufo.y, vx: Math.cos(a) * 1.8, vy: Math.sin(a) * 1.8, t: 90, foe: 1 }); sfx('blip', 300); } if (ufo.x > W) ufo = null; }
        if (dead) { if (--dead === 0) { if (--g.lives <= 0) g.over = true; else spawn(); } return; }
        if (s.safe) s.safe--;
        s.a += (pad.right - pad.left) * .07; s.th = pad.up;
        if (pad.up) { s.vx += Math.cos(s.a) * .045; s.vy += Math.sin(s.a) * .045; if (t % 5 === 0) sfx('thrust'); }
        s.vx *= .992; s.vy *= .992; s.x += s.vx; s.y += s.vy; wrap(s);
        if (pad.hit.a && shots.filter(b => !b.foe).length < 5) { shots.push({ x: s.x + Math.cos(s.a) * 7, y: s.y + Math.sin(s.a) * 7, vx: Math.cos(s.a) * 3.4 + s.vx, vy: Math.sin(s.a) * 3.4 + s.vy, t: 48 }); sfx('shoot'); }
        if (pad.hit.b) { s.x = rnd(20, W - 20); s.y = rnd(20, H - 20); s.vx = s.vy = 0; s.safe = 25; sfx('jump'); }
        if (!s.safe && (rocks.some(r => near(r, s, r.r + 3)) || (ufo && near(ufo, s, 11)))) die();
      };
      g.draw = c => {
        const q = c.createRadialGradient(W * .7, H * .3, 10, W / 2, H / 2, 210); q.addColorStop(0, '#3a2470'); q.addColorStop(1, '#0f0c2c'); c.fillStyle = q; c.fillRect(0, 0, W, H); for (let i = 0; i < 50; i++) { c.fillStyle = i % 3 ? '#6a5ab8' : '#c8b8ff'; c.fillRect(i * 97 % W, i * 53 % H, 1, 1); }
        for (const r of rocks) juwel(c, r.pts, r.x, r.y, r.r, r.a, JUWEL[r.f]);
        if (!dead && !(s.safe && t % 10 < 4)) { if (s.th && t % 4 < 2) { c.fillStyle = 'rgba(190,240,255,.6)'; c.beginPath(); c.arc(s.x - Math.cos(s.a) * 11, s.y - Math.sin(s.a) * 11, 2.6, 0, TAU); c.fill(); } libelle(c, s.x, s.y, 8, s.a, s.th ? Math.sin(t * 1.4) : Math.sin(t * .5)); }
        if (ufo) { c.fillStyle = '#ffd84a'; c.beginPath(); c.ellipse(ufo.x, ufo.y, 9, 6, 0, 0, TAU); c.fill(); c.fillStyle = '#3a2010'; c.fillRect(ufo.x - 4, ufo.y - 5.5, 2.4, 11); c.fillRect(ufo.x, ufo.y - 5.8, 2.4, 11.6); c.fillStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.ellipse(ufo.x - 2, ufo.y - 7, 3, 4 + t % 4, .3, 0, TAU); c.fill(); c.fillStyle = '#1a1038'; c.fillRect(ufo.x + 5, ufo.y - 2, 2, 2); }
        for (const b of shots) { c.fillStyle = b.foe ? '#ff5340' : '#fff'; c.beginPath(); c.arc(b.x, b.y, 1.2, 0, TAU); c.fill(); } fx.draw(c);
      };
      g.bot = pad => {
        const r = rocks.reduce((p, q) => !p || Math.hypot(q.x - s.x, q.y - s.y) - q.r < Math.hypot(p.x - s.x, p.y - s.y) - p.r ? q : p, null); if (!r) return;
        let d = Math.atan2(r.y + r.vy * 18 - s.y, r.x + r.vx * 18 - s.x) - s.a; d = Math.atan2(Math.sin(d), Math.cos(d));
        pad.set('left', d < -.06); pad.set('right', d > .06); pad.set('a', Math.abs(d) < .2 && t % 14 < 7); pad.set('up', Math.hypot(r.x - s.x, r.y - s.y) > 120 && Math.abs(d) < .3);
      };
      return g;
    }
  });
}

/* ===== Mauerbrecher ===== */
{
  const W = 240, H = 248, BW = 22, BH = 9, X0 = 10, Y0 = 26, ROWC = ['#ff4b4b', '#ff8a2a', '#ffc928', '#7bd63f', '#2fc4c9', '#4a7bff', '#b465f0', '#ff6fb1'];
  const brick = (c, x, y, w, h, col) => { c.fillStyle = col; c.fillRect(x, y, w, h); c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(x, y, w, h * .16); c.fillStyle = 'rgba(0,0,0,.28)'; c.fillRect(x, y + h * .84, w, h * .16); };
  GAMES.push({
    id: 'mauer', title: 'Mauerbrecher', like: 'Ball gegen Ziegel', W, H, seed: 5000,
    col: { body: '#e2362f', trim: '#ffc928', deep: '#1d2a6b', pop: '#2fc4c9' },
    ctl: [['← → oder Maus', 'Schläger'], ['Leertaste', 'Ball abschießen']], touch: { dirs: 1, a: 'Start' },
    icon(c, x, y, s) { const w = s * .46, h = s * .24; [[-.5, -.42, 0], [0, -.42, 2], [-.25, -.13, 3], [.25, -.13, 4], [-.5, .16, 5], [0, .16, 7]].forEach(([a, b, k]) => brick(c, x + a * s * .98, y + b * s, w * (a === .25 ? .5 : 1), h, ROWC[k])); },
    icon2(c, x, y, s) { c.fillStyle = '#fff'; c.beginPath(); c.arc(x, y, s * .28, 0, TAU); c.fill(); c.fillStyle = 'rgba(0,0,0,.18)'; c.beginPath(); c.arc(x + s * .05, y + s * .06, s * .2, 0, TAU); c.fill(); },
    create({ sfx, ev }) {
      const g = { score: 0, lives: 3, over: false }, fx = new Sparks();
      let br, left, px = W / 2, pw = 36, balls, items = [], lvl = 0, t = 0, wide = 0, streak = 0;
      const serve = () => { balls = [{ x: px, y: H - 20, vx: 0, vy: 0, stuck: 1 }]; items = []; wide = 0; streak = 0; };
      const PAT = [(r, c) => r < 6, (r, c) => (r + c) % 2 === 0 || r > 5, (r, c) => Math.abs(c - 4.5) + r < 8 && r < 8, (r, c) => c % 3 !== 1 || r % 4 === 0, (r, c) => r < 8 && !(r > 2 && r < 5 && c > 2 && c < 7)];
      const next = () => { br = []; left = 0; for (let r = 0; r < 8; r++) { br[r] = []; for (let c = 0; c < 10; c++) { const on = PAT[lvl % PAT.length](r, c); br[r][c] = on ? (lvl > 0 && r === 7 ? 2 : 1) : 0; if (on) left++; } } lvl++; serve(); };
      const speed = () => 2 + Math.min(lvl, 8) * .14 + Math.min(streak, 40) * .012;
      const hit = (x, y) => {
        const c = Math.floor((x - X0) / BW), r = Math.floor((y - Y0) / BH); if (!br[r]?.[c]) return false;
        if (--br[r][c] === 0) { left--; streak++; g.score += (8 - r) * 10; fx.burst(X0 + (c + .5) * BW, Y0 + (r + .5) * BH, ROWC[r], 8); if (Math.random() < .13) items.push({ x: X0 + (c + .5) * BW, y: Y0 + r * BH, k: pick(['W', 'W', 'M', 'M', 'L']) }); }
        sfx('blip', 330 + (7 - r) * 60); return true;
      };
      next();
      g.tick = pad => {
        t++; fx.tick(); pw = lerp(pw, wide > 0 ? 58 : 36, .2); if (wide) wide--;
        if (pad.ptr?.moved) px = pad.ptr.x; px = clamp(px + (pad.right - pad.left) * 3.1, 4 + pw / 2, W - 4 - pw / 2);
        for (const b of balls) {
          if (b.stuck) { b.x = px; b.y = H - 21; if (pad.hit.a || ++b.stuck > 300) { const a = rnd(-.5, .5); b.stuck = 0; b.vx = Math.sin(a); b.vy = -Math.cos(a); sfx('blip', 500); } continue; }
          const v = speed() / 2; if (Math.abs(b.vy) < .3) { b.vy = b.vy < 0 ? -.3 : .3; b.vx = Math.sign(b.vx || 1) * .954; }
          for (let k = 0; k < 2; k++) {
            b.x += b.vx * v; if (hit(b.x + Math.sign(b.vx) * 2.5, b.y)) { b.vx *= -1; b.x += b.vx * v; }
            b.y += b.vy * v; if (hit(b.x, b.y + Math.sign(b.vy) * 2.5)) { b.vy *= -1; b.y += b.vy * v; }
            if (b.x < 6.5) { b.x = 6.5; b.vx = Math.abs(b.vx); } if (b.x > W - 6.5) { b.x = W - 6.5; b.vx = -Math.abs(b.vx); } if (b.y < 6.5) { b.y = 6.5; b.vy = Math.abs(b.vy); }
            if (b.vy > 0 && b.y > H - 21 && b.y < H - 12 && Math.abs(b.x - px) < pw / 2 + 3) { const a = (b.x - px) / (pw / 2) * 1.05; b.vx = Math.sin(a); b.vy = -Math.cos(a); b.y = H - 21; sfx('blip', 240); }
          }
        }
        balls = balls.filter(b => b.y < H + 6);
        items = items.filter(i => { i.y += 1; if (i.y > H - 20 && i.y < H - 8 && Math.abs(i.x - px) < pw / 2 + 6) { sfx('power'); g.score += 50; if (i.k === 'W') wide = 900; else if (i.k === 'L') g.lives = Math.min(5, g.lives + 1); else { const b = balls.find(b => !b.stuck); if (b) for (const d of [-.45, .45]) { const a = Math.atan2(b.vy, b.vx) + d; balls.push({ x: b.x, y: b.y, vx: Math.cos(a), vy: Math.sin(a) }); } } return false; } return i.y < H; });
        if (!left) { g.score += 300; sfx('level'); ev('mauer'); next(); return; }
        if (!balls.length) { sfx('die'); if (--g.lives <= 0) g.over = true; else serve(); }
      };
      g.draw = c => {
        c.fillStyle = '#101a4a'; c.fillRect(0, 0, W, H); c.fillStyle = '#16225c'; for (let y = 0; y < H; y += 16) for (let x = (y / 16 % 2) * 16; x < W; x += 32) c.fillRect(x, y, 16, 16);
        c.fillStyle = '#c9d2e8'; c.fillRect(0, 0, 4, H); c.fillRect(W - 4, 0, 4, H); c.fillRect(0, 0, W, 4);
        br.forEach((q, r) => q.forEach((v, k) => { if (v) brick(c, X0 + k * BW + .5, Y0 + r * BH + .5, BW - 1, BH - 1, v > 1 ? '#c9d2e8' : ROWC[r]); }));
        brick(c, px - pw / 2, H - 18, pw, 6, '#ff8a2a'); c.fillStyle = '#fff'; c.fillRect(px - pw / 2, H - 18, 4, 6); c.fillRect(px + pw / 2 - 4, H - 18, 4, 6);
        for (const i of items) { c.fillStyle = { W: '#2fc4c9', M: '#ff6fb1', L: '#7bd63f' }[i.k]; c.beginPath(); c.arc(i.x, i.y, 6, 0, TAU); c.fill(); txt(c, { W: '↔', M: '3', L: '+' }[i.k], i.x + .5, i.y - 4, '#000', 'center'); }
        c.fillStyle = '#fff'; for (const b of balls) { c.beginPath(); c.arc(b.x, b.y, 2.8, 0, TAU); c.fill(); } fx.draw(c);
      };
      g.bot = pad => { const b = balls.reduce((p, q) => q.y > p.y ? q : p, balls[0]); if (!b) return; const x = b.x + Math.sin(t * .02) * 12; pad.set('left', x < px - 4); pad.set('right', x > px + 4); pad.set('a', b.stuck > 40); };
      return g;
    }
  });
}

/* ===== Blockfall: Bonbonsteine aus drei bis fünf Feldern, Feld 12 breit ===== */
{
  const S = 11, W = 236, H = 236, BX = 10, BY = 8, N = 12;
  const P = [
    { c: '#ff8fb8', m: ['....', 'xxxx', '....', '....'] }, { c: '#8fe0c0', m: ['xx', 'xx'] }, { c: '#ff6a5a', m: ['x.x', 'xxx', '...'] }, { c: '#b8e05a', m: ['x.', 'xx'] },
    { c: '#a890ff', m: ['x..', 'x..', 'xxx'] }, { c: '#ffb04a', m: ['...', 'xxx', '...'] }, { c: '#5ac0ff', m: ['xx.', 'xxx', '...'] }, { c: '#fff0c0', m: ['.x.', 'xxx', '...'] }
  ].map(p => ({ c: p.c, m: p.m.map(r => [...r].map(x => x === 'x' ? 1 : 0)) }));
  const rot = m => m[0].map((_, i) => m.map(r => r[i]).reverse());
  const cell = (c, x, y, col, s = S) => { c.fillStyle = 'rgba(40,10,40,.55)'; c.beginPath(); c.roundRect(x + .4, y + .4, s - .8, s - .8, s * .36); c.fill(); c.fillStyle = col; c.beginPath(); c.roundRect(x + .4, y + .4, s - .8, s - 2, s * .36); c.fill(); c.fillStyle = 'rgba(255,255,255,.65)'; c.beginPath(); c.ellipse(x + s * .34, y + s * .28, s * .18, s * .1, -.5, 0, TAU); c.fill(); };
  const shape = (c, p, x, y, s) => p.m.forEach((r, j) => r.forEach((v, i) => v && cell(c, x + i * s, y + j * s, p.c, s)));
  GAMES.push({
    id: 'blockfall', title: 'Blockfall', like: 'Bonbons stapeln', W, H, seed: 5000,
    col: { body: '#e85a94', trim: '#8fe0c0', deep: '#4a1440', pop: '#ffd23e' },
    ctl: [['← →', 'Schieben'], ['↑', 'Drehen'], ['↓', 'Schneller'], ['Leertaste', 'Fallen lassen'], ['X', 'Zurücklegen']], touch: { dirs: 1, a: 'Fallen', b: 'Halten' },
    icon(c, x, y, s) { shape(c, P[2], x - s * .48, y - s * .32, s * .32); }, icon2(c, x, y, s) { shape(c, P[4], x - s * .48, y - s * .32, s * .32); },
    create({ sfx, ev }) {
      const g = { score: 0, lives: 0, over: false };
      let b = Array.from({ length: 20 }, () => Array(N).fill(0)), bag = [], q = [], m, x, y, k, t = 0, fall = 0, lock = 0, das = 0, still = 0, lines = 0, lvl = 1, clr = null, hold = null, held = false, plan = null;
      const draw7 = () => { if (!bag.length) bag = P.map((_, i) => i).sort(() => Math.random() - .5); return bag.pop(); };
      const ok = (M, X, Y, B = b) => M.every((r, j) => r.every((v, i) => !v || (X + i >= 0 && X + i < N && Y + j < 20 && (Y + j < 0 || !B[Y + j][X + i]))));
      const spawn = n => { while (q.length < 4) q.push(draw7()); k = n ?? q.shift(); while (q.length < 3) q.push(draw7()); m = P[k].m; x = Math.floor((N - m[0].length) / 2); y = k === 0 || k === 5 ? -1 : 0; lock = fall = still = 0; plan = null; if (!ok(m, x, y)) { y--; if (!ok(m, x, y)) g.over = true; } };
      const turn = () => { const r = rot(m); for (const [dx, dy] of [[0, 0], [-1, 0], [1, 0], [0, -1], [-2, 0], [2, 0]]) if (ok(r, x + dx, y + dy)) { m = r; x += dx; y += dy; lock = 0; sfx('blip', 520); return; } };
      const settle = () => {
        m.forEach((r, j) => r.forEach((v, i) => { if (v && y + j >= 0) b[y + j][x + i] = P[k].c; })); sfx('drop'); held = false;
        const f = b.map((r, i) => r.every(Boolean) ? i : -1).filter(i => i >= 0);
        if (f.length) { clr = { f, t: 22 }; g.score += 70 * f.length ** 2 * lvl; lines += f.length; sfx(f.length > 3 ? 'level' : 'power'); if (f.length > 2) ev('vierer'); lvl = 1 + Math.floor(lines / 10); m = null; } else spawn();
      };
      spawn();
      g.tick = pad => {
        t++;
        if (clr) { if (--clr.t <= 0) { b = b.filter((_, i) => !clr.f.includes(i)); while (b.length < 20) b.unshift(Array(N).fill(0)); clr = null; spawn(); } return; }
        const d = pad.right - pad.left;
        if (pad.hit.left || pad.hit.right) { das = 0; if (ok(m, x + d, y)) { x += d; lock = 0; sfx('blip', 300); } } else if (d && ++das > 11 && das % 3 === 0 && ok(m, x + d, y)) { x += d; lock = 0; }
        if (pad.hit.up) turn();
        if (pad.hit.b && !held) { held = true; const o = hold; hold = k; spawn(o ?? undefined); sfx('jump'); return; }
        if (pad.hit.a) { while (ok(m, x, y + 1)) { y++; g.score += 2; } settle(); return; }
        const sp = pad.down ? 3 : Math.max(3, 46 - (lvl - 1) * 4.5);
        if (!ok(m, x, y + 1)) { still++; if (++lock > 28 || still > 240) settle(); }
        else if (++fall >= sp) { fall = 0; y++; if (pad.down) g.score++; }
      };
      const rx0 = 158;
      g.draw = c => {
        c.fillStyle = '#e85a94'; c.fillRect(0, 0, W, H); c.fillStyle = '#f078aa'; for (let i = -H; i < W; i += 26) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i + 13, 0); c.lineTo(i + 13 + H, H); c.lineTo(i + H, H); c.fill(); } c.fillStyle = '#4a1440'; c.beginPath(); c.roundRect(BX - 5, BY - 5, N * S + 10, 20 * S + 10, 6); c.fill(); c.beginPath(); c.roundRect(rx0 - 6, BY - 5, W - rx0 + 1, 20 * S + 10, 6); c.fill();
        c.fillStyle = '#5e2050'; for (let j = 0; j < 20; j++) for (let i = 0; i < N; i++) c.fillRect(BX + i * S + 4.5, BY + j * S + 4.5, 2, 2);
        b.forEach((r, j) => r.forEach((v, i) => { if (v) cell(c, BX + i * S, BY + j * S, clr?.f.includes(j) && clr.t % 8 < 4 ? '#fff' : v); }));
        if (m) { let gy = y; while (ok(m, x, gy + 1)) gy++; m.forEach((r, j) => r.forEach((v, i) => { if (!v) return; if (gy + j >= 0) { c.fillStyle = 'rgba(255,255,255,.22)'; c.beginPath(); c.arc(BX + (x + i + .5) * S, BY + (gy + j + .5) * S, S * .4, 0, TAU); c.fill(); } if (y + j >= 0) cell(c, BX + (x + i) * S, BY + (y + j) * S, P[k].c); })); }
        const rx = rx0; txt(c, 'NÄCHSTE', rx, 10, '#ffd23e'); q.slice(0, 3).forEach((n, i) => shape(c, P[n], rx, 26 + i * 28, 9));
        txt(c, 'HALTEN', rx, 116, '#ffd23e'); if (hold != null) shape(c, P[hold], rx, 130, 9);
        txt(c, 'STUFE', rx, 166, '#ffd23e'); txt(c, String(lvl), rx, 178); txt(c, 'REIHEN', rx, 196, '#ffd23e'); txt(c, String(lines), rx, 208);
      };
      g.bot = pad => {
        for (const n of PADKEYS) pad.set(n, false); if (!m || t % 6) return;
        if (!plan) {
          let best = -1e9; let M = m;
          for (let r = 0; r < 4; r++, M = rot(M)) for (let X = -2; X < N; X++) {
            if (!ok(M, X, y)) continue; let Y = y; while (ok(M, X, Y + 1)) Y++;
            const B = b.map(l => l.slice()); M.forEach((l, j) => l.forEach((v, i) => { if (v && Y + j >= 0) B[Y + j][X + i] = 1; }));
            const full = B.filter(l => l.every(Boolean)).length; let ag = 0, ho = 0, bu = 0, pr = -1;
            for (let i = 0; i < N; i++) { let h = 0; for (let j = 0; j < 20; j++) { if (B[j][i] && !h) h = 20 - j; else if (!B[j][i] && h) ho++; } ag += h; if (pr >= 0) bu += Math.abs(h - pr); pr = h; }
            const v = -.51 * ag + .76 * full - .8 * ho - .18 * bu; if (v > best) { best = v; plan = { r, X }; }
          }
          plan = plan || { r: 0, X: x };
        }
        if (plan.r > 0) { plan.r--; pad.set('up', true); } else if (x < plan.X) pad.set('right', true); else if (x > plan.X) pad.set('left', true); else if (y > 3) pad.set('a', true);
      };
      return g;
    }
  });
}
