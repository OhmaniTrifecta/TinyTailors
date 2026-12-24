/* Tiny Tailors — monthly events.
   Every month has a themed event: a scene, a few new items, event challenges and an album page.
   Event items can only be earned during their month. Once you own one you keep it forever,
   and the event comes back next year.

   IMPORTANT: event items are pushed onto the END of their wardrobe lists, in the order they are
   written in this file. Share codes store each item's position, so never reorder or delete them;
   add next month's items below the last ones. */
(function (TT) {
  const { P, C, E, S, R, TUBE, SYM, rot, OL, INK } = TT;
  const T = TT.TOPKIT;
  const GOLD = '#ffd84d';
  const I = (id, name, draw, o = {}) => Object.assign({ id, name, draw }, o);
  const bg = col => TT.R(-10, -10, 420, 490, 0, col, 0); // a full-scene backdrop (lit softly in the 2.5D look)
  const ground = (y, col, sw = 0) => P(`M0,${y} Q100,${y - 10} 200,${y} Q300,${y + 10} 400,${y} L400,470 L0,470Z`, col, sw);
  const dots = (seed, n, col, r0, r1, y0 = 0, y1 = 460, op = 1) => { const r = TT.rng(seed); let s = ''; for (let i = 0; i < n; i++) s += C((r() * 400).toFixed(1), (y0 + r() * (y1 - y0)).toFixed(1), (r0 + r() * (r1 - r0)).toFixed(1), col, 0, `opacity="${op}"`); return s; };
  const leaf = (x, y, a, col, sw = 2.5, k = 1) => P(`M${x},${y} q${10 * k},${-13 * k} ${22 * k},${-4 * k} q${-9 * k},${13 * k} ${-22 * k},${4 * k}z`, col, sw, rot(a, x, y));
  const pumpkin = (x, y, s, col = '#ffa05c', face = true) =>
    E(x - 13 * s, y, 15 * s, 18 * s, col, 3) + E(x + 13 * s, y, 15 * s, 18 * s, col, 3) + E(x, y, 15 * s, 19 * s, col, 3) +
    S(`M${x},${y - 18 * s} L${x + 3 * s},${y - 27 * s}`, '#6bb27a', 4) +
    (face ? P(`M${x - 10 * s},${y - 3 * s} l5,-6 l5,6z M${x + 2 * s},${y - 3 * s} l5,-6 l5,6z`, '#5b3f58', 0) + S(`M${x - 8 * s},${y + 6 * s} Q${x},${y + 12 * s} ${x + 8 * s},${y + 6 * s}`, '#5b3f58', 2.5) : '');

  /* ---------------- the calendar ----------------
     ready: true once the month has its own items and challenges. */
  TT.EVENTS = [
    { month: 0, id: 'icepalace', name: 'Ice Palace Snow Day', emoji: '❄️', color: '#cfe9ff', ink: '#4a78b8', blurb: 'Ice skates, snow forts and a sparkly ice palace.', ready: true, scene: 'icepalace',
      items: [['hat', 'icecrown'], ['top', 'skatedress'], ['back', 'icewings'], ['hold', 'snowglobe'], ['pet', 'penguin']] },
    { month: 1, id: 'bakery', name: 'Sweetheart Bakery', emoji: '💗', color: '#ffd6e5', ink: '#d94f7c', blurb: 'Bake heart cookies and dress up for a sweet party.' },
    { month: 2, id: 'rainbow', name: 'Rainbow Lucky Clover', emoji: '🌈', color: '#d9f5d0', ink: '#3f9a5a', blurb: 'Hunt for four-leaf clovers at the end of the rainbow.' },
    { month: 3, id: 'gardenparty', name: 'Rainy Day Garden Party', emoji: '🌷', color: '#e3f0ff', ink: '#5a7fc0', blurb: 'Puddle-jumping, tulips and a picnic under umbrellas.' },
    { month: 4, id: 'fairytea', name: 'Fairy Tea Party', emoji: '🫖', color: '#f0e3ff', ink: '#8a5cc8', blurb: 'Tiny teacups, mushroom tables and fairy guests.' },
    { month: 5, id: 'beachbash', name: 'Beach Bash', emoji: '🐚', color: '#d4f3f0', ink: '#2f9a94', blurb: 'Sandcastles, surfboards and a sunset beach party.' },
    { month: 6, id: 'camp', name: 'Camp Critter', emoji: '🏕️', color: '#e2f0d3', ink: '#5d8a3a', blurb: 'Tents, s\'mores and fireflies under the stars.' },
    { month: 7, id: 'galaxy', name: 'Galaxy Explorers', emoji: '🚀', color: '#e0dcff', ink: '#5b4fb0', blurb: 'Blast off to a planet made of candy and stars.' },
    { month: 8, id: 'school', name: 'School Spirit Week', emoji: '🎒', color: '#fff0c2', ink: '#c08a1e', blurb: 'Crazy hat day, pajama day and team colors.' },
    { month: 9, id: 'masquerade', name: 'Monster Masquerade', emoji: '🎃', color: '#ffd9bf', ink: '#c8602a', blurb: 'Cute costumes, a pumpkin patch and a trick-or-treat parade.', ready: true, scene: 'pumpkinpatch',
      items: [['hat', 'pumpkinhat'], ['top', 'mummy'], ['back', 'vampcape'], ['hold', 'candybucket'], ['pet', 'jackpal']] },
    { month: 10, id: 'harvest', name: 'Cozy Harvest', emoji: '🍂', color: '#ffe4c4', ink: '#b8662e', blurb: 'Chunky sweaters, apple pie and a farm full of pumpkins.', ready: true, scene: 'harvestfarm',
      items: [['hat', 'leafcrown'], ['top', 'chunkyknit'], ['neck', 'blanketscarf'], ['hold', 'applepie'], ['pet', 'squirrel']] },
    { month: 11, id: 'toyshop', name: 'Twinkle Toy Workshop', emoji: '🎁', color: '#ffe0e0', ink: '#c0444f', blurb: 'Help the toymakers wrap presents under twinkly lights.', ready: true, scene: 'toyworkshop',
      items: [['hat', 'elfhat'], ['top', 'twinklesweater'], ['back', 'giftpack'], ['hold', 'present'], ['pet', 'gingerbread']] }
  ];
  TT.eventById = id => TT.EVENTS.find(e => e.id === id) || null;
  TT.MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  TT.currentEvent = () => TT.EVENTS[new Date().getMonth()];
  TT.nextEvent = () => TT.EVENTS[(new Date().getMonth() + 1) % 12];
  TT.eventOpen = id => TT.currentEvent().id === id;
  TT.daysLeftInMonth = () => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate() - d.getDate() + 1; };
  /* is this item an event item you can't get right now? */
  TT.outOfSeason = (kind, it) => !!(it && it.event) && TT.isLocked(kind, it) && !TT.eventOpen(it.event);

  /* ================= October: Monster Masquerade ================= */
  TT.HATS.push(I('pumpkinhat', 'Pumpkin hat', () => E(156, 88, 40, 32, '#ffa05c', 4) + E(244, 88, 40, 32, '#ffa05c', 4) + E(200, 82, 44, 38, '#ffa05c', 4) +
    S('M178,56 Q172,82 180,112 M222,56 Q228,82 220,112', '#e8803e', 3) + R(193, 30, 14, 20, 5, '#8bc67a', 3) + P('M206,40 Q230,22 242,40 Q226,48 206,40Z', '#a8e6a1', 3) +
    S('M196,30 Q186,16 196,10', '#6bb27a', 3) + P('M186,84 l6,-8 l6,8z M204,84 l6,-8 l6,8z', '#5b3f58', 0) + S('M188,96 Q200,104 212,96', '#5b3f58', 3), { event: 'masquerade', locked: 70, fixed: 1 }));
  TT.TOPS.push(I('mummy', 'Mummy wraps', c => T.longSl(c.fill, c.dark) + T.sl(S('M136,268 L152,282 M127,286 L143,298 M121,302 L135,312', c.dark, 3)) + T.body(350, c.fill) +
    S('M130,270 L270,290 M130,296 L270,276 M130,318 L270,330 M130,338 L240,320 M170,248 L270,262', c.dark, 3) + P('M242,326 Q262,338 256,366 Q246,352 236,350Z', c.fill, 3) +
    TT.heart(176, 306, 7, '#ff8fb1', 2.5), { event: 'masquerade', locked: 85, evColor: 'cream' }));
  TT.BACK.push(I('vampcape', 'Vampire cape', c => ({
    back: SYM(P('M152,250 L104,182 Q126,196 138,208 L146,176 Q160,214 178,246Z', '#e2557a')) +
      P('M146,246 L254,246 Q302,330 314,430 Q200,446 86,430 Q98,330 146,246Z', c.fill) + P('M150,256 Q118,330 104,422 L118,426 Q130,332 160,256Z M250,256 Q282,330 296,422 L282,426 Q270,332 240,256Z', '#e2557a', 0) +
      S('M200,262 Q196,350 200,436', c.dark, 2.5),
    front: S('M160,252 Q200,266 240,252', GOLD, 3) + C(200, 260, 8, '#e2557a', 3) + C(197, 257, 2, '#ffffff', 0)
  }), { event: 'masquerade', locked: 95, evColor: 'grape' }));
  TT.HOLD.push(I('candybucket', 'Candy pail', c => S('M266,352 Q284,300 304,352', OL, 3.5) + E(285, 374, 26, 23, c.fill) + S('M270,360 Q268,376 272,392 M300,360 Q302,376 298,392', c.dark, 2.5) +
    C(276, 350, 6, '#9cd3ff', 2.5) + C(290, 347, 6, '#ff9ec0', 2.5) + R(296, 344, 10, 8, 3, '#ffe17a', 2.5) + E(285, 354, 23, 6, 'none', 3.5) +
    P('M274,372 l5,-7 l5,7z M287,372 l5,-7 l5,7z', '#5b3f58', 0) + S('M276,382 Q285,388 294,382', '#5b3f58', 2.5), { event: 'masquerade', locked: 60, evColor: 'peach' }));
  TT.PETS.push(I('jackpal', 'Jack-o\'-pal', c => pumpkin(70, 412, 1.25, '#ffa05c', false) + C(58, 410, 3, INK, 0) + C(82, 410, 3, INK, 0) + S('M64,420 Q70,425 76,420', OL, 2.5) +
    E(52, 418, 5, 3, '#ff7d8c', 0, 'opacity=".6"') + E(88, 418, 5, 3, '#ff7d8c', 0, 'opacity=".6"') + P('M78,380 Q90,370 96,382 Q86,388 78,380Z', c.fill, 2.5), { event: 'masquerade', locked: 110 }));
  TT.SCENES.push(I('pumpkinpatch', 'Pumpkin patch', () => bg('#5b4a8a') + `<rect x="-10" y="180" width="420" height="200" fill="#ff9f6b" opacity=".35"/>` +
    C(318, 86, 40, '#fff3c2', 0) + C(318, 86, 54, '#fff3c2', 0, 'opacity=".25"') + dots(901, 22, '#ffffff', 0.8, 2.2, 0, 220, 0.8) +
    P('M-10,300 Q80,250 170,300 Q260,256 410,296 L410,380 L-10,380Z', '#3d3466', 0) +
    // string lights
    S('M-10,60 Q100,110 200,70 Q300,30 410,80', '#2e2850', 2.5) + [[30, 76, '#ffe17a'], [80, 94, '#ff9f5a'], [130, 92, '#9ee6c0'], [180, 76, '#ff9ec0'], [230, 60, '#ffe17a'], [280, 50, '#cfa8ff'], [340, 58, '#ff9f5a'], [390, 72, '#9ee6c0']]
      .map(([x, y, col]) => C(x, y + 6, 6, col, 2.5) + C(x, y + 6, 11, col, 0, 'opacity=".3"')).join('') +
    // little bats
    [[90, 150, 1], [250, 130, 0.8]].map(([x, y, s]) => P(`M${x},${y} q-10,-10 -22,-4 q6,4 4,10 q8,-6 18,-2z M${x},${y} q10,-10 22,-4 q-6,4 -4,10 q-8,-6 -18,-2z`, '#2e2850', 0) + C(x, y + 2, 5 * s, '#2e2850', 0)).join('') +
    // fence
    [20, 70, 330, 380].map(x => R(x - 7, 300, 14, 64, 4, '#c69c7a', 3) + P(`M${x - 7},302 L${x},290 L${x + 7},302Z`, '#c69c7a', 3)).join('') +
    R(10, 318, 80, 9, 3, '#d9a074', 3) + R(320, 318, 80, 9, 3, '#d9a074', 3) +
    ground(364, '#6b5a8a') + dots(902, 16, '#7d6c9c', 3, 6, 372, 460) +
    S('M-10,430 Q60,404 120,432 Q200,452 280,428 Q350,406 410,430', '#6bb27a', 4) +
    pumpkin(44, 404, 1.2) + pumpkin(340, 410, 1.5) + pumpkin(372, 446, 0.9) + pumpkin(120, 446, 0.8, '#ffc38a', false)));

  /* ================= November: Cozy Harvest ================= */
  TT.HATS.push(I('leafcrown', 'Leaf crown', c => {
    let s = TUBE('M118,124 Q126,82 200,76 Q274,82 282,124', 5, '#b98a6d');
    const cols = ['#ff9f5a', '#ffcf5a', '#ff7d6b', '#ffb36b'];
    for (let i = 0; i <= 8; i++) {
      const t = i / 8, x = 118 + 164 * t, y = 124 - 46 * Math.sin(Math.PI * t);
      s += leaf(x.toFixed(1), y.toFixed(1), -150 + 120 * t + (i % 2 ? 30 : -10), cols[i % 4], 3, 1.6);
    }
    s += [[150, 92], [250, 92]].map(([x, y]) => E(x, y + 4, 8, 9, '#c8996e', 3) + P(`M${x - 9},${y} Q${x},${y - 10} ${x + 9},${y}Z`, '#8a6448', 3)).join('');
    return s + [[176, 80], [224, 80], [200, 74]].map(([x, y]) => C(x, y, 5.5, c.fill, 2.5)).join('');
  }, { event: 'harvest', locked: 65, evColor: 'strawberry' }));
  TT.TOPS.push(I('chunkyknit', 'Chunky knit sweater', c => T.longSl(c.fill, c.dark) + T.sl(S('M140,270 L130,288 M134,282 L124,300', c.dark, 2.5)) + T.body(350, c.fill) +
    R(164, 228, 72, 28, 12, c.dark) + S('M176,232 L176,252 M188,232 L188,254 M200,232 L200,254 M212,232 L212,254 M224,232 L224,252', c.darker, 2) +
    [166, 200, 234].map(x => S(`M${x},262 q8,8 0,16 q-8,8 0,16 q8,8 0,16 q-8,8 0,16 q8,8 0,16`, c.dark, 3) + S(`M${x},262 q-8,8 0,16 q8,8 0,16 q-8,8 0,16 q8,8 0,16 q-8,8 0,16`, c.dark, 3)).join('') +
    P('M129,334 L271,334 L272,352 L128,352Z', c.dark, 3), { event: 'harvest', locked: 90, evColor: 'peach' }));
  TT.NECK.push(I('blanketscarf', 'Blanket scarf', c => P('M150,246 Q200,280 250,246 L230,318 Q200,330 170,318Z', c.fill) + S('M174,322 l-2,9 M186,326 l-1,9 M200,328 l0,9 M214,326 l1,9 M226,322 l2,9', OL, 3) +
    P('M132,236 Q200,266 268,236 L272,262 Q200,298 128,262Z', c.fill) + S('M140,250 Q200,276 260,250', c.dark, 2.5, 'stroke-dasharray="6 6"'), { event: 'harvest', locked: 75, evColor: 'strawberry' }));
  TT.HOLD.push(I('applepie', 'Apple pie', c => E(292, 344, 34, 10, '#ffffff') + P('M260,338 Q262,322 292,318 Q322,322 324,338 Q292,348 260,338Z', '#f2c07a') +
    S('M270,334 L300,322 M282,338 L312,324 M276,324 L306,340 M290,322 L316,334', '#d9944e', 3) + P('M258,338 Q292,352 326,338 L322,348 Q292,360 262,348Z', c.fill, 3) +
    S('M286,312 q-4,-8 0,-14 M298,312 q4,-8 0,-14', '#ffffff', 2.5, 'opacity=".9"'), { event: 'harvest', locked: 55, evColor: 'cloud' }));
  TT.PETS.push(I('squirrel', 'Nutmeg the squirrel', c => P('M86,424 Q118,410 112,374 Q108,346 86,350 Q102,366 92,384 Q84,398 78,410Z', '#d9945e') + S('M96,372 Q104,386 92,400', '#f3c494', 3) +
    E(64, 416, 20, 17, '#d9945e') + E(64, 420, 10, 10, '#ffe1c8', 0) + C(60, 392, 16, '#d9945e') + P('M48,382 L46,368 L56,378Z M70,378 L74,366 L76,382Z', '#d9945e', 3) +
    C(54, 390, 2.6, INK, 0) + C(66, 390, 2.6, INK, 0) + E(60, 397, 2.4, 1.8, INK, 0) + E(48, 396, 4, 2.5, '#ff9ec0', 0) +
    E(72, 414, 7, 8, '#c8996e', 2.5) + P('M64,410 Q72,402 80,410Z', '#8a6448', 2.5) + TT.heart(84, 372, 5, c.fill, 2), { event: 'harvest', locked: 105 }));
  TT.SCENES.push(I('harvestfarm', 'Harvest farm', () => bg('#ffe2b8') + C(80, 80, 34, '#ffe17a', 0) + C(80, 80, 48, '#ffe17a', 0, 'opacity=".35"') +
    P('M-10,290 Q100,240 210,286 Q300,252 410,280 L410,380 L-10,380Z', '#e8c27a', 0) + S('M-10,310 Q100,280 210,306 Q300,282 410,300', '#d9a86c', 4) +
    // red barn
    P('M250,180 L310,140 L370,180 L370,330 L250,330Z', '#e2667a', 3.5) + P('M240,184 L310,134 L380,184', 'none', 6) + R(286, 250, 48, 80, 4, '#fff3e4', 3) + S('M286,250 L334,330 M334,250 L286,330', '#e2667a', 3) +
    R(296, 176, 28, 24, 4, '#fff3e4', 3) + S('M310,176 L310,200 M296,188 L324,188', '#e2667a', 2) +
    // hay bales
    [[40, 320], [92, 330]].map(([x, y]) => R(x - 30, y - 22, 60, 44, 12, '#ffd27a', 3) + S(`M${x - 22},${y - 8} L${x + 22},${y - 8} M${x - 22},${y + 6} L${x + 22},${y + 6}`, '#e8b04e', 3)).join('') +
    // sunflowers
    [[150, 300], [178, 290], [206, 304]].map(([x, y]) => S(`M${x},${y} L${x},${y + 70}`, '#6bb27a', 5) + TT.flower(x, y, 16, '#ffcf3a', '#9c6f58', 2.5)).join('') +
    ground(366, '#c8a06a') + dots(911, 18, '#b88a56', 3, 5, 372, 460) + dots(912, 14, '#ff9f5a', 3, 5, 372, 460) +
    pumpkin(330, 414, 1.4) + pumpkin(370, 446, 0.9, '#ffc38a', false) + pumpkin(36, 440, 1, '#ffb36b', false) +
    leaf(120, 420, 20, '#ff9f5a') + leaf(260, 446, -30, '#ffcf5a') + leaf(200, 452, 60, '#ff7d6b')));

  /* ---------------- players' ideas (not event items) ----------------
     Free items from approved suggestions. They live here only because new items must be pushed after
     everything above (share codes store positions). Add next month's event items BELOW this block. */
  // #14 Jester outfit (Dec 2026): a harlequin tunic and a three-point hat with bells
  TT.TOPS.push(I('jester', 'Jester tunic', c => {
    let hem = '';
    for (let i = 0; i < 8; i++) { const x = 128 + i * 18; hem += P(`M${x},336 L${x + 9},370 L${x + 18},336Z`, i % 2 ? c.dark : c.fill, 3); }
    for (let i = 0; i < 8; i++) hem += C(137 + i * 18, 372, 4.5, GOLD, 2.5);
    const dia = (x, y) => P(`M${x},${y - 17} L${x + 15},${y} L${x},${y + 17} L${x - 15},${y}Z`, c.dark, 2.5);
    return T.longSl(c.fill, c.dark) + hem + T.body(346, c.fill) +
      dia(152, 286) + dia(200, 286) + dia(248, 286) + dia(176, 322) + dia(224, 322) +
      P('M156,244 L168,272 L184,252 L200,280 L216,252 L232,272 L244,244 Q200,258 156,244Z', c.dark) +
      C(168, 274, 5, GOLD, 2.5) + C(200, 282, 5, GOLD, 2.5) + C(232, 274, 5, GOLD, 2.5);
  }));
  TT.HATS.push(I('jesterhat', 'Jester hat', c => SYM(P('M196,100 Q160,30 104,52 Q86,60 92,84 Q120,64 150,76 Q166,86 168,104Z', c.fill)) +
    P('M176,102 Q182,46 200,20 Q218,46 224,102Z', c.dark) + R(138, 90, 124, 24, 12, c.light, 4) +
    SYM(C(92, 86, 9.5, GOLD, 3) + C(89, 83, 2.5, '#fffdf9', 0)) + C(200, 18, 9.5, GOLD, 3) + C(197, 15, 2.5, '#fffdf9', 0) +
    [156, 178, 200, 222, 244].map((x, i) => P(`M${x},94 l6,8 l-6,8 l-6,-8z`, i % 2 ? c.fill : c.dark, 2)).join('')));

  /* ================= December: Twinkle Toy Workshop ================= */
  const BULBS = ['#ff6f86', '#ffe17a', '#9ee6c0', '#9cd3ff', '#cfa8ff'];
  // a wavy string of twinkle lights from x0 to x1 around height y
  const lights = (x0, x1, y, amp, n, sw = 2.5, r = 5) => {
    let d = `M${x0},${y}`;
    const pts = [];
    for (let i = 1; i <= 24; i++) { const x = x0 + (x1 - x0) * i / 24; d += ` L${x.toFixed(1)},${(y + amp * Math.sin(i / 24 * Math.PI * 2)).toFixed(1)}`; }
    for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, x = x0 + (x1 - x0) * t; pts.push([x, y + amp * Math.sin(t * Math.PI * 2)]); }
    return S(d, OL, sw) + pts.map(([x, yy], i) => E(x.toFixed(1), (yy + r).toFixed(1), r * 0.8, r * 1.15, BULBS[i % BULBS.length], 2.2)).join('');
  };
  const gift = (x, y, w, h, col, ribbon = '#fffdf9') => R(x, y, w, h, 6, col, 3) + R(x + w / 2 - 5, y, 10, h, 0, ribbon, 0) + R(x, y + h * 0.38, w, 9, 0, ribbon, 0) + R(x, y, w, h, 6, 'none', 3) +
    P(`M${x + w / 2},${y} q-16,-14 -18,-2 q4,6 18,2z M${x + w / 2},${y} q16,-14 18,-2 q-4,6 -18,2z`, ribbon, 2.5);
  TT.HATS.push(I('elfhat', 'Toymaker elf hat', c => P('M122,112 Q126,58 190,44 Q252,32 298,72 Q318,90 312,112 Q296,88 268,90 Q282,104 278,114Z', c.fill) +
    S('M168,56 Q230,40 286,78', c.light, 4, 'opacity=".7"') + C(314, 118, 11, GOLD, 3) + S('M308,121 L320,121', OL, 2.5) +
    R(114, 98, 172, 28, 13, '#fffdf9', 4) + [130, 158, 186, 214, 242, 270].map(x => C(x, 112, 4, c.dark, 0)).join('') +
    leaf(150, 98, -150, '#7fcf8f', 2.5, 1.1) + leaf(150, 98, -20, '#7fcf8f', 2.5, 1.1) + C(146, 100, 5, '#ff6f86', 2.5) + C(156, 96, 5, '#ff6f86', 2.5), { event: 'toyshop', locked: 70, evColor: 'mint' }));
  TT.TOPS.push(I('twinklesweater', 'Twinkle light sweater', c => T.longSl(c.fill, c.dark) + T.sl(S('M144,268 L126,296', c.dark, 3, 'stroke-dasharray="5 6"')) + T.body(350, c.fill) +
    lights(132, 268, 274, 9, 6) + lights(132, 268, 314, -9, 6) + TT.star(200, 296, 9, GOLD, 2.5) +
    P('M129,334 L271,334 L272,352 L128,352Z', c.dark, 3) + S('M140,336 L140,350 M156,336 L156,350 M172,336 L172,350 M188,336 L188,350 M212,336 L212,350 M228,336 L228,350 M244,336 L244,350 M260,336 L260,350', c.darker, 2), { event: 'toyshop', locked: 90, evColor: 'strawberry' }));
  TT.BACK.push(I('giftpack', 'Gift backpack', c => ({
    back: R(104, 250, 192, 130, 22, c.fill) + R(190, 250, 20, 130, 0, GOLD, 0) + R(104, 300, 192, 18, 0, GOLD, 0) + R(104, 250, 192, 130, 22, 'none', 4) +
      P('M264,248 q-30,-34 -40,-8 q8,14 40,8z M264,248 q30,-34 40,-8 q-8,14 -40,8z', GOLD, 3) + C(264, 246, 7, GOLD, 3),
    front: SYM(TUBE('M166,250 L160,334', 8, GOLD)) + SYM(C(160, 300, 5, '#fffdf9', 2.5))
  }), { event: 'toyshop', locked: 80, evColor: 'strawberry' }));
  TT.HOLD.push(I('present', 'Wrapped present', c => gift(258, 324, 56, 48, c.fill, '#fffdf9') + R(300, 356, 18, 12, 3, '#fff3c2', 2.5, 'transform="rotate(14 309 362)"') + TT.heart(309, 362, 3, '#ff6f86', 0), { event: 'toyshop', locked: 55, evColor: 'mint' }));
  TT.PETS.push(I('gingerbread', 'Gingersnap', c => {
    const G = '#d9945e';
    return P('M70,386 L92,394 Q100,398 96,404 L84,402 L88,428 Q88,434 82,434 L74,434 L70,420 L66,434 L58,434 Q52,434 52,428 L56,402 L44,404 Q40,398 48,394Z', G, 3) +
      C(70, 372, 15, G, 3) + S('M50,398 q4,-4 8,0 M82,398 q4,-4 8,0 M56,428 q4,-4 8,0 M76,428 q4,-4 8,0', '#fffdf9', 2.5) +
      C(64, 370, 2.4, INK, 0) + C(76, 370, 2.4, INK, 0) + S('M64,377 Q70,382 76,377', '#fffdf9', 2.5) + E(58, 376, 3.5, 2.2, '#ff9ec0', 0) + E(82, 376, 3.5, 2.2, '#ff9ec0', 0) +
      C(70, 400, 3.5, c.fill, 2) + C(70, 412, 3.5, c.fill, 2) + P('M60,388 L70,394 L80,388 L80,396 L70,392 L60,396Z', '#ff6f86', 2);
  }, { event: 'toyshop', locked: 105 }));
  TT.SCENES.push(I('toyworkshop', 'Toy workshop', () => {
    let s = bg('#f6d6b4');
    for (let x = 0; x < 400; x += 44) s += S(`M${x},0 L${x},300`, '#ebc49e', 4);
    // snowy night window
    s += R(28, 70, 120, 110, 14, '#4b4f8a', 4) + C(116, 98, 12, '#fff3c2', 0) + dots(951, 16, '#ffffff', 1.5, 3.2, 76, 170) + P('M30,158 Q70,144 110,156 Q130,150 146,156 L146,178 L30,178Z', '#ffffff', 0) +
      S('M88,70 L88,180 M28,124 L148,124', '#c69c7a', 5) + R(22, 176, 132, 12, 5, '#c69c7a', 3);
    // toy shelf
    s += R(230, 60, 150, 10, 4, '#b98a6d', 3) + R(230, 136, 150, 10, 4, '#b98a6d', 3) +
      R(244, 34, 24, 26, 4, '#ff9ec0', 2.5) + R(272, 40, 20, 20, 4, '#9cd3ff', 2.5) + `<text x="256" y="53" text-anchor="middle" font-family="Sniglet, sans-serif" font-weight="800" font-size="16" fill="#5b3f58">A</text>` +
      C(320, 48, 12, '#ffe17a', 2.5) + S('M308,48 L332,48', '#ff6f86', 3) + C(352, 40, 9, '#c8996e', 2.5) + C(345, 33, 4, '#c8996e', 2) + C(359, 33, 4, '#c8996e', 2) + E(352, 54, 11, 8, '#c8996e', 2.5) +
      R(246, 100, 16, 36, 5, '#ff6f86', 2.5) + C(254, 96, 7, '#ffe1c8', 2.5) + R(246, 88, 16, 8, 2, '#4f4560', 2) + P('M282,136 L298,104 L314,136Z', '#9ee6c0', 2.5) + C(298, 102, 4, GOLD, 2) +
      R(330, 108, 36, 28, 5, '#cfa8ff', 2.5) + C(338, 136, 5, '#5b3f58', 2) + C(358, 136, 5, '#5b3f58', 2);
    // twinkle lights across the top
    s += lights(-10, 410, 14, 12, 12, 2.5, 6);
    // workbench
    s += R(214, 270, 196, 18, 6, '#c08a5e', 3) + R(228, 288, 14, 60, 3, '#b07a4e', 3) + R(384, 288, 14, 60, 3, '#b07a4e', 3) +
      R(250, 248, 50, 22, 4, '#9cd3ff', 2.5) + C(262, 270, 6, '#5b3f58', 2) + C(290, 270, 6, '#5b3f58', 2) + R(318, 256, 6, 14, 2, '#b98a6d', 2) + R(310, 248, 22, 9, 3, '#c9cede', 2.5) +
      S('M352,268 Q360,240 372,250 Q382,262 370,270', '#ff6f86', 4);
    // floor and presents
    s += ground(352, '#c98f62') + dots(952, 14, '#b67c50', 3, 5, 362, 460) +
      gift(126, 418, 40, 32, '#9ee6c0', GOLD) + gift(334, 396, 56, 44, '#cfa8ff', GOLD) + gift(262, 424, 34, 26, '#ffe17a', '#ff6f86');
    return s;
  }));

  /* ================= January: Ice Palace Snow Day ================= */
  const ICE = '#e6f6ff', ICE2 = '#b9dcf2';
  // a six-armed snowflake (outlined, so it shows on white)
  const flake = (x, y, r, col = '#fffdf9', sw = 3) => {
    let d = '';
    for (let i = 0; i < 3; i++) {
      const a = i * Math.PI / 3, dx = r * Math.cos(a), dy = r * Math.sin(a);
      d += `M${(x - dx).toFixed(1)},${(y - dy).toFixed(1)} L${(x + dx).toFixed(1)},${(y + dy).toFixed(1)} `;
    }
    for (let i = 0; i < 6; i++) {
      const a = i * Math.PI / 3, bx = x + r * 0.6 * Math.cos(a), by = y + r * 0.6 * Math.sin(a), k = r * 0.32;
      d += `M${(bx + k * Math.cos(a + 2.4)).toFixed(1)},${(by + k * Math.sin(a + 2.4)).toFixed(1)} L${bx.toFixed(1)},${by.toFixed(1)} L${(bx + k * Math.cos(a - 2.4)).toFixed(1)},${(by + k * Math.sin(a - 2.4)).toFixed(1)} `;
    }
    return S(d, OL, sw + 3) + S(d, col, sw);
  };
  const sparkle = (x, y, r, col = '#ffffff') => P(`M${x},${y - r} Q${x + r * 0.2},${y - r * 0.2} ${x + r},${y} Q${x + r * 0.2},${y + r * 0.2} ${x},${y + r} Q${x - r * 0.2},${y + r * 0.2} ${x - r},${y} Q${x - r * 0.2},${y - r * 0.2} ${x},${y - r}Z`, col, 0);
  // a little ice-palace tower with a pointy roof
  const tower = (x, y, w, h, col, roof) => R(x - w / 2, y - h, w, h, 4, col, 3) + P(`M${x - w / 2 - 5},${y - h + 2} L${x},${y - h - w * 1.1} L${x + w / 2 + 5},${y - h + 2}Z`, roof, 3) +
    R(x - w * 0.18, y - h * 0.7, w * 0.36, h * 0.24, w * 0.18, '#9cc4ff', 2.5);
  TT.HATS.push(I('icecrown', 'Snowflake crown', c => {
    let s = '';
    [[146, 74], [173, 62], [227, 62], [254, 74]].forEach(([x, y]) => { s += P(`M${x - 13},106 L${x},${y} L${x + 13},106Z`, ICE, 3.5) + S(`M${x - 3},100 L${x},${y + 12}`, '#ffffff', 2.5); });
    s += P('M184,106 L200,40 L216,106Z', ICE, 3.5) + S('M197,100 L200,56', '#ffffff', 2.5);
    s += R(130, 98, 140, 26, 13, c.fill, 4) + S('M140,104 L260,104', c.light, 3, 'opacity=".8"');
    s += [152, 176, 224, 248].map(x => C(x, 111, 4.5, '#ffffff', 2.5)).join('') + C(200, 111, 7, ICE, 3);
    return s + flake(200, 38, 13, '#fffdf9', 2.5) + sparkle(140, 70, 6) + sparkle(262, 60, 5);
  }, { event: 'icepalace', locked: 75, evColor: 'sky' }));
  TT.TOPS.push(I('skatedress', 'Figure skater dress', c => {
    let ruffle = 'M118,364';
    for (let i = 0; i < 8; i++) { const x = 118 + i * 20.5; ruffle += ` Q${(x + 10.25).toFixed(1)},${i % 2 ? 380 : 378} ${(x + 20.5).toFixed(1)},364`; }
    return T.longSl(c.fill, '#fffdf9') + T.sl(sparkle(138, 290, 5) + sparkle(126, 306, 4)) +
      P(`M132,318 Q122,340 118,364 ${ruffle.slice(8)} Q278,340 268,318Z`, c.light) + S('M150,334 L142,368 M176,336 L172,372 M200,336 L200,374 M224,336 L228,372 M250,334 L258,368', c.fill, 2.5, 'opacity=".8"') +
      T.body(334, c.fill) + P('M150,242 Q200,272 250,242 L248,256 Q200,286 152,256Z', '#fffdf9', 3) +
      flake(176, 296, 9, '#fffdf9', 2) + flake(226, 304, 7, '#fffdf9', 2) + sparkle(204, 318, 5) + sparkle(160, 316, 4) + sparkle(244, 280, 4) +
      R(130, 326, 140, 10, 5, c.dark, 3);
  }, { event: 'icepalace', locked: 95, evColor: 'periwinkle' }));
  TT.BACK.push(I('icewings', 'Icicle wings', c => ({
    back: SYM(P('M180,278 L148,226 L112,186 L118,214 L76,196 L92,232 L52,234 L88,262 L58,286 L104,292 L80,330 L126,318 L122,350 L156,316 L180,302Z', c.lighter, 4, 'fill-opacity=".85"') +
      S('M178,282 L114,190 M178,286 L78,200 M178,290 L58,236 M178,296 L62,284 M178,300 L84,326 M178,304 L124,346', c.light, 2.5) +
      sparkle(96, 220, 7) + sparkle(84, 300, 6) + sparkle(130, 260, 5))
  }), { event: 'icepalace', locked: 90, evColor: 'sky' }));
  TT.HOLD.push(I('snowglobe', 'Ice palace snow globe', c => {
    const glass = C(288, 296, 32, ICE, 3.5, 'fill-opacity=".9"');
    return glass + tower(270, 314, 13, 22, '#fffdf9', '#cfa8ff') + tower(306, 314, 13, 22, '#fffdf9', '#cfa8ff') + tower(288, 316, 18, 34, '#fffdf9', '#9cd3ff') +
      E(288, 318, 27, 7, '#ffffff', 0) + C(270, 282, 2.4, '#ffffff', 0) + C(304, 276, 2.2, '#ffffff', 0) + C(310, 296, 2.6, '#ffffff', 0) + C(280, 272, 2, '#ffffff', 0) +
      C(288, 296, 32, 'none', 3.5) + S('M266,284 Q270,272 280,266', '#ffffff', 3.5) +
      P('M260,322 L316,322 L322,344 Q288,350 254,344Z', c.fill, 3.5) + S('M264,333 L312,333', c.dark, 2.5) + TT.star(288, 340, 4, GOLD, 1.5);
  }, { event: 'icepalace', locked: 60, evColor: 'lavender' }));
  TT.PETS.push(I('penguin', 'Pebble the penguin', c => {
    const N = '#5f5a7a';
    return E(56, 432, 9, 4, '#ffb36b', 2.5) + E(82, 432, 9, 4, '#ffb36b', 2.5) +
      P('M48,404 Q36,412 38,424 Q46,420 52,414Z M92,404 Q104,412 102,424 Q94,420 88,414Z', N, 3) +
      E(70, 406, 24, 28, N, 3) + E(70, 414, 16, 19, '#fffdf9', 0) + P('M54,388 Q62,398 70,392 Q78,398 86,388 Q84,378 70,378 Q56,378 54,388Z', '#fffdf9', 0) +
      C(62, 389, 2.8, INK, 0) + C(78, 389, 2.8, INK, 0) + C(63, 388, 1, '#ffffff', 0) + C(79, 388, 1, '#ffffff', 0) +
      P('M65,396 L75,396 L70,403Z', '#ffb36b', 2) + E(56, 398, 4, 2.5, '#ff9ec0', 0) + E(84, 398, 4, 2.5, '#ff9ec0', 0) +
      P('M50,404 Q70,414 90,404 L90,412 Q70,422 50,412Z', c.fill, 3) + P('M80,410 L90,432 L98,428 L88,408Z', c.fill, 3) +
      P('M52,384 Q50,362 70,360 Q90,362 88,384 Q70,378 52,384Z', c.fill, 3) + C(70, 356, 6, '#fffdf9', 2.5);
  }, { event: 'icepalace', locked: 105 }));
  TT.SCENES.push(I('icepalace', 'Ice palace', () => {
    let s = bg('#cfe4ff') + `<rect x="-10" y="-10" width="420" height="180" fill="#e9dcff" opacity=".5"/>`;
    // soft aurora ribbons
    s += S('M-10,70 Q90,30 200,70 Q300,110 410,60', '#b5ecd8', 14, 'opacity=".6"') + S('M-10,100 Q110,60 210,96 Q310,130 410,90', '#d8c2ff', 10, 'opacity=".6"');
    s += dots(961, 26, '#ffffff', 1, 2.6, 0, 200, 0.9);
    // far snowy hills
    s += P('M-10,290 Q80,240 180,282 Q280,236 410,276 L410,380 L-10,380Z', '#eef6ff', 0);
    // the ice palace
    s += R(150, 170, 180, 130, 6, ICE, 3.5) + P('M150,170 L150,160 L166,160 L166,170 L182,170 L182,160 L198,160 L198,170 L214,170 L214,160 L230,160 L230,170 L246,170 L246,160 L262,160 L262,170 L278,170 L278,160 L294,160 L294,170 L310,170 L310,160 L330,160 L330,170Z', ICE, 3);
    s += tower(150, 300, 40, 170, ICE, '#cfa8ff') + tower(330, 300, 40, 170, ICE, '#cfa8ff') + tower(240, 300, 54, 200, '#f4faff', '#9cd3ff');
    s += P('M222,300 L222,262 Q240,238 258,262 L258,300Z', '#9cc4ff', 3) + C(250, 282, 2.5, '#fffdf9', 0);
    s += [[186, 200], [294, 200], [186, 240], [294, 240]].map(([x, y]) => R(x - 9, y, 18, 24, 9, '#9cc4ff', 2.5)).join('');
    s += S('M165,180 L170,196 M200,180 L204,192 M282,180 L286,194 M312,180 L316,192', ICE2, 3);
    s += flake(56, 150, 14, '#fffdf9', 3) + C(150, 98, 6, GOLD, 2.5) + C(330, 98, 6, GOLD, 2.5);
    // snowy ground and frozen pond
    s += ground(330, '#f7fbff') + E(270, 392, 120, 26, '#bfe0ff', 3) + S('M190,388 Q220,380 250,386 M290,398 Q320,392 346,396', '#ffffff', 3);
    // snow fort on the right
    s += R(344, 316, 64, 44, 10, '#ffffff', 3.5) + [352, 372, 392].map(x => R(x - 8, 304, 16, 14, 4, '#ffffff', 3)).join('') + S('M344,336 L408,336 M370,316 L370,336 M388,336 L388,360 M356,336 L356,360', ICE2, 2.5);
    s += dots(962, 30, '#ffffff', 1.5, 4, 0, 460, 0.95) + sparkle(120, 140, 8) + sparkle(370, 210, 7) + sparkle(330, 430, 6) + sparkle(196, 446, 5);
    return s;
  }));

  /* ---------------- theme tags for event items ---------------- */
  Object.assign(TT.TAGS.hat, { pumpkinhat: 'spooky autumn party halloween', leafcrown: 'autumn nature harvest fairy' });
  Object.assign(TT.TAGS.top, { mummy: 'spooky halloween', chunkyknit: 'cozy autumn winter harvest', jester: 'party royal music' });
  Object.assign(TT.TAGS.hat, { jesterhat: 'party royal music' });
  Object.assign(TT.TAGS.back, { vampcape: 'spooky fancy halloween' });
  Object.assign(TT.TAGS.neck, { blanketscarf: 'cozy autumn winter harvest' });
  Object.assign(TT.TAGS.hold, { candybucket: 'spooky party food halloween', applepie: 'food chef autumn harvest' });
  Object.assign(TT.TAGS.pet, { jackpal: 'spooky autumn halloween', squirrel: 'autumn nature harvest' });
  Object.assign(TT.TAGS.scene, { pumpkinpatch: 'spooky autumn halloween party', harvestfarm: 'autumn nature garden harvest' });
  Object.assign(TT.TAGS.hat, { elfhat: 'toyshop winter party cozy' });
  Object.assign(TT.TAGS.top, { twinklesweater: 'toyshop winter cozy party' });
  Object.assign(TT.TAGS.back, { giftpack: 'toyshop party' });
  Object.assign(TT.TAGS.hold, { present: 'toyshop party' });
  Object.assign(TT.TAGS.pet, { gingerbread: 'toyshop food winter' });
  Object.assign(TT.TAGS.scene, { toyworkshop: 'toyshop winter cozy party' });
  Object.assign(TT.TAGS.hat, { icecrown: 'icepalace winter royal fancy magic' });
  Object.assign(TT.TAGS.top, { skatedress: 'icepalace winter sporty ballet fancy' });
  Object.assign(TT.TAGS.back, { icewings: 'icepalace winter magic fairy' });
  Object.assign(TT.TAGS.hold, { snowglobe: 'icepalace winter magic' });
  Object.assign(TT.TAGS.pet, { penguin: 'icepalace winter sea' });
  Object.assign(TT.TAGS.scene, { icepalace: 'icepalace winter royal magic' });

  /* ---------------- event challenges ----------------
     These pay like regular challenges. The first time you get 4 stars or more on one during the
     event, you also win its prize item for free. */
  const tg = (tags, min, w, label, tip) => ({ type: 'tags', tags: tags.split(' '), min, w, label, tip });
  const sc = (tags, w, tip) => ({ type: 'scene', tags: tags.split(' '), w, tip });
  const dr = (w = 15) => ({ type: 'dressed', w, tip: 'Finish the outfit: a top, something on the bottom and shoes.' });
  TT.EVENT_CHALLENGES = {
    masquerade: [
      { id: 'ev-trickortreat', text: 'Join the trick-or-treat parade', prize: ['hat', 'pumpkinhat'], rules: [tg('halloween spooky', 2, 35, 'costume pieces', 'Wear a costume: a pumpkin hat, mummy wraps, a vampire cape or bat wings.'), { type: 'hold', tags: ['food', 'halloween'], w: 25, tip: 'Carry a candy pail to collect treats!' }, sc('halloween spooky', 20, 'Head to the pumpkin patch.'), dr(20)] },
      { id: 'ev-masqueball', text: 'Dance at the Monster Masquerade ball', prize: ['back', 'vampcape'], rules: [tg('spooky', 2, 30, 'spooky things', 'Monsters wear capes, masks and witch hats.'), tg('fancy', 2, 30, 'fancy things', 'It\'s a ball, so add fancy touches: a bow tie, pearls or a gown.'), { type: 'notStand', w: 15, tip: 'Strike a dance pose!' }, dr(25)] },
      { id: 'ev-pumpkinphoto', text: 'Pose for a pumpkin patch photo', prize: ['pet', 'jackpal'], rules: [sc('halloween', 30, 'Pick the pumpkin patch scene.'), { type: 'someColors', families: ['orange', 'purple', 'dark'], min: 3, w: 30, tip: 'Use pumpkin colors: orange, purple and midnight.' }, tg('halloween autumn', 1, 20, 'pumpkin things', 'Add something from the patch.'), dr(20)] }
    ],
    harvest: [
      { id: 'ev-harvestfest', text: 'Help out at the harvest festival', prize: ['hat', 'leafcrown'], rules: [tg('harvest autumn', 3, 40, 'harvest things', 'Try a leaf crown, a chunky sweater or a blanket scarf.'), sc('harvest autumn', 25, 'Head to the harvest farm or the autumn park.'), { type: 'someColors', families: ['orange', 'brown', 'yellow', 'red'], min: 2, w: 15, tip: 'Use leafy colors: orange, red, yellow or brown.' }, dr(20)] },
      { id: 'ev-cocoa', text: 'Cozy up with cocoa on a chilly day', prize: ['top', 'chunkyknit'], rules: [tg('cozy', 3, 45, 'cozy things', 'Bundle up: a chunky sweater, a scarf, slippers or a beanie.'), { type: 'hold', tags: ['food', 'cozy', 'sleepy'], w: 20, tip: 'Hold something warm and snuggly, like a teacup or a pie.' }, { type: 'eyes', ids: ['happy', 'sleepy', 'sparkle'], w: 15, tip: 'Make your critter look happy and cozy.' }, dr(20)] },
      { id: 'ev-feast', text: 'Bring a pie to the thankful feast', prize: ['pet', 'squirrel'], rules: [{ type: 'hold', tags: ['harvest', 'food'], w: 30, tip: 'Bring something yummy, like an apple pie.' }, tg('fancy harvest', 2, 30, 'nice things', 'Dress a little nice for the feast: a bow, a scarf or a sweater.'), sc('harvest autumn cozy', 20, 'The harvest farm is perfect.'), dr(20)] }
    ],
    toyshop: [
      { id: 'ev-wrapping', text: 'Help the toymakers wrap presents', prize: ['hat', 'elfhat'], rules: [tg('toyshop', 2, 35, 'toy workshop things', 'Dress like a toymaker: an elf hat, a twinkle light sweater or a gift backpack.'), { type: 'hold', tags: ['toyshop', 'party'], w: 25, tip: 'Hold a wrapped present (or something fun for a party).' }, sc('toyshop winter', 20, 'Head to the toy workshop.'), dr(20)] },
      { id: 'ev-lightparade', text: 'Lead the twinkly holiday parade', prize: ['top', 'twinklesweater'], rules: [tg('winter cozy', 2, 30, 'wintry things', 'Bundle up: a sweater, a scarf, a beanie or boots.'), { type: 'someColors', families: ['red', 'green', 'white'], min: 2, w: 30, tip: 'Use holiday colors: red, green and white.' }, { type: 'notStand', w: 15, tip: 'Wave or march! Pick a fun pose.' }, dr(25)] },
      { id: 'ev-snowynight', text: 'Deliver toys on a snowy night', prize: ['pet', 'gingerbread'], rules: [sc('winter toyshop', 25, 'Pick a snowy scene or the toy workshop.'), tg('winter', 2, 30, 'snowy-night things', 'Keep warm: a scarf, mittens, boots or a cozy hat.'), tg('toyshop party', 1, 25, 'a present', 'Bring a present to deliver!'), dr(20)] }
    ],
    icepalace: [
      { id: 'ev-skating', text: 'Twirl on the frozen pond', prize: ['top', 'skatedress'], rules: [tg('icepalace winter', 2, 35, 'icy things', 'Skate in style: a figure skater dress, a snowflake crown, a scarf or boots.'), { type: 'notStand', w: 20, tip: 'Strike a skating pose: wave, dance or leap!' }, sc('icepalace winter', 20, 'Head to the ice palace or the snow day scene.'), dr(25)] },
      { id: 'ev-snowfort', text: 'Build a snow fort with Pebble', prize: ['pet', 'penguin'], rules: [tg('winter cozy', 3, 40, 'warm things', 'Bundle up: a beanie, a scarf, a puffer jacket and boots.'), { type: 'someColors', families: ['white', 'blue'], min: 2, w: 20, tip: 'Use snowy colors: white and icy blue.' }, sc('winter', 20, 'Pick a snowy scene, like the ice palace.'), dr(20)] },
      { id: 'ev-iceball', text: 'Dance at the sparkly Ice Palace ball', prize: ['hat', 'icecrown'], rules: [tg('icepalace', 1, 25, 'ice palace things', 'Add something icy: icicle wings, a snow globe or a skater dress.'), tg('fancy royal', 2, 30, 'fancy things', 'It\'s a royal ball: try a crown, pearls or a gown.'), sc('icepalace royal', 20, 'Pick the ice palace scene.'), dr(25)] }
    ]
  };
  TT.eventChallenges = id => TT.EVENT_CHALLENGES[id] || [];
  /* event progress lives in progress.events: { [eventId]: { prizes: [challengeId…], stars: {challengeId: best} } } */
  TT.eventState = id => { const P = TT.progress; P.events = P.events || {}; return (P.events[id] = P.events[id] || { prizes: [], stars: {} }); };
  /* called after judging an event challenge; returns the prize item if one was just won */
  TT.eventJudged = function (ch, stars) {
    const ev = TT.currentEvent();
    if (!TT.eventChallenges(ev.id).includes(ch)) return null;
    const es = TT.eventState(ev.id);
    es.stars[ch.id] = Math.max(es.stars[ch.id] || 0, stars);
    let won = null;
    if (stars >= 4 && ch.prize && !es.prizes.includes(ch.id)) {
      es.prizes.push(ch.id);
      const [slot, id] = ch.prize;
      const it = TT.itemOf(slot, id);
      if (it && TT.isLocked(slot, it)) { TT.progress.unlocked.push(`${slot}:${id}`); won = { slot, item: it }; }
      else if (it) won = { slot, item: it, had: true };
    }
    TT.saveProgress();
    return won;
  };
  /* a thumbnail of an event item in its own nice color */
  TT.eventThumb = function (slot, it, look) {
    const s2 = JSON.parse(JSON.stringify(look));
    s2[slot] = Object.assign({}, s2[slot] || {}, { id: it.id, color: it.evColor || (s2[slot] && s2[slot].color) || 'bubblegum', color2: null, pattern: 'solid' });
    return TT.thumb(slot, it, s2);
  };
  TT.eventItems = ev => (ev.items || []).map(([slot, id]) => ({ slot, item: TT.itemOf(slot, id) })).filter(x => x.item);
  TT.applyPrices(); // event items and scenes cost stitches too (prizes can still be won free)
})(window.TT);
