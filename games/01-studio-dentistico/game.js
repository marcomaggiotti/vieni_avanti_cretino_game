/* Capitolo 1 — Lo studio dentistico (la Villa Rosa). A chase game.
 * Pasquale thinks the old "Villa Rosa" is still a sexy bar: he runs after the nurses (the «signorine»)
 * while the man with the scarf chases him asking "Lo vuole vedere?" about his molar. If he catches
 * Pasquale, a life is lost. Mechanic inspired by arcade chase games; room, characters and art are our own.
 * Rules change only through act(): {type:'vai', x, y} | {type:'muovi', dx, dy} | {type:'fermo'}.
 */
(function () {
"use strict";
const { R, circ, dither, rnd, pick, clamp, dist, SH } = VAC;

const GOAL = 8, MAX_NURSES = 3;
const P_SPEED = 72, N_SPEED = 34, N_FLEE = 44;
const AREA = { x0: 10, x1: 310, y0: 68, y1: 172 };
const DOOR = { x: 160, y: 68 };
const OCHRE = '#c89434', OCHRE_L = '#dcaa48', OCHRE_D = '#a87a24';
// obstacle footprints (where feet cannot go) and how to draw them, depth-sorted by their front edge
const OBST = [
  { x: 34, y: 86, w: 86, h: 20, kind: 'sofa' },
  { x: 200, y: 86, w: 86, h: 20, kind: 'sofa' },
  { x: 134, y: 120, w: 52, h: 14, kind: 'table' },
  { x: 2, y: 132, w: 18, h: 10, kind: 'lamp' },
  { x: 290, y: 148, w: 18, h: 12, kind: 'plant' },
];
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


const NURSE = () => ({ h: 42, top: '#f4f4f8', topD: '#d8d8e4', pants: '#f4f4f8', skirt: true, style: pick(['bun', 'long']), hair: pick(['#c8a060', '#5a3a20', '#1a1010', '#8a3a20']), nurseCap: true, skin: pick(['#f0c098', '#e8b088']) });

function blocked(x, y) {
  if (x < AREA.x0 || x > AREA.x1 || y < AREA.y0 || y > AREA.y1) return true;
  for (const o of OBST) if (x > o.x - 5 && x < o.x + o.w + 5 && y > o.y - 2 && y < o.y + o.h + 2) return true;
  return false;
}
function step(e, vx, vy, dt) {
  const ox = e.x, oy = e.y;
  if (!blocked(e.x + vx * dt, e.y)) e.x += vx * dt;
  if (!blocked(e.x, e.y + vy * dt)) e.y += vy * dt;
  return Math.hypot(e.x - ox, e.y - oy);
}
function freePoint() { for (let i = 0; i < 50; i++) { const x = rnd(AREA.x0 + 6, AREA.x1 - 6), y = rnd(AREA.y0 + 4, AREA.y1 - 4); if (!blocked(x, y)) return [x, y]; } return [160, 150]; }
function seek(e, tx, ty, speed, dt) {
  const d = dist(e.x, e.y, tx, ty); if (d < 1.5) return 0;
  const v = Math.min(speed, d / dt);
  return step(e, (tx - e.x) / d * v, (ty - e.y) / d * v, dt);
}

function drawSofa(c, o) {
  const x0 = o.x, w = o.w, top = o.y - 16;
  R(c, x0, top, w, 18, OCHRE); R(c, x0 + 2, top - 2, w - 4, 2, OCHRE_L);
  R(c, x0 + Math.round(w / 3), top + 2, 1, 14, OCHRE_D); R(c, x0 + Math.round(2 * w / 3), top + 2, 1, 14, OCHRE_D);
  R(c, x0, o.y + 2, w, 8, OCHRE_L); R(c, x0, o.y + 10, w, 9, OCHRE_D); R(c, x0, o.y + 10, w, 1, '#8a6018');
  for (const ax of [x0 - 8, x0 + w - 1]) { R(c, ax, top + 8, 9, 26, '#b8862c'); R(c, ax, top + 6, 9, 3, OCHRE_L); }
  R(c, x0 - 6, o.y + 19, 3, 3, '#4a2e12'); R(c, x0 + w - 3, o.y + 19, 3, 3, '#4a2e12');
}
function drawObstacle(c, o) {
  if (o.kind === 'sofa') return drawSofa(c, o);
  if (o.kind === 'table') {
    R(c, o.x, o.y + 2, 3, 12, '#9aa0aa'); R(c, o.x + o.w - 3, o.y + 2, 3, 12, '#9aa0aa');
    R(c, o.x - 2, o.y - 2, o.w + 4, 5, 'rgba(190,220,235,.85)'); R(c, o.x - 2, o.y + 3, o.w + 4, 1, '#7a8a98');
    R(c, o.x + 8, o.y - 4, 12, 3, '#d04040'); R(c, o.x + 22, o.y - 4, 12, 3, '#4060c0'); R(c, o.x + 24, o.y - 6, 10, 2, '#e8e0c0');
    return;
  }
  if (o.kind === 'lamp') {
    R(c, 6, 0, 2, 138, '#e4e8ee'); R(c, 8, 0, 1, 138, '#9aa0aa'); R(c, 11, 0, 2, 138, '#c8ccd4'); R(c, 13, 0, 1, 138, '#8a9098');
    for (const yy of [40, 86]) { R(c, 3, yy, 13, 4, 'rgba(255,255,255,.55)'); R(c, 3, yy + 4, 13, 1, 'rgba(120,130,140,.6)'); }
    R(c, 1, 136, 18, 4, '#b8bcc4'); R(c, 1, 140, 18, 2, '#7a808a');
    return;
  }
  // plant
  R(c, o.x + 3, o.y, 12, 12, '#a0522d'); R(c, o.x + 2, o.y, 14, 2, '#c06a3a');
  for (const [dx, dy, r] of [[9, -8, 6], [4, -14, 5], [14, -15, 5], [9, -20, 4]]) circ(c, o.x + dx, o.y + dy, r, '#3a7a34');
}

const DEF = {
  id: 'studio-dentistico', num: 1, kind: 'CAPITOLO', name: 'Lo studio dentistico', duration: 60, lives: 3, timeBonus: 10, timeoutFails: true,
  verb: 'Corri qui', doneLabel: 'Tutte prese!', patienceLabel: 'vite di Pasquale', retryLabel: 'Riprova il capitolo',
  ownPasquale: true, moveKeys: true, dragSteer: true, px: 160,
  actions: [
    { type: 'vai', x: '10..310', y: '68..172', descrizione: 'Pasquale corre verso il punto indicato.' },
    { type: 'muovi', dx: '-1|0|1', dy: '-1|0|1', descrizione: 'Pasquale corre in una direzione finché non cambi (come le frecce).' },
    { type: 'fermo', descrizione: 'Pasquale si ferma.' },
  ],

  intro: [
    { who: 'N', photo: true, text: 'Pasquale ha in tasca un indirizzo: Villa Rosa. Lui la Villa Rosa se la ricorda bene: signorine, musica, champagne...' },
    { who: 'SC', photo: true, text: 'Anche lei qui per il molare? Io ho un dolore che non le dico. Lo vuole vedere?' },
    { who: 'P', photo: true, text: 'No grazie, io sono venuto per lo spettacolo! Quando arrivano le signorine?' },
    { who: 'N', text: 'Dalla porta del dottore escono le infermiere. Per Pasquale sono le signorine del locale.' },
    { who: 'P', text: 'Eccole! Signorine, aspettatemi! Champagne per tutte!' },
    { who: 'SC', text: 'Aspetti! Lo vuole vedere o no?!' },
    { who: 'N', text: `COME SI GIOCA: clicca o tieni premuto dove vuoi che Pasquale corra (o usa le frecce). Prendi ${GOAL} infermiere prima che finisca il tempo. Se il signore con la sciarpa ti raggiunge, perdi una vita.` },
  ],
  outro: [
    { who: 'N', text: `${GOAL} infermiere dopo, Pasquale si ritrova seduto sulla poltrona del dentista.` },
    { who: 'SC', text: 'Allora, lo vuole vedere?' },
    { who: 'P', text: 'Va bene, va bene... me lo faccia vedere, questo molare!' },
    { who: 'G', text: 'Pasquale! La Villa Rosa ha chiuso vent\'anni fa! Basta divertimenti: ti ho trovato un lavoro da guardacaccia.' },
  ],
  failLines: G => [
    { who: 'N', text: G.time <= 0 ? 'Il tempo è finito: le «signorine» sono tornate tutte dal dottore.' : 'Il signore con la sciarpa finalmente lo blocca contro il muro.' },
    { who: 'SC', text: 'Ecco, guardi qui! Lo vede il molare? Lo vede?' },
    { who: 'P', text: 'Madonna santa... adesso mi fa male anche a me!' },
  ],

  talkActors: G => ({
    P: { x: G.L.p.x, fy: G.L.p.y, opts: { outfit: 'turtle' } },
    SC: { x: G.L.sc.x, fy: G.L.sc.y },
    G: { x: 160, fy: 76 },
  }),
  introView(G) {
    photoA = 1;
    const view = {
      bg: c => { c.drawImage(DEF._bg, 0, 0); for (const o of OBST) drawObstacle(c, o); },
      text: () => { if (photoA <= 0) DEF.text(null); },
      actors: { P: { x: 92, fy: 150, opts: { outfit: 'turtle' } }, SC: { x: 165, fy: 150 } },
      drawFront: drawPhoto,
      update(dt) {
        const it = VAC.K.item;
        if (it && it.photo) return;
        if (photoA >= 1) { view.actors.P.x = 140; view.actors.P.fy = 156; view.actors.SC.x = 212; view.actors.SC.fy = 156; }
        photoA = Math.max(0, photoA - dt / 1.6);
      },
    };
    return view;
  },

  bg(c) {
    // back wall with floral wallpaper
    R(c, 0, 0, 320, 60, '#e6e0c4');
    for (let y = 4, row = 0; y < 58; y += 12, row++) for (let x = (row % 2) * 8 + 2; x < 320; x += 16) {
      R(c, x - 1, y + 1, 2, 1, '#a8b08a'); R(c, x + 3, y + 1, 2, 1, '#a8b08a'); circ(c, x + 2, y, 2, '#d2c8a4'); R(c, x + 1, y - 1, 2, 2, '#bcb08a');
    }
    R(c, 0, 58, 320, 4, '#8a7a5a');
    // floor: brown carpet with a lighter rug
    R(c, 0, 62, 320, SH - 62, '#7a5a3e'); dither(c, 0, 62, 320, SH - 62, '#6e5036');
    R(c, 60, 112, 200, 56, '#8a3a34'); R(c, 64, 116, 192, 48, '#a04a3e'); dither(c, 64, 116, 192, 48, '#943f36');
    for (let x = 70; x < 252; x += 12) R(c, x, 138, 6, 2, '#c8a060');
    // sign, door, pictures
    R(c, 26, 6, 108, 30, '#5a1030'); R(c, 28, 8, 104, 26, '#7a1a40');
    R(c, 148, 18, 24, 44, '#5a3a22'); R(c, 150, 20, 20, 42, '#7a5232'); R(c, 152, 24, 16, 14, '#86603c'); R(c, 152, 42, 16, 18, '#86603c'); R(c, 166, 42, 2, 3, '#e0c060');
    R(c, 152, 10, 16, 6, '#e8e0c0');
    R(c, 196, 10, 40, 30, '#6a4a2a'); R(c, 199, 13, 34, 24, '#9ac0d8'); R(c, 199, 28, 34, 9, '#6a9a5a'); circ(c, 226, 19, 3, '#fff0a0');
    R(c, 250, 8, 30, 34, '#6a4a2a'); R(c, 253, 11, 24, 28, '#f4f0e8'); R(c, 258, 15, 14, 10, '#ffffff'); R(c, 258, 25, 4, 8, '#ffffff'); R(c, 268, 25, 4, 8, '#ffffff');
  },

  init(L) {
    L.p = { x: 160, y: 156, tx: null, ty: null, dx: 0, dy: 0, inv: 1.5, moving: false };
    L.sc = { x: 290, y: 80, say: 0, stuck: 0, detour: null };
    L.nurses = []; L.nextId = 1; L.caught = 0; L.spawn = .3;
  },
  update(L, dt, p, api) {
    const P = L.p;
    // Pasquale
    P.inv = Math.max(0, P.inv - dt);
    let moved = 0;
    if (P.tx != null) { moved = seek(P, P.tx, P.ty, P_SPEED, dt); if (dist(P.x, P.y, P.tx, P.ty) < 2 || moved < .01) P.tx = null; }
    else if (P.dx || P.dy) { const n = Math.hypot(P.dx, P.dy); moved = step(P, P.dx / n * P_SPEED, P.dy / n * P_SPEED, dt); }
    P.moving = moved > .05;

    // nurses: come out of the door, wander, run away when Pasquale is close
    const active = L.nurses.filter(n => n.st === 'walk').length;
    L.spawn -= dt;
    if (L.spawn <= 0 && active < MAX_NURSES && L.caught + active < GOAL) {
      L.nurses.push({ id: L.nextId++, x: DOOR.x, y: DOOR.y + 2, st: 'walk', look: NURSE(), tx: null, ty: null, retarget: 0 }); L.spawn = 1.4;
    }
    for (const n of L.nurses) {
      if (n.st === 'walk') {
        const dp = dist(n.x, n.y, P.x, P.y);
        n.retarget -= dt;
        if (dp < 40) {
          const k = 70 / Math.max(1, dp);
          n.tx = clamp(n.x + (n.x - P.x) * k, AREA.x0 + 4, AREA.x1 - 4); n.ty = clamp(n.y + (n.y - P.y) * k, AREA.y0 + 2, AREA.y1 - 2);
          if (seek(n, n.tx, n.ty, N_FLEE + p * 10, dt) < .05) { [n.tx, n.ty] = freePoint(); n.retarget = 1; }
        } else {
          if (n.tx == null || n.retarget <= 0 || dist(n.x, n.y, n.tx, n.ty) < 3) { [n.tx, n.ty] = freePoint(); n.retarget = rnd(1.5, 3); }
          if (seek(n, n.tx, n.ty, N_SPEED, dt) < .02) n.retarget = 0;
        }
        n.moving = true;
        if (dp < 13) {
          n.st = 'caught'; L.caught++;
          api.hit(150, pick(['Champagne, signorina?', 'Presa!', 'Un balletto?']), n.x, n.y - 46);
          api.note('Sono l\'infermiera!', n.x, n.y - 30);
        }
      } else if (n.st === 'caught') {
        n.moving = seek(n, DOOR.x, DOOR.y, 46, dt) > .05 || dist(n.x, n.y, DOOR.x, DOOR.y) > 3;
        if (dist(n.x, n.y, DOOR.x, DOOR.y) < 3) n.st = 'gone';
      }
    }
    L.nurses = L.nurses.filter(n => n.st !== 'gone');

    // the man with the scarf: always after Pasquale
    const SC = L.sc, speed = 26 + 20 * (L.caught / GOAL) + 10 * p;
    SC.say -= dt; if (SC.say <= -1.6) SC.say = 1.4;
    let m;
    if (SC.detour) { m = seek(SC, SC.detour[0], SC.detour[1], speed, dt); SC.detourT -= dt; if (SC.detourT <= 0 || dist(SC.x, SC.y, SC.detour[0], SC.detour[1]) < 3) SC.detour = null; }
    else m = seek(SC, P.x, P.y, speed, dt);
    SC.moving = m > .05;
    SC.stuck = m < speed * dt * .3 ? SC.stuck + dt : 0;
    if (SC.stuck > .35 && !SC.detour) { SC.detour = freePoint(); SC.detourT = .9; SC.stuck = 0; }
    if (P.inv <= 0 && dist(SC.x, SC.y, P.x, P.y) < 10) {
      P.inv = 2.2; SC.say = 1.4;
      api.mistake('Lo vuole vedere?!', P.x, P.y - 52);
      const far = [[20, 72], [300, 72], [20, 168], [300, 168]].sort((a, b) => dist(b[0], b[1], P.x, P.y) - dist(a[0], a[1], P.x, P.y))[0];
      SC.x = far[0]; SC.y = far[1]; SC.detour = null;
    }
  },
  isDone: L => L.caught >= GOAL,
  status: L => `INFERMIERE ${L.caught}/${GOAL}`,
  pasquale: L => ({ x: L.p.x, top: L.p.y - 44 }),

  act(L, a) {
    const P = L.p;
    if (a.type === 'vai') {
      if (typeof a.x !== 'number' || typeof a.y !== 'number') return { ok: false, reason: 'Servono x e y.' };
      P.tx = clamp(a.x, AREA.x0, AREA.x1); P.ty = clamp(a.y, AREA.y0, AREA.y1); P.dx = P.dy = 0; return { ok: true };
    }
    if (a.type === 'muovi') { P.dx = Math.sign(a.dx || 0); P.dy = Math.sign(a.dy || 0); P.tx = null; return { ok: true }; }
    if (a.type === 'fermo') { P.dx = P.dy = 0; P.tx = null; return { ok: true }; }
    return { ok: false, reason: 'Azione sconosciuta: ' + a.type };
  },
  pick(L, x, y) { return { type: 'vai', x: Math.round(x), y: Math.round(clamp(y + 18, AREA.y0, AREA.y1)) }; },
  observe(L) {
    const r = v => Math.round(v);
    return {
      pasquale: { x: r(L.p.x), y: r(L.p.y), invulnerabile: L.p.inv > 0 },
      sciarpa: { x: r(L.sc.x), y: r(L.sc.y), distanza: r(dist(L.sc.x, L.sc.y, L.p.x, L.p.y)) },
      infermiere: L.nurses.filter(n => n.st === 'walk').map(n => ({ id: n.id, x: r(n.x), y: r(n.y) })),
      prese: L.caught, obiettivo: GOAL,
      ostacoli: OBST.map(o => ({ x: o.x, y: o.y, w: o.w, h: o.h })),
      area: AREA,
    };
  },
  hover(L, x, y) {
    for (const n of L.nurses) if (n.st === 'walk' && Math.abs(x - n.x) < 9 && y > n.y - 44 && y < n.y) return 'Insegui la «signorina»';
    if (Math.abs(x - L.sc.x) < 9 && y > L.sc.y - 46 && y < L.sc.y) return 'Scappa dal signore con la sciarpa!';
    return 'Corri qui';
  },

  draw(L, c, api) {
    const t = api.t, live = VAC.K.mode !== 'talk';
    const items = OBST.map(o => ({ y: o.y + o.h, fn: () => drawObstacle(c, o) }));
    for (const n of L.nurses) items.push({ y: n.y, fn: () => {
      VAC.drawPerson(c, n.x, n.y, { ...n.look, t, walk: n.moving, happy: n.st === 'caught' });
      if (n.st === 'caught') { const hy = n.y - 52 + Math.round(Math.sin(t * 6) * 2); R(c, n.x - 3, hy, 2, 2, '#ff5a9a'); R(c, n.x, hy, 2, 2, '#ff5a9a'); R(c, n.x - 3, hy + 2, 5, 1, '#ff5a9a'); R(c, n.x - 2, hy + 3, 3, 1, '#ff5a9a'); }
    } });
    if (live) {
      items.push({ y: L.sc.y, fn: () => VAC.drawPerson(c, L.sc.x, L.sc.y, { ...VAC.LOOKS.SCARF, t, walk: L.sc.moving, talk: L.sc.say > 0 }) });
      items.push({ y: L.p.y, fn: () => { if (L.p.inv > 0 && Math.floor(t * 12) % 2) return; VAC.drawPasquale(c, L.p.x, L.p.y, { outfit: 'turtle', t, walk: L.p.moving, mood: api && L.p.inv > 1.2 ? 'sad' : null }); } });
    }
    items.sort((a, b) => a.y - b.y).forEach(i => i.fn());
    if (live && L.p.tx != null) { R(c, L.p.tx - 3, L.p.ty, 7, 1, 'rgba(255,216,74,.7)'); R(c, L.p.tx, L.p.ty - 3, 1, 7, 'rgba(255,216,74,.7)'); }
  },
  text(L) {
    VAC.tx('VILLA ROSA', 80, 14, 7, '#f2b8c8', { font: VAC.PX });
    VAC.strike(46, 14, 68, '#ffd84a');
    VAC.tx('STUDIO DENTISTICO', 80, 27, 6, '#ffd84a', { font: VAC.PX });
    VAC.tx('DOTT.', 160, 13, 6, '#5a3a22', { shadow: false });
    if (!L || VAC.K.mode === 'talk') return;
    const close = dist(L.sc.x, L.sc.y, L.p.x, L.p.y) < 44;
    if (L.sc.say > 0 || close) VAC.tx('Lo vuole vedere?', clamp(L.sc.x, 40, 280), L.sc.y - 52, 10, '#ff9ad8');
  },
};

VAC.startGame(DEF, { next: '../02-guardacaccia/index.html', nextLabel: 'Avanti: il guardacaccia', home: '../../index.html' });
})();
