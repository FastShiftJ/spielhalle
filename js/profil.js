'use strict';
/* Alles, was zwischen den Besuchen bleibt: Tickets, Preise, Erfolge, Kuscheltiere, Automat des Tages.
   Liegt unter eigenem Schlüssel ("profil"). Die alten Schlüssel (hi.*, name, muted) bleiben unverändert. */
const ERFOLGE = [
  { id: 'erste', name: 'Erste Münze', txt: 'Spiel eine Runde an irgendeinem Automaten.', k: 5 },
  { id: 'alle', name: 'Rundgang', txt: 'Spiel an jedem Automaten einmal.', k: 25 },
  { id: 'rekord', name: 'Platz eins', txt: 'Steh an einem Automaten ganz oben.', k: 15 },
  { id: 'geister', name: 'Kurzschluss', txt: 'Mampfer: Fang mit einer Möhre alle vier Roboter.', k: 15, m: 'mampfer' },
  { id: 'ufo', name: 'Volltreffer', txt: 'Alien-Angriff: Triff den goldenen Kometen.', k: 10, m: 'aliens' },
  { id: 'welle', name: 'Juwelier', txt: 'Kristallsturm: Erreiche die dritte Welle.', k: 15, m: 'asteroiden' },
  { id: 'mauer', name: 'Durchbruch', txt: 'Mauerbrecher: Räum eine ganze Mauer ab.', k: 15, m: 'mauer' },
  { id: 'vierer', name: 'Dreierpack', txt: 'Blockfall: Räum drei Reihen auf einmal.', k: 15, m: 'blockfall' },
  { id: 'lang', name: 'Lange Leitung', txt: 'Schlange: Werde 30 Felder lang.', k: 10, m: 'schlange' },
  { id: 'zunull', name: 'Weiße Weste', txt: 'Ping 72: Führe 3 zu 0.', k: 10, m: 'ping' },
  { id: 'heim', name: 'Trockene Füße', txt: 'Froschsprung: Bring fünf Frösche nach Hause.', k: 15, m: 'frosch' },
  { id: 'katze', name: 'Glockenschlag', txt: 'Fassalarm: Läute oben die Schiffsglocke.', k: 15, m: 'fass' },
  { id: 'runde', name: 'Einmal rum', txt: 'Turbopiste: Fahr eine ganze Runde.', k: 15, m: 'turbo' },
  { id: 'multi', name: 'Drei auf einmal', txt: 'Mondflipper: Starte den Multiball.', k: 20, m: 'flipper' },
  { id: 'greif', name: 'Fester Griff', txt: 'Zieh ein Kuscheltier aus dem Greifautomaten.', k: 5 },
  { id: 'zoo', name: 'Ganzer Zoo', txt: 'Sammle alle acht Kuscheltiere.', k: 40 },
  { id: 'deko', name: 'Dekorateur', txt: 'Stell drei Preise in der Halle auf.', k: 15 }
];
const TIERE = [['baer', 'Bär'], ['frosch', 'Frosch'], ['pinguin', 'Pinguin'], ['hase', 'Hase'], ['katze', 'Katze'], ['krake', 'Krake'], ['ente', 'Ente'], ['dino', 'Dino']];

const Profil = {
  d: null, hoeren: [], melden: () => {},
  tag() { const d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); },
  laden() {
    const r = store.get('profil', null), obj = o => o && typeof o === 'object' && !Array.isArray(o) ? o : {}, neu = !r || typeof r !== 'object';
    const p = neu ? {} : r;
    this.d = { v: 1, tickets: Number.isFinite(p.tickets) ? Math.max(0, Math.floor(p.tickets)) : 0, besitz: obj(p.besitz), an: obj(p.an), tiere: obj(p.tiere), erfolge: obj(p.erfolge), gespielt: obj(p.gespielt), bonusTag: p.bonusTag || '', griffTag: p.griffTag || '', pech: p.pech | 0 };
    if (!neu) return;
    /* Erster Besuch seit dem Update: Startguthaben, dazu etwas für jeden alten Rekord */
    const alt = GAMES.filter(g => store.get('hi.' + g.id, null)); this.alt = alt.length; this.d.tickets = 10 + alt.length * 8;
    for (const g of alt) this.d.gespielt[g.id] = 1; this.sichern();
  },
  sichern() { store.set('profil', this.d); for (const f of this.hoeren) f(); },
  plus(n) { this.d.tickets += n; this.sichern(); },
  zahlen(n) { if (this.d.tickets < n) return false; this.d.tickets -= n; this.sichern(); return true; },
  /* jeden Tag ein anderer Automat, für alle Geräte gleich */
  tagesspiel() { const t = new Date(), n = Math.floor(Date.UTC(t.getFullYear(), t.getMonth(), t.getDate()) / 864e5); return GAMES[(n * 4 + 3) % GAMES.length]; },
  erfolg(id) {
    const e = ERFOLGE.find(x => x.id === id); if (!e || this.d.erfolge[id]) return false;
    this.d.erfolge[id] = this.tag(); this.d.tickets += e.k; this.sichern(); this.melden(`Erfolg „${e.name}“: +${e.k} Tickets`, 'erfolg'); return true;
  },
  /* Abrechnung nach einem Spiel, liefert die gewonnenen Tickets */
  abrechnen(def, punkte, rang) {
    this.d.gespielt[def.id] = (this.d.gespielt[def.id] | 0) + 1; let n = 0;
    if (punkte > 0) {
      n = clamp(Math.round(14 * Math.sqrt(punkte / def.seed)), 1, 45); if (rang === 0) n += 10; const heute = this.tag();
      if (this.tagesspiel().id === def.id) { n *= 2; if (this.d.bonusTag !== heute) { this.d.bonusTag = heute; n += 15; } }
    }
    this.d.tickets += n; this.sichern();
    this.erfolg('erste'); if (GAMES.every(g => this.d.gespielt[g.id])) this.erfolg('alle'); if (rang === 0 && punkte > 0) this.erfolg('rekord');
    return n;
  }
};
