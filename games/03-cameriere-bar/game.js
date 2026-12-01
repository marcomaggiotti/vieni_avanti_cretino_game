/* Lavoro 3 — Il cameriere al bar. Actions: {type:'prendi', cosa}, {type:'servi', tavolo}. */
(function () {
"use strict";
const { R, em, rnd, pick, clamp, SH } = VAC;
const ITEMS = ['☕', '🍷', '🍺', '🍨'];
const NAMES = ['caffè', 'vino', 'birra', 'gelato'];
const ART = ['il caffè', 'il vino', 'la birra', 'il gelato'];
const SEAT_X = [34, 94, 154, 214];
const itemX = i => 40 + i * 50;

const DEF = {
  id: 'cameriere-bar', num: 3, name: 'Il cameriere al bar', duration: 34, px: 280, verb: 'Prendi la consumazione',
  pOpts: { outfit: 'turtle' },
  actions: [
    { type: 'prendi', cosa: NAMES.join('|'), descrizione: 'Metti sul vassoio una consumazione dal bancone.' },
    { type: 'servi', tavolo: '0..3', descrizione: 'Porta il vassoio al cliente del tavolo indicato.' },
  ],
  intro: [
    { who: 'G', text: 'Bar dello sport, cameriere. Facile: il cliente ordina, tu porti. Fine.' },
    { choice: [
      { t: 'Ho la memoria di un elefante!', then: [{ who: 'P', text: 'Gaetano, io ho la memoria di un elefante. Di un elefante vecchio, ma sempre elefante.' }] },
      { t: 'Posso assaggiare le consumazioni?', then: [{ who: 'P', text: 'Posso assaggiare le consumazioni? Per controllo qualità.' }, { who: 'G', text: 'NO.' }] },
    ] },
    { who: 'N', text: 'COME SI GIOCA: clicca una consumazione sul bancone, poi il cliente che l\'ha ordinata. Se sbagli ti danno del cretino.' },
  ],
  outro: [
    { who: 'N', text: 'Tutto fila liscio, finché Pasquale non mette lo zucchero nel bitter del proprietario. Licenziato in tronco.' },
    { who: 'P', text: 'Era amaro, poverino! Gli ho fatto un favore!' },
  ],
  bg(c) {
    for (let x = 0; x < 320; x += 16) { R(c, x, 0, 16, 140, (x / 16) % 2 ? '#5a3420' : '#663c24'); R(c, x, 0, 1, 140, '#4a2a18'); }
    R(c, 0, 30, 320, 3, '#3a2010');
    const cols = ['#2a8a3a', '#c8a030', '#8a2020', '#d8d0c0', '#3060a0', '#a06030'];
    for (let i = 0; i < 26; i++) { const x = 6 + i * 12, h = 10 + (i * 7 % 6); R(c, x, 30 - h, 6, h, cols[i % cols.length]); R(c, x + 2, 30 - h - 3, 2, 3, cols[i % cols.length]); R(c, x + 1, 30 - h + 2, 1, h - 4, 'rgba(255,255,255,.35)'); }
    R(c, 100, 36, 120, 16, '#1a0e08'); R(c, 101, 37, 118, 14, '#2a1a10');
    for (const x of SEAT_X) { R(c, x - 18, 102, 36, 5, '#d9d2c3'); R(c, x - 18, 106, 36, 2, '#a8a090'); R(c, x - 2, 108, 4, 26, '#7a746a'); R(c, x - 8, 134, 16, 2, '#5a544a'); }
    R(c, 0, 138, 320, SH - 138, '#8a5a34'); R(c, 0, 138, 320, 5, '#b07a44'); R(c, 0, 143, 320, 1, '#5a3418');
    for (let x = 0; x < 320; x += 24) R(c, x, 144, 1, SH - 144, '#7a4c2a');
  },
  init(L) { L.seats = SEAT_X.map(x => ({ x, y: 80, c: null, delay: rnd(.2, 1.4) })); L.held = null; },
  update(L, dt, p, api) {
    for (const s of L.seats) {
      if (!s.c) { s.delay -= dt; if (s.delay <= 0) s.c = { face: pick(['🧔', '👵', '👴', '👩', '👨', '🧑', '👱']), order: pick(ITEMS), pat: 1, rate: 1 / (8 - p * 3.2), mood: 0 }; }
      else if (s.c.mood === 0) { s.c.pat -= s.c.rate * dt; if (s.c.pat <= 0) { s.c.mood = -1; s.c.leave = .7; api.mistake('Me ne vado!', s.x, s.y - 40); } }
      else { s.c.leave -= dt; if (s.c.leave <= 0) { s.c = null; s.delay = rnd(.4, 1.5) - p * .3; } }
    }
  },
  act(L, a, api) {
    if (a.type === 'prendi') {
      const i = NAMES.indexOf(a.cosa);
      if (i < 0) return { ok: false, reason: 'Sul bancone ci sono solo: ' + NAMES.join(', ') + '.' };
      L.held = ITEMS[i]; VAC.sfx.blip(); return { ok: true, vassoio: a.cosa };
    }
    if (a.type === 'servi') {
      const s = L.seats[a.tavolo];
      if (!s || !s.c || s.c.mood !== 0) return { ok: false, reason: 'A quel tavolo non c\'è nessuno che aspetta.' };
      if (!L.held) { api.note('Prima prendi la consumazione!', s.x, s.y - 36); return { ok: false, reason: 'Il vassoio è vuoto.' }; }
      const right = L.held === s.c.order;
      if (right) { s.c.mood = 1; api.hit(Math.round(80 + 80 * s.c.pat), pick(['Grazie!', 'Servito!', 'Bravo!']), s.x, s.y - 14); }
      else { s.c.mood = -1; api.mistake(pick(['Ho chiesto un\'altra cosa, cretino!', 'Ma che mi porti?!']), s.x, s.y - 40); }
      s.c.leave = .7; L.held = null;
      return { ok: true, esito: right ? 'servito' : 'sbagliato' };
    }
    return { ok: false, reason: 'Azione sconosciuta: ' + a.type };
  },
  pick(L, x, y) {
    if (y > 144) { const i = ITEMS.findIndex((it, k) => Math.abs(x - itemX(k)) < 20); return i >= 0 ? { type: 'prendi', cosa: NAMES[i] } : null; }
    for (let i = 0; i < L.seats.length; i++) { const s = L.seats[i]; if (s.c && s.c.mood === 0 && Math.abs(x - s.x) < 22 && y > s.y - 30 && y < s.y + 26) return { type: 'servi', tavolo: i }; }
    return null;
  },
  observe(L) {
    return {
      vassoio: L.held ? NAMES[ITEMS.indexOf(L.held)] : null,
      tavoli: L.seats.map((s, i) => ({ tavolo: i, ordine: s.c && s.c.mood === 0 ? NAMES[ITEMS.indexOf(s.c.order)] : null, pazienza: s.c && s.c.mood === 0 ? +s.c.pat.toFixed(2) : null })),
    };
  },
  hover(L, x, y) {
    const a = this.pick(L, x, y); if (!a) return null;
    if (a.type === 'prendi') return 'Prendi ' + ART[NAMES.indexOf(a.cosa)];
    return L.held ? `Dai ${ART[ITEMS.indexOf(L.held)]} al cliente` : 'Parla con il cliente';
  },
  draw(L, c, api) {
    for (const s of L.seats) {
      const cu = s.c; if (!cu) continue;
      c.globalAlpha = cu.mood ? clamp(cu.leave / .7, 0, 1) : 1;
      em(c, cu.mood === 1 ? '😋' : cu.mood === -1 ? '😠' : (cu.pat < .35 ? '😤' : cu.face), s.x, s.y + 8, 22);
      if (cu.mood === 0) {
        R(c, s.x - 11, s.y - 28, 22, 18, '#ffffff'); R(c, s.x - 2, s.y - 10, 4, 3, '#ffffff');
        em(c, cu.order, s.x, s.y - 19, 13);
        VAC.pbar(c, s.x - 16, s.y + 32, 32, 4, cu.pat, VAC.patCol(cu.pat));
      }
      c.globalAlpha = 1;
    }
    ITEMS.forEach((it, i) => {
      const x = itemX(i), y = 160, held = L.held === it;
      R(c, x - 18, y - 14, 36, 28, held ? '#ffd84a' : '#3a2010'); R(c, x - 16, y - 12, 32, 24, held ? '#fff2a8' : '#f0e6d0');
      em(c, it, x, y, 18);
    });
    const [px, py] = api.pointer;
    if (L.held && px > 0) { R(c, px - 8, py + 2, 16, 2, '#c0c0c8'); em(c, L.held, px, py - 5, 12); }
  },
  text() { VAC.tx('BAR DELLO SPORT', 160, 44.5, 7, '#ffd84a', { font: VAC.PX }); },
};
VAC.startGame(DEF, { next: '../04-garagista/index.html', nextLabel: 'Prossimo lavoro: il garagista', home: '../../index.html' });
})();
