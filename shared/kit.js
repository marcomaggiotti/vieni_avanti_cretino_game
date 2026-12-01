/* Vieni avanti cretino — shared kit.
 * Tools only: pixel drawing, crisp text, audio, dialogue runner and a small host that shows
 * a chapter (intro -> play -> outro). Each game keeps its own rules in its own folder and
 * changes its state only through def.act(L, action, api), so a player's clicks and an
 * agent's decisions go through the same door: window.VAC_GAME.act({...}).
 */
(function () {
"use strict";
const VAC = window.VAC = window.VAC || {};
const BW = 320, BH = 240, SH = 176;
const VT = '"VT323","Courier New",monospace';
const PX = '"Press Start 2P","Courier New",monospace';
const EMO = '"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
const rnd = (a, z) => a + Math.random() * (z - a);
const pick = a => a[Math.floor(Math.random() * a.length)];
const dist = (ax, ay, bx, by) => Math.hypot(ax - bx, ay - by);
const clamp = (v, a, z) => Math.max(a, Math.min(z, v));
Object.assign(VAC, { BW, BH, SH, VT, PX, EMO, rnd, pick, dist, clamp });

let cv, m, buf, b, S = 2;

/* ---------- storage (per viewer, optional) ---------- */
VAC.load = (k, d = null) => { try { const v = localStorage.getItem(k); return v == null ? d : v; } catch (e) { return d; } };
VAC.save = (k, v) => { try { localStorage.setItem(k, String(v)); } catch (e) {} };

/* ---------- audio ---------- */
let actx = null, muted = VAC.load('vac-muted') === '1';
function beep(f, d = .1, type = 'square', v = .05, slide = 0) {
  if (muted) return;
  try {
    if (!actx) actx = new (window.AudioContext || window.webkitAudioContext)();
    if (actx.state === 'suspended') actx.resume();
    const t = actx.currentTime, o = actx.createOscillator(), gn = actx.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, f + slide), t + d);
    gn.gain.setValueAtTime(v, t); gn.gain.exponentialRampToValueAtTime(.0001, t + d);
    o.connect(gn).connect(actx.destination); o.start(t); o.stop(t + d + .02);
  } catch (e) {}
}
const sfx = VAC.sfx = {
  hit: () => { beep(660, .07); setTimeout(() => beep(990, .08), 55); },
  bad: () => beep(180, .3, 'sawtooth', .06, -90),
  blip: () => beep(520, .04, 'square', .03),
  talk: () => beep(rnd(200, 320), .03, 'square', .02),
  win: () => [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => beep(f, .15), i * 110)),
  lose: () => [392, 330, 262, 196].forEach((f, i) => setTimeout(() => beep(f, .2, 'sawtooth'), i * 150)),
  fill: () => beep(rnd(200, 260), .04, 'triangle', .02),
};

