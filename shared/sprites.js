/* Vieni avanti cretino — pixel sprites, drawn rect by rect into the 320x240 buffer.
 * (fx, fy) is the centre of the feet. With o.sitY the character sits: hips at sitY, shins down to fy.
 */
(function () {
"use strict";
const VAC = window.VAC;
const R = VAC.R;

const C = {
  skin: '#e8a878', skinD: '#c07a50', hair: '#2a1c18', eye: '#101018', mouth: '#7a2020', shoe: '#1e1410',
  // Pasquale, from the reference photo: grey jacket over a camel turtleneck
  jacket: '#6c707c', jacketD: '#50545e', camel: '#c8a070', camelD: '#a8804e', trousers: '#3a3c46',
  // older outfits
  suit: '#8a5a32', suitD: '#6a4020', shirt: '#efe6cc', tie: '#c03030', pants: '#4e3c2e',
  gSkin: '#f0c098', gHair: '#3a2418', gSuit: '#5c6f86', gSuitD: '#465670', gTie: '#2a4a9a', gPants: '#3a4658', lens: '#bfe2f5',
};
VAC.C = C;

/* Pasquale Baudaffi: balding with dark hair on the sides, clean-shaven, round belly. 20x44, hip row 30. */
function drawPasquale(c, fx, fy, o = {}) {
  const t = o.t || 0, sit = o.sitY != null;
  const bob = sit ? 0 : o.walk ? Math.round(Math.abs(Math.sin(t * 10))) : (Math.sin(t * 2) > .7 ? 1 : 0);
  const x = Math.round(fx - 10), y = Math.round(sit ? o.sitY - 30 : fy - 44 + bob);
  const r = (a, b2, w, h, col) => R(c, x + a, y + b2, w, h, col);
  const out = o.outfit || 'turtle';
  const su = out === 'tux' ? '#1c1c28' : out === 'suit' ? C.suit : C.jacket;
  const suD = out === 'tux' ? '#0c0c14' : out === 'suit' ? C.suitD : C.jacketD;
  const pa = out === 'tux' ? '#14141c' : out === 'suit' ? C.pants : C.trousers;

  // legs
  if (sit) {
    r(2, 30, 16, 5, pa); r(3, 35, 14, 1, 'rgba(0,0,0,.25)');
    R(c, x + 5, o.sitY + 5, 4, Math.max(1, fy - 2 - (o.sitY + 5)), pa); R(c, x + 11, o.sitY + 5, 4, Math.max(1, fy - 2 - (o.sitY + 5)), pa);
    R(c, x + 3, fy - 2, 6, 2, C.shoe); R(c, x + 11, fy - 2, 6, 2, C.shoe);
  } else {
    R(c, fx - 9, fy - 1, 18, 2, 'rgba(0,0,0,.35)');
    r(3, 42 - bob, 6, 2, C.shoe); r(11, 42 - bob, 6, 2, C.shoe);
    r(5, 30, 4, 12 - bob, pa); r(11, 30, 4, 12 - bob, pa); r(5, 30, 10, 4, pa);
  }
  // torso
  r(3, 17, 14, 14, su); r(2, 21, 16, 9, su); r(14, 17, 3, 13, suD); r(15, 21, 3, 9, suD);
  if (out === 'tux') { r(7, 17, 6, 9, '#ffffff'); r(8, 17, 4, 1, '#0c0c14'); r(7, 18, 2, 2, '#0c0c14'); r(11, 18, 2, 2, '#0c0c14'); r(9, 21, 2, 1, '#c8c8d0'); r(9, 24, 2, 1, '#c8c8d0'); }
  else if (out === 'suit') { r(8, 17, 4, 6, C.shirt); r(9, 18, 2, 8, C.tie); }
  else { r(6, 17, 8, 14, C.camel); r(5, 21, 10, 9, C.camel); r(12, 22, 2, 7, C.camelD); r(5, 17, 1, 5, C.jacketD); r(14, 17, 1, 5, C.jacketD); r(6, 29, 8, 1, C.camelD); }
  // arms
  r(1, 18, 3, 12, su);
  if (o.phone) { r(15, 11, 3, 9, suD); r(15, 8, 3, 3, C.skin); r(16, 4, 3, 10, '#202024'); r(16, 3, 2, 2, '#202024'); r(16, 13, 2, 2, '#202024'); r(1, 30, 3, 3, C.skin); }
  else if (o.arms) { r(0, 12, 3, 8, su); r(17, 12, 3, 8, suD); r(0, 9, 3, 3, C.skin); r(17, 9, 3, 3, C.skin); }
  else { r(16, 18, 3, 12, suD); r(1, 30, 3, 3, C.skin); r(16, 30, 3, 3, C.skin); }
  // neck / collar
  r(8, 15, 4, 2, C.skinD);
  if (out === 'turtle') { r(6, 14, 8, 4, C.camel); r(6, 17, 8, 1, C.camelD); }
  // head
  r(5, 3, 10, 12, C.skin); r(4, 5, 12, 8, C.skin); r(6, 2, 8, 1, C.skin); r(14, 6, 2, 7, C.skinD);
  r(4, 5, 1, 6, C.hair); r(15, 5, 1, 6, C.hair); r(5, 4, 1, 3, C.hair); r(14, 4, 1, 3, C.hair); r(5, 10, 1, 2, C.hair); r(14, 10, 1, 2, C.hair);
  r(3, 7, 1, 3, C.skin); r(16, 7, 1, 3, C.skinD);
  r(8, 3, 3, 1, '#f6c89c'); r(7, 2, 1, 1, '#5a4438'); r(11, 2, 1, 1, '#5a4438');
  if (o.mood === 'sad') { r(6, 6, 2, 1, C.hair); r(8, 5, 1, 1, C.hair); r(12, 6, 2, 1, C.hair); r(11, 5, 1, 1, C.hair); }
  else if (o.mood === 'happy') { r(6, 5, 3, 1, C.hair); r(11, 5, 3, 1, C.hair); }
  else { r(6, 6, 3, 1, C.hair); r(11, 6, 3, 1, C.hair); }
  const blink = Math.sin(t * 1.7) > .97;
  r(7, 7, 1, blink ? 1 : 2, C.eye); r(12, 7, 1, blink ? 1 : 2, C.eye);
  r(9, 8, 2, 3, C.skinD);
  r(7, 14, 6, 1, C.skinD);
  const open = o.talk && Math.floor(t * 9) % 2 === 0;
  if (o.mood === 'happy') { r(7, 12, 6, 1, C.mouth); r(6, 11, 1, 1, C.mouth); r(13, 11, 1, 1, C.mouth); }
  else if (o.mood === 'sad') { r(8, 12, 4, open ? 2 : 1, C.mouth); r(7, 13, 1, 1, C.mouth); r(12, 13, 1, 1, C.mouth); }
  else r(8, 12, 4, open ? 2 : 1, C.mouth);
}

/* Gaetano: taller, curly hair, glasses, grey suit. 20x48. */
function drawGaetano(c, fx, fy, o = {}) {
  const t = o.t || 0, bob = Math.sin(t * 2 + 1) > .7 ? 1 : 0;
  const x = Math.round(fx - 10), y = Math.round(fy - 48 + bob);
  const r = (a, b2, w, h, col) => R(c, x + a, y + b2, w, h, col);
  R(c, fx - 8, fy - 1, 16, 2, 'rgba(0,0,0,.35)');
  r(4, 46 - bob, 5, 2, C.shoe); r(11, 46 - bob, 5, 2, C.shoe);
  r(5, 32, 4, 14 - bob, C.gPants); r(11, 32, 4, 14 - bob, C.gPants);
  r(4, 17, 12, 16, C.gSuit); r(13, 17, 3, 16, C.gSuitD);
  r(8, 17, 4, 6, '#ffffff'); r(9, 18, 2, 9, C.gTie);
  if (o.mood === 'angry' && o.talk) { r(1, 10, 3, 9, C.gSuit); r(16, 10, 3, 9, C.gSuitD); r(1, 7, 3, 3, C.gSkin); r(16, 7, 3, 3, C.gSkin); }
  else { r(2, 18, 3, 13, C.gSuit); r(15, 18, 3, 13, C.gSuitD); r(2, 31, 3, 3, C.gSkin); r(15, 31, 3, 3, C.gSkin); }
  r(8, 15, 4, 2, C.skinD);
  r(5, 3, 10, 12, C.gSkin); r(13, 5, 2, 9, '#d8a47c');
  r(4, 1, 12, 4, C.gHair); r(5, 0, 3, 1, C.gHair); r(9, 0, 3, 1, C.gHair); r(13, 0, 2, 1, C.gHair);
  r(4, 5, 1, 4, C.gHair); r(15, 5, 1, 4, C.gHair); r(6, 4, 1, 1, C.gHair); r(10, 4, 1, 1, C.gHair);
  r(6, 7, 3, 2, C.lens); r(11, 7, 3, 2, C.lens); r(9, 7, 2, 1, C.eye); r(5, 7, 1, 1, C.eye); r(14, 7, 1, 1, C.eye);
  r(7, 8, 1, 1, C.eye); r(12, 8, 1, 1, C.eye);
  if (o.mood === 'angry') { r(6, 5, 2, 1, C.gHair); r(8, 6, 1, 1, C.gHair); r(12, 5, 2, 1, C.gHair); r(11, 6, 1, 1, C.gHair); }
  else { r(6, 6, 3, 1, C.gHair); r(11, 6, 3, 1, C.gHair); }
  r(9, 9, 2, 2, '#d8a47c'); r(7, 11, 6, 1, C.gHair);
  const open = o.talk && Math.floor(t * 9) % 2 === 0;
  r(8, 13, 4, open ? 2 : 1, C.mouth);
}

/* Generic people: 16 wide, o.h tall (hip row h-12). Options: style short|long|bun|cap|oldbald|grey|hat,
 * skirt, stripes, beard, mustache, scarf, tie, shirt, pain, happy, angry, hug, tool, glasses, sitY. */
function drawPerson(c, fx, fy, o = {}) {
  const h = o.h || 42, t = o.t || 0, sit = o.sitY != null, hip = h - 12;
  if (o.mood === 'angry') o = { ...o, angry: true };
  const bob = !sit && o.walk ? Math.round(Math.abs(Math.sin(t * 10 + (o.ph || 0)))) : 0;
  const shakeX = o.pain ? Math.round(Math.sin(t * 40)) : 0;
  const x = Math.round(fx - 8) + shakeX, y = Math.round(sit ? o.sitY - hip : fy - h + bob);
  const r = (a, b2, w, hh, col) => R(c, x + a, y + b2, w, hh, col);
  const skin = o.skin || '#e8b088', top = o.top || '#806040', topD = o.topD || '#604830', pants = o.pants || '#404858', tl = h - 27;
  const legCol = o.skirt ? skin : pants;
  if (sit) {
    r(2, hip, 12, 4, pants); r(3, hip + 4, 10, 1, 'rgba(0,0,0,.25)');
    R(c, x + 4, o.sitY + 4, 3, Math.max(1, fy - 2 - (o.sitY + 4)), legCol); R(c, x + 9, o.sitY + 4, 3, Math.max(1, fy - 2 - (o.sitY + 4)), legCol);
    R(c, x + 3, fy - 2, 4, 2, '#1e1410'); R(c, x + 9, fy - 2, 4, 2, '#1e1410');
  } else {
    R(c, fx - 7, fy - 1, 14, 2, 'rgba(0,0,0,.3)');
    r(4, hip, 3, 10 - bob, legCol); r(9, hip, 3, 10 - bob, legCol);
    r(3, h - 2 - bob, 4, 2, '#1e1410'); r(9, h - 2 - bob, 4, 2, '#1e1410');
    if (o.skirt) r(2, h - 14, 12, 6, pants);
  }
  r(3, 15, 10, tl, top); r(11, 15, 2, tl, topD);
  if (o.stripes) for (let k = 16; k < hip; k += 3) r(3, k, 10, 1, '#d8dce4');
  if (o.shirt) r(6, 15, 4, 5, o.shirt);
  if (o.tie) { r(7, 16, 2, 9, o.tie); r(7, 18, 1, 1, '#ffffff'); r(8, 20, 1, 1, '#ffffff'); r(7, 22, 1, 1, '#ffffff'); r(8, 24, 1, 1, '#ffffff'); }
  // arms
  r(1, 16, 2, tl - 2, top);
  if (o.pain) { r(13, 8, 2, 9, topD); r(12, 7, 2, 2, skin); }
  else if (o.hug) { r(1, 13, 2, 4, top); r(13, 13, 2, 4, topD); r(1, 11, 2, 2, skin); r(13, 11, 2, 2, skin); }
  else r(13, 16, 2, tl - 2, topD);
  if (!o.hug) r(1, 14 + tl - 2, 2, 2, skin);
  if (!o.pain && !o.hug) r(13, 14 + tl - 2, 2, 2, skin);
  if (o.scarf) {
    const sc = ['#3a4a3a', '#8a7a5a', '#2a2a2a'];
    for (let i = 0; i < 10; i++) r(3 + i, 13, 1, 3, sc[(i + 1) % 3]);
    for (let k = 0; k < 11; k++) { r(3, 16 + k, 3, 1, sc[k % 3]); r(10, 16 + k, 3, 1, sc[(k + 1) % 3]); }
  }
  // head
  r(6, 13, 4, 2, skin);
  r(4, 2, 8, 11, skin); r(10, 3, 2, 9, 'rgba(0,0,0,.12)');
  const hair = o.hair || '#3a2418';
  switch (o.style) {
    case 'long': r(3, 1, 10, 3, hair); r(3, 4, 2, 10, hair); r(11, 4, 2, 10, hair); break;
    case 'bun': r(4, 1, 8, 3, hair); r(6, -1, 4, 2, hair); r(4, 4, 1, 3, hair); r(11, 4, 1, 3, hair); break;
    case 'cap': r(3, 0, 10, 3, o.cap || '#26345e'); r(2, 3, 12, 1, '#10182e'); r(7, 1, 2, 1, '#ffd84a'); break;
    case 'oldbald': r(3, 4, 1, 4, hair); r(12, 4, 1, 4, hair); break;
    case 'hat': r(1, 2, 14, 1, o.hatCol || '#3a2e28'); r(4, -2, 8, 4, o.hatCol || '#3a2e28'); r(4, 1, 8, 1, '#1a1410'); r(4, 3, 1, 3, hair); r(11, 3, 1, 3, hair); break;
    case 'grey': r(4, 0, 8, 4, hair); r(3, 2, 1, 6, hair); r(12, 2, 1, 6, hair); r(5, -1, 6, 1, hair); break;
    default: r(4, 1, 8, 3, hair); r(4, 4, 1, 3, hair); r(11, 4, 1, 3, hair);
  }
  if (o.nurseCap) { r(4, -1, 8, 3, '#ffffff'); r(3, 1, 10, 1, '#e8e8f0'); r(7, -1, 2, 3, '#e02020'); r(6, 0, 4, 1, '#e02020'); }
  if (o.mirror) { r(4, 2, 8, 1, '#3a3a40'); r(6, 0, 4, 3, '#c8ccd4'); r(7, 1, 2, 1, '#ffffff'); }
  if (o.bandage) { r(3, 3, 1, 10, '#f4f4f4'); r(12, 3, 1, 10, '#f4f4f4'); r(4, 11, 8, 3, '#f4f4f4'); r(6, -1, 4, 2, '#f4f4f4'); r(5, -3, 1, 2, '#f4f4f4'); r(10, -3, 1, 2, '#f4f4f4'); }
  const brow = hair === '#e8e8e8' ? '#c8c8c8' : hair;
  if (o.pain || o.angry) { r(5, 5, 1, 1, brow); r(6, 4, 1, 1, brow); r(10, 5, 1, 1, brow); r(9, 4, 1, 1, brow); }
  else { r(5, 5, 2, 1, brow); r(9, 5, 2, 1, brow); }
  if (o.glasses) { r(5, 6, 2, 2, '#bfe2f5'); r(9, 6, 2, 2, '#bfe2f5'); r(7, 6, 2, 1, '#202020'); }
  if (o.pain) { r(6, 6, 1, 1, '#101018'); r(9, 6, 1, 1, '#101018'); r(12, 5, 2, 4, '#e07a6a'); }
  else { r(6, 6, 1, 1, '#101018'); r(9, 6, 1, 1, '#101018'); }
  r(7, 7, 2, 2, 'rgba(0,0,0,.15)');
  if (o.mustache) r(5, 9, 6, 1, o.mustache);
  const open = o.talk && Math.floor(t * 9) % 2 === 0;
  if (o.beard) { r(4, 8, 8, 5, '#ececec'); r(5, 13, 6, 7, '#ececec'); r(6, 20, 4, 4, '#ececec'); r(7, 24, 2, 2, '#ececec'); r(6, 10, 4, open ? 2 : 1, '#7a2020'); }
  else if (o.pain) { r(6, 10, 4, 2, '#5a1010'); r(7, 10, 2, 1, '#ffffff'); }
  else if (o.happy) { r(6, 10, 4, 1, '#7a2020'); r(5, 9, 1, 1, '#7a2020'); r(10, 9, 1, 1, '#7a2020'); }
  else if (o.angry) { r(6, 11, 4, 1, '#7a2020'); r(5, 12, 1, 1, '#7a2020'); r(10, 12, 1, 1, '#7a2020'); }
  else r(6, 10, 4, open ? 2 : 1, '#7a2020');
  if (o.pain) { r(13, 1, 1, 2, '#9ad8ff'); r(14, 3, 1, 1, '#9ad8ff'); }
  if (o.drill) {
    const hy = y + 14 + tl - 2, spin = Math.floor(t * 30) % 2;
    R(c, x + 13, hy - 9, 3, 9, '#9aa0aa'); R(c, x + 13, hy - 9, 1, 9, '#c8ccd4'); R(c, x + 14, hy - 13, 1, 4, spin ? '#ffffff' : '#9aa0aa');
    R(c, x + 15, hy, 1, 6, '#202020');
  }
  if (o.coat) r(3, hip, 10, 6, top);
  if (o.tool) { r(13, 14 + tl - 6, 1, 8, '#8a8a90'); r(12, 14 + tl - 7, 3, 2, '#b0b0b8'); }
}

/* looks */
VAC.LOOKS = {
  GUARD: { h: 44, top: '#2c3c6c', topD: '#1e2a50', pants: '#1e2a50', style: 'cap', hair: '#2a1c18' },
  OLDMAN: { h: 40, top: '#6a7080', topD: '#545a68', pants: '#6a7080', stripes: true, style: 'oldbald', hair: '#e8e8e8', beard: true, skin: '#e0b090', tool: true },
  // the man with the scarf, from the reference photo: grey hair, grey suit, light-blue shirt, red polka-dot tie, plaid scarf
  SCARF: { h: 44, top: '#5a6474', topD: '#464e5c', pants: '#3e4450', style: 'grey', hair: '#9a9a9e', shirt: '#a8c0e0', tie: '#b02030', scarf: true, skin: '#dca07a' },
};

VAC.drawPasquale = drawPasquale; VAC.drawGaetano = drawGaetano; VAC.drawPerson = drawPerson;

/* Actors that can speak in dialogue: name, text colour, height, hip row, draw function. */
VAC.ACTORS = {
  P: { name: 'Pasquale Baudaffi', color: '#ffd84a', h: 44, hip: 30, draw: drawPasquale },
  G: { name: 'Gaetano, il cugino', color: '#7fe0ff', h: 48, hip: 34, draw: drawGaetano },
  GU: { name: 'La guardia', color: '#ff9a5a', h: 44, hip: 32, draw: (c, x, y, o) => drawPerson(c, x, y, { ...VAC.LOOKS.GUARD, ...o }) },
  V: { name: 'Il vecchio detenuto', color: '#9af09a', h: 40, hip: 28, draw: (c, x, y, o) => drawPerson(c, x, y, { ...VAC.LOOKS.OLDMAN, ...o }) },
  SC: { name: 'Il signore con la sciarpa', color: '#ff9ad8', h: 44, hip: 32, draw: (c, x, y, o) => drawPerson(c, x, y, { ...VAC.LOOKS.SCARF, ...o }) },
};
})();
