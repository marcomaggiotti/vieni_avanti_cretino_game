/* Finale — back in front of the prison at night; total of the last score of each job. */
(function () {
"use strict";
const { R, circ, dither, SH } = VAC;
const PRISON_NIGHT = VAC.cache(320, SH, c => {
  ['#0e0a24', '#141034', '#1a1640', '#221c4c', '#2a2256'].forEach((col, i) => R(c, 0, i * 12, 320, 12, col));
  R(c, 0, 60, 320, 4, '#2a2256');
  for (let i = 0; i < 40; i++) R(c, (i * 73) % 320, (i * 37) % 56, 1, 1, i % 5 ? '#8a80c0' : '#ffffff');
  circ(c, 266, 22, 10, '#f4ecc8'); circ(c, 270, 19, 9, '#221c4c');
  R(c, 0, 52, 320, 102, '#5a5468');
  for (let y = 52; y < 154; y += 6) for (let x = ((y / 6) % 2) * 6; x < 320; x += 12) { R(c, x, y, 11, 5, '#6a6478'); R(c, x, y + 5, 12, 1, '#4a4458'); }
  R(c, 0, 48, 320, 5, '#7a748a'); for (let x = 0; x < 320; x += 10) R(c, x, 44, 6, 4, '#7a748a');
  R(c, 120, 70, 80, 84, '#2a2436'); R(c, 124, 74, 72, 80, '#140f20');
  for (let x = 128; x < 196; x += 8) R(c, x, 74, 2, 80, '#4a4458');
  R(c, 116, 62, 88, 10, '#7a748a');
  R(c, 0, 154, 320, SH - 154, '#3a3446'); dither(c, 0, 154, 320, SH - 154, '#443e52');
  R(c, 268, 80, 3, 74, '#22202a'); R(c, 262, 76, 15, 6, '#22202a'); R(c, 264, 82, 11, 4, '#ffe08a');
  c.fillStyle = 'rgba(255,224,138,.12)'; c.beginPath(); c.moveTo(264, 86); c.lineTo(276, 86); c.lineTo(300, 154); c.lineTo(240, 154); c.fill();
});

const JOBS = ['studio-dentistico', 'guardacaccia', 'cameriere-bar', 'garagista', 'ditta-elettronica'];
const total = JOBS.reduce((s, id) => s + (+VAC.load('vac-last-' + id, 0)), 0);
const played = JOBS.filter(id => VAC.load('vac-last-' + id) != null).length;
const rank = total >= 14000 ? 'Genio incompreso' : total >= 10000 ? 'Lavoratore modello (quasi)' : total >= 6500 ? 'Mezzo cretino' : 'Cretino patentato';
const view = { bg: PRISON_NIGHT, actors: { G: { x: 120 }, P: { x: 196, opts: { outfit: 'turtle' } } } };

VAC.startStory([
  { who: 'N', text: 'Qualche giorno dopo, davanti al carcere...' },
  { who: 'G', text: 'Pasquale... cinque lavori, cinque licenziamenti. Vieni avanti...' },
  { who: 'P', text: '...cretino! Lo so, Gaetano, lo so. Ma domani che lavoro mi trovi?' },
  { fn: () => VAC.run([{ choice: [{ t: 'Ricomincia dal prologo', href: '../prologo/index.html' }, { t: 'Torna al menu', href: '../index.html' }] }], {
    ...view, actors: { G: { x: 120 }, P: { x: 196, mood: 'happy', opts: { outfit: 'turtle' } } },
    overlay() {
      VAC.tx('FINE', 160, 20, 18, '#ffd84a', { font: VAC.PX, outline: '#7a1a1a' });
      VAC.tx(`${total.toLocaleString('it-IT')} punti`, 160, 40, 16, '#ffffff');
      VAC.tx(played < 5 ? `Lavori giocati: ${played} di 5` : `Titolo: ${rank}`, 160, 54, 11, '#c8a0ff');
    },
  }) },
], view);
})();
