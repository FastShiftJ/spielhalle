'use strict';
/* Greifautomat: verhält sich nach außen wie ein Automat (start, tick, draw, leave), spielt aber komplett in 3D.
   Fair: Wer mittig zielt, bekommt das Tier immer. Nur schiefe Griffe rutschen ab, und nach drei Nieten greift er weiter. */
class Greifer {
  constructor() {
    this.def = { id: 'greifer', title: 'Greifautomat', like: 'Greifer vom Rummel', col: { body: '#ff6fb1', trim: '#ffd23e', deep: '#5a1a4a', pop: '#19b5a5' }, W: 100, H: 100, ctl: [['Pfeile', 'Greifer fahren'], ['Leertaste', 'Start, dann greifen']], touch: { dirs: 1, a: 'Greifen' }, icon(c, x, y, s) { c.save(); c.lineCap = 'round'; c.lineWidth = s * .08; c.strokeStyle = '#eef2ff'; c.beginPath(); c.moveTo(x, y - s * .48); c.lineTo(x, y - s * .22); c.stroke(); c.fillStyle = '#ffd23e'; c.beginPath(); c.arc(x, y - s * .16, s * .12, 0, TAU); c.fill(); for (const k of [-1, 1]) { c.beginPath(); c.moveTo(x + k * s * .08, y - s * .1); c.quadraticCurveTo(x + k * s * .46, y + s * .06, x + k * s * .22, y + s * .4); c.stroke(); } c.fillStyle = '#ff6fb1'; c.beginPath(); c.arc(x, y + s * .22, s * .16, 0, TAU); c.fill(); c.restore(); } };
    this.pad = new Pad(); this.mode = 'attract'; this.paused = false; this.st = 'warten'; this.t = 0; this.x = -.31; this.z = .31; this.y = 0; this.auf = 1; this.teile = []; this.halt = null; this.zeit = 0; this.kipp = { x: 0, z: 0 };
  }
  get frei() { return Profil.d.griffTag !== Profil.tag(); }
  bauen(h) {
    const { std, lit, box, plane, cyl, modell, tex, cvs, fit, lack, metall } = Bau, c = this.def.col, g = this.group = new THREE.Group(), chrom = std({ color: '#d4d8e4', metalness: .85, roughness: .22 }); h.spiegel(chrom, 1.2);
    const seite = std({ map: tex(cvs(512, 440, (k, w, q) => { k.fillStyle = c.body; k.fillRect(0, 0, w, q); [['#ffd23e', 120], ['#19b5a5', 78], ['#fff6e0', 34]].forEach(([f, l]) => { k.strokeStyle = f; k.lineWidth = l; k.beginPath(); k.moveTo(-60, q * .9); k.bezierCurveTo(w * .4, q * .9, w * .5, q * .2, w + 60, q * .25); k.stroke(); }); })), roughness: .45 });
    const vorn = std({ map: tex(cvs(512, 440, (k, w, q) => { k.fillStyle = c.body; k.fillRect(0, 0, w, q); k.fillStyle = '#ffd23e'; k.fillRect(0, 0, w, 16); k.fillStyle = '#19b5a5'; k.fillRect(0, 24, w, 10); k.fillStyle = '#2a0c22'; k.beginPath(); k.roundRect(50, 170, 200, 190, 16); k.fill(); k.strokeStyle = '#ffd23e'; k.lineWidth = 8; k.stroke(); k.fillStyle = '#fff6e0'; k.font = '24px Bungee, sans-serif'; k.textAlign = 'center'; k.fillText('Ausgabe', 150, 150); k.fillStyle = '#5a1a4a'; k.beginPath(); k.roundRect(310, 200, 140, 130, 12); k.fill(); k.fillStyle = '#ff9a3d'; k.fillRect(345, 226, 70, 22); k.fillStyle = '#fff6e0'; k.font = '20px Bungee, sans-serif'; k.fillText('Tickets', 380, 300); })), roughness: .45 });
    const dunkel = std({ color: '#2a0c22' }); g.add(new THREE.Mesh(new THREE.BoxGeometry(1, .85, 1), [seite, seite, dunkel, dunkel, vorn, dunkel])); g.children[0].position.y = .425;
    const inn = lit({ map: tex(cvs(256, 256, (k, w) => { const v = k.createRadialGradient(128, 110, 10, 128, 128, 190); v.addColorStop(0, '#ff9ccf'); v.addColorStop(1, '#7a2466'); k.fillStyle = v; k.fillRect(0, 0, w, w); k.fillStyle = 'rgba(255,255,255,.35)'; for (let i = 0; i < 26; i++) { const a = i * 97 % 250, b = i * 61 % 250, r = 2 + i % 4; k.beginPath(); k.arc(a, b, r, 0, TAU); k.fill(); } })) });
    g.add(plane(.96, .92, inn, 0, 1.31, -.47)); const bod = plane(.96, .96, std({ color: '#ffd1e6' }), 0, .862, 0); bod.rotation.x = -Math.PI / 2; g.add(bod);
    const loch = plane(.24, .24, lit({ color: '#1a0614' }), -.34, .866, .34); loch.rotation.x = -Math.PI / 2; g.add(loch); const klar = std({ color: '#ffffff', transparent: true, opacity: .22, roughness: .1, depthWrite: false }); g.add(box(.012, .2, .26, klar, -.215, .96, .34), box(.26, .2, .012, klar, -.34, .96, .215));
    g.add(modell([[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([x, z]) => ['w', '#d4d8e4', [x * .482, 1.31, z * .482], [.036, .92, .036]]), metall));
    const glas = std({ color: '#d8f0ff', transparent: true, opacity: .09, roughness: .03, depthWrite: false, side: THREE.DoubleSide }); h.spiegel(glas, 1.1); g.add(plane(.93, .92, glas, 0, 1.31, .49)); for (const s of [-1, 1]) { const p = plane(.93, .92, glas, s * .49, 1.31, 0); p.rotation.y = s * Math.PI / 2; g.add(p); }
    g.add(box(1, .36, 1, std({ color: c.body, roughness: .4 }), 0, 1.95, 0)); this.led = cvs(384, 48, () => {}); this.ledT = new THREE.CanvasTexture(this.led); this.ledT.encoding = THREE.sRGBEncoding; this.ledT.magFilter = THREE.NearestFilter; this.ledT.generateMipmaps = false; this.ledT.minFilter = THREE.LinearFilter; this.ledS = '';
    g.add(plane(.94, .118, new THREE.MeshBasicMaterial({ map: this.ledT, toneMapped: false }), 0, 1.835, .505)); g.add(plane(.96, .22, lit({ map: tex(cvs(768, 176, (k, w, q) => { k.fillStyle = '#5a1a4a'; k.fillRect(0, 0, w, q); for (let i = 0; i < 16; i++) { k.fillStyle = i % 2 ? '#ff6fb1' : '#5a1a4a'; k.globalAlpha = .5; k.beginPath(); k.moveTo(w / 2, q * 1.3); const a = Math.PI + i / 16 * Math.PI; k.lineTo(w / 2 + Math.cos(a) * 600, q * 1.3 + Math.sin(a) * 600); k.lineTo(w / 2 + Math.cos(a + .11) * 600, q * 1.3 + Math.sin(a + .11) * 600); k.fill(); } k.globalAlpha = 1; k.textAlign = 'center'; k.textBaseline = 'middle'; k.lineJoin = 'round'; fit(k, 'GREIF MICH', 660, 110); k.lineWidth = 22; k.strokeStyle = '#fff'; k.strokeText('GREIF MICH', w / 2, q / 2 + 5); k.fillStyle = '#ff3a90'; k.fillText('GREIF MICH', w / 2, q / 2 + 5); })) }), 0, 2.01, .505));
    /* Bedienpult */
    g.add(box(.9, .05, .2, std({ color: c.trim, roughness: .4 }), 0, .87, .58)); this.stick = new THREE.Group(); this.stick.position.set(-.2, .895, .6); this.stick.add(modell([['z', '#c8c8d0', [0, .05, 0], [.009, .1, .009]], ['k', '#e8262a', [0, .11, 0], .03]], lack)); g.add(this.stick); this.knopf = cyl(.038, .042, .03, std({ color: '#19b5a5', emissive: '#19b5a5', emissiveIntensity: .4, roughness: .3 }), .2, .905, .6); g.add(this.knopf);
    /* Greifer mit Schiene, Seil und drei Fingern */
    this.balken = box(.92, .03, .03, chrom, 0, 1.745, 0); g.add(this.balken); this.kopf = new THREE.Group(); this.wagen = box(.1, .05, .1, chrom, 0, 1.72, 0); g.add(this.wagen); this.seil = cyl(.006, .006, 1, std({ color: '#777' }), 0, 0, 0, 6); g.add(this.seil);
    this.kopf.add(modell([['z', '#ffd23e', [0, .03, 0], [.045, .06, .045]], ['k', '#d4d8e4', [0, 0, 0], [.05, .025, .05]]], lack)); this.finger = [0, 1, 2].map(i => { const a = new THREE.Group(), f = new THREE.Group(); a.rotation.y = i / 3 * TAU + .5; f.position.set(0, -.005, .035); f.add(modell([['w', '#d4d8e4', [0, -.04, .014], [.018, .09, .01], [-.35, 0, 0]], ['w', '#d4d8e4', [0, -.108, .014], [.018, .07, .01], [.45, 0, 0]]], metall)); a.add(f); this.kopf.add(a); return f; }); g.add(this.kopf);
    this.ring = new THREE.Mesh(new THREE.RingGeometry(.055, .07, 28), new THREE.MeshBasicMaterial({ color: '#ff2a5a', transparent: true, opacity: .8, depthTest: false })); this.ring.rotation.x = -Math.PI / 2; this.ring.position.y = .872; this.ring.renderOrder = 5; g.add(this.ring); this.punkt = new THREE.Mesh(new THREE.CircleGeometry(.012, 14), this.ring.material); this.punkt.rotation.x = -Math.PI / 2; this.punkt.position.y = .872; this.punkt.renderOrder = 5; g.add(this.punkt);
    this.licht = plane(1.9, 1.7, Object.assign(Bau.leucht(), { map: h.glow, opacity: .4 }), 0, .012, .95); this.licht.material.color.set('#ff5aa8'); this.licht.rotation.x = -Math.PI / 2; g.add(this.licht); const s0 = plane(1.4, 1.4, new THREE.MeshBasicMaterial({ map: h.schatten, transparent: true, opacity: .75, depthWrite: false }), 0, .008, 0); s0.rotation.x = -Math.PI / 2; g.add(s0);
    const ziel = new THREE.Object3D(); ziel.position.set(0, 1.33, 0); g.add(ziel); this.view = { obj: ziel, dir: new THREE.Vector3(0, .34, 1).normalize(), w: 1.02, h: 1.42 };
    for (let i = 0; i < 12; i++) this.nachlegen(false); this.zeigen(); return g;
  }
  nachlegen(fallen) {
    const neu = TIERE.map(x => x[0]).filter(id => !Profil.d.tiere[id] && !this.teile.some(t => t.id === id)), id = neu.length && Math.random() < .75 ? pick(neu) : pick(TIERE)[0]; let x, z, n = 0;
    do { x = rnd(-.35, .35); z = rnd(-.35, .35); } while (++n < 200 && ((x < -.12 && z > .12) || this.teile.some(t => Math.hypot(t.x - x, t.z - z) < (n < 120 ? .165 : .13)))); const m = Bau.tier(id, .19); m.rotation.set(0, rnd(-.9, .9), 0); this.group.add(m); const t = { id, m, x, z, y: fallen ? .8 : 0, vy: 0 }; m.position.set(x, .865 + t.y, z); this.teile.push(t);
  }
  start() { this.mode = 'play'; this.st = 'warten'; this.t = 0; this.pad.clear(); this.paused = false; }
  leave() { if (this.st === 'fahren') { this.st = 'runter'; } this.mode = 'attract'; this.pad.clear(); this.paused = false; }
  text() {
    if (this.st === 'fahren') return 'ZEIT ' + Math.ceil(this.zeit / 60); if (this.st === 'ende') return this.meld; if (this.st !== 'warten') return 'DAUMEN DRÜCKEN';
    return this.frei ? 'HEUTE 1X GRATIS' : '4 TICKETS PRO GRIFF';
  }
  tick() {
    const p = this.pad; this.t++; if (this.paused) { if (p.hit.a) this.paused = false; p.end(); return; }
    const heim = [-.31, .31], fahr = (x, z, v) => { const dx = x - this.x, dz = z - this.z, d = Math.hypot(dx, dz); if (d <= v) { this.x = x; this.z = z; return true; } this.x += dx / d * v; this.z += dz / d * v; this.kipp.x += dx / d * .012; this.kipp.z += dz / d * .012; if (this.mode === 'play' && this.t % 7 === 0) SFX.motor(); return false; };
    this.kipp.x *= .93; this.kipp.z *= .93;
    if (this.st === 'warten') {
      if (this.mode === 'play' && p.hit.a) { if (this.frei) { Profil.d.griffTag = Profil.tag(); Profil.sichern(); this.los(); } else if (Profil.zahlen(4)) this.los(); else { SFX.hit(); Profil.melden('Dafür brauchst du 4 Tickets. Spiel an einem Automaten, dann bekommst du welche.'); } }
    } else if (this.st === 'fahren') {
      const dx = p.right - p.left, dz = p.down - p.up, v = .0046 * (dx && dz ? .72 : 1); if (dx || dz) { this.x = clamp(this.x + dx * v, -.36, .36); this.z = clamp(this.z + dz * v, -.36, .36); this.kipp.x += dx * .008; this.kipp.z += dz * .008; if (this.t % 7 === 0) SFX.motor(); }
      if (p.hit.a || --this.zeit <= 0) { this.st = 'runter'; SFX.blip(660); }
    } else if (this.st === 'runter') { this.auf = Math.min(1, this.auf + .05); this.y += .0095; if (this.y >= .575) { this.st = 'zu'; this.greif(); } } else if (this.st === 'zu') { this.auf -= .035; if (this.auf <= (this.halt ? .42 : .05)) { SFX.drop(); this.st = 'hoch'; } } else if (this.st === 'hoch') { this.y -= .0075; this.rutsch(); if (this.y <= 0) { this.y = 0; this.st = 'heim'; } } else if (this.st === 'heim') { this.rutsch(); if (fahr(...heim, .0062)) { this.st = 'auf'; this.t = 0; } } else if (this.st === 'auf') { this.auf = Math.min(1, this.auf + .06); if (this.t === 12) this.ausgabe(); if (this.t > 60) { this.st = 'ende'; this.t = 0; } } else if (this.st === 'ende' && this.t > 100) this.st = 'warten';
    for (const t of this.teile) if (t !== this.halt && (t.y > 0 || t.raus)) { t.vy += .0011; t.y -= t.vy; if (!t.raus && t.y <= 0) { t.y = 0; t.vy = 0; if (this.mode === 'play') SFX.drop(); } }
    this.teile = this.teile.filter(t => { if (t.raus && t.y < -.55) { this.group.remove(t.m); this.gewonnen(t.id); return false; } return true; }); if (this.teile.length < 12 && this.t % 40 === 0) this.nachlegen(true);
    p.end();
  }
  los() { SFX.coin(); this.st = 'fahren'; this.zeit = 20 * 60; this.auf = 1; }
  greif() {
    const n = this.teile.filter(t => t.y <= 0).map(t => [Math.hypot(t.x - this.x, t.z - this.z), t]).sort((a, b) => a[0] - b[0])[0], bonus = Profil.d.pech >= 3 ? .035 : 0; this.halt = null; this.ab = 0; if (!n || n[0] > .095 + bonus) return;
    this.halt = n[1]; const schief = (n[0] - .055 - bonus) / .04; if (schief > 0 && Math.random() < schief * .85 + .1) this.ab = irnd(25, 110);
  }
  rutsch() { if (this.halt && this.ab && --this.ab === 0) { const t = this.halt; this.halt = null; t.vy = 0; if (t.x < -.12 && t.z > .12) t.x = -.05; if (this.mode === 'play') SFX.jump(); } }
  ausgabe() { if (this.halt) { this.halt.raus = true; this.halt.vy = 0; this.halt = null; this.meld = 'GEWONNEN!'; Profil.d.pech = 0; } else { this.meld = 'KNAPP DANEBEN'; Profil.d.pech++; } Profil.sichern(); }
  gewonnen(id) {
    const name = TIERE.find(t => t[0] === id)[1], n = Profil.d.tiere[id] = (Profil.d.tiere[id] | 0) + 1; SFX.level(); if (n === 1) Profil.melden(`${name} gewonnen! Er sitzt jetzt im Regal.`.replace(/^(Katze|Krake|Ente)(.*)Er sitzt/, '$1$2Sie sitzt')); else { Profil.d.tickets += 6; Profil.melden(`${name} hast du schon: dafür 6 Tickets.`); }
    Profil.sichern(); Profil.erfolg('greif'); if (TIERE.every(t => Profil.d.tiere[t[0]])) Profil.erfolg('zoo');
  }
  /* Zustand auf die 3D-Teile übertragen */
  zeigen() {
    const y = 1.6 - this.y; this.balken.position.z = this.z; this.wagen.position.set(this.x, 1.72, this.z); this.kopf.position.set(this.x, y, this.z); this.kopf.rotation.set(-this.kipp.z, 0, this.kipp.x); this.seil.position.set(this.x, (1.7 + y) / 2, this.z); this.seil.scale.y = Math.max(.01, 1.7 - y); for (const f of this.finger) f.rotation.x = -.62 * this.auf + .12;
    const an = this.st === 'fahren'; this.ring.visible = this.punkt.visible = an; if (an) { this.ring.position.x = this.punkt.position.x = this.x; this.ring.position.z = this.punkt.position.z = this.z; }
    for (const t of this.teile) { if (t === this.halt) { t.x = lerp(t.x, this.x, .2); t.z = lerp(t.z, this.z, .2); t.y = Math.max(0, y - .245 - .865 + .07); t.m.rotation.z = -this.kipp.x * 1.5; } else t.m.rotation.z *= .9; t.m.position.set(t.x, .865 + t.y, t.z); }
    const p = this.pad; this.stick.rotation.z += ((p.left - p.right) * .4 - this.stick.rotation.z) * .25; this.stick.rotation.x += ((p.down - p.up) * .4 - this.stick.rotation.x) * .25; this.knopf.position.y = p.a ? .896 : .905;
    const s = this.text(); if (s !== this.ledS) { this.ledS = s; const c = this.led.getContext('2d'); c.fillStyle = '#1a0614'; c.fillRect(0, 0, 384, 48); txt(c, s, 192, 16, '#ffd23e', 'center', s.length > 21 ? 14 : 16); this.ledT.needsUpdate = true; }
  }
  draw() {}
}
