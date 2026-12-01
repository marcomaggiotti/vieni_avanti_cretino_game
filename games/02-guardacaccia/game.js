/* Lavoro 2 — Il guardacaccia. Actions: {type:'arresta', cespuglio}, {type:'tocca_animale', id}. */
(function () {
"use strict";
const { R, circ, dither, em, rnd, pick, dist, SH } = VAC;
const BUSHES = [[40, 78], [105, 72], [170, 78], [232, 72], [62, 134], [140, 142], [212, 134]];
const ANIMAL_NAME = { '🦌': 'cervo', '🐗': 'cinghiale', '🐇': 'coniglio', '🦊': 'volpe', '🦔': 'riccio' };
const popY = bb => bb.y - 6 - Math.round(bb.rise * 12);

const DEF = {
  id: 'guardacaccia', num: 2, name: 'Il guardacaccia', duration: 32, px: 294, verb: 'Arresta il bracconiere',
  pOpts: { outfit: 'turtle' },
  actions: [
    { type: 'arresta', cespuglio: '0..6', descrizione: 'Arresta il bracconiere spuntato dal cespuglio indicato.' },
    { type: 'tocca_animale', id: 'numero', descrizione: 'Tocca un animale (è sempre un errore).' },
  ],
  intro: [
    { who: 'G', text: 'Ti ho trovato un posto da guardacaccia in una riserva. Aria buona, boschi, niente tentazioni.' },
    { choice: [
      { t: 'Io e la natura, come San Francesco!', then: [{ who: 'P', text: 'Io e la natura, Gaetano. Come San Francesco, ma con il fischietto.' }, { who: 'G', text: 'San Francesco non ammanettava la gente.' }] },
      { t: 'E se c\'è il lupo?', then: [{ who: 'P', text: 'E se c\'è il lupo?' }, { who: 'G', text: 'Il lupo ha più paura di te. Come tutti, del resto.' }] },
    ] },
    { who: 'N', text: 'COME SI GIOCA: clicca i bracconieri che spuntano dai cespugli prima che scappino. Gli animali non si toccano!' },
  ],
  outro: [
    { who: 'N', text: 'Pasquale cattura una ventina di bracconieri. Uno era il conte, padrone della riserva, a caccia di frodo nella sua stessa tenuta.' },
    { who: 'G', text: 'Il conte, Pasquale! Hai ammanettato il conte!' },
  ],
  bg(c) {
    ['#5a8ad8', '#6a9ae0', '#7aaae6', '#8cbaea', '#a0caee', '#b8daf0', '#d0e8f0'].forEach((col, i) => R(c, 0, i * 7, 320, 7, col));
    circ(c, 52, 16, 8, '#fff6c0');
    for (let x = 0; x < 320; x++) { const h = 40 + Math.round(Math.sin(x / 23) * 8 + Math.sin(x / 9) * 3); R(c, x, h, 1, 60 - h, '#6a7aa0'); }
    for (let x = 0; x < 320; x++) { const h = 50 + Math.round(Math.sin(x / 31 + 2) * 5); R(c, x, h, 1, SH - h, '#4f8a3c'); }
    R(c, 0, 62, 320, SH - 62, '#5c9a44'); dither(c, 0, 62, 320, 6, '#4f8a3c');
    R(c, 0, 110, 320, SH - 110, '#4f8a3c'); dither(c, 0, 108, 320, 4, '#5c9a44');
    for (const [x0, ty, s] of [[10, 60, 1], [24, 56, 1.3], [300, 58, 1.2], [270, 62, .9], [150, 54, .8]]) {
      R(c, x0 - 1, ty - 2, 3, 8 * s, '#5a3a20');
      for (let k = 0; k < 4; k++) { const w = Math.round((4 + k * 3) * s); R(c, x0 - w, ty - Math.round((22 - k * 5) * s), w * 2 + 1, Math.round(5 * s), k % 2 ? '#2e6a30' : '#26582a'); }
    }
    R(c, 248, 16, 2, 30, '#5a3a20'); R(c, 222, 12, 54, 18, '#7b4a24'); R(c, 223, 13, 52, 16, '#93602e');
  },
  init(L) { L.bushes = BUSHES.map(([x, y]) => ({ x, y, st: 'idle', t: 0, win: 1, rise: 0 })); L.animals = []; L.nextId = 1; L.spawn = .5; L.aspawn = .8; },
  update(L, dt, p, api) {
    L.spawn -= dt; L.aspawn -= dt;
    if (L.spawn <= 0) {
      L.spawn = 1 - p * .45;
      const free = L.bushes.filter(bb => bb.st === 'idle');
      if (free.length) { const bb = pick(free); bb.st = 'up'; bb.win = bb.t = 1.7 - p * .6; }
    }
    if (L.aspawn <= 0) {
      L.aspawn = rnd(.9, 1.6) - p * .4;
      const lane = pick([100, 162, 60]), dir = Math.random() < .5 ? 1 : -1;
      L.animals.push({ id: L.nextId++, x: dir > 0 ? -16 : 260, y: lane + rnd(-4, 4), vx: dir * rnd(55, 100 + p * 50), ch: pick(Object.keys(ANIMAL_NAME)), hop: rnd(0, 6) });
    }
    for (const bb of L.bushes) {
      if (bb.st === 'up') { bb.rise = Math.min(1, bb.rise + dt * 6); bb.t -= dt; if (bb.t <= 0) { bb.st = 'down'; api.mistake('È scappato!', bb.x, bb.y - 26); } }
      else if (bb.st !== 'idle') { bb.rise = Math.max(0, bb.rise - dt * 5); if (bb.rise <= 0) bb.st = 'idle'; }
    }
    for (const a of L.animals) { a.x += a.vx * dt; a.hop += dt * 12; }
    L.animals = L.animals.filter(a => a.x > -20 && a.x < 280 && !a.dead);
  },
  act(L, a, api) {
    if (a.type === 'arresta') {
      const bb = L.bushes[a.cespuglio];
      if (!bb) return { ok: false, reason: 'Cespuglio inesistente.' };
      if (bb.st !== 'up' || bb.rise < .4) return { ok: false, reason: 'Lì non c\'è nessuno.' };
      bb.st = 'caught'; api.hit(150, pick(['Preso!', 'Fermo lì!', 'In nome della legge!']), bb.x, bb.y - 20);
      return { ok: true, esito: 'arrestato' };
    }
    if (a.type === 'tocca_animale') {
      const an = L.animals.find(z => z.id === a.id);
      if (!an) return { ok: false, reason: 'Animale non trovato.' };
      an.dead = true; VAC.sparks(an.x, an.y, '💨', 3);
      api.mistake(an.ch === '🐗' ? 'Il cinghiale no!' : 'Gli animali no!', an.x, an.y - 12);
      return { ok: true, esito: 'errore' };
    }
    return { ok: false, reason: 'Azione sconosciuta: ' + a.type };
  },
  pick(L, x, y) {
    for (let i = 0; i < L.bushes.length; i++) { const bb = L.bushes[i]; if (bb.st === 'up' && bb.rise > .4 && dist(x, y, bb.x, popY(bb)) < 15) return { type: 'arresta', cespuglio: i }; }
    for (const an of L.animals) if (dist(x, y, an.x, an.y) < 11) return { type: 'tocca_animale', id: an.id };
    return null;
  },
  observe(L) {
    return {
      cespugli: L.bushes.map((bb, i) => ({ cespuglio: i, bracconiere: bb.st === 'up', tempo: bb.st === 'up' ? +bb.t.toFixed(2) : null })),
      animali: L.animals.map(an => ({ id: an.id, specie: ANIMAL_NAME[an.ch], x: Math.round(an.x), y: Math.round(an.y) })),
    };
  },
  hover(L, x, y) {
    const a = this.pick(L, x, y);
    if (a) return a.type === 'arresta' ? 'Arresta il bracconiere' : 'Guarda l\'animale (non toccarlo!)';
    for (const bb of L.bushes) if (dist(x, y, bb.x, bb.y) < 14) return 'Guarda il cespuglio';
    return null;
  },
  draw(L, c) {
    for (const bb of [...L.bushes].sort((p1, p2) => p1.y - p2.y)) {
      if (bb.rise > 0) {
        const py = popY(bb);
        em(c, bb.st === 'caught' ? '😵' : '🕵️', bb.x, py, 18);
        if (bb.st === 'up') VAC.ring(c, bb.x, py, 12, bb.t / bb.win, '#ffd84a');
      }
      for (const [dx, dy, r] of [[-10, 2, 9], [0, -2, 11], [10, 2, 9], [-4, 6, 8], [5, 6, 8]]) circ(c, bb.x + dx, bb.y + dy, r, '#2a6428');
      circ(c, bb.x - 3, bb.y - 5, 5, '#3a7e34'); circ(c, bb.x + 6, bb.y - 1, 3, '#3a7e34');
    }
    for (const an of L.animals) em(c, an.ch, an.x, an.y - Math.round(Math.abs(Math.sin(an.hop)) * 3), 16, an.vx > 0);
  },
  text() { VAC.tx('RISERVA', 249, 18, 6, '#ffe9b0', { font: VAC.PX }); VAC.tx('vietato cacciare', 249, 25, 8, '#ffe9b0'); },
};
VAC.startGame(DEF, { next: '../03-cameriere-bar/index.html', nextLabel: 'Prossimo lavoro: il cameriere al bar', home: '../../index.html' });
})();
