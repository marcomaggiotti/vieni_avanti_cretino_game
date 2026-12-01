/* Lavoro 5 — La ditta elettronica. Action: {type:'premi', tasto}. */
(function () {
"use strict";
const { R, circ, dither, em, pick, dist, SH } = VAC;
const BTN = []; for (let r = 0; r < 3; r++) for (let q = 0; q < 3; q++) BTN.push([90 + q * 40, 72 + r * 38]);

const DEF = {
  id: 'ditta-elettronica', num: 5, name: 'La ditta elettronica', duration: 36, px: 286, verb: 'Premi il tasto',
  pOpts: { outfit: 'turtle' },
  actions: [{ type: 'premi', tasto: '0..8', descrizione: 'Premi il tasto indicato. Giusto se è verde, cortocircuito se è rosso.' }],
  intro: [
    { who: 'G', text: 'Ultima occasione, Pasquale. Una ditta modernissima, tutta computer e cervelloni elettronici. Il futuro!' },
    { choice: [
      { t: 'Il futuro? Non ho capito il presente!', then: [{ who: 'P', text: 'Il futuro? Gaetano, io ancora non ho capito il presente.' }, { who: 'G', text: 'Non serve capire. Basta premere i tasti giusti.' }] },
      { t: 'Il computer parla italiano?', then: [{ who: 'P', text: 'Ma il computer parla italiano? Perché io il pugliese lo parlo benissimo.' }, { who: 'G', text: 'Il computer parla solo con i tasti, Pasquale.' }] },
    ] },
    { who: 'N', text: 'COME SI GIOCA: premi i tasti verdi che si accendono prima che si spengano. I tasti rossi con il fulmine NON si toccano!' },
  ],
  outro: [
    { who: 'N', text: 'Dopo mezz\'ora con Pasquale, il cervellone elettronico stampa un solo messaggio: "PER FAVORE, SPEGNETEMI".' },
  ],
  bg(c) {
    R(c, 0, 0, 320, SH, '#1d2433'); dither(c, 0, 0, 320, SH, '#222a3b');
    R(c, 0, 150, 320, SH - 150, '#2a3244'); for (let x = 0; x < 320; x += 20) R(c, x, 150, 1, SH - 150, '#1d2433');
    for (let i = 0; i < 4; i++) { const x = 6 + i * 62; R(c, x, 4, 56, 40, '#c9ccd3'); R(c, x + 3, 7, 50, 24, '#7d8496'); R(c, x + 54, 4, 2, 40, '#a8acb6'); }
    R(c, 58, 50, 144, 120, '#2e3a55'); R(c, 61, 53, 138, 114, '#26314a'); R(c, 58, 166, 144, 4, '#1a2236');
  },
  init(L) { L.btns = BTN.map(([x, y]) => ({ x, y, st: 'off', t: 0, win: 1 })); L.spawn = .5; L.tilt = 0; },
  update(L, dt, p, api) {
    L.spawn -= dt; L.tilt = Math.max(0, L.tilt - dt);
    if (L.spawn <= 0) {
      L.spawn = .72 - p * .38;
      const free = L.btns.filter(bt => bt.st === 'off');
      if (free.length) { const bt = pick(free); if (Math.random() < .22 + p * .12) { bt.st = 'danger'; bt.win = bt.t = 1.6; } else { bt.st = 'on'; bt.win = bt.t = 1.35 - p * .55; } }
    }
    for (const bt of L.btns) { if (bt.st === 'off') continue; bt.t -= dt; if (bt.t <= 0) { if (bt.st === 'on') { L.tilt = .5; api.mistake('Il computer va in tilt!', bt.x, bt.y - 20); } bt.st = 'off'; } }
  },
  act(L, a, api) {
    if (a.type !== 'premi') return { ok: false, reason: 'Azione sconosciuta: ' + a.type };
    const bt = L.btns[a.tasto];
    if (!bt) return { ok: false, reason: 'Tasto inesistente.' };
    if (bt.st === 'on') { bt.st = 'off'; api.hit(80, null, bt.x, bt.y - 6); return { ok: true, esito: 'giusto' }; }
    if (bt.st === 'danger') { bt.st = 'off'; L.tilt = .7; VAC.sparks(bt.x, bt.y, '⚡', 6); api.mistake('CORTOCIRCUITO!', bt.x, bt.y - 20); return { ok: true, esito: 'cortocircuito' }; }
    return { ok: true, esito: 'spento' };
  },
  pick(L, x, y) { for (let i = 0; i < L.btns.length; i++) if (dist(x, y, L.btns[i].x, L.btns[i].y) < 16) return { type: 'premi', tasto: i }; return null; },
  observe(L) {
    const N = { off: 'spento', on: 'verde', danger: 'rosso' };
    return { tasti: L.btns.map((bt, i) => ({ tasto: i, stato: N[bt.st], tempo: bt.st === 'off' ? null : +bt.t.toFixed(2) })) };
  },
  hover(L, x, y) {
    const a = this.pick(L, x, y);
    if (a) { const st = L.btns[a.tasto].st; return st === 'on' ? 'Premi il tasto verde' : st === 'danger' ? 'NON premere il tasto rosso' : 'Guarda il tasto'; }
    return y < 44 ? 'Guarda il cervellone elettronico' : null;
  },
  draw(L, c, api) {
    const t = api.t;
    for (let i = 0; i < 4; i++) {
      const x = 6 + i * 62;
      for (const dx of [16, 40]) {
        circ(c, x + dx, 19, 9, '#2b2f3a'); circ(c, x + dx, 19, 2, '#c9ccd3');
        const a = t * (i % 2 ? 3 : -3);
        for (let k = 0; k < 3; k++) { const an = a + k * 2.094; R(c, x + dx + Math.round(Math.cos(an) * 5), 19 + Math.round(Math.sin(an) * 5), 2, 2, '#c9ccd3'); }
      }
      for (let k = 0; k < 8; k++) R(c, x + 5 + k * 6, 36, 3, 3, ((Math.floor(t * 6) + k + i) % 3 === 0) ? '#ffd84a' : ((k + i) % 2 ? '#ff4a3a' : '#5ee07a'));
    }
    for (const bt of L.btns) {
      circ(c, bt.x, bt.y + 2, 15, '#111725');
      circ(c, bt.x, bt.y, 14, bt.st === 'on' ? '#5ee07a' : bt.st === 'danger' ? '#ff4a3a' : '#4b5570');
      if (bt.st !== 'off') circ(c, bt.x - 4, bt.y - 5, 3, 'rgba(255,255,255,.6)');
      if (bt.st === 'on') VAC.ring(c, bt.x, bt.y, 17, bt.t / bt.win, '#ffffff');
      if (bt.st === 'danger') em(c, '⚡', bt.x, bt.y, 14);
    }
    em(c, '🤖', 232, 140, 22);
    if (L.tilt > 0) { c.fillStyle = `rgba(255,60,60,${L.tilt * .5})`; c.fillRect(0, 0, 320, SH); }
  },
  text(L) {
    VAC.tx('ELETTRONICA S.p.A.', 230, 60, 9, '#9fb0d9');
    if (!L) return;
    for (const bt of L.btns) if (bt.st === 'on') VAC.tx('PREMI', bt.x, bt.y, 9, '#0f2a18', { shadow: false });
    if (L.tilt > 0) VAC.tx('TILT', 130, 110, 24, '#ffd84a', { font: VAC.PX });
  },
};
VAC.startGame(DEF, { next: '../../finale/index.html', nextLabel: 'Vai al finale', home: '../../index.html' });
})();
