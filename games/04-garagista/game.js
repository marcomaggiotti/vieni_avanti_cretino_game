/* Lavoro 4 — Il garagista. Actions: {type:'inizia_pieno', pompa}, {type:'stacca'}. */
(function () {
"use strict";
const { R, dither, em, rnd, pick, SH } = VAC;
const LANE_X = [48, 128, 208];

const DEF = {
  id: 'garagista', num: 4, name: 'Il garagista', duration: 34, px: 288, verb: 'Fai il pieno',
  pOpts: { outfit: 'turtle' },
  actions: [
    { type: 'inizia_pieno', pompa: '0..2', descrizione: 'Attacca la pistola all\'auto ferma alla pompa e comincia a versare.' },
    { type: 'stacca', descrizione: 'Stacca la pistola. Giusto se la benzina è nella zona verde; se è sotto, puoi riprendere.' },
  ],
  intro: [
    { who: 'G', text: 'Garage con distributore. Fai il pieno, sorridi, prendi la mancia.' },
    { choice: [
      { t: 'La benzina la conosco bene!', then: [{ who: 'P', text: 'La benzina la conosco, Gaetano. In galera la usavamo per smacchiare le divise.' }, { who: 'G', text: 'Non lo dire al padrone.' }] },
      { t: 'E la mancia la divido con te?', then: [{ who: 'P', text: 'E la mancia la dividiamo a metà?' }, { who: 'G', text: 'Prima guadagnala, la mancia.' }] },
    ] },
    { who: 'N', text: 'COME SI GIOCA: tieni premuto sull\'auto per fare il pieno e lascia quando la lancetta è nella zona verde. Se esageri, benzina dappertutto!' },
  ],
  outro: [
    { who: 'N', text: 'Il garage chiude per "odore di benzina persistente". Il proprietario ora si lava i capelli tre volte al giorno.' },
    { who: 'G', text: 'Mi resta un ultimo contatto, Pasquale. L\'ultimo, eh!' },
  ],
  bg(c) {
    R(c, 0, 0, 320, SH, '#5b6573'); dither(c, 0, 30, 320, SH - 30, '#535c69');
    R(c, 0, 0, 320, 22, '#c8302a'); for (let x = 0; x < 320; x += 16) R(c, x, 22, 8, 4, '#c8302a'); R(c, 0, 22, 320, 1, '#8a1a16');
    for (const x of LANE_X) { R(c, x - 30, 70, 10, 30, '#d8d0c0'); R(c, x - 29, 72, 8, 10, '#203040'); R(c, x - 28, 74, 6, 2, '#5ee07a'); R(c, x - 32, 100, 14, 3, '#9a9aa0'); R(c, x - 20, 76, 4, 2, '#1a1a1a'); R(c, x - 17, 76, 2, 14, '#1a1a1a'); }
    R(c, 250, 40, 40, 26, '#d8d0c0'); R(c, 252, 42, 36, 22, '#203040');
  },
  init(L) { L.lanes = LANE_X.map(x => ({ x, car: null, delay: rnd(.2, 1.2) })); L.filling = null; },
  update(L, dt, p, api) {
    for (const ln of L.lanes) {
      const cr = ln.car;
      if (!cr) {
        ln.delay -= dt;
        if (ln.delay <= 0) { const w = .14 - p * .05, z0 = rnd(.58, .86 - w); ln.car = { y: -30, st: 'in', ch: pick(['🚗', '🚕', '🚙', '🛻', '🚐']), fuel: rnd(.02, .15), z0, z1: z0 + w, pat: 1, rate: rnd(.32, .42) + p * .28, prate: 1 / (9 - p * 3) }; }
        continue;
      }
      if (cr.st === 'in') { cr.y += dt * 400; if (cr.y >= 104) { cr.y = 104; cr.st = 'wait'; } }
      else if (cr.st === 'wait') {
        if (L.filling === ln) {
          cr.fuel += cr.rate * dt; if (Math.random() < .3) VAC.sfx.fill();
          if (cr.fuel > cr.z1) { L.filling = null; cr.st = 'out'; for (const ch of ['💥', '💧', '💨']) VAC.sparks(ln.x, cr.y, ch, 2); api.mistake('Benzina dappertutto!', ln.x, cr.y - 30); }
        } else { cr.pat -= cr.prate * dt; if (cr.pat <= 0) { cr.st = 'out'; api.mistake('Vado da un altro!', ln.x, cr.y - 30); } }
      } else if (cr.st === 'out') { cr.y += dt * 300; if (cr.y > SH + 30) { ln.car = null; ln.delay = rnd(.3, 1.4) - p * .3; } }
    }
  },
  act(L, a, api) {
    if (a.type === 'inizia_pieno') {
      const ln = L.lanes[a.pompa];
      if (!ln || !ln.car || ln.car.st !== 'wait') return { ok: false, reason: 'Alla pompa non c\'è un\'auto che aspetta.' };
      L.filling = ln; VAC.sfx.blip(); return { ok: true };
    }
    if (a.type === 'stacca') {
      const ln = L.filling; if (!ln) return { ok: false, reason: 'Non stai facendo nessun pieno.' };
      L.filling = null;
      const cr = ln.car; if (!cr || cr.st !== 'wait') return { ok: true };
      if (cr.fuel >= cr.z0) { cr.st = 'out'; api.hit(200, pick(['Il pieno è fatto!', 'Mancia!', 'Grazie, capo!']), ln.x, cr.y - 26); return { ok: true, esito: 'pieno' }; }
      api.note('Ancora un po\'…', ln.x, cr.y - 34); return { ok: true, esito: 'ancora' };
    }
    return { ok: false, reason: 'Azione sconosciuta: ' + a.type };
  },
  pick(L, x, y) {
    for (let i = 0; i < L.lanes.length; i++) { const ln = L.lanes[i], cr = ln.car; if (cr && cr.st === 'wait' && Math.abs(x - ln.x) < 24 && Math.abs(y - cr.y) < 22) return { type: 'inizia_pieno', pompa: i }; }
    return null;
  },
  release(L) { return L.filling ? { type: 'stacca' } : null; },
  observe(L) {
    return {
      in_corso: L.filling ? L.lanes.indexOf(L.filling) : null,
      pompe: L.lanes.map((ln, i) => {
        const cr = ln.car;
        return { pompa: i, auto: !!(cr && cr.st === 'wait'), benzina: cr ? +cr.fuel.toFixed(3) : null, zona_verde: cr ? [+cr.z0.toFixed(3), +cr.z1.toFixed(3)] : null, pazienza: cr ? +cr.pat.toFixed(2) : null };
      }),
    };
  },
  hover(L, x, y) { return this.pick(L, x, y) ? 'Fai il pieno (tieni premuto)' : null; },
  draw(L, c, api) {
    for (const x of [88, 168]) for (let y = -16; y < SH; y += 16) R(c, x - 1, y + Math.round(api.t * 20 % 16) + 28, 2, 8, '#8a909a');
    for (const ln of L.lanes) {
      const cr = ln.car; if (!cr) continue;
      em(c, cr.ch, ln.x, cr.y, 34);
      if (cr.st === 'wait') {
        const gx = ln.x + 22, gy = cr.y - 26, gh = 44;
        R(c, gx - 4, gy - 2, 8, gh + 4, '#0f1a3a');
        R(c, gx - 3, gy + Math.round(gh * (1 - cr.z1)), 6, Math.round(gh * (cr.z1 - cr.z0)), '#5ee07a');
        R(c, gx - 1, gy + Math.round(gh * (1 - cr.fuel)), 2, Math.round(gh * cr.fuel), '#ffd84a');
        R(c, gx - 5, gy + Math.round(gh * (1 - cr.fuel)), 10, 1, '#ffffff');
        if (L.filling !== ln) VAC.pbar(c, ln.x - 16, cr.y + 20, 32, 4, cr.pat, VAC.patCol(cr.pat));
      }
    }
  },
  text(L) {
    VAC.tx('GARAGE · BENZINA · OLIO', 160, 11.5, 7, '#ffffff', { font: VAC.PX });
    VAC.tx('SUPER', 270, 49, 9, '#ffd84a'); VAC.tx('L. 1.000', 270, 58, 9, '#ffd84a');
    if (L) for (const ln of L.lanes) if (L.filling === ln && ln.car) VAC.tx('glu glu glu…', ln.x, ln.car.y + 23, 10, '#ffd84a');
  },
};
VAC.startGame(DEF, { next: '../05-ditta-elettronica/index.html', nextLabel: 'Prossimo lavoro: la ditta elettronica', home: '../../index.html' });
})();
