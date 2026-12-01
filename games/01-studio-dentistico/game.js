/* Lavoro 1 — Lo studio dentistico.
 * The waiting room of the former "Villa Rosa": floral wallpaper, ochre sofas, chrome arc lamp.
 * Rules live here; the only way to change them is act({type:'cura', posto}).
 */
(function () {
"use strict";
const { R, circ, dither, rnd, pick, SH } = VAC;

const SIT = 134, FLOOR = 154;
const SEATS = [46, 84, 122, 190, 228, 266];
const OCHRE = '#c89434', OCHRE_L = '#dcaa48', OCHRE_D = '#a87a24';

const TOPS = [['#8a3a3a', '#6a2a2a'], ['#3a6a8a', '#2a5068'], ['#6a8a3a', '#506a2a'], ['#7a5a8a', '#5e446c'], ['#b08040', '#8a6430'], ['#5a5a6a', '#444452']];
const HAIRS = ['#2a1c18', '#5a3a20', '#8a6a3a', '#9a9a9e', '#1a1010', '#c8a060'];
function patientLook() {
  const style = pick(['short', 'short', 'long', 'bun', 'oldbald', 'grey']);
  const [top, topD] = pick(TOPS);
  const female = style === 'long' || style === 'bun';
  return {
    h: Math.random() < .12 ? 34 : pick([40, 42, 44]), top, topD, style,
    hair: style === 'oldbald' || style === 'grey' ? pick(['#9a9a9e', '#d8d8d8']) : pick(HAIRS),
    pants: pick(['#3a3c46', '#4a3a2a', '#2a3448', '#5a4a3a']), skirt: female && Math.random() < .7,
    glasses: Math.random() < .2, skin: pick(['#e8b088', '#f0c098', '#d09870', '#c88a60']),
  };
}
const DECOY = { h: 44, top: '#4a3e38', topD: '#382e28', pants: '#2e2622', style: 'hat', hair: '#9a9a9e', mustache: '#9a9a9e', shirt: '#e8e0d0', tie: '#6a1a2a' };
const headTop = s => SIT - ((s.look && s.look.h) || 42) + 12;

const DEF = {
  id: 'studio-dentistico', num: 1, name: 'Lo studio dentistico', duration: 32, px: 302, gx: 200, verb: 'Manda il paziente dal dottore',
  pOpts: { outfit: 'turtle' },
  actions: [{ type: 'cura', posto: '0..5', descrizione: 'Manda dal dottore chi sta sul posto indicato. Giusto solo se ha mal di denti; sbagliato se è un vecchio cliente col cappello.' }],

  intro: [
    { who: 'N', text: 'Primo lavoro: assistente in uno studio dentistico. Fino a poco tempo fa, in questi locali c\'era una casa chiusa, la Villa Rosa.' },
    { who: 'SC', text: 'Mi scusi, lei è il dentista? Ho un molare che mi fa vedere le stelle.' },
    { who: 'P', text: 'Io sono l\'assistente. Il dottore è di là... Lo vuol vedere?' },
    { who: 'SC', text: 'Il dottore?' },
    { who: 'P', text: 'No, il molare! Apra la bocca, che glielo guardo io!' },
    { who: 'G', text: 'Pasquale! Tu non guardi niente. Chi ha mal di denti lo mandi dal dottore. E se entra qualcuno a chiedere della signorina Jolanda, lo lasci stare!' },
    { choice: [
      { t: 'Chi è la signorina Jolanda?', then: [{ who: 'P', text: 'Chi è la signorina Jolanda?' }, { who: 'G', text: 'Non lo vuoi sapere, Pasquale.' }] },
      { t: 'Io sono un professionista, Gaetano.', then: [{ who: 'P', text: 'Io sono un professionista, Gaetano.' }, { who: 'G', text: 'Da quando?' }] },
      { t: 'E il signore con la sciarpa?', then: [{ who: 'P', text: 'E il signore con la sciarpa?' }, { who: 'SC', text: 'Io vado dal dottore da solo, grazie.' }] },
    ] },
    { who: 'N', text: 'COME SI GIOCA: clicca chi si tiene la guancia prima che il cerchio rosso si chiuda, e lo mandi dal dottore. Non toccare i signori col cappello che cercano la signorina Jolanda.' },
  ],
  outro: [
    { who: 'N', text: 'Il dentista licenzia Pasquale lo stesso: ha fatto l\'anestesia anche alla segretaria.' },
    { who: 'P', text: 'Ma quella si lamentava! Io pensavo che le faceva male un dente!' },
  ],

  introView(G) {
    return {
      bg: c => c.drawImage(DEF._bg, 0, 0), text: () => DEF.text(G.L, true), dim: false,
      actors: { P: { x: 66, sitY: SIT, fy: FLOOR, opts: { outfit: 'turtle' } }, SC: { x: 94, sitY: SIT, fy: FLOOR, z: 1 }, G: { x: 214 } },
    };
  },

  bg(c) {
    // floral wallpaper
    R(c, 0, 0, 320, 150, '#e6e0c4');
    for (let y = 4, row = 0; y < 150; y += 12, row++) for (let x = (row % 2) * 8 + 2; x < 320; x += 16) {
      R(c, x - 1, y + 1, 2, 1, '#a8b08a'); R(c, x + 3, y + 1, 2, 1, '#a8b08a');
      circ(c, x + 2, y, 2, '#d2c8a4'); R(c, x + 1, y - 1, 2, 2, '#bcb08a');
    }
    dither(c, 0, 0, 320, 8, 'rgba(120,110,80,.25)');
    R(c, 0, 150, 320, 3, '#8a7a5a'); R(c, 0, 153, 320, 23, '#7a5a3e'); dither(c, 0, 154, 320, 22, '#6e5036');
    // chrome arc lamp (left edge)
    R(c, 6, 0, 2, 160, '#e4e8ee'); R(c, 8, 0, 1, 160, '#9aa0aa'); R(c, 11, 0, 2, 160, '#c8ccd4'); R(c, 13, 0, 1, 160, '#8a9098');
    for (const yy of [58, 100]) { R(c, 3, yy, 13, 4, 'rgba(255,255,255,.55)'); R(c, 3, yy + 4, 13, 1, 'rgba(120,130,140,.6)'); }
    R(c, 1, 158, 18, 4, '#b8bcc4'); R(c, 1, 162, 18, 2, '#7a808a');
    // sign above
    R(c, 94, 6, 132, 34, '#5a1030'); R(c, 96, 8, 128, 30, '#7a1a40');
    for (const lx of [80, 240]) { R(c, lx - 1, 0, 2, 8, '#333'); R(c, lx - 5, 8, 10, 12, '#d02020'); R(c, lx - 3, 10, 6, 8, '#ff6040'); R(c, lx - 5, 20, 10, 2, '#701010'); }
    // door to the dentist, between the sofas
    R(c, 145, 66, 22, 87, '#5a3a22'); R(c, 147, 68, 18, 85, '#7a5232'); R(c, 149, 72, 14, 30, '#86603c'); R(c, 149, 108, 14, 40, '#86603c');
    R(c, 161, 112, 2, 3, '#e0c060'); R(c, 150, 58, 12, 6, '#e8e0c0');
    // pictures
    R(c, 50, 54, 52, 34, '#6a4a2a'); R(c, 53, 57, 46, 28, '#9ac0d8'); R(c, 53, 75, 46, 10, '#6a9a5a'); circ(c, 88, 64, 3, '#fff0a0');
    R(c, 208, 52, 40, 38, '#6a4a2a'); R(c, 211, 55, 34, 32, '#f4f0e8');
    R(c, 220, 60, 16, 12, '#ffffff'); R(c, 220, 72, 5, 9, '#ffffff'); R(c, 231, 72, 5, 9, '#ffffff'); R(c, 219, 60, 1, 12, '#c8c8d0'); R(c, 236, 60, 1, 12, '#c8c8d0');
    // sofas
    for (const [x0, w] of [[28, 112], [172, 112]]) {
      R(c, x0, 110, w, 28, OCHRE); R(c, x0 + 2, 108, w - 4, 2, OCHRE_L);
      R(c, x0 + Math.round(w / 3), 112, 1, 24, OCHRE_D); R(c, x0 + Math.round(2 * w / 3), 112, 1, 24, OCHRE_D);
      R(c, x0, SIT, w, 8, OCHRE_L); R(c, x0, SIT + 8, w, 10, OCHRE_D); R(c, x0, SIT + 8, w, 1, '#8a6018');
      R(c, x0 + Math.round(w / 3), SIT, 1, 8, OCHRE_D); R(c, x0 + Math.round(2 * w / 3), SIT, 1, 8, OCHRE_D);
      for (const ax of [x0 - 9, x0 + w - 1]) { R(c, ax, 120, 10, 32, '#b8862c'); R(c, ax, 118, 10, 3, OCHRE_L); R(c, ax + 1, 121, 1, 30, OCHRE_L); }
      R(c, x0 - 7, 152, 3, 4, '#4a2e12'); R(c, x0 + w - 3, 152, 3, 4, '#4a2e12');
    }
  },

  init(L) {
    L.spawn = .7;
    L.seats = SEATS.map((x, i) => (i === 1 || i === 4) ? { x, st: 'empty', delay: rnd(.4, 1.6), look: null } : { x, st: 'calm', look: patientLook(), t: 0 });
  },
  update(L, dt, p, api) {
    L.spawn -= dt;
    if (L.spawn <= 0) {
      L.spawn = 1.05 - p * .5;
      const calm = L.seats.filter(s => s.st === 'calm');
      if (calm.length) { const s = pick(calm); s.st = 'pain'; s.win = s.t = 1.9 - p * .8; }
    }
    for (const s of L.seats) {
      if (s.st === 'empty') {
        s.delay -= dt;
        if (s.delay <= 0) {
          if (Math.random() < .25 + p * .15) { s.st = 'decoy'; s.look = DECOY; s.win = s.t = 1.8; }
          else { s.st = 'calm'; s.look = patientLook(); }
        }
      } else if (s.st === 'pain') {
        s.t -= dt;
        if (s.t <= 0) { s.st = 'angry'; s.t = .7; api.mistake('AHIAAA!', s.x, headTop(s) - 10); }
      } else if (s.st === 'decoy' || s.st === 'cured' || s.st === 'angry') {
        s.t -= dt;
        if (s.t <= 0) { s.st = 'empty'; s.look = null; s.delay = rnd(.5, 1.5) - p * .3; }
      }
    }
  },
  act(L, a, api) {
    if (a.type !== 'cura') return { ok: false, reason: 'Azione sconosciuta: ' + a.type };
    const s = L.seats[a.posto];
    if (!s) return { ok: false, reason: 'Posto inesistente.' };
    const y = headTop(s);
    if (s.st === 'pain') { api.hit(100, pick(['Dal dottore!', 'Avanti il prossimo!', 'Si accomodi!']), s.x, y - 6); s.st = 'cured'; s.t = .6; return { ok: true, esito: 'curato' }; }
    if (s.st === 'decoy') { s.st = 'empty'; s.look = null; s.delay = 1; api.mistake('Qui ora si curano i denti!', s.x, y - 14); return { ok: true, esito: 'errore' }; }
    if (s.st === 'calm') { api.note('Aspetti il suo turno!', s.x, y - 8); return { ok: true, esito: 'nessuno' }; }
    return { ok: false, reason: 'Il posto è vuoto.' };
  },
  pick(L, x, y) {
    for (let i = 0; i < L.seats.length; i++) {
      const s = L.seats[i];
      if (s.st === 'empty' || !s.look) continue;
      if (Math.abs(x - s.x) < 18 && y > headTop(s) - 6 && y < SIT + 6) return { type: 'cura', posto: i };
    }
    return null;
  },
  observe(L) {
    const NAME = { empty: 'vuoto', calm: 'in attesa', pain: 'mal di denti', decoy: 'vecchio cliente', cured: 'dal dottore', angry: 'arrabbiato' };
    return { posti: L.seats.map((s, i) => ({ posto: i, stato: NAME[s.st], tempo: (s.st === 'pain' || s.st === 'decoy') ? +s.t.toFixed(2) : null })) };
  },
  hover(L, x, y) {
    const a = this.pick(L, x, y); if (!a) return null;
    const s = L.seats[a.posto];
    return s.st === 'pain' ? 'Manda il paziente dal dottore' : s.st === 'decoy' ? 'Guarda il vecchio cliente (meglio non toccarlo)' : 'Guarda il paziente in attesa';
  },
  draw(L, c, api) {
    const t = api.t;
    for (const s of L.seats) {
      if (s.st === 'empty' || !s.look) continue;
      if (s.st === 'cured' || s.st === 'angry') c.globalAlpha = Math.max(0, Math.min(1, s.t / .6));
      VAC.drawPerson(c, s.x, FLOOR, { ...s.look, sitY: SIT, t, pain: s.st === 'pain', happy: s.st === 'cured', angry: s.st === 'angry' });
      c.globalAlpha = 1;
      const top = headTop(s);
      if (s.st === 'pain') {
        dither(c, s.x - 12, top - 4, 24, 20, 'rgba(255,60,60,.35)');
        VAC.ring(c, s.x, top + 6, 13, s.t / s.win, '#ff3030');
        const ty = top - 16 + Math.round(Math.sin(t * 12) * 2);          // pixel tooth
        R(c, s.x - 3, ty, 7, 5, '#ffffff'); R(c, s.x - 3, ty + 5, 2, 3, '#ffffff'); R(c, s.x + 2, ty + 5, 2, 3, '#ffffff'); R(c, s.x - 1, ty + 1, 1, 2, '#ff4040');
      } else if (s.st === 'decoy') {
        R(c, s.x - 28, top - 20, 56, 12, '#ffffff'); R(c, s.x - 2, top - 8, 4, 3, '#ffffff');
      }
    }
  },
  text(L, intro) {
    VAC.tx('VILLA ROSA', 160, 15, 9, '#f2b8c8', { font: VAC.PX });
    VAC.strike(112, 15, 96, '#ffd84a');
    VAC.tx('STUDIO DENTISTICO', 160, 29, 8, '#ffd84a', { font: VAC.PX });
    VAC.tx('DOTT.', 156, 61, 7, '#5a3a22', { shadow: false });
    if (intro || !L) return;
    for (const s of L.seats) if (s.st === 'decoy') VAC.tx('Jolanda c\'è?', s.x, headTop(s) - 14.5, 10, '#7a1a40', { shadow: false });
  },
};

VAC.startGame(DEF, { next: '../02-guardacaccia/index.html', nextLabel: 'Prossimo lavoro: il guardacaccia', home: '../../index.html' });
})();