/* ---------- pixel helpers (draw into the 320x240 buffer) ---------- */
const R = VAC.R = (c, x, y, w, h, col) => { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
VAC.circ = (c, cx, cy, r, col) => {
  c.fillStyle = col;
  for (let dy = -r; dy <= r; dy++) { const w = Math.round(Math.sqrt(r * r - dy * dy)); c.fillRect(Math.round(cx - w), Math.round(cy + dy), w * 2 + 1, 1); }
};
const dither = VAC.dither = (c, x, y, w, h, col) => { c.fillStyle = col; for (let j = 0; j < h; j++) for (let i = (j % 2); i < w; i += 2) c.fillRect(x + i, y + j, 1, 1); };
const em = VAC.em = (c, ch, x, y, size, flip = false) => {
  c.save(); c.translate(Math.round(x), Math.round(y)); if (flip) c.scale(-1, 1);
  c.font = `${size}px ${EMO}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(ch, 0, 0); c.restore();
};
VAC.ring = (c, x, y, r, frac, col) => {
  c.beginPath(); c.arc(x, y, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * clamp(frac, 0, 1));
  c.strokeStyle = col; c.lineWidth = 2; c.stroke();
};
const pbar = VAC.pbar = (c, x, y, w, h, frac, col) => { R(c, x, y, w, h, '#120c22'); R(c, x + 1, y + 1, Math.max(1, (w - 2) * clamp(frac, 0, 1)), h - 2, col); };
VAC.patCol = p => p > .5 ? '#5ee07a' : p > .25 ? '#ffd84a' : '#ff5a4a';
const HEART = ['.xx.xx.', 'xxxxxxx', 'xxxxxxx', '.xxxxx.', '..xxx..', '...x...'];
const heart = (c, x, y, col) => HEART.forEach((row, j) => [...row].forEach((ch, i) => { if (ch === 'x') R(c, x + i, y + j, 1, 1, col); }));
VAC.cache = (w, h, fn) => { const k = document.createElement('canvas'); k.width = w; k.height = h; fn(k.getContext('2d')); return k; };

/* ---------- crisp text (drawn on the full-size canvas, in buffer coordinates) ---------- */
const tx = VAC.tx = (s, x, y, size, col, o = {}) => {
  const font = o.font || VT;
  m.font = `${Math.round(size * S)}px ${font}`; m.textAlign = o.align || 'center'; m.textBaseline = o.base || 'middle';
  const X = x * S, Y = y * S, d = Math.max(1, Math.round(S * .5));
  if (o.shadow !== false) {
    m.fillStyle = o.outline || '#000';
    for (const [dx, dy] of [[-d, 0], [d, 0], [0, -d], [0, d], [d, d], [-d, -d], [d, -d], [-d, d]]) m.fillText(s, X + dx, Y + dy);
  }
  m.fillStyle = col; m.fillText(s, X, Y);
};
const wrap = VAC.wrap = (s, maxW, size, font = VT) => {
  m.font = `${Math.round(size * S)}px ${font}`;
  const lines = []; let cur = '';
  for (const w of s.split(' ')) { const t = cur ? cur + ' ' + w : w; if (m.measureText(t).width / S > maxW && cur) { lines.push(cur); cur = w; } else cur = t; }
  if (cur) lines.push(cur);
  return lines;
};
const textW = (s, size, font = VT) => { m.font = `${Math.round(size * S)}px ${font}`; return m.measureText(s).width / S; };
VAC.strike = (x, y, w, col) => { m.fillStyle = col; m.fillRect(x * S, y * S, w * S, Math.max(1, S)); };

/* ---------- shared runtime state ---------- */
const K = VAC.K = {
  mode: 'talk', t: 0, px: -99, py: -99,
  view: { actors: {} }, queue: [], item: null, itemT: 0,
  floaters: [], parts: [], shake: 0, game: null,
};
VAC.floater = (text, x, y, col = '#fff', size = 11) => K.floaters.push({ text, x, y, t: 0, col, size });
VAC.sparks = (x, y, ch = '✨', n = 4) => { for (let i = 0; i < n; i++) K.parts.push({ x, y, vx: rnd(-60, 60), vy: rnd(-110, -30), t: 0, ch, s: rnd(7, 11) }); };

/* ---------- dialogue runner ---------- */
// Items: {who, text, angry?} | {choice:[{t, then?, act?, href?}]} | {fn}
function run(items, view) {
  if (view) K.view = Object.assign({ actors: {} }, view);
  K.mode = 'talk'; K.queue = items.slice(); next();
}
function next() {
  const it = K.queue.shift();
  if (!it) { K.item = null; return; }
  if (it.fn) { K.item = null; it.fn(); return; }
  K.item = it; K.itemT = 0; if (it.who) sfx.talk();
}
function optionRows() { const it = K.item; return it && it.choice ? it.choice.map((o, i) => ({ o, y: 185 + i * 12 })) : []; }
function choose(o) {
  sfx.blip();
  if (o.href) { location.href = o.href; return; }
  if (o.then) K.queue = o.then.concat(K.queue);
  if (o.act) { K.item = null; o.act(); return; }
  next();
}
VAC.run = run;

/* ---------- game host ---------- */
const BARKS = ['Porca miseria!', 'Madonna santa!', 'Uè, uè, uè!', 'Mannaggia!', 'Ma che sto a fa\'?', 'Non è colpa mia!'];
function gameApi(G) {
  return {
    hit(pts, msg, x, y) {
      G.streak++; const mu = Math.min(3, 1 + Math.floor(G.streak / 5) * .5), v = Math.round(pts * mu);
      G.score += v; sfx.hit();
      VAC.floater(`+${v}${mu > 1 ? ' x' + mu : ''}`, x, y - 12, '#ffd84a', 12);
      if (msg) VAC.floater(msg, x, y, '#ffffff', 10);
      VAC.sparks(x, y); G.mood = 'happy'; G.moodT = .5;
      emit(G, 'hit', { points: v, message: msg || null });
    },
    mistake(msg, x, y) {
      G.streak = 0; G.patience--; K.shake = .3; sfx.bad();
      VAC.floater(msg, x, y, '#ff6a5a', 11); G.mood = 'sad'; G.moodT = 1.1; G.bark = { text: pick(BARKS), t: 1.3 };
      emit(G, 'mistake', { message: msg, patience: G.patience });
      if (G.patience <= 0) fail(G);
    },
    note: (msg, x, y) => VAC.floater(msg, x, y, '#ffffff', 10),
    get t() { return K.t; },
    get pointer() { return [K.px, K.py]; },
  };
}
function emit(G, ev, data) { (G.listeners[ev] || []).forEach(fn => { try { fn(data); } catch (e) {} }); }
function act(G, a) {
  if (K.mode !== 'play') return { ok: false, reason: 'Il gioco non è in corso.' };
  if (!a || !a.type) return { ok: false, reason: 'Azione senza tipo.' };
  const res = G.def.act(G.L, a, G.api) || { ok: true };
  emit(G, 'action', { action: a, result: res });
  return res;
}
function gameView(G, extra) {
  const def = G.def;
  return Object.assign({
    bg: c => { c.drawImage(def._bg, 0, 0); def.draw(G.L, c, G.api); },
    text: () => def.text && def.text(G.L),
    actors: def.talkActors ? def.talkActors(G) : { G: { x: def.gx != null ? def.gx : 22 }, P: { x: def.px, opts: def.pOpts } }, dim: true,
  }, extra || {});
}
function resetGame(G) {
  G.L = {}; G.def.init(G.L);
  G.patience = G.def.lives || 5; G.streak = 0; G.time = G.def.duration; G.mood = null; G.moodT = 0; G.bark = null;
  K.floaters = []; K.parts = [];
}
function play(G) { K.mode = 'play'; K.item = null; emit(G, 'start', {}); }
function fail(G) {
  K.mode = 'wait'; sfx.lose(); emit(G, 'fail', { score: G.score });
  const custom = G.def.failLines ? G.def.failLines(G) : null;
  const [gl, pl] = pick([
    ['Pasquale, ma è possibile?! LICENZIATO!', 'Porca miseria, Gaetano, dammi un\'altra possibilità!'],
    ['Mi fai fare brutta figura con tutti! LICENZIATO!', 'Non è colpa mia, è la sfortuna che mi perseguita!'],
    ['Ma tu lo fai apposta! LICENZIATO!', 'Uè, uè! Io ci metto tutto l\'impegno!'],
  ]);
  setTimeout(() => run([
    ...(custom || [{ who: 'G', text: gl, angry: true }, { who: 'P', text: pl }]),
    { choice: [{ t: G.def.retryLabel || 'Riprova il lavoro', act: () => { G.score = 0; resetGame(G); play(G); } }, { t: 'Torna al menu', href: G.links.home }] },
  ], gameView(G)), 600);
}
function done(G) {
  K.mode = 'wait'; sfx.win();
  const bonus = G.patience * 100 + (G.def.timeBonus ? Math.round(G.time) * G.def.timeBonus : 0); G.score += bonus;
  const best = +VAC.load('vac-best-' + G.def.id, 0);
  VAC.save('vac-last-' + G.def.id, G.score);
  if (G.score > best) VAC.save('vac-best-' + G.def.id, G.score);
  emit(G, 'done', { score: G.score, bonus });
  const opts = [];
  if (G.links.next) opts.push({ t: G.links.nextLabel || 'Prossimo lavoro', href: G.links.next });
  opts.push({ t: 'Rigioca questo lavoro', act: () => { G.score = 0; resetGame(G); run(G.def.intro.slice(-1).concat([{ fn: () => play(G) }]), gameView(G)); } });
  opts.push({ t: 'Torna al menu', href: G.links.home });
  setTimeout(() => run([
    { who: 'N', text: `${G.def.doneLabel || 'Turno finito!'} Bonus: ${G.patience} cuori x 100${G.def.timeBonus ? ` + ${Math.round(G.time)} secondi x ${G.def.timeBonus}` : ''} = +${bonus}. Totale: ${G.score.toLocaleString('it-IT')} punti${G.score > best ? ' (nuovo record!)' : ''}.` },
    ...G.def.outro,
    { choice: opts },
  ], gameView(G)), 400);
}

VAC.startGame = function (def, links) {
  setup();
  def._bg = VAC.cache(BW, SH, c => def.bg(c));
  const G = K.game = { def, links, L: null, score: 0, patience: 5, time: def.duration, streak: 0, mood: null, moodT: 0, bark: null, listeners: {} };
  G.api = gameApi(G);
  resetGame(G);
  window.VAC_GAME = {
    id: def.id,
    /** What an agent can see: the chapter, the clock and the game's own state. */
    observe: () => ({ capitolo: def.id, modo: K.mode, tempo: +G.time.toFixed(2), pazienza: G.patience, punti: G.score, serie: G.streak, stato: def.observe(G.L), azioni: def.actions }),
    /** The only way to change the game: the same call the mouse uses. */
    act: a => act(G, a),
    on: (ev, fn) => { (G.listeners[ev] = G.listeners[ev] || []).push(fn); },
    /** Skip the dialogue and start playing (handy for agents and tests). */
    start: () => { K.queue = []; play(G); },
  };
  const introView = def.introView ? def.introView(G) : gameView(G);
  run([...def.intro, { fn: () => { K.view = gameView(G, { dim: false }); play(G); } }], introView);
  requestAnimationFrame(frame);
};
VAC.startStory = function (items, view) { setup(); run(items, view); requestAnimationFrame(frame); };

/* ---------- setup & input ---------- */
let ready = false;
function setup() {
  if (ready) return; ready = true;
  cv = document.getElementById('cv'); m = cv.getContext('2d');
  buf = document.createElement('canvas'); buf.width = BW; buf.height = BH; b = buf.getContext('2d');
  window.addEventListener('resize', resize); resize();
  if (document.fonts) document.fonts.ready.then(resize);
  const mb = document.getElementById('mute');
  if (mb) {
    const lab = () => mb.textContent = muted ? 'SUONO: NO' : 'SUONO: SÌ'; lab();
    mb.addEventListener('click', () => { muted = !muted; lab(); VAC.save('vac-muted', muted ? '1' : '0'); });
  }
  const toBuf = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * BW, (e.clientY - r.top) / r.height * BH]; };
  cv.addEventListener('pointerdown', e => {
    e.preventDefault();
    const [x, y] = toBuf(e); K.px = x; K.py = y;
    const G = K.game;
    if (K.mode === 'play' && G) { if (y < SH) { const a = G.def.pick(G.L, x, y); if (a) act(G, a); } return; }
    if (K.mode !== 'talk' || !K.item) return;
    if (K.item.choice) { for (const r of optionRows()) if (y > r.y - 6 && y < r.y + 6) { choose(r.o); return; } return; }
    if (K.itemT > .2) next();
  });
  cv.addEventListener('pointermove', e => {
    const [x, y] = toBuf(e); K.px = x; K.py = y;
    const G = K.game;
    if (e.buttons && K.mode === 'play' && G && G.def.dragSteer && y < SH) { const a = G.def.pick(G.L, x, y); if (a) act(G, a); }
  });
  const up = () => { const G = K.game; if (K.mode === 'play' && G && G.def.release) { const a = G.def.release(G.L); if (a) act(G, a); } };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  cv.addEventListener('pointerleave', () => { up(); K.px = K.py = -99; });
  cv.addEventListener('contextmenu', e => e.preventDefault());
  const held = new Set();
  const KEYS = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0], w: [0, -1], s: [0, 1], a: [-1, 0], d: [1, 0] };
  const steer = () => {
    const G = K.game; if (K.mode !== 'play' || !G || !G.def.moveKeys) return;
    let dx = 0, dy = 0; for (const k of held) { dx += KEYS[k][0]; dy += KEYS[k][1]; }
    act(G, { type: 'muovi', dx: Math.sign(dx), dy: Math.sign(dy) });
  };
  window.addEventListener('keyup', e => { if (KEYS[e.key] && held.delete(e.key)) steer(); });
  window.addEventListener('keydown', e => {
    if (KEYS[e.key] && K.mode === 'play' && K.game && K.game.def.moveKeys) { e.preventDefault(); if (!held.has(e.key)) { held.add(e.key); steer(); } return; }
    if (K.mode !== 'talk' || !K.item) return;
    if (K.item.choice) { const n = parseInt(e.key, 10); if (n >= 1 && n <= K.item.choice.length) choose(K.item.choice[n - 1]); return; }
    if ((e.key === ' ' || e.key === 'Enter') && K.itemT > .2) { e.preventDefault(); next(); }
  });
}
function resize() {
  const st = document.getElementById('stage').getBoundingClientRect();
  let w = Math.min(st.width, st.height * 4 / 3, 1280);
  w = Math.max(240, Math.floor(w / 4) * 4);
  const h = w * 3 / 4, dpr = Math.min(window.devicePixelRatio || 1, 2);
  cv.style.width = w + 'px'; cv.style.height = h + 'px';
  cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
  S = cv.width / BW; m.imageSmoothingEnabled = false;
}

/* ---------- frame ---------- */
function actorTop(id, a) { const A = VAC.ACTORS[id]; return a.sitY != null ? a.sitY - A.hip : (a.fy != null ? a.fy : SH - 4) - A.h; }
function frame(now) {
  const dt = Math.min(.05, (now - (frame.last || now)) / 1000); frame.last = now; K.t += dt;
  const G = K.game, playing = K.mode === 'play' || K.mode === 'wait';
  if (K.mode === 'talk' && K.item) K.itemT += dt;
  if (K.mode === 'play') {
    G.time -= dt;
    G.def.update(G.L, dt, clamp(1 - G.time / G.def.duration, 0, 1), G.api);
    if (K.mode === 'play' && G.def.isDone && G.def.isDone(G.L)) done(G);
    else if (K.mode === 'play' && G.time <= 0) { G.time = 0; if (G.def.timeoutFails) { G.patience = 0; fail(G); } else done(G); }
  }
  if (G) { if (G.moodT > 0) { G.moodT -= dt; if (G.moodT <= 0) G.mood = null; } if (G.bark) { G.bark.t -= dt; if (G.bark.t <= 0) G.bark = null; } }
  if (K.view.update) K.view.update(dt);

  /* scene */
  b.clearRect(0, 0, BW, BH);
  const v = K.view, spk = K.mode === 'talk' && K.item && K.item.who;
  if (playing && G) {
    b.drawImage(G.def._bg, 0, 0); G.def.draw(G.L, b, G.api);
    const pose = G.def.pPose || {};
    if (!G.def.ownPasquale) VAC.ACTORS.P.draw(b, G.def.px, pose.fy != null ? pose.fy : SH - 4, { ...(G.def.pOpts || {}), sitY: pose.sitY, t: K.t, mood: G.mood, talk: !!G.bark, arms: G.mood === 'happy' && pose.sitY == null });
  } else {
    if (typeof v.bg === 'function') v.bg(b); else if (v.bg) b.drawImage(v.bg, 0, 0);
    if (v.dim) dither(b, 0, 0, BW, SH, 'rgba(10,6,24,.55)');
    if (v.drawBack) v.drawBack(b);
    const ids = Object.keys(v.actors || {}).sort((p, q) => (v.actors[p].z || 0) - (v.actors[q].z || 0));
    for (const id of ids) {
      const a = v.actors[id];
      VAC.ACTORS[id].draw(b, a.x, a.fy != null ? a.fy : SH - 4, { ...(a.opts || {}), sitY: a.sitY, t: K.t, talk: spk === id, mood: a.mood || (spk === id && K.item.angry ? 'angry' : null) });
    }
    if (v.drawFront) v.drawFront(b);
  }
  for (const q of K.parts) { q.t += dt; q.x += q.vx * dt; q.y += q.vy * dt; q.vy += 260 * dt; b.globalAlpha = clamp(1 - q.t / .8, 0, 1); em(b, q.ch, q.x, q.y, q.s); }
  b.globalAlpha = 1; K.parts = K.parts.filter(q => q.t < .8);

  /* panel */
  R(b, 0, SH, BW, BH - SH, '#1a1430'); R(b, 0, SH, BW, 2, '#5a3a8a'); R(b, 0, SH + 2, BW, 1, '#0b0814');
  if (playing && G) {
    for (let i = 0; i < (G.def.lives || 5); i++) heart(b, 8 + i * 9, 194, i < G.patience ? '#ff4a5a' : '#3a2a5a');
    pbar(b, 8, 206, 304, 5, G.time / G.def.duration, G.time < 5 ? '#ff4a3a' : '#ffd84a');
  }

  /* blit + text */
  m.save();
  if (K.shake > 0) { K.shake -= dt; m.translate(Math.round(rnd(-3, 3) * S * K.shake * 3), Math.round(rnd(-3, 3) * S * K.shake * 3)); }
  m.imageSmoothingEnabled = false;
  m.drawImage(buf, 0, 0, cv.width, cv.height);
  if (playing && G) { if (G.def.text) G.def.text(G.L); }
  else if (v.text) v.text();
  if (!playing && v.overlay) v.overlay();

  for (const f of K.floaters) { f.t += dt; m.globalAlpha = clamp(1.6 - f.t * 1.4, 0, 1); tx(f.text, clamp(f.x, 40, 280), f.y - f.t * 18, f.size, f.col); }
  m.globalAlpha = 1; K.floaters = K.floaters.filter(f => f.t < 1.15);

  if (playing && G && G.bark) { const w = textW(G.bark.text, 11); const pp = G.def.pasquale ? G.def.pasquale(G.L) : null;
    const by = pp ? pp.top - 6 : G.def.pPose && G.def.pPose.sitY != null ? G.def.pPose.sitY - 38 : SH - 56;
    tx(G.bark.text, clamp(pp ? pp.x : G.def.px, w / 2 + 4, BW - w / 2 - 4), Math.max(8, by), 11, '#ffd84a'); }

  if (K.mode === 'talk' && K.item && K.item.who && K.item.who !== 'N' && v.actors && v.actors[K.item.who]) {
    const a = v.actors[K.item.who], A = VAC.ACTORS[K.item.who];
    const lines = wrap(K.item.text, 190, 11);
    let w = 0; for (const l of lines) w = Math.max(w, textW(l, 11));
    const cx = clamp(a.x, w / 2 + 4, BW - w / 2 - 4), top = Math.max(lines.length * 10, actorTop(K.item.who, a) - 3);
    lines.forEach((l, i) => tx(l, cx, top - (lines.length - 1 - i) * 10, 11, A.color));
  }

  if (playing && G) {
    tx(`${G.def.kind || 'LAVORO'} ${G.def.num}/5 · ${G.def.name.toUpperCase()}`, 8, 185, 11, '#ffd84a', { align: 'left' });
    tx(`PUNTI ${G.score.toLocaleString('it-IT')}`, 312, 185, 11, '#ffffff', { align: 'right' });
    tx(G.def.patienceLabel || 'pazienza di Gaetano', 12 + (G.def.lives || 5) * 9, 197, 10, '#8a78b0', { align: 'left' });
    if (G.def.status && G.streak < 5) tx(G.def.status(G.L), 312, 197, 11, '#ff9ad8', { align: 'right' });
    if (G.streak >= 5) tx(`COMBO x${Math.min(3, 1 + Math.floor(G.streak / 5) * .5)}`, 312, 197, 11, '#ff9a3a', { align: 'right' });
    const hv = K.px > 0 && K.py < SH && K.mode === 'play' ? (G.def.hover(G.L, K.px, K.py) || G.def.verb) : G.def.verb;
    tx(hv, 160, 224, 12, '#c8a0ff');
  } else if (K.mode === 'talk' && K.item) {
    if (K.item.choice) {
      optionRows().forEach((r, i) => tx(`${i + 1}. ${r.o.t}`, 10, r.y, 12, (K.py > r.y - 6 && K.py < r.y + 6) ? '#ffffff' : '#c8a0ff', { align: 'left' }));
    } else if (K.item.who === 'N') {
      wrap(K.item.text, 300, 11).slice(0, 4).forEach((l, i) => tx(l, 10, 186 + i * 11, 11, '#f4ecff', { align: 'left' }));
      if (Math.floor(K.t * 2) % 2) tx('▼', 310, 232, 10, '#c8a0ff');
    } else {
      const A = VAC.ACTORS[K.item.who];
      tx(A ? A.name : '', 10, 186, 11, A ? A.color : '#fff', { align: 'left' });
      tx('clicca per continuare', 310, 232, 10, '#6a5a90', { align: 'right' });
    }
  }
  m.restore();
  requestAnimationFrame(frame);
}
})();
