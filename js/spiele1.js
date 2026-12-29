'use strict';
/* Mampfer, Alien-Angriff, Asteroiden, Mauerbrecher, Blockfall */

/* ===== Mampfer: Labyrinth leerfressen ===== */
{
  const T = 12, half = [
    '##########',
    '#....#....',
    '#o##.#.##.',
    '#.##...##.',
    '#....#....',
    '##.#.#.###',
    '##.#......',
    '##.#.#.##-',
    '.....#.#  ',
    '##.#.#.###',
    '##.#......',
    '#....#.###',
    '#.##.#....',
    '#o##...##.',
    '#....#....',
    '#.##.#.##.',
    '#.#....#..',
    '#...##...#',
    '##########'];
  const MAP = half.map(r => r + [...r.slice(0, 9)].reverse().join('')), C = 19, R = MAP.length, W = C * T, H = R * T;
  const D = [[0, -1], [-1, 0], [0, 1], [1, 0]], KEYS = ['up', 'left', 'down', 'right'];
  const wall = (c, r, door) => { const ch = MAP[r]?.[(c + C) % C]; return ch === undefined || ch === '#' || (ch === '-' && !door); };
  const bfs = (tc, tr, block) => {
    const m = MAP.map(() => Array(C).fill(999)), q = [[tc, tr]]; m[tr][tc] = 0;
    for (const [c, r] of q) for (const [dx, dy] of D) { const x = (c + dx + C) % C, y = r + dy; if (!wall(x, y, !block) && m[y][x] === 999 && !block?.(x, y)) { m[y][x] = m[r][c] + 1; q.push([x, y]); } }
    return m;
  };
  const toExit = bfs(9, 6), toHome = bfs(9, 8);
  let mazeCv;
  const maze = () => {
    if (mazeCv) return mazeCv;
    mazeCv = document.createElement('canvas'); mazeCv.width = W; mazeCv.height = H; const c = mazeCv.getContext('2d'); c.lineCap = 'round';
    for (const [w, col] of [[8, '#ff7a3d'], [5, '#5b1030']]) {
      c.lineWidth = w; c.strokeStyle = c.fillStyle = col;
      for (let r = 0; r < R; r++) for (let x = 0; x < C; x++) if (MAP[r][x] === '#') {
        const a = MAP[r][x + 1] === '#', b = MAP[r + 1]?.[x] === '#', px = x * T + 6, py = r * T + 6;
        c.beginPath(); c.moveTo(px, py); c.lineTo(px + (a ? T : .01), py); c.stroke();
        if (b) { c.beginPath(); c.moveTo(px, py); c.lineTo(px, py + T); c.stroke(); }
        if (a && b && MAP[r + 1][x + 1] === '#') c.fillRect(px, py, T, T);
      }
    }
    c.fillStyle = '#ffe9c2'; c.fillRect(9 * T, 7 * T + 5, T, 2);
    return mazeCv;
  };
  const COL = ['#ff3b4e', '#35d6e8', '#b6f04a', '#ff9df0'];
  const face = (c, x, y, r, a, o) => { c.fillStyle = '#ffd21f'; c.beginPath(); c.moveTo(x, y); c.arc(x, y, r, a + o, a + TAU - o); c.closePath(); c.fill(); const e = a - 1.15 * (Math.cos(a) < -.5 ? -1 : 1); c.fillStyle = '#40102a'; c.beginPath(); c.arc(x + Math.cos(e) * r * .52, y + Math.sin(e) * r * .52, r * .15, 0, TAU); c.fill(); };
  /* einäugige Schleimgeister */
  const blob = (c, x, y, r, col, dx, dy, w, eyes, mad) => {
    if (!eyes) { c.fillStyle = col; c.beginPath(); c.arc(x, y - r * .1, r * .92, Math.PI, 0); c.lineTo(x + r * .92, y + r * .75); for (let i = 0; i < 3; i++) { const q = x + r * .92 - (i + .5) * r * .613; c.quadraticCurveTo(q, y + r * (w ? 1.25 : .55), q - r * .306, y + r * .8); } c.closePath(); c.fill(); }
    if (mad) { c.fillStyle = '#fff'; c.fillRect(x - r * .5, y - r * .25, r * .28, r * .28); c.fillRect(x + r * .22, y - r * .25, r * .28, r * .28); c.fillRect(x - r * .4, y + r * .3, r * .8, r * .14); return; }
    c.fillStyle = '#fff'; c.beginPath(); c.arc(x, y - r * .15, r * .5, 0, TAU); c.fill();
    c.fillStyle = '#221036'; c.beginPath(); c.arc(x + dx * r * .2, y - r * .15 + dy * r * .2, r * .24, 0, TAU); c.fill();
  };
  GAMES.push({
    id: 'mampfer', title: 'Mampfer', like: 'Pac-Man', W, H, seed: 6000,
    col: { body: '#ffcc17', trim: '#ff7a3d', deep: '#5b1030', pop: '#35d6e8' },
    ctl: [['Pfeile', 'Laufen']], touch: { dirs: 1 },
    icon(c, x, y, s) { face(c, x, y, s / 2, 0, .62); },
    icon2(c, x, y, s) { blob(c, x, y, s / 2, '#ff3b4e', -1, 0, 1); },
    create({ sfx, ev }) {
      const g = { score: 0, lives: 3, over: false };
      let bonus = 10000, dots, left, me, gh, t = 0, lvl = 0, scare = 0, combo, wait, dying = 0, fruit, pop = null, ch = 0;
      const board = () => { lvl++; dots = MAP.map(r => [...r].map(x => x === '.' ? 1 : x === 'o' ? 2 : 0)); dots[8][0] = dots[8][18] = 0; left = dots.flat().filter(Boolean).length; place(); };
      const place = () => {
        me = { c: 9, r: 14, d: 1, p: 0, want: 1, stop: true, face: 1 }; scare = 0; fruit = null; wait = 90; dots[14][9] && (dots[14][9] = 0, left--);
        gh = [[9, 6, 'roam', 0], [8, 8, 'wait', 60], [9, 8, 'wait', 260], [10, 8, 'wait', 480]].map(([c, r, st, w], i) => ({ i, c, r, d: 1, p: 0, st, w, fear: false }));
      };
      const pos = e => [(e.c + D[e.d][0] * e.p + .5) * T, (e.r + D[e.d][1] * e.p + .5) * T];
      const step = (e, sp, choose) => { e.p += sp; if (e.p >= 1) { e.p -= 1; e.c = (e.c + D[e.d][0] + C) % C; e.r += D[e.d][1]; choose(e); } };
      const target = e => {
        if ((t + 200) % 1500 < 460) return [[17, 1], [1, 1], [17, 17], [1, 17]][e.i];
        const [dx, dy] = D[me.d];
        if (e.i === 1) return [me.c + dx * 4, me.r + dy * 4];
        if (e.i === 2) return [2 * me.c - gh[0].c, 2 * me.r - gh[0].r];
        if (e.i === 3 && Math.hypot(me.c - e.c, me.r - e.r) < 5) return [1, 17];
        return [me.c, me.r];
      };
      const steer = e => {
        if (e.st === 'eyes' && e.c === 9 && e.r === 8) { e.st = 'leave'; e.fear = false; }
        if (e.st === 'leave' && e.c === 9 && e.r === 6) e.st = 'roam';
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
        if (v === 2) { scare = Math.max(150, 420 - lvl * 40); combo = 200; sfx('power'); gh.forEach(e => { if (e.st !== 'eyes') { e.fear = true; if (e.st === 'roam' && e.p > 0) { e.c = (e.c + D[e.d][0] + C) % C; e.r += D[e.d][1]; e.p = 1 - e.p; e.d = (e.d + 2) % 4; } } }); }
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
        if (!me.stop && me.want === (me.d + 2) % 4 && me.p > 0) { me.c = (me.c + D[me.d][0] + C) % C; me.r += D[me.d][1]; me.p = 1 - me.p; me.d = me.want; }
        const turn = () => { if (!wall(me.c + D[me.want][0], me.r + D[me.want][1])) { me.d = me.want; me.stop = false; } else if (wall(me.c + D[me.d][0], me.r + D[me.d][1])) { me.stop = true; me.p = 0; } };
        if (me.stop) turn(); else step(me, .098 + Math.min(lvl, 6) * .003, () => { eat(); turn(); });
        const [mx, my] = pos(me);
        if (fruit && --fruit.t <= 0) fruit = null;
        if (fruit && me.c === 9 && me.r === 10) { const v = 200 + lvl * 100; g.score += v; pop = { x: 9.5 * T, y: 10 * T, s: v, t: 60 }; fruit = null; sfx('coin'); }
        for (const e of gh) {
          if (e.st === 'wait') { if (--e.w <= 0) { e.st = 'leave'; steer(e); } continue; }
          step(e, e.st === 'eyes' ? .22 : e.fear ? .05 : e.r === 8 && (e.c < 4 || e.c > 14) ? .05 : Math.min(.106, .071 + lvl * .0055), steer);
          const [x, y] = pos(e);
          if (e.st !== 'eyes' && Math.hypot(x - mx, y - my) < 8) {
            if (e.fear) { e.st = 'eyes'; e.fear = false; g.score += combo; pop = { x, y, s: combo, t: 50 }; if (combo === 1600) ev('geister'); combo *= 2; sfx('coin'); }
            else { dying = 80; sfx('die'); return; }
          }
        }
      };
      g.draw = c => {
        c.drawImage(maze(), 0, 0); c.fillStyle = '#ffe9c2';
        for (let r = 0; r < R; r++) for (let x = 0; x < C; x++) { const v = dots[r][x]; if (v === 1) c.fillRect(x * T + 5, r * T + 5, 2, 2); else if (v === 2 && t % 24 < 15) { c.beginPath(); c.arc(x * T + 6, r * T + 6, 4, 0, TAU); c.fill(); } }
        if (fruit) { const x = 9.5 * T, y = 10.5 * T; c.fillStyle = '#ff3b4e'; c.beginPath(); c.arc(x - 3, y + 2, 3.2, 0, TAU); c.arc(x + 3, y + 1, 3.2, 0, TAU); c.fill(); c.strokeStyle = '#6fd04a'; c.lineWidth = 1; c.beginPath(); c.moveTo(x - 3, y); c.quadraticCurveTo(x, y - 6, x + 4, y - 5); c.stroke(); }
        const [x, y] = pos(me), a = [-Math.PI / 2, Math.PI, Math.PI / 2, 0][me.d];
        if (dying) { const k = 1 - dying / 80; if (k < .95) face(c, x, y, 6.5, -Math.PI / 2, .3 + k * 2.75); }
        else { face(c, x, y, 6.5, a, me.stop ? .25 : Math.abs(Math.sin(t * .28)) * .8 + .04); }
        if (!dying) for (const e of gh) { const [gx, gy] = pos(e), f = e.fear && !(scare < 110 && t % 20 < 10); blob(c, gx, gy, 6.8, f ? '#2f54ff' : e.fear ? '#fff' : COL[e.i], D[e.d][0], D[e.d][1], t % 16 < 8, e.st === 'eyes', f); }
        if (pop) txt(c, String(pop.s), pop.x, pop.y - 4, '#7ff', 'center');
        if (wait > 0) txt(c, 'BEREIT!', W / 2, 10 * T + 2, '#ffd21f', 'center');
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

/* ===== Alien-Angriff ===== */
{
  const W = 224, H = 240;
  const A = [
    [`...xx...|..xxxx..|.xxxxxx.|xx.xx.xx|xxxxxxxx|.x....x.|x.x..x.x|.x....x.`, `...xx...|..xxxx..|.xxxxxx.|xx.xx.xx|xxxxxxxx|..x..x..|.x....x.|x.x..x.x`],
    [`x.........x|.x.xxxxx.x.|..xxxxxxx..|.xx.xxx.xx.|xxxxxxxxxxx|x.xxxxxxx.x|..x.....x..|.x.......x.`, `...........|x..xxxxx..x|x.xxxxxxx.x|xxx.xxx.xxx|.xxxxxxxxx.|..xxxxxxx..|...x...x...|..xx...xx..`],
    [`...xxxxxx...|.xxxxxxxxxx.|xxxx.xx.xxxx|xxx..xx..xxx|xxxxxxxxxxxx|...xx..xx...|..xx.xx.xx..|xx........xx`, `...xxxxxx...|.xxxxxxxxxx.|xxxx.xx.xxxx|xxx..xx..xxx|xxxxxxxxxxxx|..xxx..xxx..|.xx..xx..xx.|..xx....xx..`]];
  const cols = ['#ff5fa8', '#5ff0c8', '#ffd84a'], mk = (s, x) => sprite(s.replaceAll('|', '\n'), { x });
  const SP = A.map((f, i) => f.map(s => mk(s, cols[i])));
  const SHIP = mk('......x......|.....xxx.....|.....xxx.....|.xxxxxxxxxxx.|xxxxxxxxxxxxx|xxxxxxxxxxxxx|xx.xxxxxxx.xx', '#8dff6a');
  const UFO = mk('.....xxxxxx.....|...xxxxxxxxxx...|..xxxxxxxxxxxx..|.xx.xx.xx.xx.xx.|xxxxxxxxxxxxxxxx|..xxx..xx..xxx..|...x........x...', '#ff5340');
  GAMES.push({
    id: 'aliens', title: 'Alien-Angriff', like: 'Space Invaders', W, H, seed: 3000,
    col: { body: '#14213d', trim: '#5ff0c8', deep: '#0a1024', pop: '#ff5fa8' },
    ctl: [['← →', 'Bewegen'], ['Leertaste', 'Schießen']], touch: { dirs: 1, a: 'Feuer' },
    icon(c, x, y, s) { big(c, SP[1][0], x, y, s); }, icon2(c, x, y, s) { big(c, SP[2][0], x, y, s); },
    create({ sfx, ev }) {
      const g = { score: 0, lives: 3, over: false }, fx = new Sparks();
      const stars = Array.from({ length: 40 }, () => [irnd(0, W), irnd(0, H), pick(['#345', '#567', '#89a'])]);
      let al, dir, f = 0, cd, t = 0, wave = 0, x = W / 2, shot = null, bombs = [], sh, ufo = null, dead = 0, beat = 0;
      const next = () => {
        wave++; al = []; dir = 1; cd = 40; bombs = []; shot = null;
        for (let r = 0; r < 5; r++) for (let c = 0; c < 10; c++) al.push({ x: 22 + c * 17, y: 32 + r * 15 + Math.min(wave - 1, 5) * 8, k: r === 0 ? 0 : r < 3 ? 1 : 2 });
        sh = []; for (let b = 0; b < 4; b++) for (let j = 0; j < 8; j++) for (let i = 0; i < 12; i++) if (!((j === 0 && (i < 2 || i > 9)) || (j === 1 && (i < 1 || i > 10)) || (j > 5 && i > 3 && i < 8))) sh.push({ x: 24 + b * 50 + i * 2, y: 186 + j * 2 });
      };
      const bite = (px, py, r) => { const n = sh.length; if (!sh.some(s => Math.abs(s.x + 1 - px) < 2 && Math.abs(s.y + 1 - py) < 3)) return false; sh = sh.filter(s => Math.hypot(s.x + 1 - px, s.y + 1 - py) > r || Math.random() < .15); return n !== sh.length; };
      const die = () => { dead = 90; fx.burst(x, 220, '#8dff6a', 40, 2.4); sfx('boom', 1.5); bombs = []; };
      next();
      g.tick = pad => {
        t++; fx.tick();
        if (dead) { if (--dead === 0 && --g.lives <= 0) g.over = true; return; }
        x = clamp(x + (pad.right - pad.left) * 1.6, 10, W - 10);
        if (pad.a && !shot) { shot = { x, y: 214 }; sfx('shoot'); }
        if (--cd <= 0) {
          cd = Math.max(2, al.length * .75 - wave); f ^= 1; sfx('march', beat++ % 4);
          const edge = al.some(a => dir > 0 ? a.x > W - 14 : a.x < 14);
          if (edge) { dir *= -1; al.forEach(a => a.y += 6); } else al.forEach(a => a.x += dir * 3);
          al.forEach(a => { if (a.y > 178) sh = sh.filter(s => Math.abs(s.x - a.x) > 7 || Math.abs(s.y - a.y) > 6); });
          if (al.some(a => a.y > 212)) { g.lives = 1; die(); return; }
        }
        if (shot) for (let k = 0; k < 2 && shot; k++) {
          shot.y -= 2.3;
          const hit = al.find(a => Math.abs(a.x - shot.x) < 7 && Math.abs(a.y - shot.y) < 6);
          if (hit) { al.splice(al.indexOf(hit), 1); g.score += [30, 20, 10][hit.k]; fx.burst(hit.x, hit.y, cols[hit.k]); sfx('hit'); shot = null; }
          else if (ufo && Math.abs(ufo.x - shot.x) < 10 && shot.y < 24) { g.score += pick([50, 100, 150, 300]); fx.burst(ufo.x, 16, '#ff5340', 24); ufo = null; shot = null; sfx('coin'); ev('ufo'); }
          else if (shot.y < 4 || bite(shot.x, shot.y, 4)) shot = null;
        }
        if (!al.length) { sfx('level'); g.score += 100; next(); return; }
        if (bombs.length < 2 + Math.min(wave, 4) && Math.random() < .018 + wave * .004) { const a = Math.random() < .4 ? al.reduce((p, q) => Math.abs(q.x - x) < Math.abs(p.x - x) ? q : p) : pick(al), low = al.filter(b => Math.abs(b.x - a.x) < 4).reduce((p, q) => q.y > p.y ? q : p); bombs.push({ x: low.x, y: low.y + 6 }); }
        bombs = bombs.filter(b => { b.y += 1.35 + wave * .08; if (bite(b.x, b.y, 4.5)) return false; if (Math.abs(b.x - x) < 7 && b.y > 214 && b.y < 224) { b.kill = 1; } return b.y < H - 8; });
        if (bombs.some(b => b.kill)) die();
        if (!ufo && t % 1100 === 700) ufo = { x: -10, v: .9 };
        if (ufo && (ufo.x += ufo.v) > W + 12) ufo = null;
        if (ufo && t % 12 === 0) sfx('blip', t % 24 ? 720 : 560);
      };
      g.draw = c => {
        for (const [a, b, q] of stars) { c.fillStyle = q; c.fillRect(a, b, 1, 1); }
        for (const a of al) { const s = SP[a.k][f]; put(c, s, a.x - s.width / 2, a.y - 4); }
        c.fillStyle = '#ff9a3d'; for (const s of sh) c.fillRect(s.x, s.y, 2, 2);
        if (ufo) put(c, UFO, ufo.x - 8, 12);
        if (!dead) put(c, SHIP, x - 6, 216);
        c.fillStyle = '#fff'; if (shot) c.fillRect(shot.x, shot.y - 4, 1, 6);
        c.fillStyle = '#ff5fa8'; for (const b of bombs) { const z = t % 8 < 4 ? 1 : -1; c.fillRect(b.x + z, b.y - 4, 1, 3); c.fillRect(b.x - z, b.y - 1, 1, 3); }
        c.fillStyle = '#8dff6a'; c.fillRect(0, H - 10, W, 1); fx.draw(c);
      };
      g.bot = pad => {
        const b = bombs.find(b => Math.abs(b.x - x) < 12 && b.y > 150), a = al.reduce((p, q) => Math.abs(q.x - x) < Math.abs(p.x - x) ? q : p, al[0]), tx = b ? x + (b.x > x ? -20 : 20) : a.x + dir * 8;
        pad.set('left', tx < x - 2); pad.set('right', tx > x + 2); pad.set('a', t % 20 < 10);
      };
      return g;
    }
  });
}

/* ===== Asteroiden ===== */
{
  const W = 300, H = 224;
  const path = (c, pts, x, y, r, a, close = true) => { c.beginPath(); pts.forEach(([q, w], i) => { const X = x + (q * Math.cos(a) - w * Math.sin(a)) * r, Y = y + (q * Math.sin(a) + w * Math.cos(a)) * r; i ? c.lineTo(X, Y) : c.moveTo(X, Y); }); if (close) c.closePath(); };
  const SHIP = [[1, 0], [-.75, .65], [-.45, 0], [-.75, -.65]];
  const rockShape = () => Array.from({ length: 11 }, (_, i) => { const a = i / 11 * TAU, r = rnd(.68, 1.08); return [Math.cos(a) * r, Math.sin(a) * r]; });
  const FIX = [[1, 0], [.7, .5], [.35, .95], [-.2, .75], [-.7, .85], [-.75, .2], [-1, -.2], [-.6, -.8], [0, -.7], [.4, -1], [.8, -.55]];
  GAMES.push({
    id: 'asteroiden', title: 'Asteroiden', like: 'Asteroids', W, H, scale: 3, seed: 9000,
    col: { body: '#f2efe6', trim: '#ff5340', deep: '#20242e', pop: '#4aa3ff' },
    ctl: [['← →', 'Drehen'], ['↑', 'Schub'], ['Leertaste', 'Schießen'], ['X', 'Hypersprung']], touch: { dirs: 1, a: 'Feuer', b: 'Sprung' },
    icon(c, x, y, s) { c.save(); c.lineJoin = 'round'; c.lineWidth = s * .07; c.strokeStyle = '#fff'; path(c, FIX, x, y, s * .45, 0); c.fillStyle = '#4a5268'; c.fill(); c.stroke(); c.restore(); },
    icon2(c, x, y, s) { c.save(); c.lineJoin = 'round'; c.lineWidth = s * .08; c.strokeStyle = '#fff'; c.fillStyle = '#ff5340'; path(c, SHIP, x, y, s * .5, -Math.PI / 4); c.fill(); c.stroke(); c.restore(); },
    create({ sfx, ev }) {
      const g = { score: 0, lives: 3, over: false }, fx = new Sparks();
      let rocks = [], shots = [], s, t = 0, wave = 0, dead = 0, ufo = null, bonus = 5000;
      const wrap = o => { o.x = (o.x + W) % W; o.y = (o.y + H) % H; };
      const near = (a, b, r) => { let dx = Math.abs(a.x - b.x), dy = Math.abs(a.y - b.y); dx = Math.min(dx, W - dx); dy = Math.min(dy, H - dy); return dx * dx + dy * dy < r * r; };
      const rock = (x, y, k) => { const a = rnd(0, TAU), v = rnd(.25, .5) * [0, 2.2, 1.5, 1][k] * (1 + wave * .05); return { x, y, k, r: [0, 6, 11, 20][k], vx: Math.cos(a) * v, vy: Math.sin(a) * v, a: 0, w: rnd(-.02, .02), pts: rockShape() }; };
      const spawn = () => { s = { x: W / 2, y: H / 2, vx: 0, vy: 0, a: -Math.PI / 2, safe: 150, th: 0 }; };
      const next = () => { wave++; for (let i = 0; i < 2 + Math.min(wave, 7); i++) { const e = Math.random() < .5; rocks.push(rock(e ? rnd(0, W) : 0, e ? 0 : rnd(0, H), 3)); } };
      const crack = r => { rocks.splice(rocks.indexOf(r), 1); g.score += [0, 100, 50, 20][r.k]; fx.burst(r.x, r.y, '#dfe8ff', 8 + r.k * 4); sfx('boom', r.k / 3); if (r.k > 1) for (let i = 0; i < 2; i++) rocks.push(rock(r.x, r.y, r.k - 1)); };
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
        c.lineWidth = 1.1; c.lineJoin = 'round';
        const glow = (col, f) => { c.strokeStyle = col; c.globalAlpha = .22; c.lineWidth = 3.4; f(); c.stroke(); c.globalAlpha = 1; c.lineWidth = 1.1; c.stroke(); };
        for (const r of rocks) glow('#dfe8ff', () => path(c, r.pts, r.x, r.y, r.r, r.a));
        if (!dead && !(s.safe && t % 10 < 4)) { glow('#fff', () => path(c, SHIP, s.x, s.y, 7, s.a)); if (s.th && t % 4 < 2) glow('#ff8a3c', () => path(c, [[-.6, .3], [-1.4, 0], [-.6, -.3]], s.x, s.y, 7, s.a, false)); }
        if (ufo) glow('#ffd84a', () => { path(c, [[-1, 0], [-.4, -.4], [-.25, -.75], [.25, -.75], [.4, -.4], [1, 0], [.4, .4], [-.4, .4], [-1, 0], [1, 0]], ufo.x, ufo.y, 10, 0, false); });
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
    id: 'mauer', title: 'Mauerbrecher', like: 'Breakout', W, H, seed: 5000,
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

/* ===== Blockfall ===== */
{
  const S = 11, W = 224, H = 236, BX = 12, BY = 8;
  const P = [
    { c: '#35d6e8', m: ['....', 'xxxx', '....', '....'] }, { c: '#ffd23e', m: ['xx', 'xx'] }, { c: '#c06bff', m: ['.x.', 'xxx', '...'] },
    { c: '#6fdc4b', m: ['.xx', 'xx.', '...'] }, { c: '#ff4f5e', m: ['xx.', '.xx', '...'] }, { c: '#4f7dff', m: ['x..', 'xxx', '...'] }, { c: '#ff9431', m: ['..x', 'xxx', '...'] }
  ].map(p => ({ c: p.c, m: p.m.map(r => [...r].map(x => x === 'x' ? 1 : 0)) }));
  const rot = m => m[0].map((_, i) => m.map(r => r[i]).reverse());
  const cell = (c, x, y, col, s = S) => { c.fillStyle = col; c.fillRect(x, y, s, s); const e = s * .16; c.fillStyle = 'rgba(255,255,255,.45)'; c.fillRect(x, y, s, e); c.fillRect(x, y, e, s); c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(x, y + s - e, s, e); c.fillRect(x + s - e, y, e, s); };
  const shape = (c, p, x, y, s) => p.m.forEach((r, j) => r.forEach((v, i) => v && cell(c, x + i * s, y + j * s, p.c, s)));
  GAMES.push({
    id: 'blockfall', title: 'Blockfall', like: 'Tetris', W, H, seed: 5000,
    col: { body: '#1f7ae0', trim: '#ffd23e', deep: '#0d1b3d', pop: '#ff4f5e' },
    ctl: [['← →', 'Schieben'], ['↑', 'Drehen'], ['↓', 'Schneller'], ['Leertaste', 'Fallen lassen'], ['X', 'Zurücklegen']], touch: { dirs: 1, a: 'Fallen', b: 'Halten' },
    icon(c, x, y, s) { shape(c, P[2], x - s * .48, y - s * .32, s * .32); }, icon2(c, x, y, s) { shape(c, P[4], x - s * .48, y - s * .32, s * .32); },
    create({ sfx, ev }) {
      const g = { score: 0, lives: 0, over: false };
      let b = Array.from({ length: 20 }, () => Array(10).fill(0)), bag = [], q = [], m, x, y, k, t = 0, fall = 0, lock = 0, das = 0, still = 0, lines = 0, lvl = 1, clr = null, hold = null, held = false, plan = null;
      const draw7 = () => { if (!bag.length) bag = [0, 1, 2, 3, 4, 5, 6].sort(() => Math.random() - .5); return bag.pop(); };
      const ok = (M, X, Y, B = b) => M.every((r, j) => r.every((v, i) => !v || (X + i >= 0 && X + i < 10 && Y + j < 20 && (Y + j < 0 || !B[Y + j][X + i]))));
      const spawn = n => { while (q.length < 4) q.push(draw7()); k = n ?? q.shift(); while (q.length < 3) q.push(draw7()); m = P[k].m; x = k === 1 ? 4 : 3; y = k === 0 ? -1 : 0; lock = fall = still = 0; plan = null; if (!ok(m, x, y)) { y--; if (!ok(m, x, y)) g.over = true; } };
      const turn = () => { const r = rot(m); for (const [dx, dy] of [[0, 0], [-1, 0], [1, 0], [0, -1], [-2, 0], [2, 0]]) if (ok(r, x + dx, y + dy)) { m = r; x += dx; y += dy; lock = 0; sfx('blip', 520); return; } };
      const settle = () => {
        m.forEach((r, j) => r.forEach((v, i) => { if (v && y + j >= 0) b[y + j][x + i] = P[k].c; })); sfx('drop'); held = false;
        const f = b.map((r, i) => r.every(Boolean) ? i : -1).filter(i => i >= 0);
        if (f.length) { clr = { f, t: 22 }; g.score += [0, 100, 300, 500, 800][f.length] * lvl; lines += f.length; sfx(f.length > 3 ? 'level' : 'power'); if (f.length > 3) ev('vierer'); lvl = 1 + Math.floor(lines / 10); m = null; } else spawn();
      };
      spawn();
      g.tick = pad => {
        t++;
        if (clr) { if (--clr.t <= 0) { b = b.filter((_, i) => !clr.f.includes(i)); while (b.length < 20) b.unshift(Array(10).fill(0)); clr = null; spawn(); } return; }
        const d = pad.right - pad.left;
        if (pad.hit.left || pad.hit.right) { das = 0; if (ok(m, x + d, y)) { x += d; lock = 0; sfx('blip', 300); } } else if (d && ++das > 11 && das % 3 === 0 && ok(m, x + d, y)) { x += d; lock = 0; }
        if (pad.hit.up) turn();
        if (pad.hit.b && !held) { held = true; const o = hold; hold = k; spawn(o ?? undefined); sfx('jump'); return; }
        if (pad.hit.a) { while (ok(m, x, y + 1)) { y++; g.score += 2; } settle(); return; }
        const sp = pad.down ? 3 : Math.max(3, 46 - (lvl - 1) * 4.5);
        if (!ok(m, x, y + 1)) { still++; if (++lock > 28 || still > 240) settle(); }
        else if (++fall >= sp) { fall = 0; y++; if (pad.down) g.score++; }
      };
      g.draw = c => {
        c.fillStyle = '#0d1b3d'; c.fillRect(0, 0, W, H); c.fillStyle = '#1f7ae0'; c.fillRect(BX - 4, BY - 4, 10 * S + 8, 20 * S + 8); c.fillStyle = '#060b1c'; c.fillRect(BX, BY, 10 * S, 20 * S);
        c.fillStyle = '#121d42'; for (let i = 1; i < 10; i++) c.fillRect(BX + i * S, BY, 1, 20 * S); for (let i = 1; i < 20; i++) c.fillRect(BX, BY + i * S, 10 * S, 1);
        b.forEach((r, j) => r.forEach((v, i) => { if (v) cell(c, BX + i * S, BY + j * S, clr?.f.includes(j) && clr.t % 8 < 4 ? '#fff' : v); }));
        if (m) { let gy = y; while (ok(m, x, gy + 1)) gy++; m.forEach((r, j) => r.forEach((v, i) => { if (!v) return; if (gy + j >= 0) { c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 1; c.strokeRect(BX + (x + i) * S + 1.5, BY + (gy + j) * S + 1.5, S - 3, S - 3); } if (y + j >= 0) cell(c, BX + (x + i) * S, BY + (y + j) * S, P[k].c); })); }
        const rx = 140; txt(c, 'NÄCHSTE', rx, 10, '#ffd23e'); q.slice(0, 3).forEach((n, i) => shape(c, P[n], rx, 26 + i * 28, 9));
        txt(c, 'HALTEN', rx, 116, '#ffd23e'); if (hold != null) shape(c, P[hold], rx, 130, 9);
        txt(c, 'STUFE', rx, 166, '#ffd23e'); txt(c, String(lvl), rx, 178); txt(c, 'REIHEN', rx, 196, '#ffd23e'); txt(c, String(lines), rx, 208);
      };
      g.bot = pad => {
        for (const n of PADKEYS) pad.set(n, false); if (!m || t % 6) return;
        if (!plan) {
          let best = -1e9; let M = m;
          for (let r = 0; r < 4; r++, M = rot(M)) for (let X = -2; X < 10; X++) {
            if (!ok(M, X, y)) continue; let Y = y; while (ok(M, X, Y + 1)) Y++;
            const B = b.map(l => l.slice()); M.forEach((l, j) => l.forEach((v, i) => { if (v && Y + j >= 0) B[Y + j][X + i] = 1; }));
            const full = B.filter(l => l.every(Boolean)).length; let ag = 0, ho = 0, bu = 0, pr = -1;
            for (let i = 0; i < 10; i++) { let h = 0; for (let j = 0; j < 20; j++) { if (B[j][i] && !h) h = 20 - j; else if (!B[j][i] && h) ho++; } ag += h; if (pr >= 0) bu += Math.abs(h - pr); pr = h; }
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
