'use strict';
/* Laufen, Umsehen, an den Automaten treten, Spielen. */
{
  const $ = id => document.getElementById(id), body = document.body, cv = $('bild');
  const coarse = matchMedia('(pointer:coarse)').matches, calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const machines = GAMES.map((d, i) => new Machine(d, i));
  let mode = 'titel', act = null, near = null, renderer, scene, cam, hall = null, k = 0, last = 0, acc = 0, frame = 0, walked = 0, slow = 0, ratio = 1, menuOpen = false;
  const me = { x: 0, z: 4.6, yaw: 0, pitch: -.04, vx: 0, vz: 0 }, keys = {}, stick = { x: 0, y: 0 };
  const KEY = { ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down', Space: 'a', Enter: 'a', KeyJ: 'a', KeyX: 'b', KeyK: 'b', ShiftLeft: 'b' };

  /* ---------- Meldungen ---------- */
  let mt; const say = s => { const m = $('meldung'); m.textContent = s; m.classList.add('an'); clearTimeout(mt); mt = setTimeout(() => m.classList.remove('an'), 2600); };
  const tonLabel = () => { $('bTon').textContent = Snd.muted ? 'Ton an' : 'Ton aus'; $('bTon').setAttribute('aria-pressed', Snd.muted); };
  const mute = () => { Snd.init(); Snd.setMuted(!Snd.muted); tonLabel(); };

  /* ---------- Maus einfangen (klappt nicht überall, Ziehen geht immer) ---------- */
  const lock = () => { if (coarse || !cv.requestPointerLock || document.pointerLockElement) return; try { cv.requestPointerLock()?.catch?.(() => {}); } catch { /* nicht erlaubt */ } };
  const unlock = () => { if (document.pointerLockElement) document.exitPointerLock(); };
  document.addEventListener('pointerlockchange', () => { const on = document.pointerLockElement === cv; body.classList.toggle('gesperrt', on); if (on) say('Esc gibt die Maus wieder frei'); });

  /* ---------- Spielen ---------- */
  function play(m) {
    if (act || mode === 'titel') return; Snd.init(); unlock(); closeMenu();
    act = m; mode = 'spiel'; near = null; for (const c in keys) keys[c] = false; stick.x = stick.y = 0;
    if (hall) { me.x = clamp(m.x + m.nx * 1.35, -hall.RX + .4, hall.RX - .4); me.z = m.z + m.nz * 1.35; me.yaw = Math.atan2(m.nx, m.nz); me.pitch = -.12; }
    else { $('flach').replaceChildren(m.cv); $('flach').hidden = false; }
    SFX.coin(); setTimeout(() => act === m && m.start(), calm ? 60 : 420);
    body.classList.add('spielt'); $('hinweis').hidden = true; $('stock').hidden = true;
    const d = m.def; $('tasten').replaceChildren(...[...d.ctl, ['P', 'Pause'], ['Esc', 'Verlassen']].map(([a, b]) => { const s = document.createElement('span'), q = document.createElement('kbd'); q.textContent = a; s.append(q, ' ' + b); return s; }));
    $('tasten').hidden = coarse;
    if (coarse) { $('kreuzpad').hidden = false; $('knoepfe').hidden = false; $('kA').textContent = d.touch.a || 'Weiter'; $('kB').textContent = d.touch.b || ''; $('kB').hidden = !d.touch.b; }
  }
  function leave() {
    if (!act) return; act.leave(); act = null; mode = 'laufen'; body.classList.remove('spielt');
    for (const i of ['tasten', 'kreuzpad', 'knoepfe', 'flach']) $(i).hidden = true; $('stock').hidden = !coarse || !hall;
    if (hall) lock(); else openMenu();
  }

  /* ---------- Übersicht ---------- */
  function openMenu() {
    if (mode === 'titel' || act) return; menuOpen = true; unlock(); $('liste').hidden = false; $('bZu').hidden = !hall; for (const c in keys) keys[c] = false;
    $('karten').replaceChildren(...machines.map(m => {
      const d = m.def, b = document.createElement('button'), n = document.createElement('strong'), a = document.createElement('span'), s = document.createElement('span'), ic = Halle.cvs(144, 144, c => d.icon(c, 72, 72, 112));
      b.type = 'button'; b.id = 'k-' + d.id; b.style.background = d.col.deep; b.style.boxShadow = `inset 0 -5px 0 ${d.col.trim}`; n.style.color = d.col.trim;
      n.textContent = d.title; a.textContent = 'wie ' + d.like; s.textContent = `Rekord ${m.scores[0].s.toLocaleString('de-DE')} (${m.scores[0].n})`; b.append(ic, n, a, s); b.onclick = () => play(m); return b;
    }));
    $('karten').firstChild.focus({ preventScroll: true });
  }
  function closeMenu() { menuOpen = false; $('liste').hidden = true; }

  /* ---------- In der Halle ---------- */
  function use(s) {
    if (!s) return;
    if (s.kind === 'machine') play(s.m);
    else if (s.kind === 'juke') { Snd.init(); SFX.coin(); const n = Juke.skip(); say(n ? 'Musikbox spielt: ' + n : 'Musikbox ist aus'); }
    else { Snd.init(); SFX.clunk(); say(pick(['Klonk. Eine Kirschbrause, eiskalt.', 'Klonk. Orange, leicht geschüttelt.', 'Klonk. Waldmeister, sehr grün.', 'Klonk. Zitrone. Gewählt war Cola.'])); }
  }
  const label = s => s.kind === 'machine' ? `${s.m.def.title} spielen` : s.kind === 'juke' ? 'Nächstes Lied' : 'Brause ziehen';

  /* ---------- Tastatur ---------- */
  addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey) return; const c = e.code, onBtn = e.target.closest?.('button') && (c === 'Enter' || c === 'Space');
    if (menuOpen) { if (c === 'Escape' && hall) { closeMenu(); lock(); } return; }
    if (mode === 'titel') return;
    if (c === 'KeyM') return mute();
    if (mode === 'spiel') {
      if (c === 'Escape' || c === 'KeyQ') { e.preventDefault(); return leave(); }
      if (c === 'KeyP' && !e.repeat) { if (act.mode === 'play') act.paused = !act.paused; return; }
      if (KEY[c]) { e.preventDefault(); if (e.target.closest?.('button')) e.target.blur(); if (!e.repeat) act.pad.set(KEY[c], true); } return;
    }
    if (onBtn) return; if (/^Arrow|Space/.test(c)) e.preventDefault(); keys[c] = true;
    if (e.repeat) return; if (c === 'KeyE' || c === 'Enter' || c === 'Space') use(near); if (c === 'KeyL') openMenu();
  });
  addEventListener('keyup', e => { keys[e.code] = false; if (act && KEY[e.code]) act.pad.set(KEY[e.code], false); });
  addEventListener('blur', () => { for (const c in keys) keys[c] = false; if (act) { for (const q of PADKEYS) act.pad.set(q, false); if (act.mode === 'play') act.paused = true; } });

  /* ---------- Maus und Finger ---------- */
  const ray = window.THREE && new THREE.Raycaster(), hitAt = (x, y, o) => { ray.setFromCamera({ x: x / innerWidth * 2 - 1, y: 1 - y / innerHeight * 2 }, cam); return ray.intersectObjects(o, true)[0]; };
  let drag = null;
  const aim = e => { const h = hall && hitAt(e.clientX, e.clientY, [act.screen]); if (h) act.pad.ptr = { x: h.uv.x * act.def.W, y: (1 - h.uv.y) * (act.def.H + BAR) - BAR, moved: true }; return h; };
  cv.addEventListener('pointerdown', e => {
    if (mode === 'spiel') { const h = aim(e); if (h && (e.pointerType === 'mouse' || act.mode !== 'play' || act.def.id === 'mauer' || act.paused)) act.pad.set('a', true); return; }
    if (mode !== 'laufen' || drag) return; drag = { id: e.pointerId, x: e.clientX, y: e.clientY, d: 0, t: performance.now() }; try { cv.setPointerCapture(e.pointerId); } catch { /* egal */ }
  });
  cv.addEventListener('pointermove', e => {
    if (mode === 'spiel') return void aim(e); if (mode !== 'laufen') return; const L = document.pointerLockElement === cv;
    if (!L && drag?.id !== e.pointerId) return; let dx = L ? e.movementX : e.clientX - drag.x, dy = L ? e.movementY : e.clientY - drag.y;
    if (L) { dx = clamp(dx, -120, 120); dy = clamp(dy, -120, 120); } else { drag.x = e.clientX; drag.y = e.clientY; }
    if (drag) drag.d += Math.abs(dx) + Math.abs(dy); const f = L ? .0023 : coarse ? .0062 : .0045, s = L ? -1 : 1; me.yaw += dx * f * s; me.pitch = clamp(me.pitch + dy * f * s, -1.1, 1);
  });
  const up = e => {
    if (act) act.pad.set('a', false); if (!drag || drag.id !== e.pointerId) return; const q = drag; drag = null; if (mode !== 'laufen' || e.type === 'pointercancel' || q.d > 9 || performance.now() - q.t > 450) return;
    const L = document.pointerLockElement === cv, h = hitAt(L ? innerWidth / 2 : e.clientX, L ? innerHeight / 2 : e.clientY, machines.map(m => m.group));
    if (h && h.distance < (coarse ? 20 : 3.4)) play(h.object.userData.machine); else if (near && near.kind !== 'machine') use(near); else lock();
  };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up); cv.addEventListener('contextmenu', e => e.preventDefault());

  const track = (el, f, end) => { let id = null; const go = e => { if (id === null || e.pointerId !== id) return; const r = el.getBoundingClientRect(); f((e.clientX - r.left) / r.width * 2 - 1, (e.clientY - r.top) / r.height * 2 - 1); }; el.addEventListener('pointerdown', e => { id = e.pointerId; try { el.setPointerCapture(id); } catch { /* egal */ } go(e); }); el.addEventListener('pointermove', go); for (const n of ['pointerup', 'pointercancel']) el.addEventListener(n, e => { if (e.pointerId === id) { id = null; end(); } }); };
  const knob = $('stock').firstElementChild; track($('stock'), (x, y) => { const l = Math.max(1, Math.hypot(x, y)); stick.x = x / l; stick.y = y / l; knob.style.transform = `translate(${stick.x * 36}px,${stick.y * 36}px)`; }, () => { stick.x = stick.y = 0; knob.style.transform = ''; });
  const dirs = o => { if (act) for (const d of ['left', 'right', 'up', 'down']) act.pad.set(d, !!o[d]); for (const b of $('kreuzpad').children) b.classList.toggle('an', !!o[b.dataset.d]); };
  track($('kreuzpad'), (x, y) => { const l = Math.hypot(x, y); if (l < .16) return dirs({}); const di = act?.def.id === 'asteroiden' ? .42 : .7072; dirs({ left: -x / l > di, right: x / l > di, up: -y / l > di, down: y / l > di }); }, () => dirs({}));
  for (const [i, a] of [['kA', 'a'], ['kB', 'b']]) track($(i), () => act?.pad.set(a, true), () => act?.pad.set(a, false));

  $('hinweis').onclick = () => use(near); $('bTon').onclick = e => { mute(); e.currentTarget.blur(); }; $('bRaus').onclick = leave; $('bListe').onclick = openMenu; $('bZu').onclick = () => { closeMenu(); lock(); };
  $('bStart').onclick = () => { Snd.init(); SFX.start(); $('start').hidden = true; body.classList.remove('warten'); mode = 'laufen'; me.x = 0; me.z = 4.6; me.yaw = 0; me.pitch = -.04; k = 0; if (hall) { $('stock').hidden = !coarse; lock(); cv.focus(); } else openMenu(); };

  /* ---------- Kamera ---------- */
  const region = () => { const w = innerWidth, h = innerHeight; if (!coarse) return { x: 0, y: 8, w, h: h - 64 }; return w > h ? { x: 190, y: 4, w: w - 390, h: h - 8 } : { x: 0, y: 66, w, h: h - 66 - 222 }; };
  function resize() { if (!renderer) return; renderer.setPixelRatio(ratio); renderer.setSize(innerWidth, innerHeight, false); cam.aspect = innerWidth / innerHeight; }
  let eyeA, eyeB, qA, qB, mx;
  function camera(t, dt) {
    const w = innerWidth, h = innerHeight, fovA = w < h ? 76 : 66; k = clamp(k + (act ? 1 : -1) * (calm ? 1 : dt * 2.1), 0, 1); const e = k * k * (3 - 2 * k);
    if (mode === 'titel') { eyeA.set(calm ? .5 : Math.sin(t * .22) * 1.1, 1.66, 3.5 + (calm ? 0 : Math.cos(t * .17) * .5)); qA.setFromEuler(new THREE.Euler(-.1, calm ? .05 : Math.sin(t * .22) * .13, 0, 'YXZ')); }
    else { eyeA.set(me.x, 1.6 + (calm ? 0 : Math.sin(walked * 5.2) * .018), me.z); qA.setFromEuler(new THREE.Euler(me.pitch, me.yaw, 0, 'YXZ')); }
    let ox = 0, oy = 0, fov = fovA; const m = act || camera.m; if (act) camera.m = act;
    if (m && k > 0) {
      const r = region(), F = 44, c = m.screen.getWorldPosition(new THREE.Vector3()), n = new THREE.Vector3(0, 0, 1).applyQuaternion(m.screen.getWorldQuaternion(new THREE.Quaternion()));
      const pad = coarse ? 1.05 : 1.13, ppm = Math.min(r.w / (m.sw * pad), r.h / (m.sh * pad)), d = h / 2 / Math.tan(F * Math.PI / 360) / ppm; eyeB.copy(c).addScaledVector(n, d); mx.lookAt(eyeB, c, cam.up); qB.setFromRotationMatrix(mx);
      cam.position.lerpVectors(eyeA, eyeB, e); cam.quaternion.copy(qA).slerp(qB, e); fov = lerp(fovA, F, e); ox = (w / 2 - (r.x + r.w / 2)) * e; oy = (h / 2 - (r.y + r.h / 2)) * e;
    } else { cam.position.copy(eyeA); cam.quaternion.copy(qA); }
    if (mode === 'titel') oy = $('start').offsetHeight * .42;
    cam.fov = fov; cam.setViewOffset(w, h, ox, oy, w, h);
  }
  function walk(dt) {
    let f = (keys.KeyW || keys.ArrowUp ? 1 : 0) - (keys.KeyS || keys.ArrowDown ? 1 : 0) - stick.y, s = (keys.KeyD ? 1 : 0) - (keys.KeyA ? 1 : 0) + stick.x; me.yaw += ((keys.ArrowLeft ? 1 : 0) - (keys.ArrowRight ? 1 : 0)) * dt * 2.1;
    const l = Math.max(1, Math.hypot(f, s)), v = keys.ShiftLeft || keys.ShiftRight ? 4.6 : 2.7, S = Math.sin(me.yaw), C = Math.cos(me.yaw), q = 1 - Math.exp(-dt * 11); f /= l; s /= l;
    me.vx += ((-S * f + C * s) * v - me.vx) * q; me.vz += ((-C * f - S * s) * v - me.vz) * q; const ox = me.x, oz = me.z, R = .27;
    const free = (x, z) => Math.abs(x) < hall.RX - R && Math.abs(z) < hall.RZ - R && !hall.solid.some(b => x > b[0] - R && x < b[2] + R && z > b[1] - R && z < b[3] + R);
    if (free(me.x + me.vx * dt, me.z)) me.x += me.vx * dt; else me.vx = 0; if (free(me.x, me.z + me.vz * dt)) me.z += me.vz * dt; else me.vz = 0;
    const d = Math.hypot(me.x - ox, me.z - oz), w0 = walked; walked += d; if (Math.floor(walked / .72) !== Math.floor(w0 / .72)) Snd.noise(.07, { v: .05, f: 260 });
    let best = null, bv = .45; for (const p of hall.spots) { const dx = p.x - me.x, dz = p.z - me.z, D = Math.hypot(dx, dz); if (D > 1.75) continue; const a = (-S * dx - C * dz) / Math.max(D, .01), sc = (D < .3 ? 1 : a) - D * .15; if (sc > bv) { bv = sc; best = p; } }
    if (best !== near) { near = best; const h = $('hinweis'); h.hidden = !near; if (near) { h.replaceChildren(); if (!coarse) { const q = document.createElement('kbd'); q.textContent = 'E'; h.append(q, ' '); } h.append(label(near)); } }
  }

  /* ---------- Hauptschleife ---------- */
  function loop(now) {
    requestAnimationFrame(loop); const t = now / 1000, raw = (now - last) / 1000 || 0, dt = Math.min(.05, raw); last = now; frame++;
    acc = Math.min(acc + Math.min(raw, .1), .1); let n = 0; while (acc >= 1 / 60 - 1e-4) { acc -= 1 / 60; n++; } if (acc < 0) acc = 0;
    if (act) { for (let i = 0; i < n; i++) act.tick(); act.draw(); if (act.tex) act.tex.needsUpdate = true; }
    if (!hall) return;
    if (mode === 'laufen' && !menuOpen) walk(dt); camera(t, dt);
    const dir = new THREE.Vector3(0, 0, -1).applyQuaternion(cam.quaternion);
    if (k < 1 && !menuOpen) machines.forEach((m, i) => { if (m === act) return; m.owed = Math.min(6, m.owed + n); if ((frame + i) % 3) return; const dx = m.x - cam.position.x, dz = m.z - cam.position.z; if (dx * dir.x + dz * dir.z < -.6) return; for (; m.owed > 0; m.owed--) m.tick(); m.draw(); m.tex.needsUpdate = true; });
    for (const m of machines) { const p = m === act ? m.pad : m.botPad, q = Math.min(1, dt * 16); m.stick.rotation.z += ((p.left - p.right) * .4 - m.stick.rotation.z) * q; m.stick.rotation.x += ((p.down - p.up) * .4 - m.stick.rotation.x) * q; m.btn.forEach((b, i) => { b.position.y = b.userData.y - ((i === 0 && p.a) || (i === 1 && p.b) ? .009 : 0); }); }
    if (!calm || frame < 3) for (const a of hall.anim) a(t);
    const jd = Math.hypot(me.x - 4.2, me.z - 4.75); Juke.level = act ? .045 : mode === 'titel' ? 0 : .5 / (1 + jd * .42);
    if (menuOpen) return; renderer.render(scene, cam);
    /* bei schwachen Geräten Auflösung senken */
    if (frame > 60 && raw < .3) { slow = slow * .97 + raw * .03; if (slow > .03 && ratio > .7) { ratio = ratio > 1 ? 1 : .7; slow = .016; resize(); } }
  }

  async function boot() {
    tonLabel();
    const f = ['16px "Press Start 2P"', '40px Bungee', '40px Pacifico', '16px Rubik'].map(x => document.fonts.load(x, 'Aäöü').catch(() => {})); await Promise.race([Promise.all(f), new Promise(r => setTimeout(r, 3000))]);
    for (const m of machines) { m.onScore = () => hall?.board(); m.draw(); }
    try {
      renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' }); renderer.outputEncoding = THREE.sRGBEncoding; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.15;
      scene = new THREE.Scene(); scene.background = new THREE.Color('#1a0c14'); cam = new THREE.PerspectiveCamera(66, 1, .05, 40); [eyeA, eyeB, qA, qB, mx] = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Quaternion(), new THREE.Quaternion(), new THREE.Matrix4()];
      ratio = Math.min(devicePixelRatio || 1, 1.75); hall = Halle.build(scene, machines); resize(); addEventListener('resize', resize);
    } catch (e) { console.error(e); hall = null; renderer = null; cv.hidden = true; document.querySelector('#start .pc').textContent = 'Dieser Browser kann die 3D-Halle nicht zeigen. Die Automaten kannst du trotzdem alle spielen.'; }
    $('bStart').textContent = 'Eintreten'; $('bStart').disabled = false; requestAnimationFrame(loop);
  }
  window.Test = { machines, play, leave, me, get state() { return { mode, act: act?.def.id, near: near && label(near), hall: !!hall, ratio }; } };
  boot();
}
