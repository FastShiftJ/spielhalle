'use strict';
/* Baut die Halle: Raum, Automaten, Licht und Deko. Liefert alles, was main.js zum Laufen und Spielen braucht. */
const Halle = (() => {
  const RX = 4.7, RZ = 6.6, RH = 3.5, DISP = '"Bungee", "Arial Black", sans-serif';
  const cvs = (w, h, f) => { const v = document.createElement('canvas'); v.width = w; v.height = h; f(v.getContext('2d'), w, h); return v; };
  const tex = (cv, rx, ry) => { const t = new THREE.CanvasTexture(cv); t.encoding = THREE.sRGBEncoding; t.anisotropy = 8; if (rx) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); } return t; };
  /* Farben sind als sRGB notiert, gerechnet wird linear */
  const lin = m => { m.color.convertSRGBToLinear(); m.emissive?.convertSRGBToLinear(); return m; };
  const std = o => lin(new THREE.MeshStandardMaterial({ roughness: .75, metalness: 0, ...o }));
  const lit = o => lin(new THREE.MeshBasicMaterial({ toneMapped: false, ...o }));
  const box = (w, h, d, m, x = 0, y = 0, z = 0) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); return b; };
  const plane = (w, h, m, x = 0, y = 0, z = 0) => { const b = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); b.position.set(x, y, z); return b; };
  const cyl = (r1, r2, h, m, x = 0, y = 0, z = 0, n = 28) => { const b = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, n), m); b.position.set(x, y, z); return b; };
  const fit = (c, s, w, size, font = DISP) => { do c.font = `${size}px ${font}`; while (c.measureText(s).width > w && (size -= 2) > 8); return size; };

  /* ---------- Texturen ---------- */
  const carpet = () => cvs(1024, 1024, (c, w) => {
    c.fillStyle = '#1c1f4a'; c.fillRect(0, 0, w, w); let s = 7; const r = (a, b) => { s = (s * 16807) % 2147483647; return a + s / 2147483647 * (b - a); };
    const col = ['#ff7a2a', '#ffc53a', '#19b5a5', '#e83a6a', '#4a63d8']; c.lineCap = 'round'; c.lineJoin = 'round';
    for (let gy = 0; gy < 8; gy++) for (let gx = 0; gx < 8; gx++) {
      const X = gx * 128 + r(24, 104), Y = gy * 128 + r(24, 104), k = Math.floor(r(0, 5)), a = r(0, TAU), q = col[Math.floor(r(0, 5))];
      for (const ox of [-w, 0, w]) for (const oy of [-w, 0, w]) {
        if (X + ox < -80 || X + ox > w + 80 || Y + oy < -80 || Y + oy > w + 80) continue;
        c.save(); c.translate(X + ox, Y + oy); c.rotate(a); c.strokeStyle = c.fillStyle = q; c.lineWidth = 9;
        if (k === 0) { c.beginPath(); c.moveTo(-48, 0); for (let i = 0; i < 4; i++) c.quadraticCurveTo(-36 + i * 24, i % 2 ? 22 : -22, -24 + i * 24, 0); c.stroke(); }
        else if (k === 1) { c.beginPath(); c.moveTo(0, -26); c.lineTo(25, 18); c.lineTo(-25, 18); c.closePath(); c.stroke(); }
        else if (k === 2) { c.beginPath(); c.arc(0, 0, 19, 0, TAU); c.fill(); c.fillStyle = '#1c1f4a'; c.beginPath(); c.arc(7, -5, 15, 0, TAU); c.fill(); }
        else if (k === 3) { for (let i = 0; i < 3; i++) c.fillRect(-26 + i * 20, -24, 9, 48); }
        else { c.beginPath(); c.moveTo(-30, 14); c.lineTo(-10, -14); c.lineTo(10, 14); c.lineTo(30, -14); c.stroke(); }
        c.restore();
      }
    }
    for (let i = 0; i < 260; i++) { c.fillStyle = col[i % 5]; c.globalAlpha = .75; c.beginPath(); c.arc(r(4, w - 4), r(4, w - 4), r(1.5, 4), 0, TAU); c.fill(); }
    c.globalAlpha = .05; for (let i = 0; i < 16000; i++) { c.fillStyle = i % 2 ? '#fff' : '#000'; c.fillRect(r(0, w), r(0, w), 2, 2); }
  });
  /* Wand: Holzsockel, darüber Weinrot mit umlaufenden Streifen, die in einem Bogen aufsteigen */
  const wall = (len, bends) => cvs(2048, 768, (c, w, h) => {
    const X = m => m / len * w, Y = m => h - m / RH * h, k = h / RH;
    c.fillStyle = '#7d1f33'; c.fillRect(0, 0, w, h);
    const cols = ['#ffe2ae', '#ffb52e', '#ff7424', '#d8382c']; c.lineJoin = 'round';
    cols.forEach((q, i) => {
      const lo = 1.55 - i * .13, hi = 2.75 - i * .13; c.strokeStyle = q; c.lineWidth = X(.125) > .125 * k ? .128 * k : .128 * k; c.beginPath(); c.moveTo(-9, Y(bends[0].up ? hi : lo)); let up = bends[0].up;
      for (const b of bends) { const f = up ? hi : lo, t = up ? lo : hi; c.lineTo(X(b.x - .6), Y(f)); c.bezierCurveTo(X(b.x), Y(f), X(b.x), Y(t), X(b.x + .6), Y(t)); up = !up; }
      c.lineTo(w + 9, Y(up ? hi : lo)); c.stroke();
    });
    const y = Y(1); c.fillStyle = '#6a3d20'; c.fillRect(0, y, w, h); let s = 3; const r = () => (s = s * 16807 % 2147483647) / 2147483647;
    for (let i = 0; i * .32 < len; i++) { const x = X(i * .32); c.fillStyle = ['#744425', '#66391d', '#6e4022', '#5f341a'][i % 4]; c.fillRect(x, y, X(.32), h); c.strokeStyle = 'rgba(40,18,6,.35)'; c.lineWidth = 1.5; for (let j = 0; j < 7; j++) { const q = x + r() * X(.3); c.beginPath(); c.moveTo(q, y); c.bezierCurveTo(q + r() * 9 - 4, y + 60, q - r() * 9 + 4, h - 60, q, h); c.stroke(); } c.fillStyle = '#2f1709'; c.fillRect(x, y, 3, h); }
    c.fillStyle = '#3b1d0c'; c.fillRect(0, y - 9, w, 14); c.fillStyle = '#a5672f'; c.fillRect(0, y - 9, w, 4); c.fillStyle = '#25110a'; c.fillRect(0, h - 26, w, 26);
  });
  const ceiling = () => cvs(256, 256, (c, w) => { c.fillStyle = '#2a1622'; c.fillRect(0, 0, w, w); c.strokeStyle = '#160a12'; c.lineWidth = 8; c.strokeRect(0, 0, w, w); c.fillStyle = '#341c2a'; for (let i = 0; i < 90; i++) c.fillRect((i * 97) % 240 + 8, (i * 53) % 240 + 8, 3, 3); });
  const glowTex = () => tex(cvs(128, 128, c => { const g = c.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.35, 'rgba(255,255,255,.42)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 128, 128); }));
  const shadowTex = () => tex(cvs(128, 128, c => { c.filter = 'blur(9px)'; c.fillStyle = '#000'; c.fillRect(20, 20, 88, 88); }));

  const marquee = d => cvs(1024, 320, (c, w, h) => {
    const { body, trim, deep, pop } = d.col; c.fillStyle = deep; c.fillRect(0, 0, w, h);
    c.save(); c.translate(w / 2, h * 1.15); for (let i = 0; i < 18; i++) { c.fillStyle = i % 2 ? body : pop; c.globalAlpha = i % 2 ? .55 : .28; c.beginPath(); c.moveTo(0, 0); const a = Math.PI + i / 18 * Math.PI; c.lineTo(Math.cos(a) * 900, Math.sin(a) * 900); c.lineTo(Math.cos(a + .1) * 900, Math.sin(a + .1) * 900); c.fill(); } c.restore();
    const S = d.title.toUpperCase(), z = fit(c, S, w - 320, 150); c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; const y = h / 2 + z * .04;
    c.lineWidth = z * .3; c.strokeStyle = deep; c.strokeText(S, w / 2 + 5, y + 9); c.lineWidth = z * .16; c.strokeStyle = '#fff'; c.strokeText(S, w / 2, y); const g = c.createLinearGradient(0, y - z * .4, 0, y + z * .4); g.addColorStop(0, trim); g.addColorStop(1, body === trim ? pop : body); c.fillStyle = d.id === 'asteroiden' || d.id === 'aliens' ? pop : g; c.fillText(S, w / 2, y);
    d.icon(c, 92, h / 2, 140); d.icon2(c, w - 92, h / 2, 128);
  });
  const sideArt = d => cvs(512, 1200, (c, w, h) => {
    const { body, trim, deep, pop } = d.col; c.fillStyle = body; c.fillRect(0, 0, w, h);
    [[deep, 210], [trim, 140], [pop, 74]].forEach(([q, l]) => { c.strokeStyle = q; c.lineWidth = l; c.beginPath(); c.moveTo(-60, h * .98); c.bezierCurveTo(w * .95, h * .92, w * .1, h * .55, w * 1.15, h * .4); c.stroke(); });
    c.fillStyle = deep; c.beginPath(); c.arc(w * .42, h * .27, 176, 0, TAU); c.fill(); c.strokeStyle = trim; c.lineWidth = 14; c.stroke(); d.icon(c, w * .42, h * .27, 225); d.icon2(c, w * .4, h * .74, 150);
  });
  const coinDoor = d => cvs(512, 640, (c, w, h) => {
    c.fillStyle = '#17131a'; c.fillRect(0, 0, w, h); c.fillStyle = d.col.trim; c.fillRect(0, 0, w, 16); c.fillStyle = d.col.body; c.fillRect(0, 24, w, 34); c.fillStyle = d.col.pop; c.fillRect(0, 66, w, 10);
    c.fillStyle = '#2b2730'; c.strokeStyle = '#4d4856'; c.lineWidth = 6; c.beginPath(); c.roundRect(116, 180, 280, 330, 14); c.fill(); c.stroke();
    for (const x of [150, 276]) { c.fillStyle = '#0c0a0e'; c.fillRect(x, 214, 88, 130); c.fillStyle = '#ff5a22'; c.beginPath(); c.roundRect(x + 14, 230, 60, 76, 6); c.fill(); c.fillStyle = '#ffd9a0'; c.fillRect(x + 40, 244, 8, 46); c.fillStyle = '#000'; c.beginPath(); c.roundRect(x + 14, 392, 60, 76, 8); c.fill(); }
    c.fillStyle = '#ffe2ae'; c.font = '26px ' + DISP; c.textAlign = 'center'; c.fillText('1 MARK', 256, 378);
  });

  /* ---------- Bildröhre ---------- */
  const crt = (t, d) => new THREE.ShaderMaterial({
    extensions: { derivatives: true }, toneMapped: false,
    uniforms: { t: { value: t }, res: { value: new THREE.Vector2(d.W * (d.scale || 1), (d.H + BAR) * (d.scale || 1)) }, lines: { value: d.H + BAR }, gain: { value: 1.12 } },
    vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `uniform sampler2D t;uniform vec2 res;uniform float lines,gain;varying vec2 v;
      void main(){
        vec2 p=v*2.-1.;p+=p*p.yx*p.yx*vec2(.022,.03);vec2 u=p*.5+.5;
        vec2 w=max(fwidth(u*res),vec2(.0001)),x=u*res,f=fract(x);
        vec2 a=clamp(f/w,0.,.5)+clamp((f-1.)/w+.5,0.,.5);
        vec3 c=texture2D(t,(floor(x)+a)/res).rgb;
        float lw=fwidth(u.y*lines),s=.5-.5*cos(6.28318*u.y*lines);
        c*=1.-.26*(1.-s)*(1.-smoothstep(.3,.75,lw));
        c+=vec3(.018,.016,.022);
        vec2 e=smoothstep(vec2(1.),vec2(.965),abs(p));
        c*=e.x*e.y*(1.-.2*dot(p*.7,p*.7));
        gl_FragColor=vec4(c*gain,1.);
      }`
  });

  /* ---------- Automat ---------- */
  const PROFIL = [[-.42, 0], [.3, 0], [.3, .8], [.5, .93], [.5, 1.03], [.27, 1.16], [.2, 1.62], [.36, 1.76], [.36, 2.06], [-.3, 2.06], [-.42, 1.94]];
  const strip = (p, q, w, m) => { const g = new THREE.BufferGeometry(), a = w / 2; g.setAttribute('position', new THREE.Float32BufferAttribute([-a, p[1], p[0], a, p[1], p[0], a, q[1], q[0], -a, q[1], q[0]], 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1], 2)); g.setIndex([0, 1, 2, 0, 2, 3]); g.computeVertexNormals(); return new THREE.Mesh(g, m); };
  const WID = .74;
  let glow, shadow;
  function cabinet(m) {
    const d = m.def, g = new THREE.Group(), dark = std({ color: '#16131a', roughness: .55 });
    const sh = new THREE.Shape(); PROFIL.forEach(([z, y], i) => i ? sh.lineTo(z, y) : sh.moveTo(z, y));
    const at = tex(sideArt(d)); at.wrapS = at.wrapT = THREE.ClampToEdgeWrapping; at.repeat.set(1 / .92, 1 / 2.06); at.offset.set(.42 / .92, 0);
    const geo = new THREE.ExtrudeGeometry(sh, { depth: .035, bevelEnabled: false }), mats = [std({ map: at, roughness: .45 }), std({ color: d.col.trim, roughness: .4, emissive: d.col.trim, emissiveIntensity: .18 })];
    for (const s of [-1, 1]) { const p = new THREE.Mesh(geo, mats); p.rotation.y = -Math.PI / 2; p.position.x = s * WID / 2 + .0175; g.add(p); }
    const add = (p, q, mt) => g.add(strip(p, q, WID - .03, mt));
    add([.27, .06], [.27, .8], std({ map: tex(coinDoor(d)), roughness: .5 })); add([.27, .8], [.46, .92], dark); add([.46, .92], [.46, 1], std({ color: d.col.trim }));
    const panelT = tex(cvs(512, 200, (c, w, h) => { c.fillStyle = d.col.deep; c.fillRect(0, 0, w, h); c.fillStyle = d.col.body; c.beginPath(); c.moveTo(0, h); c.lineTo(0, h * .5); c.quadraticCurveTo(w / 2, h * 1.05, w, h * .3); c.lineTo(w, h); c.fill(); c.strokeStyle = d.col.trim; c.lineWidth = 9; c.beginPath(); c.moveTo(0, h * .5); c.quadraticCurveTo(w / 2, h * 1.05, w, h * .3); c.stroke(); }));
    add([.46, 1], [.19, 1.08], std({ map: panelT, roughness: .5 })); add([.19, 1.08], [.05, 1.68], std({ color: '#0b090d', roughness: .3 })); add([.05, 1.68], [.33, 1.775], dark);
    add([.33, 1.775], [.33, 2.045], lit({ map: tex(marquee(d)) })); add([.33, 2.045], [-.42, 2.045], dark);
    const back = plane(WID, 2, dark, 0, 1, -.41); back.rotation.y = Math.PI; g.add(back);
    // Schirm auf der schrägen Blende
    const len = Math.hypot(.14, .6), til = Math.atan2(.14, .6), asp = d.W / (d.H + BAR); let sw = .63, shh = sw / asp; if (shh > .585) { shh = .585; sw = shh * asp; }
    const st = new THREE.CanvasTexture(m.cv); st.minFilter = THREE.LinearMipmapLinearFilter; st.magFilter = THREE.LinearFilter; st.anisotropy = 4;
    const scr = plane(sw, shh, crt(st, d), 0, 1.08 + .3 + Math.sin(til) * .006, .12 + Math.cos(til) * .006); scr.rotation.x = -til; g.add(scr);
    const rim = plane(sw + .035, shh + .035, std({ color: d.col.deep, roughness: .35 }), 0, 1.38 + Math.sin(til) * .003, .12 + Math.cos(til) * .003); rim.rotation.x = -til; g.add(rim);
    // Bedienfeld
    const pa = Math.atan2(.08, .27), stick = new THREE.Group(); stick.position.set(-.17, 1.045, .335); stick.add(cyl(.008, .008, .09, std({ color: '#ccc', metalness: .7, roughness: .3 }), 0, .045, 0, 10)); const ball = new THREE.Mesh(new THREE.SphereGeometry(.027, 18, 14), std({ color: '#e8262a', roughness: .25 })); ball.position.y = .1; stick.add(ball); g.add(stick);
    const btn = []; ['#ffd23e', '#2fc4c9', '#ff5340'].forEach((q, i) => { const b = cyl(.024, .026, .022, std({ color: q, roughness: .3, emissive: q, emissiveIntensity: .35 }), .07 + i * .075, 1.052 + (i % 2) * .006, .325 - (i % 2) * .02, 20); b.rotation.x = pa; b.userData.y = b.position.y; g.add(b); btn.push(b); });
    // Lichtschein und Schatten am Boden
    const gl = plane(2.1, 1.9, new THREE.MeshBasicMaterial({ map: glow, color: d.col.trim, transparent: true, opacity: .3, blending: THREE.AdditiveBlending, depthWrite: false }), 0, .012, .95); gl.rotation.x = -Math.PI / 2; g.add(gl);
    const s0 = plane(1.25, 1.35, new THREE.MeshBasicMaterial({ map: shadow, transparent: true, opacity: .75, depthWrite: false }), 0, .008, -.05); s0.rotation.x = -Math.PI / 2; g.add(s0);
    Object.assign(m, { group: g, screen: scr, tex: st, sw, sh: shh, til, stick, btn }); scr.userData.m = m; g.traverse(o => { o.userData.machine = m; }); return g;
  }

  /* ---------- Halle ---------- */
  function build(scene, machines) {
    glow = glowTex(); shadow = shadowTex(); const solid = [], spots = [], anim = [];
    const block = (x, z, w, d) => solid.push([x - w / 2, z - d / 2, x + w / 2, z + d / 2]);
    const fl = plane(RX * 2, RZ * 2, std({ map: tex(carpet(), 2.6, 3.7), roughness: .95 })); fl.rotation.x = -Math.PI / 2; scene.add(fl);
    const ce = plane(RX * 2, RZ * 2, std({ map: tex(ceiling(), 10, 14), roughness: 1 }), 0, RH, 0); ce.rotation.x = Math.PI / 2; scene.add(ce);
    const W = (len, x, z, ry, bends) => { const p = plane(len, RH, std({ map: tex(wall(len, bends)), roughness: .8 }), x, RH / 2, z); p.rotation.y = ry; scene.add(p); };
    W(RZ * 2, -RX, 0, Math.PI / 2, [{ x: 2.2 }, { x: 11.4 }]); W(RZ * 2, RX, 0, -Math.PI / 2, [{ x: 1.8 }, { x: 11 }]);
    W(RX * 2, 0, -RZ, 0, [{ x: 20 }]); W(RX * 2, 0, RZ, Math.PI, [{ x: 20 }]);

    /* Plätze der Automaten: links vier, rechts vier, hinten zwei */
    const place = [[-RX + .47, 2.5, 1], [-RX + .47, .35, 1], [-RX + .47, -1.8, 1], [-RX + .47, -3.95, 1], [-2.35, -RZ + .47, 0], [2.35, -RZ + .47, 0], [RX - .47, -3.95, -1], [RX - .47, -1.8, -1], [RX - .47, .35, -1], [RX - .47, 2.5, -1]];
    machines.forEach((m, i) => { const [x, z, s] = place[i], g = cabinet(m); g.position.set(x, 0, z); g.rotation.y = s * Math.PI / 2; scene.add(g); m.x = x; m.z = z; m.nx = s; m.nz = s ? 0 : 1; s ? block(x, z, .96, .84) : block(x, z, .84, .96); spots.push({ kind: 'machine', m, x: x + m.nx * .5, z: z + m.nz * .5 }); });

    /* Leuchtschrift */
    const neon = cvs(2048, 512, (c, w, h) => { c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; const S = 'Spielhalle', z = fit(c, S, w - 260, 330, '"Pacifico", "Brush Script MT", cursive'); for (const [b, l, q, a] of [[70, 20, '#ff5a22', .9], [30, 15, '#ff7a30', 1], [0, 11, '#ffb45a', 1], [0, 5, '#fff3d6', 1]]) { c.shadowBlur = b; c.shadowColor = '#ff4a12'; c.globalAlpha = a; c.lineWidth = l; c.strokeStyle = q; c.strokeText(S, w / 2, h / 2 - 6); } });
    const nm = lit({ map: tex(neon), transparent: true, depthWrite: false }), sign = plane(4.1, 1.025, nm, 0, 2.86, -RZ + .06); scene.add(sign);
    const halo = plane(5.6, 2.3, new THREE.MeshBasicMaterial({ map: glow, color: '#ff5a22', transparent: true, opacity: .42, blending: THREE.AdditiveBlending, depthWrite: false }), 0, 2.8, -RZ + .03); scene.add(halo);
    anim.push(t => { const k = Math.sin(t * 1.7) > .995 || (t % 11 > 10.6 && Math.sin(t * 60) > .2) ? .45 : 1; nm.opacity = k; halo.material.opacity = .42 * k; });

    /* Bestenliste zwischen den hinteren Automaten */
    const bcv = cvs(1024, 800, () => {}), bt = tex(bcv);
    const board = () => {
      const c = bcv.getContext('2d'), w = 1024, h = 800; c.fillStyle = '#12100f'; c.fillRect(0, 0, w, h); c.fillStyle = '#ffb52e'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '66px ' + DISP; c.fillText('Bestenliste', w / 2, 62);
      machines.forEach((m, i) => { const y = 152 + i * 64, me = store.get('hi.' + m.def.id, null); c.fillStyle = i % 2 ? '#1b1816' : '#231f1c'; c.fillRect(26, y - 29, w - 52, 58); m.def.icon(c, 66, y, 42); c.font = '36px ' + DISP; c.textAlign = 'left'; c.fillStyle = '#ffe9c2'; c.fillText(m.def.title, 108, y + 2); c.fillStyle = me ? '#5ff0c8' : '#ff9a4a'; c.fillText(m.scores[0].n, 610, y + 2); c.textAlign = 'right'; c.fillText(m.scores[0].s.toLocaleString('de-DE'), w - 48, y + 2); });
      bt.needsUpdate = true;
    };
    board(); scene.add(plane(1.92, 1.5, lit({ map: bt, color: '#f4f4f4' }), 0, 1.5, -RZ + .075)); scene.add(box(2.06, 1.64, .05, std({ color: '#2a1408', roughness: .4 }), 0, 1.5, -RZ + .03));
    /* Lauflicht um die Bestenliste */
    const bulbs = []; const bg = new THREE.SphereGeometry(.022, 8, 6); for (let i = 0; i < 44; i++) { let u = i / 44 * 7.4, x, y; if (u < 2.06) { x = -1.03 + u; y = .82; } else if ((u -= 2.06) < 1.64) { x = 1.03; y = .82 - u; } else if ((u -= 1.64) < 2.06) { x = 1.03 - u; y = -.82; } else { x = -1.03; y = -.82 + u - 2.06; } const b = new THREE.Mesh(bg, lit({ color: '#ffd98a' })); b.position.set(x, 1.5 + y, -RZ + .07); scene.add(b); bulbs.push(b); }
    const on = new THREE.Color('#fff0c0'), off = new THREE.Color('#8a3a10').convertSRGBToLinear(); anim.push(t => { const k = Math.floor(t * 5); bulbs.forEach((b, i) => b.material.color.copy((i + k) % 4 ? off : on)); });

    /* Musikbox */
    const jk = new THREE.Group(), js = new THREE.Shape(); js.moveTo(-.46, 0); js.lineTo(-.46, 1.05); js.absarc(0, 1.05, .46, Math.PI, 0, true); js.lineTo(.46, 0); jk.add(new THREE.Mesh(new THREE.ExtrudeGeometry(js, { depth: .46, bevelEnabled: false, curveSegments: 28 }), std({ color: '#5a2a12', roughness: .35 })));
    const jf = tex(cvs(512, 850, (c, w, h) => { const y = h - 594; c.clearRect(0, 0, w, h); const P = r => { c.beginPath(); c.moveTo(w / 2 - r, h - 20); c.lineTo(w / 2 - r, y); c.arc(w / 2, y, r, Math.PI, 0); c.lineTo(w / 2 + r, h - 20); }; [['#ff5a22', 232, 34], ['#ffd23e', 200, 14], ['#19b5a5', 178, 18]].forEach(([q, r, l]) => { c.strokeStyle = q; c.lineWidth = l; P(r); c.stroke(); }); P(160); c.closePath(); c.fillStyle = '#2a1008'; c.fill(); c.save(); c.clip(); c.fillStyle = '#ffcf7a'; c.fillRect(0, y - 170, w, 260); c.fillStyle = '#1a1a1a'; for (const [x, r] of [[190, 62], [322, 62]]) { c.beginPath(); c.arc(x, y - 30, r, 0, TAU); c.fill(); } c.fillStyle = '#e83a4a'; for (const x of [190, 322]) { c.beginPath(); c.arc(x, y - 30, 22, 0, TAU); c.fill(); } c.fillStyle = '#fff6e0'; for (let i = 0; i < 12; i++) c.fillRect(110 + i % 3 * 102, y + 110 + Math.floor(i / 3) * 34, 90, 24); c.fillStyle = '#c0392b'; for (let i = 0; i < 12; i++) c.fillRect(116 + i % 3 * 102, y + 120 + Math.floor(i / 3) * 34, 60, 4); c.fillStyle = '#120804'; c.fillRect(0, y + 270, w, 400); c.strokeStyle = '#b87a3a'; c.lineWidth = 6; for (let i = -6; i < 14; i++) { c.beginPath(); c.moveTo(i * 46, y + 270); c.lineTo(i * 46 + 330, y + 600); c.moveTo(i * 46, y + 270); c.lineTo(i * 46 - 330, y + 600); c.stroke(); } c.restore(); }));
    const jfm = lit({ map: jf, transparent: true }); const jp = plane(.92, 1.527, jfm, 0, .757, .466); jk.add(jp); jk.position.set(RX - .5, 0, 4.75); jk.rotation.y = -Math.PI / 2; scene.add(jk); block(RX - .3, 4.75, .7, 1); spots.push({ kind: 'juke', x: RX - .7, z: 4.75 });
    anim.push(t => { const k = Juke.track < 0 ? .45 : .8 + .2 * Math.sin(t * 7); jfm.color.setRGB(k, k, k); });

    /* Getränkeautomat */
    const cola = tex(cvs(512, 1000, (c, w, h) => { c.fillStyle = '#c4202c'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(0, 330); c.bezierCurveTo(180, 230, 320, 470, w, 330); c.lineTo(w, 390); c.bezierCurveTo(320, 540, 180, 300, 0, 400); c.fill(); c.save(); c.translate(w / 2, 180); c.rotate(-.06); c.textAlign = 'center'; c.fillStyle = '#fff'; fit(c, 'Brause', 420, 150, '"Pacifico", cursive'); c.fillText('Brause', 0, 40); c.restore(); ['#e0342c', '#ff8a1a', '#ffd23e', '#6abf3a', '#5a3018'].forEach((q, i) => { const x = 40 + i * 88; c.fillStyle = q; c.beginPath(); c.roundRect(x, 500, 76, 130, 14); c.fill(); c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(x + 10, 510, 10, 110); c.fillStyle = '#ddd'; c.fillRect(x + 6, 494, 64, 9); c.fillStyle = '#fff'; c.beginPath(); c.arc(x + 38, 668, 15, 0, TAU); c.fill(); }); c.fillStyle = '#160608'; c.beginPath(); c.roundRect(110, 780, 292, 120, 16); c.fill(); }));
    scene.add(box(.8, 1.95, .95, std({ color: '#8f1822', roughness: .4 }), -RX + .42, .975, 4.75)); const cp = plane(.93, 1.92, lit({ map: cola, color: '#dcdcdc' }), -RX + .83, .975, 4.75); cp.rotation.y = Math.PI / 2; scene.add(cp); block(-RX + .42, 4.75, .85, 1); spots.push({ kind: 'cola', x: -RX + .8, z: 4.75 });

    /* Eingang mit Blick auf die Straße */
    const door = tex(cvs(1400, 900, (c, w, h) => {
      const s = c.createLinearGradient(0, 0, 0, h * .7); s.addColorStop(0, '#0d1638'); s.addColorStop(1, '#3a4a86'); c.fillStyle = s; c.fillRect(0, 0, w, h); c.fillStyle = '#f4ecc8'; c.beginPath(); c.arc(1130, 150, 46, 0, TAU); c.fill();
      [[0, 260, 230], [240, 180, 200], [450, 330, 260], [720, 220, 210], [940, 300, 220], [1170, 240, 240]].forEach(([x, y, b], i) => { c.fillStyle = ['#1a2248', '#232c58', '#1e2750'][i % 3]; c.fillRect(x, y, b, 520); for (let r = 0; r < 6; r++) for (let q = 0; q < 4; q++) { c.fillStyle = (i * 7 + r * 3 + q * 5) % 4 === 0 ? '#ffcf6a' : '#121938'; c.fillRect(x + 24 + q * (b - 40) / 4, y + 30 + r * 62, 26, 36); } });
      c.fillStyle = '#2a2c3e'; c.fillRect(0, 690, w, 210); c.fillStyle = '#55586e'; c.fillRect(0, 690, w, 12); c.fillStyle = '#d8d8e4'; for (let i = 0; i < 6; i++) c.fillRect(i * 260 + 30, 800, 130, 9); c.fillStyle = '#ffcf6a'; c.globalAlpha = .16; c.beginPath(); c.moveTo(330, 280); c.lineTo(120, 760); c.lineTo(560, 760); c.fill(); c.globalAlpha = 1; c.fillStyle = '#0c0f22'; c.fillRect(326, 280, 10, 430); c.fillStyle = '#ffe9b0'; c.fillRect(300, 270, 62, 16);
      c.fillStyle = '#c98a2a'; c.beginPath(); c.roundRect(760, 650, 330, 74, 22); c.fill(); c.beginPath(); c.moveTo(810, 655); c.lineTo(860, 600); c.lineTo(990, 600); c.lineTo(1040, 655); c.fill(); c.fillStyle = '#223'; c.fillRect(868, 610, 54, 40); c.fillRect(932, 610, 52, 40); for (const x of [830, 1015]) { c.fillStyle = '#0a0a10'; c.beginPath(); c.arc(x, 724, 32, 0, TAU); c.fill(); c.fillStyle = '#889'; c.beginPath(); c.arc(x, 724, 13, 0, TAU); c.fill(); }
      c.fillStyle = '#4a2a14'; for (const x of [0, 672, 1344]) c.fillRect(x, 0, 56, h); c.fillRect(0, 0, w, 44); c.fillRect(0, h - 90, w, 90); c.fillStyle = '#e0b050'; c.fillRect(640, 430, 16, 150); c.fillRect(744, 430, 16, 150);
    }));
    const dp = plane(3.5, 2.25, lit({ map: door, color: '#cfcfcf' }), 0, 1.125, RZ - .04); dp.rotation.y = Math.PI; scene.add(dp);
    const ex = plane(1.3, .32, lit({ map: tex(cvs(512, 126, (c, w, h) => { c.fillStyle = '#0c5a3a'; c.fillRect(0, 0, w, h); c.fillStyle = '#eafff0'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '66px ' + DISP; c.fillText('Ausgang', w / 2, h / 2 + 4); })) }), 0, 2.5, RZ - .05); ex.rotation.y = Math.PI; scene.add(ex);

    /* Plakate */
    const poster = (d, x, y, z, ry) => { const p = plane(.78, 1.1, std({ map: tex(cvs(400, 564, (c, w, h) => { c.fillStyle = d.col.trim; c.fillRect(0, 0, w, h); c.fillStyle = d.col.deep; c.beginPath(); c.arc(w / 2, h * .46, 172, 0, TAU); c.fill(); d.icon(c, w / 2, h * .46, 215); c.fillStyle = d.col.deep; c.textAlign = 'center'; const S = d.title.toUpperCase(), q = fit(c, S, w - 40, 60); c.fillText(S, w / 2, h - 46 + q * .2); c.strokeStyle = '#fff6e0'; c.lineWidth = 14; c.strokeRect(7, 7, w - 14, h - 14); })), roughness: .6, emissive: '#ffffff', emissiveIntensity: .02 }), x, y, z); p.rotation.y = ry; scene.add(p); };
    [[0, -3.1], [8, 3.1]].forEach(([i, x]) => poster(machines[i].def, x, 1.85, RZ - .04, Math.PI));
    [[1, -RX + .03, 1.42, 1], [2, -RX + .03, -2.88, 1], [9, RX - .03, 1.42, -1], [5, RX - .03, -2.88, -1]].forEach(([i, x, z, s]) => poster(machines[i].def, x, 1.95, z, s * Math.PI / 2));

    /* Stehtisch mit Bechern, Hocker, Pflanzen */
    const wood = std({ color: '#7a4422', roughness: .4 }), chrome = std({ color: '#c8c8d0', metalness: .75, roughness: .28 }), red = std({ color: '#e0522a', roughness: .5 });
    const TX = 1.35, TZ = -1.7; scene.add(cyl(.42, .42, .045, wood, TX, 1.04, TZ), cyl(.435, .435, .03, chrome, TX, 1.035, TZ), cyl(.035, .035, 1, chrome, TX, .52, TZ), cyl(.26, .3, .04, chrome, TX, .02, TZ)); block(TX, TZ, .8, .8);
    [[.14, .1, '#ff4b3a'], [-.16, -.05, '#19b5a5']].forEach(([x, z, q]) => scene.add(cyl(.036, .027, .1, std({ color: q }), TX + x, 1.115, TZ + z, 16)));
    for (const a of [.6, 2.7, 4.7]) { const x = TX + Math.cos(a) * .82, z = TZ + Math.sin(a) * .82; scene.add(cyl(.19, .17, .08, red, x, .72, z), cyl(.025, .025, .68, chrome, x, .36, z), cyl(.17, .2, .03, chrome, x, .015, z)); block(x, z, .3, .3); }
    const leaf = new THREE.Shape(); leaf.moveTo(0, 0); leaf.quadraticCurveTo(.14, .35, 0, .95); leaf.quadraticCurveTo(-.14, .35, 0, 0); const lg = new THREE.ShapeGeometry(leaf, 8), lm = std({ color: '#2f7a4a', side: THREE.DoubleSide }), lm2 = std({ color: '#4a9a55', side: THREE.DoubleSide });
    for (const [x, z] of [[-RX + .5, -RZ + .5], [RX - .5, -RZ + .5], [-RX + .45, 6.05], [RX - .45, 6.05]]) { scene.add(cyl(.23, .17, .4, std({ color: '#ff8a3a', roughness: .5 }), x, .2, z)); for (let i = 0; i < 13; i++) { const l = new THREE.Mesh(lg, i % 2 ? lm : lm2); l.position.set(x, .38, z); l.rotation.order = 'YXZ'; l.rotation.set(.18 + (i % 4) * .17, i * 2.4, 0); l.scale.setScalar(.7 + (i % 3) * .2); scene.add(l); } block(x, z, .45, .45); }

    /* Licht: warme Kugellampen */
    scene.add(new THREE.HemisphereLight('#ffc9a0', '#3a2050', .62));
    for (const [x, z] of [[-1.9, 3], [1.9, 3], [-1.9, -3], [1.9, -3]]) { scene.add(cyl(.008, .008, .5, std({ color: '#222' }), x, RH - .25, z, 6)); const b = new THREE.Mesh(new THREE.SphereGeometry(.19, 28, 20), lit({ color: '#ffb868' })); b.position.set(x, RH - .62, z); scene.add(b); const h = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, color: '#ff8a3a', transparent: true, opacity: .4, blending: THREE.AdditiveBlending, depthWrite: false })); h.scale.set(1.5, 1.5, 1); h.position.copy(b.position); scene.add(h); const p = new THREE.PointLight('#ffa860', .95, 9.5, 1.6); p.position.set(x, RH - .85, z); scene.add(p); }
    return { solid, spots, anim, board, RX, RZ };
  }
  return { build, cvs };
})();
