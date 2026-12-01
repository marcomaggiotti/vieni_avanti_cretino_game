/* Capitolo 1 — Lo studio dentistico (la Villa Rosa).
 * Pasquale is a client: he thinks the old "Villa Rosa" is still a sexy bar, but it has become a dentist's office.
 * It opens on the pixelated reference photo (the two on the sofa), which then dissolves into the pixel scene.
 * Rules live here; the only way to change them is act({type:'offri_da_bere', posto}).
 */
(function () {
"use strict";
const { R, circ, dither, rnd, pick, clamp, SH } = VAC;

const SIT = 134, FLOOR = 154, STAND = 172;
const OCHRE = '#c89434', OCHRE_L = '#dcaa48', OCHRE_D = '#a87a24';
const SPOTS = [60, 106, 156, 198];                 // where nurses, the dentist and bandaged patients appear
const PX = 216, SCX = 248;                         // Pasquale and the man with the scarf, on the right sofa
const DECOR = [[46, 0], [84, 1], [122, 2], [184, 3]];

/* the pixelated photo, shown at the start and then dissolved */
const photo = new Image(); photo.src = 'foto-divano.png';
let photoA = 1;
const PHOTO_ORDER = (() => { const a = []; for (let y = 0; y < 88; y += 4) for (let x = 0; x < 160; x += 4) a.push([x, y, Math.random()]); return a; })();
function drawPhoto(c) {
  if (photoA <= 0 || !photo.complete || !photo.naturalWidth) return;
  c.imageSmoothingEnabled = false;
  if (photoA >= 1) { c.drawImage(photo, 0, 0, 320, SH); return; }
  for (const [x, y, r] of PHOTO_ORDER) {          // dissolve in blocks: each 4x4 block of the photo vanishes at its own moment
    if (r > photoA) continue;
    c.drawImage(photo, x, y, 4, 4, x * 2, y * 2, 8, 8);
  }
}

const TOPS = [['#8a3a3a', '#6a2a2a'], ['#3a6a8a', '#2a5068'], ['#6a8a3a', '#506a2a'], ['#7a5a8a', '#5e446c'], ['#b08040', '#8a6430'], ['#5a5a6a', '#444452']];
function look(i) {
  const [top, topD] = TOPS[i % TOPS.length];
  return [
    { h: 42, top, topD, style: 'long', hair: '#5a3a20', skirt: true, pants: '#3a3c46' },
    { h: 40, top, topD, style: 'oldbald', hair: '#d8d8d8', glasses: true, pants: '#4a3a2a' },
    { h: 44, top, topD, style: 'short', hair: '#2a1c18', pants: '#2a3448', mustache: '#2a1c18' },
    { h: 40, top, topD, style: 'bun', hair: '#9a9a9e', skirt: true, pants: '#5a4a3a' },
  ][i % 4];
}
const NURSE = () => ({ h: 42, top: '#f4f4f8', topD: '#d8d8e4', pants: '#f4f4f8', skirt: true, style: pick(['bun', 'long']), hair: pick(['#c8a060', '#5a3a20', '#1a1010', '#8a3a20']), nurseCap: true, skin: pick(['#f0c098', '#e8b088']) });
const DENTIST = { h: 46, top: '#f4f4f8', topD: '#d0d0dc', pants: '#3a3c46', coat: true, style: 'grey', hair: '#7a7a80', glasses: true, mirror: true, drill: true };
const SWOLLEN = () => ({ h: 42, ...pick(TOPS).reduce((o, v, i) => (o[i ? 'topD' : 'top'] = v, o), {}), style: pick(['short', 'oldbald']), hair: pick(['#2a1c18', '#9a9a9e']), pants: '#404858', bandage: true, pain: true });

const WHO = { nurse: 'infermiera', dentist: 'dentista col trapano', swollen: 'paziente col dente fasciato' };

const DEF = {
  id: 'studio-dentistico', num: 1, kind: 'CAPITOLO', name: 'Lo studio dentistico', duration: 32, px: PX,
  verb: 'Offri da bere alla «signorina»', patienceLabel: 'pazienza del dentista', retryLabel: 'Riprova il capitolo',
  pOpts: { outfit: 'turtle' }, pPose: { sitY: SIT, fy: FLOOR },
  actions: [{ type: 'offri_da_bere', posto: '0..3', descrizione: 'Pasquale offre da bere a chi è in piedi nel posto indicato. Giusto con le infermiere (le «signorine»); sbagliato col dentista e coi pazienti fasciati.' }],

  intro: [
    { who: 'N', photo: true, text: 'Pasquale ha in tasca un indirizzo: Villa Rosa. Lui la Villa Rosa se la ricorda bene: signorine, musica, champagne...' },
    { who: 'SC', photo: true, text: 'Anche lei qui per il molare? Io ho un dolore che non le dico. Lo vuol vedere?' },
    { who: 'P', photo: true, text: 'Lo spettacolo? Eccome se lo voglio vedere! Quando cominciano le signorine?' },
    { who: 'SC', text: 'Le signorine? Qui c\'è solo il dentista.' },
    { who: 'P', text: 'Il dentista... Si chiama così, adesso? Che modernità! Champagne per tutti!' },
    { choice: [
      { t: 'Cameriere, champagne!', then: [{ who: 'P', text: 'Cameriere! Champagne per me e per il signore!' }, { who: 'SC', text: 'Ma quale cameriere. Quella è l\'infermiera.' }] },
      { t: 'E la musica dov\'è?', then: [{ who: 'P', text: 'E la musica? Senza musica che sexy bar è?' }, { who: 'SC', text: 'Quella che sente è il trapano.' }] },
      { t: 'Io sono un uomo di mondo.', then: [{ who: 'P', text: 'Non si preoccupi, io sono un uomo di mondo.' }, { who: 'SC', text: 'Si vede, si vede.' }] },
    ] },
    { who: 'N', text: 'COME SI GIOCA: clicca le «signorine» (sono le infermiere) per offrire da bere prima che rientrino. Non cliccare il dentista col trapano, e lascia stare i pazienti col dente fasciato.' },
  ],
  outro: [
    { who: 'N', text: 'Alla fine Pasquale si ritrova sulla poltrona: niente champagne, solo un\'otturazione.' },
    { who: 'P', text: 'Però l\'infermiera era carina... Domani torno per lo spettacolo!' },
    { who: 'G', text: 'Pasquale! La Villa Rosa ha chiuso vent\'anni fa! Basta divertimenti: ti ho trovato un lavoro da guardacaccia.' },
  ],
  failLines: () => [
    { who: 'N', text: 'Il dentista prende Pasquale sottobraccio: «Prego, si accomodi. Tocca a lei.»' },
    { who: 'P', text: 'No, il trapano no! Io volevo solo lo champagne!' },
  ],

  talkActors: () => ({
    P: { x: PX, sitY: SIT, fy: FLOOR, opts: { outfit: 'turtle' } }, G: { x: 156 },
  }),
  introView(G) {
    photoA = 1;
    const view = {
      bg: c => { c.drawImage(DEF._bg, 0, 0); DEF.drawDecor(c, VAC.K.t); },
      text: () => { if (photoA <= 0) DEF.text(null); },
      actors: { P: { x: 92, sitY: SIT, fy: FLOOR, opts: { outfit: 'turtle' } }, SC: { x: 165, sitY: SIT, fy: FLOOR, z: 1 } },
      drawFront: drawPhoto,
      update(dt) {
        const it = VAC.K.item;
        if (it && it.photo) return;
        if (photoA >= 1) { view.actors.P.x = PX; view.actors.SC.x = SCX; }
        photoA = Math.max(0, photoA - dt / 1.6);
      },
    };
    return view;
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

  drawDecor(c, t) {
    for (const [x, k] of DECOR) VAC.drawPerson(c, x, FLOOR, { ...look(k), sitY: SIT, t, talk: Math.sin(t * .7 + k * 2) > .96 });
  },
  init(L) { L.spawn = .6; L.spots = SPOTS.map(x => ({ x, st: 'empty', t: 0, win: 1, look: null })); },
  update(L, dt, p, api) {
    L.spawn -= dt;
    if (L.spawn <= 0) {
      L.spawn = 1.05 - p * .5;
      const free = L.spots.filter(s => s.st === 'empty');
      if (free.length) {
        const s = pick(free), r = Math.random();
        if (r < .55) { s.st = 'nurse'; s.look = NURSE(); s.win = s.t = 2 - p * .7; }
        else if (r < .8) { s.st = 'dentist'; s.look = DENTIST; s.win = s.t = 1.7; VAC.sfx.fill(); }
        else { s.st = 'swollen'; s.look = SWOLLEN(); s.win = s.t = 1.7; }
      }
    }
    for (const s of L.spots) {
      if (s.st === 'empty') continue;
      s.t -= dt;
      if (s.t > 0) continue;
      if (s.st === 'nurse') { s.st = 'gone'; s.t = .4; api.mistake('La «signorina» è sparita!', s.x, STAND - 56); }
      else if (s.st === 'gone' || s.st === 'served') { s.st = 'empty'; s.look = null; }
      else { s.st = 'gone'; s.t = .4; }
    }
  },
  act(L, a, api) {
    if (a.type !== 'offri_da_bere') return { ok: false, reason: 'Azione sconosciuta: ' + a.type };
    const s = L.spots[a.posto];
    if (!s) return { ok: false, reason: 'Posto inesistente.' };
    const y = STAND - (s.look ? s.look.h : 42);
    if (s.st === 'nurse') {
      api.hit(120, pick(['Champagne, signorina?', 'Che bella serata!', 'Un balletto?']), s.x, y - 6);
      api.note('Sono l\'infermiera!', s.x, y + 14);
      s.st = 'served'; s.t = .6; return { ok: true, esito: 'offerto' };
    }
    if (s.st === 'dentist') { s.st = 'gone'; s.t = .4; api.mistake('Prego, si accomodi!', s.x, y - 10); return { ok: true, esito: 'errore' }; }
    if (s.st === 'swollen') { s.st = 'gone'; s.t = .4; api.mistake(pick(['Ho un ascesso, altro che balletto!', 'Giù le mani, ho il dente!']), s.x, y - 10); return { ok: true, esito: 'errore' }; }
    return { ok: false, reason: 'Lì non c\'è nessuno.' };
  },
  pick(L, x, y) {
    for (let i = 0; i < L.spots.length; i++) {
      const s = L.spots[i];
      if (!['nurse', 'dentist', 'swollen'].includes(s.st)) continue;
      if (Math.abs(x - s.x) < 14 && y > STAND - s.look.h - 6 && y < STAND) return { type: 'offri_da_bere', posto: i };
    }
    return null;
  },
  observe(L) { return { posti: L.spots.map((s, i) => ({ posto: i, chi: WHO[s.st] || null, tempo: WHO[s.st] ? +s.t.toFixed(2) : null })) }; },
  hover(L, x, y) {
    const a = this.pick(L, x, y); if (!a) return null;
    const st = L.spots[a.posto].st;
    return st === 'nurse' ? 'Offri da bere alla «signorina»' : st === 'dentist' ? 'Guarda il dentista (meglio di no!)' : 'Guarda il paziente fasciato';
  },
  draw(L, c, api) {
    const t = api.t;
    this.drawDecor(c, t);
    if (!L) return;
    VAC.drawPerson(c, SCX, FLOOR, { ...VAC.LOOKS.SCARF, sitY: SIT, t });
    for (const s of L.spots) {
      if (s.st === 'empty' || !s.look) continue;
      const fading = s.st === 'gone' || s.st === 'served';
      if (fading) c.globalAlpha = clamp(s.t / .5, 0, 1);
      VAC.drawPerson(c, s.x, STAND, { ...s.look, t, happy: s.st === 'served' });
      c.globalAlpha = 1;
      const top = STAND - s.look.h;
      if (s.st === 'nurse') {
        VAC.ring(c, s.x, top + 6, 13, s.t / s.win, '#ff7ab0');
        const hy = top - 12 + Math.round(Math.sin(t * 6) * 2);           // what Pasquale sees: little hearts
        for (const [dx, sz] of [[-7, 1], [6, 1]]) { R(c, s.x + dx - 2, hy, 2, 2, '#ff5a9a'); R(c, s.x + dx + 1, hy, 2, 2, '#ff5a9a'); R(c, s.x + dx - 2, hy + 2, 5, 1, '#ff5a9a'); R(c, s.x + dx - 1, hy + 3, 3, 1, '#ff5a9a'); R(c, s.x + dx, hy + 4, 1, 1, '#ff5a9a'); }
      } else if (s.st === 'dentist' || s.st === 'swollen') {
        R(c, s.x - 22, top - 18, 44, 12, '#ffffff'); R(c, s.x - 2, top - 6, 4, 3, '#ffffff');
      }
    }
  },
  text(L) {
    VAC.tx('VILLA ROSA', 160, 15, 9, '#f2b8c8', { font: VAC.PX });
    VAC.strike(112, 15, 96, '#ffd84a');
    VAC.tx('STUDIO DENTISTICO', 160, 29, 8, '#ffd84a', { font: VAC.PX });
    VAC.tx('DOTT.', 156, 61, 7, '#5a3a22', { shadow: false });
    if (!L) return;
    for (const s of L.spots) {
      const top = s.look ? STAND - s.look.h : 0;
      if (s.st === 'dentist') VAC.tx('Il prossimo!', s.x, top - 12.5, 10, '#2a3a6a', { shadow: false });
      if (s.st === 'swollen') VAC.tx('Ahi, il dente!', s.x, top - 12.5, 10, '#7a1a40', { shadow: false });
    }
  },
};

VAC.startGame(DEF, { next: '../02-guardacaccia/index.html', nextLabel: 'Avanti: il guardacaccia', home: '../../index.html' });
})();
