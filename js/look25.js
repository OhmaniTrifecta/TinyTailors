/* Tiny Tailors — the 2.5D look for the whole interface (menus, buttons, cards, windows and games).
   The drawings get their 2.5D look in core.js. This file does the same for the page itself: when the
   setting is on, it reads style.css once and writes matching overrides, so every thick plum border
   becomes a soft rim and every hard plum "ledge" shadow becomes a soft shadow lit from the upper left,
   with a little highlight on top. New CSS that uses var(--ink) borders and ledges is covered automatically. */
(function (TT) {
  const INK = /var\(--ink\)/;
  let built = false;

  // split a CSS list on top-level commas (not the ones inside rgba(...))
  function splitTop(v) {
    const out = []; let depth = 0, cur = '';
    for (const ch of v) {
      if (ch === '(') depth++; if (ch === ')') depth--;
      if (ch === ',' && !depth) { out.push(cur.trim()); cur = ''; } else cur += ch;
    }
    if (cur.trim()) out.push(cur.trim());
    return out;
  }
  // one box-shadow list -> its 2.5D version
  function softShadow(value) {
    let ledge = 0;
    const out = splitTop(value).map(p => {
      if (!INK.test(p)) return p;
      const inset = /\binset\b/.test(p);
      const [x = 0, y = 0, b = 0, s = 0] = p.replace(INK, '').replace(/\binset\b/, '').trim().split(/\s+/).map(parseFloat);
      if (inset) return `inset ${x}px ${y}px ${b}px ${s}px rgba(91,63,88,.18)`;
      if (y > 0 && !b) { // a hard ledge under a button or card: soft shadow, offset away from the light
        ledge = Math.max(ledge, y);
        return `${(y * 0.5).toFixed(1)}px ${(y * 1.1).toFixed(1)}px ${(y * 2.4).toFixed(1)}px ${s}px rgba(70,40,70,.26), 1px 1px 2px ${s}px rgba(70,40,70,.16)`;
      }
      return `${x}px ${y}px ${b}px ${s}px rgba(91,63,88,.22)`; // rings
    });
    if (ledge) out.unshift('inset 0 2px 0 rgba(255,255,255,.65)', 'inset 0 -2px 0 rgba(70,40,70,.12)');
    return { value: out.join(', '), ledge };
  }
  const GLOSS = 'linear-gradient(165deg, rgba(255,255,255,.5), rgba(255,255,255,0) 44%, rgba(70,40,70,.1))';
  const scope = sel => splitTop(sel).map(s => /^(html|:root)\b/.test(s) ? null : /^body\b/.test(s) ? 'body.look25' + s.slice(4) : `:where(body.look25) ${s}`).filter(Boolean).join(', ');

  function convert(rules) {
    let css = '';
    for (const r of rules) {
      if (r.cssRules && r.media) { const inner = convert(r.cssRules); if (inner) css += `@media ${r.media.mediaText}{${inner}}`; continue; }
      if (!r.style || !r.selectorText) continue;
      const st = r.style, out = [];
      for (const side of ['', '-top', '-right', '-bottom', '-left']) {
        const v = st.getPropertyValue('border' + side + '-color') || '';
        if (INK.test(v) || INK.test(st.getPropertyValue('border' + side) || '')) out.push(`border${side}-color: rgba(91,63,88,.18)`);
      }
      const bs = st.getPropertyValue('box-shadow');
      if (bs && INK.test(bs)) {
        const s = softShadow(bs);
        out.push(`box-shadow: ${s.value}`);
        const bi = st.getPropertyValue('background-image');
        if (s.ledge && (!bi || bi === 'none') && (st.getPropertyValue('background-color') || st.getPropertyValue('background'))) out.push(`background-image: ${GLOSS}`);
      }
      // lettering: thin, soft outlines and soft shadows in place of thick plum strokes and hard ledges
      const ts = st.getPropertyValue('-webkit-text-stroke');
      if (ts && INK.test(ts)) out.push(`-webkit-text-stroke: ${(parseFloat(ts) * 0.4).toFixed(2)}px rgba(91,63,88,.55)`);
      const sh = st.getPropertyValue('text-shadow');
      if (sh && sh !== 'none') {
        const soft = splitTop(sh).map(p => {
          const m = p.match(/^(-?[\d.]+)px\s+(-?[\d.]+)px\s+0(?:px)?\s+(.+)$/) || p.match(/^0\s+(-?[\d.]+)px\s+0(?:px)?\s+(.+)$/);
          if (!m) return p;
          const y = parseFloat(m.length === 4 ? m[2] : m[1]);
          return y > 0 ? `${(y * 0.4).toFixed(1)}px ${(y * 0.9).toFixed(1)}px ${(y * 1.6).toFixed(1)}px rgba(70,40,70,.28)` : p;
        });
        if (soft.join() !== splitTop(sh).join()) out.push(`text-shadow: ${soft.join(', ')}`);
      }
      if (out.length) { const sel = scope(r.selectorText); if (sel) css += `${sel}{${out.join(';')}}`; }
    }
    return css;
  }

  function build() {
    if (built) return;
    let css = '';
    for (const sh of document.styleSheets) {
      if (!sh.href || !/style\.css/.test(sh.href)) continue;
      try { css += convert(sh.cssRules); } catch (e) { /* a stylesheet we can't read: the drawings still get the look */ }
    }
    // the page: soft light from the upper left, a little darker toward the far corner; softer card shadows
    css += `body.look25{--shadow:0 8px 18px rgba(70,40,70,.14),2px 3px 5px rgba(70,40,70,.1);
      background-image:radial-gradient(ellipse at 12% 0%,rgba(255,255,255,.75),rgba(255,255,255,0) 55%),radial-gradient(ellipse at 100% 100%,rgba(91,63,88,.09),rgba(91,63,88,0) 60%),radial-gradient(#ffd9e5 1.6px,transparent 1.8px);
      background-size:100% 100%,100% 100%,22px 22px}`;
    const tag = document.createElement('style'); tag.id = 'look25-css'; tag.textContent = css;
    document.head.appendChild(tag);
    built = true;
  }
  /* turn the whole-app 2.5D look on or off */
  TT.applyLook = function (on) {
    TT.LOOK.on = !!on;
    if (on) build();
    document.body.classList.toggle('look25', !!on);
  };
})(window.TT);
