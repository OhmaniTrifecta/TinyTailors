/* Tiny Tailors — drawing helpers, palettes and fabric patterns.
   Everything is drawn as SVG strings so every outfit fits every critter. */
window.TT = window.TT || {};
(function (TT) {
  const OL = '#5b3f58';          // soft plum outline used on everything
  const INK = '#3a2640';         // eyes / darkest details
  TT.OL = OL; TT.INK = INK;

  /* ---------- colour maths ---------- */
  function hex2rgb(h) {
    h = h.replace('#', '');
    if (h.length === 3) h = h.split('').map(c => c + c).join('');
    return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16));
  }
  function rgb2hex(r) {
    return '#' + r.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
  }
  function mix(a, b, t) {
    const A = hex2rgb(a), B = hex2rgb(b);
    return rgb2hex(A.map((v, i) => v + (B[i] - v) * t));
  }
  const shade = (c, t) => mix(c, '#3a2440', t);
  const tint = (c, t) => mix(c, '#ffffff', t);
  TT.mix = mix; TT.shade = shade; TT.tint = tint;

  /* colour pack handed to every item's draw function */
  /* trim: optional second colour picked by the player (collars, cuffs, bands, pattern accents) */
  TT.pack = function (base, fill, trim) {
    if (trim) {
      return { base, fill: fill || base, trim, dark: trim, darker: shade(trim, 0.3), light: tint(trim, 0.3), lighter: tint(trim, 0.58) };
    }
    return {
      base, fill: fill || base, trim: null,
      dark: shade(base, 0.22), darker: shade(base, 0.45),
      light: tint(base, 0.45), lighter: tint(base, 0.72)
    };
  };

  /* ---------- SVG primitives ----------
     Two looks share every drawing: the classic flat cartoon (thick plum outlines), and the "2.5D look"
     (a setting): one light above and a little to the left, so each filled shape gets a soft shaded
     gradient, a bright edge facing the light and a thin dark edge opposite, and tubes (arms, legs,
     sleeves) are shaded like cylinders. Shapes, sizes and positions are the same in both looks. */
  const LOOK = TT.LOOK = { on: false };
  const st = (sw) => sw ? ` stroke="${OL}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round"` : '';
  // gradients live once in a tiny always-present SVG, so every picture on the page can use them
  const DEFS = new Map();
  let sprite = null;
  function def(id, markup) {
    if (sprite && !sprite.isConnected) { const all = [...DEFS.values()].join(''); sprite = null; mount(); sprite.innerHTML = all; }
    if (DEFS.has(id)) return;
    DEFS.set(id, markup);
    mount();
    sprite.insertAdjacentHTML('beforeend', markup);
  }
  function mount() {
    if (!sprite) {
      const host = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      host.setAttribute('aria-hidden', 'true'); host.setAttribute('width', '0'); host.setAttribute('height', '0');
      host.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden;pointer-events:none';
      sprite = document.createElementNS('http://www.w3.org/2000/svg', 'defs'); host.appendChild(sprite);
      (document.body || document.documentElement).appendChild(host);
    }
  }
  const hex6 = f => { if (typeof f !== 'string' || f[0] !== '#') return null; let h = f.slice(1).toLowerCase(); if (h.length === 3) h = h.split('').map(c => c + c).join(''); return /^[0-9a-f]{6}$/.test(h) ? h : null; };
  const stops = list => list.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}"${a < 1 ? ` stop-opacity="${a}"` : ''}/>`).join('');
  function qFill(h) {
    const c = '#' + h;
    def('q' + h, `<radialGradient id="q${h}" cx=".42" cy=".38" r=".74" fx=".3" fy=".24">${stops([[0, tint(c, 0.42)], [0.5, c], [1, shade(c, 0.24)]])}</radialGradient>`);
    def('qe' + h, `<linearGradient id="qe${h}" x1="0" y1="0" x2="1" y2="1">${stops([[0, tint(c, 0.75)], [0.42, shade(c, 0.3)], [1, shade(c, 0.62)]])}</linearGradient>`);
  }
  function qShared() {
    def('qshade', `<radialGradient id="qshade" cx=".42" cy=".38" r=".74" fx=".3" fy=".24">${stops([[0, '#ffffff', 0.4], [0.5, '#ffffff', 0], [1, '#3a2440', 0.26]])}</radialGradient>`);
    def('qedge', `<linearGradient id="qedge" x1="0" y1="0" x2="1" y2="1">${stops([[0, '#ffffff', 0.8], [0.42, '#5b3f58', 0.55], [1, '#3a2440', 0.8]])}</linearGradient>`);
    def('qsoft', `<radialGradient id="qsoft">${stops([[0, '#3a2440', 0.3], [0.55, '#3a2440', 0.14], [1, '#3a2440', 0]])}</radialGradient>`);
  }
  const noId = x => String(x).replace(/\bid="[^"]*"/g, '');
  function shape(tag, attrs, fill, sw, x) {
    if (!LOOK.on) return `<${tag} ${attrs} fill="${fill}"${st(sw)} ${x}/>`;
    const h = hex6(fill), lw = (sw * 0.6).toFixed(2), cap = ' stroke-linejoin="round" stroke-linecap="round"';
    if (h) { qFill(h); return `<${tag} ${attrs} fill="url(#q${h})"${sw ? ` stroke="url(#qe${h})" stroke-width="${lw}"${cap}` : ''} ${x}/>`; }
    if (/^url\(/.test(fill)) { // fabric patterns: keep the pattern, lay the same light and shade over it
      qShared();
      return `<${tag} ${attrs} fill="${fill}"${sw ? ` stroke="url(#qedge)" stroke-width="${lw}"${cap}` : ''} ${x}/><${tag} ${attrs} fill="url(#qshade)" pointer-events="none" ${noId(x)}/>`;
    }
    return `<${tag} ${attrs} fill="${fill}"${sw ? ` stroke="${OL}" stroke-width="${(sw * 0.6).toFixed(2)}" stroke-opacity=".85"${cap}` : ''} ${x}/>`;
  }
  TT.P = (d, fill, sw = 4, x = '') => shape('path', `d="${d}"`, fill, sw, x);
  TT.C = (cx, cy, r, fill, sw = 4, x = '') => shape('circle', `cx="${cx}" cy="${cy}" r="${r}"`, fill, sw, x);
  TT.E = (cx, cy, rx, ry, fill, sw = 4, x = '') => shape('ellipse', `cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}"`, fill, sw, x);
  TT.R = (x, y, w, h, rx, fill, sw = 4, ex = '') => shape('rect', `x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}"`, fill, sw, ex);
  /* a plain stroked line / curve with no fill (thinner and softer in the 2.5D look) */
  TT.S = (d, color = OL, w = 4, x = '') => (LOOK.on && color === OL)
    ? `<path d="${d}" fill="none" stroke="${OL}" stroke-opacity=".85" stroke-width="${(w * 0.62).toFixed(2)}" stroke-linecap="round" stroke-linejoin="round" ${x}/>`
    : `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${x}/>`;
  /* an outlined "tube": thick coloured stroke with a plum outline (arms, legs, tails, sleeves).
     In the 2.5D look it is shaded like a cylinder: a bright line toward the light, a shaded far side. */
  const line = (d, col, w, x, more = '') => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${more} ${x}/>`;
  TT.TUBE = (d, w, fill, x = '') => {
    if (!LOOK.on) return line(d, OL, w + 8, x) + line(d, fill, w, x);
    const h = hex6(fill), c = h ? '#' + h : null;
    return line(d, c ? shade(c, 0.5) : '#6b4a68', w + 2.6, x) + line(d, fill, w, x) +
      `<g transform="translate(${(w * 0.2).toFixed(1)} ${(w * 0.24).toFixed(1)})" pointer-events="none">${line(d, c ? shade(c, 0.3) : '#3a2440', (w * 0.34).toFixed(1), noId(x), `stroke-opacity="${c ? 0.55 : 0.22}"`)}</g>` +
      `<g transform="translate(${(-w * 0.2).toFixed(1)} ${(-w * 0.24).toFixed(1)})" pointer-events="none">${line(d, c ? tint(c, 0.62) : '#ffffff', (w * 0.26).toFixed(1), noId(x), `stroke-opacity="${c ? 0.85 : 0.4}"`)}</g>`;
  };
  /* soft shadows for the 2.5D look (a ground shadow and the head's shadow on the body) */
  TT.softShadow = (cx, cy, rx, ry) => { qShared(); return `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="url(#qsoft)" pointer-events="none"/>`; };
  /* a stand-alone copy of an SVG (for saving a photo): adds the 2.5D gradients it uses */
  TT.withLookDefs = svg => {
    const ids = [...new Set((svg.match(/url\(#(q[a-z]*[0-9a-f]*)\)/g) || []).map(m => m.slice(5, -1)))].filter(id => DEFS.has(id));
    return ids.length ? svg.replace(/<svg([^>]*)>/, m => `${m}<defs>${ids.map(id => DEFS.get(id)).join('')}</defs>`) : svg;
  };
  TT.G = (inner, x = '') => `<g ${x}>${inner}</g>`;
  /* draw a left-side shape and its mirror on the right (canvas is 400 wide) */
  TT.SYM = (left) => left + `<g transform="matrix(-1 0 0 1 400 0)">${left}</g>`;
  TT.rot = (a, cx, cy) => `transform="rotate(${a} ${cx} ${cy})"`;

  TT.star = function (cx, cy, r, fill, sw = 3, inner = 0.48, pts = 5, x = '') {
    cx = +cx; cy = +cy; r = +r;
    let d = '';
    for (let i = 0; i < pts * 2; i++) {
      const rr = i % 2 ? r * inner : r;
      const a = -Math.PI / 2 + i * Math.PI / pts;
      d += (i ? 'L' : 'M') + (cx + rr * Math.cos(a)).toFixed(1) + ',' + (cy + rr * Math.sin(a)).toFixed(1);
    }
    return TT.P(d + 'Z', fill, sw, x);
  };
  TT.heart = function (cx, cy, s, fill, sw = 3, x = '') {
    cx = +cx; cy = +cy; s = +s;
    const d = `M${cx},${cy + s * 0.9} C${cx - s * 1.4},${cy + s * 0.1} ${cx - s * 0.9},${cy - s * 0.9} ${cx},${cy - s * 0.3} C${cx + s * 0.9},${cy - s * 0.9} ${cx + s * 1.4},${cy + s * 0.1} ${cx},${cy + s * 0.9}Z`;
    return TT.P(d, fill, sw, x);
  };
  TT.flower = function (cx, cy, r, petal, center = '#ffd966', sw = 2.5) {
    cx = +cx; cy = +cy; r = +r;
    let s = '';
    for (let i = 0; i < 5; i++) {
      const a = -Math.PI / 2 + i * 2 * Math.PI / 5;
      s += TT.C((cx + r * 0.62 * Math.cos(a)).toFixed(1), (cy + r * 0.62 * Math.sin(a)).toFixed(1), (r * 0.5).toFixed(1), petal, sw);
    }
    return s + TT.C(cx, cy, (r * 0.36).toFixed(1), center, sw);
  };
  /* small seeded random so scenes/effects look the same every render */
  TT.rng = function (seed) {
    let s = seed >>> 0 || 1;
    return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
  };

  /* ---------- kind words only ----------
     Names (critters, the shop, fabrics, photo booth words) can't contain rude words.
     Whole words are checked, plus a letters-only check for the worst ones so "f.u.c.k" or "s h i t" don't sneak through. */
  const RUDE = /\b(fuck\w*|f+u+c+k+|shit\w*|bitch\w*|porn\w*|sex\w*|nazi\w*|dick\w*|cock(?!atiel)\w*|puss(y|ies)|cunt\w*|whore\w*|slut\w*|bastard\w*|ass|asses|asshole\w*|arse\w*|penis\w*|vagina\w*|boobs?|tits?|nigg\w*|fag\w*|retard\w*|damn\w*|hell|crap\w*|piss\w*|wtf|stfu)\b/gi;
  const RUDE_SQUASHED = /(fuck|shit|bitch|porn|cunt|nigg|whore|slut|pussy|penis|vagina|asshole|retard|nazi)/;
  const squash = t => String(t || '').toLowerCase().replace(/[0@]/g, 'o').replace(/[1!|]/g, 'i').replace(/3/g, 'e').replace(/[4]/g, 'a').replace(/[5$]/g, 's').replace(/[^a-z]/g, '');
  TT.isRude = t => { RUDE.lastIndex = 0; return RUDE.test(String(t || '')) || RUDE_SQUASHED.test(squash(t)); };
  /* removes rude words; if something rude is still hidden in it, the whole name goes */
  TT.cleanName = function (t, fallback = '') {
    let s = String(t || '').replace(RUDE, '').replace(/\s{2,}/g, ' ').trim();
    if (RUDE_SQUASHED.test(squash(s))) s = '';
    return s || fallback;
  };

  /* ---------- palettes ---------- */
  TT.COLORS = [
    { id: 'bubblegum', name: 'Bubblegum', hex: '#ff9ec0' },
    { id: 'strawberry', name: 'Strawberry', hex: '#ff6f86' },
    { id: 'peach', name: 'Peach', hex: '#ffb38a' },
    { id: 'butter', name: 'Butter', hex: '#ffe17a' },
    { id: 'mint', name: 'Mint', hex: '#9ee6c0' },
    { id: 'matcha', name: 'Matcha', hex: '#b8d98a' },
    { id: 'teal', name: 'Lagoon', hex: '#6fd3cf' },
    { id: 'sky', name: 'Sky', hex: '#9cd3ff' },
    { id: 'denim', name: 'Denim', hex: '#7c9fe0' },
    { id: 'periwinkle', name: 'Periwinkle', hex: '#aab0ff' },
    { id: 'lavender', name: 'Lavender', hex: '#cfa8ff' },
    { id: 'grape', name: 'Grape', hex: '#9b7fd6' },
    { id: 'cream', name: 'Cream', hex: '#fff3dc' },
    { id: 'cocoa', name: 'Cocoa', hex: '#b88a6e' },
    { id: 'cloud', name: 'Cloud', hex: '#ffffff' },
    { id: 'night', name: 'Midnight', hex: '#5f5a7a' },
    { id: 'gold', name: 'Gold', hex: '#f2c14e', locked: 55 },
    { id: 'silver', name: 'Silver', hex: '#cfd5e3', locked: 40 },
    { id: 'rosegold', name: 'Rose gold', hex: '#efb3a3', locked: 50 },
    { id: 'cosmic', name: 'Cosmic', hex: '#3d3478', locked: 65 },
    { id: 'deepteal', name: 'Teal', hex: '#2fb3ac' }
  ];
  TT.FUR = [
    { id: 'natural', name: 'Natural', hex: null },
    { id: 'snow', name: 'Snow', hex: '#fffaf5' },
    { id: 'honey', name: 'Honey', hex: '#ffd08a' },
    { id: 'caramel', name: 'Caramel', hex: '#d9a074' },
    { id: 'choco', name: 'Choco', hex: '#9c6f58' },
    { id: 'smoke', name: 'Smoke', hex: '#b9b3c4' },
    { id: 'ink', name: 'Inky', hex: '#6d6585' },
    { id: 'ginger', name: 'Ginger', hex: '#ffa064' },
    { id: 'rose', name: 'Rose', hex: '#ffbfd0' },
    { id: 'lilac', name: 'Lilac', hex: '#d8c2ff' },
    { id: 'seafoam', name: 'Seafoam', hex: '#b5ecd8' },
    { id: 'babyblue', name: 'Baby blue', hex: '#bfe0ff' },
    { id: 'lemon', name: 'Lemon', hex: '#fff09a' },
    { id: 'goldfur', name: 'Golden', hex: '#f2c14e', locked: 85 },
    { id: 'starry', name: 'Starry night', hex: '#6f63b8', locked: 105 },
    { id: 'tealfur', name: 'Teal', hex: '#5fcfc8' }
  ];

  /* ---------- fabric patterns ---------- */
  TT.PATTERNS = [
    { id: 'solid', name: 'Plain' },
    { id: 'stripes', name: 'Stripes' },
    { id: 'dots', name: 'Polka dots' },
    { id: 'hearts', name: 'Hearts' },
    { id: 'stars', name: 'Stars' },
    { id: 'gingham', name: 'Gingham' },
    { id: 'flowers', name: 'Flowers' },
    { id: 'zigzag', name: 'Zigzag' },
    { id: 'plaid', name: 'Plaid' },
    { id: 'rainbow', name: 'Rainbow' },
    { id: 'spots', name: 'Cow spots' },
    { id: 'checker', name: 'Checkers' },
    { id: 'galaxy', name: 'Galaxy', locked: 110 },
    { id: 'glitter', name: 'Glitter', locked: 85 },
    { id: 'leopard', name: 'Leopard', locked: 65 },
    { id: 'strawberries', name: 'Strawberries', locked: 65 },
    { id: 'clouds', name: 'Fluffy clouds', locked: 70 },
    // more fabrics (Dec 2026). Share codes fit patterns 0–30, so at most 14 more can ever go here.
    { id: 'pinstripe', name: 'Pinstripes' },
    { id: 'chevron', name: 'Chevron' },
    { id: 'argyle', name: 'Argyle' },
    { id: 'waves', name: 'Waves' },
    { id: 'bigdots', name: 'Big dots' },
    { id: 'paws', name: 'Paw prints' },
    { id: 'buttons', name: 'Buttons' },
    { id: 'snowflakes', name: 'Snowflakes' },
    { id: 'cherries', name: 'Cherries', locked: 60 },
    { id: 'bows', name: 'Bows', locked: 70 },
    { id: 'moons', name: 'Moon & stars', locked: 75 },
    { id: 'scales', name: 'Mermaid scales', locked: 90 },
    { id: 'candy', name: 'Candy stripes', locked: 80 },
    { id: 'tiedye', name: 'Tie-dye', locked: 120 }
  ];
  TT.patternDef = function (id, kind, base, accent) {
    if (!kind || kind === 'solid') return '';
    if (kind.startsWith('fab')) return TT.fabricDef ? TT.fabricDef(id, kind, base, accent) : '';
    const d = shade(base, 0.18);
    const W = accent || '#ffffff';
    const l = accent || tint(base, 0.62);
    const pale = !accent && (base.toLowerCase() === '#ffffff' || base.toLowerCase() === '#fff3dc');
    const acc = pale ? '#ffb3cc' : l;
    let s = 22, body = '';
    switch (kind) {
      case 'stripes': s = 18; body = `<rect width="18" height="18" fill="${base}"/><rect y="0" width="18" height="7" fill="${acc}"/>`; break;
      case 'dots': s = 20; body = `<rect width="20" height="20" fill="${base}"/><circle cx="5" cy="5" r="3.4" fill="${pale ? acc : W}"/><circle cx="15" cy="15" r="3.4" fill="${pale ? acc : W}"/>`; break;
      case 'hearts': s = 24; body = `<rect width="24" height="24" fill="${base}"/>` + TT.heart(6, 6, 4.4, pale ? '#ff8fb1' : l, 0) + TT.heart(18, 18, 4.4, pale ? '#ff8fb1' : l, 0); break;
      case 'stars': s = 26; body = `<rect width="26" height="26" fill="${base}"/>` + TT.star(7, 7, 5, pale ? '#ffcf4a' : W, 0) + TT.star(20, 19, 5, '#ffe58a', 0); break;
      case 'gingham': s = 16; body = `<rect width="16" height="16" fill="${pale ? '#ffffff' : W}"/><rect width="8" height="16" fill="${pale ? '#ffc4d6' : base}" opacity=".55"/><rect width="16" height="8" fill="${pale ? '#ffc4d6' : base}" opacity=".55"/>`; break;
      case 'flowers': s = 28; body = `<rect width="28" height="28" fill="${base}"/>` + TT.flower(8, 8, 6, pale ? '#ffc0d4' : W, '#ffd34d', 0) + TT.flower(22, 21, 5, l === W ? '#ffc0d4' : l, '#ffd34d', 0); break;
      case 'zigzag': s = 16; body = `<rect width="16" height="12" fill="${base}"/><path d="M0,8 L4,3 L8,8 L12,3 L16,8" fill="none" stroke="${acc}" stroke-width="2.6"/>`; return `<pattern id="${id}" width="16" height="12" patternUnits="userSpaceOnUse">${body}</pattern>`;
      case 'plaid': s = 24; body = `<rect width="24" height="24" fill="${base}"/><rect x="0" y="8" width="24" height="7" fill="${d}" opacity=".45"/><rect x="8" y="0" width="7" height="24" fill="${d}" opacity=".45"/><rect x="0" y="20" width="24" height="2" fill="${W}" opacity=".7"/><rect x="20" y="0" width="2" height="24" fill="${W}" opacity=".7"/>`; break;
      case 'rainbow': s = 36; body = ['#ff9eb0', '#ffc38a', '#ffe98a', '#a8e8b8', '#9cd3ff', '#c8a8ff'].map((c, i) => `<rect y="${i * 6}" width="36" height="6" fill="${c}"/>`).join(''); break;
      case 'spots': s = 40; body = `<rect width="40" height="40" fill="${pale ? '#ffffff' : W}"/><path d="M6,4 q10,-4 12,6 q2,9 -9,8 q-8,-1 -6,-8z M26,22 q9,-3 11,5 q1,8 -8,8 q-9,0 -7,-7z M30,2 q5,0 5,4 q-1,4 -5,3z" fill="${pale ? '#6d6585' : base}"/>`; break;
      case 'galaxy': s = 40; body = `<rect width="40" height="40" fill="${shade(base, 0.55)}"/><circle cx="8" cy="10" r="1.6" fill="#fff"/><circle cx="30" cy="6" r="1" fill="#fff"/><circle cx="22" cy="28" r="1.8" fill="${accent || '#ffe58a'}"/><circle cx="4" cy="32" r="1" fill="#fff"/><circle cx="34" cy="34" r="1.3" fill="#c8b6ff"/>` + TT.star(16, 20, 3.4, '#ffffff', 0, 0.4, 4); break;
      case 'glitter': s = 18; body = `<rect width="18" height="18" fill="${base}"/><circle cx="3" cy="4" r="1.2" fill="#fff"/><circle cx="11" cy="2" r=".9" fill="${accent || '#ffe58a'}"/><circle cx="15" cy="11" r="1.3" fill="#fff"/><circle cx="6" cy="13" r=".9" fill="${accent || '#ffd0f0'}"/><circle cx="10" cy="16" r="1" fill="#fff"/>`; break;
      case 'leopard': s = 34; body = `<rect width="34" height="34" fill="${base}"/>` + [[8, 8], [26, 12], [14, 26], [30, 30]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4.2" fill="${accent || shade(base, 0.25)}"/><path d="M${x - 5},${y - 3} q2,-5 6,-4 M${x + 5},${y + 2} q-1,5 -6,4" fill="none" stroke="${shade(base, 0.6)}" stroke-width="2" stroke-linecap="round"/>`).join(''); break;
      case 'strawberries': s = 30; body = `<rect width="30" height="30" fill="${base}"/>` + [[8, 9], [23, 23]].map(([x, y]) => `<path d="M${x - 5},${y - 2} q5,-3 10,0 q-1,9 -5,10 q-4,-1 -5,-10z" fill="#ff6f86"/><path d="M${x - 4},${y - 3} l4,-3 l4,3z" fill="#7fcf8f"/><circle cx="${x - 1}" cy="${y + 2}" r=".8" fill="#fff3a8"/><circle cx="${x + 2}" cy="${y + 4}" r=".8" fill="#fff3a8"/>`).join(''); break;
      case 'clouds': s = 36; body = `<rect width="36" height="36" fill="${base}"/>` + [[9, 10], [27, 28]].map(([x, y]) => `<circle cx="${x - 4}" cy="${y}" r="4" fill="${W}"/><circle cx="${x + 1}" cy="${y - 2}" r="5" fill="${W}"/><circle cx="${x + 6}" cy="${y}" r="4" fill="${W}"/><rect x="${x - 8}" y="${y}" width="18" height="4" rx="2" fill="${W}"/>`).join(''); break;
      case 'checker': s = 20; body = `<rect width="20" height="20" fill="${base}"/><rect width="10" height="10" fill="${pale ? '#ffd0df' : W}" opacity=".8"/><rect x="10" y="10" width="10" height="10" fill="${pale ? '#ffd0df' : W}" opacity=".8"/>`; break;
      case 'pinstripe': s = 12; body = `<rect width="12" height="12" fill="${base}"/><rect x="5" width="1.6" height="12" fill="${acc}"/>`; break;
      case 'chevron': s = 24; body = `<rect width="24" height="24" fill="${base}"/><path d="M0,10 L6,4 L12,10 L18,4 L24,10 M0,22 L6,16 L12,22 L18,16 L24,22" fill="none" stroke="${acc}" stroke-width="3.2" stroke-linejoin="round"/>`; break;
      case 'argyle': s = 28; body = `<rect width="28" height="28" fill="${base}"/><path d="M14,0 L28,14 L14,28 L0,14Z" fill="${d}" opacity=".35"/><path d="M0,0 L28,28 M28,0 L0,28" stroke="${W}" stroke-width="1.2" stroke-dasharray="3 3" opacity=".9"/>`; break;
      case 'waves': s = 24; body = `<rect width="24" height="24" fill="${base}"/><path d="M0,8 q6,-6 12,0 t12,0 M0,20 q6,-6 12,0 t12,0" fill="none" stroke="${acc}" stroke-width="2.8" stroke-linecap="round"/>`; break;
      case 'bigdots': s = 34; body = `<rect width="34" height="34" fill="${base}"/><circle cx="9" cy="9" r="7" fill="${pale ? acc : W}"/><circle cx="26" cy="26" r="7" fill="${pale ? acc : W}"/>`; break;
      case 'paws': s = 30; body = `<rect width="30" height="30" fill="${base}"/>` + [[9, 10], [23, 24]].map(([x, y]) => `<ellipse cx="${x}" cy="${y + 2}" rx="3.6" ry="3" fill="${pale ? '#c99a7a' : l}"/>` + [[-3.8, -2.6], [-1.3, -4.4], [1.3, -4.4], [3.8, -2.6]].map(([a, b]) => `<circle cx="${x + a}" cy="${y + b}" r="1.3" fill="${pale ? '#c99a7a' : l}"/>`).join('')).join(''); break;
      case 'buttons': s = 30; body = `<rect width="30" height="30" fill="${base}"/>` + [[8, 8, '#ffe58a'], [22, 22, pale ? '#ffb3cc' : W]].map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="5" fill="${c}" stroke="${d}" stroke-width="1"/>` + [[-1.5, -1.5], [1.5, -1.5], [-1.5, 1.5], [1.5, 1.5]].map(([a, b]) => `<circle cx="${x + a}" cy="${y + b}" r=".7" fill="${d}"/>`).join('')).join(''); break;
      case 'snowflakes': s = 30; body = `<rect width="30" height="30" fill="${base}"/>` + [[8, 8, 5], [22, 21, 4]].map(([x, y, r]) => [0, 60, 120].map(a => `<path d="M${x},${y - r} L${x},${y + r}" transform="rotate(${a} ${x} ${y})" stroke="${pale ? '#9cc8ff' : W}" stroke-width="1.4" stroke-linecap="round"/>`).join('')).join(''); break;
      case 'cherries': s = 30; body = `<rect width="30" height="30" fill="${base}"/>` + [[9, 11], [23, 24]].map(([x, y]) => `<path d="M${x - 3},${y} q2,-7 6,-9 M${x + 3},${y} q-1,-6 0,-9" fill="none" stroke="#5aa86a" stroke-width="1.2"/><circle cx="${x - 3}" cy="${y + 1}" r="2.8" fill="#ff5a78"/><circle cx="${x + 3}" cy="${y + 1}" r="2.8" fill="#ff5a78"/><circle cx="${x - 4}" cy="${y}" r=".8" fill="#fff"/>`).join(''); break;
      case 'bows': s = 30; body = `<rect width="30" height="30" fill="${base}"/>` + [[9, 9], [23, 23]].map(([x, y]) => `<path d="M${x},${y} L${x - 6},${y - 4} L${x - 6},${y + 4}Z M${x},${y} L${x + 6},${y - 4} L${x + 6},${y + 4}Z" fill="${pale ? '#ff8fb1' : W}"/><circle cx="${x}" cy="${y}" r="1.8" fill="${d}"/>`).join(''); break;
      case 'moons': s = 32; body = `<rect width="32" height="32" fill="${base}"/><path d="M11,4 a7,7 0 1,0 6,11 a5.5,5.5 0 1,1 -6,-11z" fill="#ffe58a"/>` + TT.star(24, 22, 3.6, pale ? '#ffcf4a' : W, 0) + TT.star(6, 26, 2.2, pale ? '#ffcf4a' : W, 0); break;
      case 'scales': s = 16; body = `<rect width="16" height="16" fill="${base}"/><path d="M0,8 a4,4 0 0,0 8,0 a4,4 0 0,0 8,0 M-4,16 a4,4 0 0,0 8,0 a4,4 0 0,0 8,0 a4,4 0 0,0 8,0" fill="none" stroke="${pale ? acc : W}" stroke-width="2"/>`; break;
      case 'candy': s = 24; body = `<rect width="24" height="24" fill="${pale ? '#ffffff' : W}"/><path d="M-6,6 L6,-6 M-6,18 L18,-6 M-6,30 L30,-6 M6,30 L30,6 M18,30 L30,18" stroke="${pale ? '#ff6f96' : base}" stroke-width="5"/>`; break;
      case 'tiedye': s = 40; body = `<rect width="40" height="40" fill="${base}"/>` + [['#ff9eb0', 17], ['#ffe98a', 13], ['#9cd3ff', 9], ['#c8a8ff', 5]].map(([c, r]) => `<circle cx="20" cy="20" r="${r}" fill="none" stroke="${c}" stroke-width="3.4" opacity=".85"/>`).join('') + `<circle cx="0" cy="0" r="7" fill="#a8e8b8" opacity=".7"/><circle cx="40" cy="40" r="7" fill="#ffc38a" opacity=".7"/><circle cx="40" cy="0" r="6" fill="#ffe98a" opacity=".6"/><circle cx="0" cy="40" r="6" fill="#9cd3ff" opacity=".6"/>`; break;
      default: return '';
    }
    return `<pattern id="${id}" width="${s}" height="${s}" patternUnits="userSpaceOnUse">${body}</pattern>`;
  };
})(window.TT);
