/* Prologo — the phone call from prison, amnesty day, the hole in the cell, then Gaetano. */
(function () {
"use strict";
const { R, circ, dither, SH } = VAC;

/* the prison toilet Pasquale calls his "camerino" */
const PHONE_BG = VAC.cache(320, SH, c => {
  R(c, 0, 0, 320, SH, '#a8bca0');
  for (let y = 0; y < 140; y += 8) R(c, 0, y, 320, 1, '#8aa086');
  for (let x = 0; x < 320; x += 8) R(c, x, 0, 1, 140, '#8aa086');
  dither(c, 20, 30, 30, 50, 'rgba(120,90,40,.35)'); dither(c, 250, 90, 40, 40, 'rgba(120,90,40,.3)'); dither(c, 100, 0, 60, 14, 'rgba(60,50,30,.3)');
  R(c, 0, 140, 320, SH - 140, '#6a7068'); for (let x = 0; x < 320; x += 12) R(c, x, 140, 1, SH - 140, '#585e56'); R(c, 0, 156, 320, 1, '#585e56');
  R(c, 52, 104, 24, 20, '#e8e8e0'); R(c, 54, 106, 20, 4, '#ffffff'); R(c, 44, 124, 40, 8, '#f0f0e8'); R(c, 48, 132, 32, 4, '#d8d8d0'); R(c, 54, 136, 20, 18, '#e0e0d8'); R(c, 46, 122, 36, 2, '#c8c8c0');
  R(c, 63, 92, 2, 12, '#8a8a90'); R(c, 56, 90, 16, 3, '#8a8a90');
  R(c, 160, 0, 1, 18, '#222'); circ(c, 160, 21, 3, '#fff2a0');
  R(c, 172, 70, 22, 34, '#6a6a72'); R(c, 174, 72, 18, 12, '#2a2a32'); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) R(c, 176 + i * 5, 88 + j * 4, 3, 2, '#c8c8d0');
  R(c, 168, 74, 4, 16, '#3a3a42');
  R(c, 222, 26, 68, 26, '#f4eed8'); R(c, 220, 25, 8, 3, 'rgba(255,255,255,.6)'); R(c, 284, 25, 8, 3, 'rgba(255,255,255,.6)');
  R(c, 92, 100, 8, 8, '#f4f4f0'); R(c, 95, 103, 2, 2, '#b0b0a8');
});

/* daytime prison exterior */
const PRISON_DAY = VAC.cache(320, SH, c => {
  ['#5aa0e8', '#68aaec', '#78b6ee', '#8ac2f0', '#9ecef2'].forEach((col, i) => R(c, 0, i * 12, 320, 12, col));
  R(c, 0, 60, 320, 4, '#9ecef2');
  circ(c, 40, 20, 9, '#fff4b0'); circ(c, 40, 20, 7, '#ffe680');
  for (const [cx, cy] of [[110, 14], [230, 24]]) { circ(c, cx, cy, 6, '#ffffff'); circ(c, cx + 8, cy - 2, 7, '#ffffff'); circ(c, cx + 16, cy, 5, '#ffffff'); }
  R(c, 0, 52, 320, 102, '#a49aa8');
  for (let y = 52; y < 154; y += 6) for (let x = ((y / 6) % 2) * 6; x < 320; x += 12) { R(c, x, y, 11, 5, '#b4aab8'); R(c, x, y + 5, 12, 1, '#8a8090'); }
  R(c, 0, 48, 320, 5, '#c4bac8'); for (let x = 0; x < 320; x += 10) R(c, x, 44, 6, 4, '#c4bac8');
  R(c, 120, 70, 80, 84, '#5a5060'); R(c, 124, 74, 72, 80, '#2a2430');
  for (let x = 126; x < 140; x += 6) R(c, x, 74, 2, 80, '#7a7088'); for (let x = 184; x < 196; x += 6) R(c, x, 74, 2, 80, '#7a7088');
  R(c, 116, 62, 88, 10, '#c4bac8');
  R(c, 0, 154, 320, SH - 154, '#9a9080'); dither(c, 0, 154, 320, SH - 154, '#a8a090');
  R(c, 86, 120, 18, 26, '#3a6a3a'); R(c, 84, 118, 22, 3, '#2a5a2a'); R(c, 88, 124, 14, 4, '#ffffff');
});

/* the cell with the hole */
const CELL_BG = VAC.cache(320, SH, c => {
  R(c, 0, 0, 320, SH, '#6a6470');
  for (let y = 0; y < 150; y += 10) for (let x = ((y / 10) % 2) * 10; x < 320; x += 20) { R(c, x, y, 19, 9, '#767080'); R(c, x, y + 9, 20, 1, '#524c58'); }
  R(c, 150, 20, 40, 26, '#9ecef2'); for (let x = 154; x < 190; x += 8) R(c, x, 20, 3, 26, '#2a2430'); R(c, 148, 18, 44, 2, '#3a3440'); R(c, 148, 46, 44, 2, '#3a3440');
  for (let k = 0; k < 4; k++) R(c, 240 + k * 4, 60, 1, 10, '#3a3440'); R(c, 238, 65, 16, 1, '#3a3440');
  for (let k = 0; k < 4; k++) R(c, 262 + k * 4, 60, 1, 10, '#3a3440');
  R(c, 0, 150, 320, SH - 150, '#4a4450'); dither(c, 0, 150, 320, SH - 150, '#544e5a');
  R(c, 0, 20, 60, 4, '#2a2430'); for (let x = 4; x < 60; x += 10) R(c, x, 24, 3, 130, '#2a2430');
  R(c, 240, 118, 76, 8, '#8a6a4a'); R(c, 242, 112, 72, 6, '#c8c0b0'); R(c, 244, 108, 16, 5, '#e8e0d0'); R(c, 242, 126, 3, 26, '#5a4a3a'); R(c, 311, 126, 3, 26, '#5a4a3a');
  for (let dy = 0; dy < 26; dy++) { const w = Math.round(Math.sqrt(1 - Math.pow((dy - 26) / 26, 2)) * 13); R(c, 196 - w, 126 + dy, w * 2, 1, '#0e0a12'); }
  for (const [rx, ry] of [[176, 148], [182, 146], [214, 148], [220, 147], [188, 150], [208, 150]]) R(c, rx, ry, 4, 3, '#8a8090');
  R(c, 100, 144, 10, 8, '#5a5a60'); R(c, 100, 142, 10, 2, '#7a7a80');
});

/* amnesty day: inmates walk out and hug their families */
function exitCrowd() {
  const looks = [
    { top: '#c84848', topD: '#a03030', pants: '#4a4a6a', skirt: true, style: 'long', hair: '#5a3a20' },
    { top: '#4a8a4a', topD: '#356a35', pants: '#3a3a4a', style: 'short', hair: '#2a1a10' },
    { top: '#d8a040', topD: '#b08030', pants: '#6a3a6a', skirt: true, style: 'bun', hair: '#8a8a8a', h: 38 },
    { top: '#4a6ac8', topD: '#3a52a0', pants: '#3a3a4a', style: 'short', hair: '#6a4a20', h: 32 },
    { top: '#8a5aa8', topD: '#6a4488', pants: '#4a4a5a', skirt: true, style: 'long', hair: '#1a1010' },
  ];
  const inm = { top: '#6a7080', topD: '#545a68', pants: '#6a7080', stripes: true, style: 'short' };
  const ex = [[26, 0], [46, 2], [244, 1], [266, 3], [294, 4]].map(([x, li]) => ({ x, tx: x, st: 'stand', look: looks[li], delay: 0 }));
  [[62, 0], [230, 1], [280, 2]].forEach(([tx2, k], i) => ex.push({ x: 160, tx: tx2, st: 'wait', delay: .6 + i * 1.6, look: { ...inm, hair: ['#2a1a10', '#5a3a20', '#8a8a8a'][k] }, ph: i }));
  return {
    update(dt) {
      for (const e of ex) {
        if (e.st === 'wait') { e.delay -= dt; if (e.delay <= 0) e.st = 'walk'; }
        else if (e.st === 'walk') { const d = e.tx - e.x; e.x += Math.sign(d) * Math.min(Math.abs(d), 34 * dt); if (Math.abs(d) < 1) e.st = 'hug'; }
      }
    },
    draw(c) {
      for (const e of ex) {
        if (e.st === 'wait') continue;
        VAC.drawPerson(c, e.x, SH - 4, { ...e.look, t: VAC.K.t, ph: e.ph, walk: e.st === 'walk', hug: e.st === 'hug' });
        if (e.st === 'hug') VAC.em(c, '❤️', e.x + (e.tx < 160 ? -10 : 10), SH - 52 + Math.round(Math.sin(VAC.K.t * 4) * 2), 9);
      }
    },
  };
}

const PROLOGUE = [
  { who: 'N', text: 'Finalmente libero, Pasquale Baudaffi esce di galera. Fuori, ad aspettarlo, c\'è il cugino Gaetano.' },
  { who: 'G', text: 'Pasquale! Cugino mio!' },
  { who: 'P', text: 'Gaetano! Che bello rivederti! Hai portato qualcosa da mangiare?' },
  { who: 'G', text: 'Ti ho trovato un lavoro onesto. Anzi, te ne ho trovati parecchi, perché tanto so come va a finire.' },
  { choice: [
    { t: 'Sono un uomo nuovo, Gaetano!', then: [{ who: 'P', text: 'Sono un uomo nuovo, Gaetano! Giuro sulla testa di mammà!' }, { who: 'G', text: 'Speriamo. Quello vecchio era un disastro.' }] },
    { t: 'Un lavoro? Sono appena uscito!', then: [{ who: 'P', text: 'Un lavoro? Ma sono appena uscito!' }, { who: 'G', text: 'Appunto. Così non ci rientri.' }] },
    { t: 'Quanto si guadagna?', then: [{ who: 'P', text: 'E quanto si guadagna?' }, { who: 'G', text: 'Prima lavori, poi parliamo di soldi.' }] },
  ] },
  { who: 'N', text: 'Cinque lavori. Per ognuno, la pazienza di Gaetano vale cinque cuori. Ogni errore ne brucia uno.' },
  { choice: [{ t: 'Al primo lavoro: lo studio dentistico', href: '../games/01-studio-dentistico/index.html' }, { t: 'Torna al menu', href: '../index.html' }] },
];
const CELL_SCENE = [
  { who: 'N', text: 'Intanto, in cella...' },
  { who: 'V', text: 'Scava, Pasquà, scava! Ancora un metro e siamo fuori!' },
  { who: 'GU', text: 'Baudaffi! Che state combinando voi due con quel buco?!' },
  { who: 'P', text: 'Guardie, io non c\'entro!' },
  { who: 'GU', text: 'Dicono tutti così.' },
  { who: 'P', text: 'No, no... non ci entro proprio, nel buco!' },
  { who: 'GU', text: 'Ma quale buco, Baudaffi! Sei libero: amnistia! Fuori!' },
  { who: 'V', text: 'E io?' },
  { who: 'GU', text: 'Tu scava. Scava.' },
  { fn: () => VAC.run(PROLOGUE, { bg: PRISON_DAY, actors: { G: { x: 120 }, P: { x: 196, opts: { outfit: 'tux' } } } }) },
];
const EXIT_SCENE = [
  { who: 'N', text: 'Il giorno dell\'amnistia. I detenuti escono uno dopo l\'altro e corrono ad abbracciare i loro familiari.' },
  { who: 'GU', text: 'Baudaffi Pasquale! Baudaffi Pasquale, fuori! Amnistia!' },
  { who: 'GU', text: 'Baudaffi?! ...Ma dov\'è finito quello?' },
  { fn: () => VAC.run(CELL_SCENE, { bg: CELL_BG, actors: { GU: { x: 34 }, P: { x: 150, opts: { outfit: 'tux' } }, V: { x: 226 } } }) },
];
const PHONE_CALL = [
  { who: 'N', text: 'In carcere. Il detenuto Pasquale Baudaffi si è messo lo smoking ed è al telefono, nel suo "camerino".' },
  { who: 'P', text: 'Come? Bo Derek e Marlon Brando non vengono più? Perché?' },
  { who: 'P', text: 'Bo Derek è andata nella giungla con Tarzan. E Marlon Brando?' },
  { who: 'P', text: 'È ingrassato così tanto che non entra più nel Jumbo Jet!' },
  { who: 'P', text: 'Non è carino! Lo dica al signor Brando, signora!' },
  { who: 'P', text: 'E il signor Travolta? Ogni sabato sera si ubriaca e poi gli viene la febbre! Lasci perdere.' },
  { who: 'P', text: 'Go to die kill!!!' },
  { who: 'P', text: 'Andate a morire ammazzati!' },
  { who: 'P', text: 'Abbiamo speso 87 milioni per allestire quei camerini hollywoodiani...' },
  { who: 'P', text: '...e mi hanno rinchiuso in questo cesso disgustoso che sembra un bagno!' },
  { who: 'P', text: 'Per fortuna c\'è Luciano Salce! Vedrete. Ha capito le mie origini, la mia cultura...' },
  { who: 'P', text: '...la mia intelligenza!' },
  { fn: () => { const crowd = exitCrowd(); VAC.run(EXIT_SCENE, { bg: PRISON_DAY, actors: { GU: { x: 108 } }, update: crowd.update, drawBack: crowd.draw }); } },
];

VAC.startStory(PHONE_CALL, {
  bg: PHONE_BG,
  actors: { P: { x: 150, opts: { outfit: 'tux', phone: true } } },
  drawFront(c) {   // the phone cord, from the receiver to the wall phone
    const x0 = 158, y0 = SH - 4 - 44 + 15, x1 = 169, y1 = 88;
    for (let k = 0; k <= 24; k++) { const f = k / 24; R(c, x0 + (x1 - x0) * f, y0 + (y1 - y0) * f + Math.sin(f * Math.PI) * 10 + (k % 2), 1, 1, '#202024'); }
  },
  text() { VAC.tx('★ CAMERINO ★', 256, 34, 10, '#7a1a40', { shadow: false }); VAC.tx('P. Baudaffi', 256, 44, 9, '#3a3a6a', { shadow: false }); },
});
})();
