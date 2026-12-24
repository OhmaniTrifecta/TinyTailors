/* Tiny Tailors — stitches (the coins), unlocks, daily streaks, favorites and settings.
   Everything is saved on this device. */
(function (TT) {
  const KEY = 'tinytailors.progress';
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || null; } catch (e) { return null; } };
  /* ECONOMY: bump this to wipe every player's progress once (Dec 2026: everything costs stitches, start with only the cockatiel).
     wipeGame() erases stitches, unlocks, used codes, closet, house, shop and games; it keeps sound/text settings. */
  const ECONOMY = 2;
  TT.wipeGame = function () {
    let settings = null; try { settings = (JSON.parse(localStorage.getItem(KEY)) || {}).settings || null; } catch (e) { }
    try {
      Object.keys(localStorage).filter(k => (k.startsWith('tinytailors.') || k.startsWith('tt-')) && k !== 'tinytailors.welcomed' && k !== 'tt-rh-offset')
        .forEach(k => localStorage.removeItem(k));
      localStorage.setItem(KEY, JSON.stringify({ economy: ECONOMY, settings }));
    } catch (e) { }
  };
  { const old = load(); if (old && old.economy !== ECONOMY) TT.wipeGame(); }
  const fresh = () => ({ economy: ECONOMY, stitches: 0, unlocked: [], daily: { date: '', best: 0 }, streak: 0, lastDaily: '', best: {}, perDay: {}, favs: [], fabrics: [], seen: {},
    settings: { sound: true, speak: false, calm: false, big: false, look25: false } });
  const P = Object.assign(fresh(), load() || {});
  P.settings = Object.assign(fresh().settings, P.settings || {});
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(P)); } catch (e) { } };
  TT.progress = P;
  TT.LOOK.on = !!P.settings.look25; // the 2.5D look (a setting)
  TT.saveProgress = save;

  /* ---------- prices: everything costs stitches ----------
     Only the starter set is free: the cockatiel, its natural feathers, the first eyes and mouth, the first color,
     plain (solid) fabric, the Tailor shop scene and the Stand pose. Items that already had a price keep it. */
  TT.STARTER = { animal: ['cockatiel'], eyes: [TT.EYES[0].id], mouth: [TT.MOUTHS[0].id], color: [TT.COLORS[0].id], fur: ['natural'],
    pattern: ['solid'], scene: ['tailor'], pose: ['stand'] };
  TT.BASE_PRICE = { animal: 150, eyes: 20, mouth: 20, blush: 15, hair: 30, top: 40, bottom: 35, shoes: 30, hat: 30, face: 25, neck: 25,
    back: 50, hold: 30, pet: 60, scene: 50, fx: 40, pose: 25, color: 15, fur: 30, pattern: 25 };
  TT.applyPrices = function () {
    const lists = Object.assign({}, ...Object.entries(TT.SLOTS).map(([k, S]) => ({ [k]: S.items })), { color: TT.COLORS, fur: TT.FUR, pattern: TT.PATTERNS });
    for (const [kind, list] of Object.entries(lists)) list.forEach(it => {
      if ((TT.STARTER[kind] || []).includes(it.id)) delete it.locked;
      else if (!it.locked && TT.BASE_PRICE[kind]) it.locked = TT.BASE_PRICE[kind];
    });
  };
  TT.applyPrices(); // run again at the end of events.js, which adds the monthly items
  // mixing your own colors is a one-time buy
  TT.MIXER = { id: 'mixer', name: 'Color mixer', locked: 120 };

  /* ---------- unlocks ---------- */
  const key = (kind, id) => `${kind}:${id}`;
  TT.isLocked = (kind, obj) => !!(obj && obj.locked) && !P.unlocked.includes(key(kind, obj.id));
  TT.unlock = function (kind, obj) {
    if (!TT.isLocked(kind, obj)) return true;
    if (P.stitches < obj.locked) return false;
    P.stitches -= obj.locked;
    P.unlocked.push(key(kind, obj.id));
    save();
    return true;
  };
  /* lucky wheel: 10 spaces, each 1 in 10:
       the item · all your stitches back · half back · a free spin · 6 misses
     Refunds give back what that spin cost (a free spin cost nothing, so it refunds nothing).
     With refunds and free spins, winning takes about 7.65 spins' worth of stitches on average, so a spin
     costs about 16% of the item's price, and never so little that spinning beats just buying it.
     Only Rare items and up (SPIN_MIN_PRICE+) have a wheel.
     The result is decided (and saved) the moment you spin, so closing the window can't lose a prize. */
  TT.SPIN_MIN_PRICE = 80;
  TT.SPIN_SPACES = ['win', 'miss', 'refund', 'miss', 'again', 'miss', 'half', 'miss', 'miss', 'miss'];
  TT.spinCost = obj => {
    let c = Math.max(10, Math.round(obj.locked * 0.16 / 5) * 5);
    while (c * 7.65 <= obj.locked * 1.1) c += 5; // on average, always a bit more than buying
    return c;
  };
  TT.canWheel = obj => !!(obj && obj.locked >= TT.SPIN_MIN_PRICE);
  TT.freeSpins = () => P.freeSpins || 0;
  TT.spinFor = function (kind, obj) {
    const cost = TT.spinCost(obj);
    if (!TT.canWheel(obj) || !TT.isLocked(kind, obj)) return null;
    const free = (P.freeSpins || 0) > 0;
    if (!free && P.stitches < cost) return null;
    const paid = free ? 0 : cost;
    if (free) P.freeSpins--; else P.stitches -= cost;
    const space = Math.floor(Math.random() * TT.SPIN_SPACES.length);
    const outcome = TT.SPIN_SPACES[space];
    let back = 0;
    if (outcome === 'win') P.unlocked.push(key(kind, obj.id));
    if (outcome === 'refund') back = paid;
    if (outcome === 'half') back = Math.ceil(paid / 2);
    if (outcome === 'again') P.freeSpins = (P.freeSpins || 0) + 1;
    P.stitches += back;
    save();
    return { space, outcome, win: outcome === 'win', back, paid };
  };
  /* daily wheel: one free spin a day for stitches (it doesn't count toward the challenge cap).
     20 equal spaces, so the 1000-stitch jackpot is exactly 1 in 20 (5%). The result is saved the moment you spin. */
  TT.DAILY_WHEEL = [1000, 5, 10, 3, 8, 5, 15, 3, 10, 5, 25, 3, 8, 5, 10, 3, 8, 5, 8, 3];
  TT.dailyWheelReady = () => P.wheelDay !== TT.todayKey();
  TT.spinDaily = function () {
    if (!TT.dailyWheelReady()) return null;
    const space = Math.floor(Math.random() * TT.DAILY_WHEEL.length);
    const prize = TT.DAILY_WHEEL[space];
    P.wheelDay = TT.todayKey(); P.stitches += prize; save();
    return { space, prize, jackpot: space === 0 };
  };
  /* rarity tiers by price, shown on price tags and in the unlock window */
  TT.rarity = n => n >= 220 ? { id: 'legend', name: 'Legendary' } : n >= 150 ? { id: 'super', name: 'Super rare' } : n >= 80 ? { id: 'rare', name: 'Rare' } : { id: 'common', name: 'Common' };
  TT.countUnlockables = function () {
    let total = 0, got = 0;
    const visit = (kind, list) => list.forEach(o => { if (o.locked) { total++; if (!TT.isLocked(kind, o)) got++; } });
    for (const [slot, S] of Object.entries(TT.SLOTS)) visit(slot, S.items);
    visit('color', TT.COLORS); visit('fur', TT.FUR); visit('pattern', TT.PATTERNS);
    return { total, got };
  };

  /* ---------- earning stitches ---------- */
  TT.earn = function (n) { P.stitches += n; save(); return n; };
  // small daily rewards, e.g. first photo of the day
  TT.dailyBonus = function (what, n, maxPerDay = 1) {
    const day = TT.todayKey();
    const k = `${day}:${what}`;
    const used = P.perDay[k] || 0;
    if (used >= maxPerDay) return 0;
    P.perDay[k] = used + 1;
    // forget old days so storage stays small
    for (const kk of Object.keys(P.perDay)) if (!kk.startsWith(day)) delete P.perDay[kk];
    save();
    return TT.earn(n);
  };
  /* ---------- the game stitch formula ----------
     reward = max(1, round(base × DECAY^n))
       base = how well you did (by stars: 4, 8, 14, 20; a perfect 5-star game pays a flat 100, see rewardGame)
       n    = how many times this same game already paid today (resets at midnight)
     No daily limit on games: a new game pays full, replaying the same one pays less each time,
     bottoming out at 1 stitch. (Challenges, fashion shows and photos keep their own daily rules.) */
  TT.DECAY = 0.7;
  TT.GAME_BASE = [0, 4, 8, 14, 20, 24]; // by stars (doubled Dec 2026)
  const tidy = day => { for (const kk of Object.keys(P.perDay)) if (!kk.startsWith(day)) delete P.perDay[kk]; for (const kk of Object.keys(P.best)) if (!kk.startsWith(day)) delete P.best[kk]; };
  TT.timesPaid = event => P.perDay[`${TT.todayKey()}:ev:${event}`] || 0;
  TT.rewardFor = (event, base) => base > 0 ? Math.max(1, Math.round(base * Math.pow(TT.DECAY, TT.timesPaid(event)))) : 0;
  TT.rewardEvent = function (event, base) {
    const day = TT.todayKey(); tidy(day);
    const earned = TT.rewardFor(event, base);
    if (earned) { P.perDay[`${day}:ev:${event}`] = TT.timesPaid(event) + 1; P.stitches += earned; }
    save();
    return { earned, times: TT.timesPaid(event) };
  };

  /* challenge rewards, with guards against spamming:
     - you must earn at least MIN_STARS stars (a score of 55+) to get anything
     - each challenge pays only once a day, and only for stars above your best today
     - regular challenges pay at most DAILY_CAP stitches a day (the daily challenge doesn't count toward it) */
  TT.MIN_STARS = 3;
  TT.MIN_SCORE = 55;
  TT.DAILY_CAP = 100;
  TT.challengeCapLeft = () => Math.max(0, TT.DAILY_CAP - (P.perDay[`${TT.todayKey()}:chcap`] || 0));
  TT.rewardChallenge = function (chId, stars, isDaily) {
    const day = TT.todayKey();
    const k = `${day}:${chId}`;
    for (const kk of Object.keys(P.best)) if (!kk.startsWith(day)) delete P.best[kk];
    for (const kk of Object.keys(P.perDay)) if (!kk.startsWith(day)) delete P.perDay[kk];
    const before = P.best[k] || 0;
    let earned = 0, streakUp = false, reason = null;
    if (stars < TT.MIN_STARS) reason = 'low';
    else if (stars <= before) reason = 'nobetter';
    else {
      const base = before >= TT.MIN_STARS ? before : 0;
      let pay = (stars - base) * 3 * (isDaily ? 2 : 1);
      if (!isDaily) {
        const left = TT.challengeCapLeft();
        if (left <= 0) { pay = 0; reason = 'cap'; }
        else if (pay > left) { pay = left; reason = 'capped'; }
        P.perDay[`${day}:chcap`] = (P.perDay[`${day}:chcap`] || 0) + pay;
      }
      P.best[k] = stars;
      earned += pay;
    }
    if (isDaily && stars >= TT.MIN_STARS && P.daily.date !== day) {
      const y = new Date(); y.setDate(y.getDate() - 1);
      const yk = `${y.getFullYear()}-${String(y.getMonth() + 1).padStart(2, '0')}-${String(y.getDate()).padStart(2, '0')}`;
      P.streak = P.lastDaily === yk ? P.streak + 1 : 1;
      P.lastDaily = day; P.daily = { date: day, best: stars };
      earned += Math.min(10, P.streak * 2);
      streakUp = true;
    }
    P.stitches += earned; save();
    return { earned, streak: P.streak, streakUp, reason, capLeft: TT.challengeCapLeft() };
  };
  TT.dailyDone = () => P.daily.date === TT.todayKey();

  /* mini-games: base by stars, same formula */
  /* a perfect game (5 stars) always pays PERFECT_GAME, every time; 1-4 stars use the formula above */
  TT.PERFECT_GAME = 100;
  TT.rewardGame = function (id, stars) {
    if (stars < 5) return TT.rewardEvent('game:' + id, TT.GAME_BASE[Math.max(0, Math.min(5, stars))]);
    const day = TT.todayKey(), ev = 'game:' + id;
    P.perDay[`${day}:ev:${ev}`] = TT.timesPaid(ev) + 1; P.stitches += TT.PERFECT_GAME; save();
    return { earned: TT.PERFECT_GAME, times: TT.timesPaid(ev) };
  };
  TT.gameNext = id => TT.PERFECT_GAME;

  /* ---------- secret codes ----------
     Only scrambled (SHA-256) versions of the codes live here, so reading this file doesn't reveal them.
     Each code works once per device; redeemed codes are remembered in progress.codes. */
  const CODES = {
    '95c44aaa7059e6751ecdea43c08fd199863f03f5a9566a946c22e93fb6e12faa': { stitches: 1000 },
    '39f94fce9252edfc4202449fe4cc4f8b1b4d4ca6738be17f7d779898f7761722': { stitches: 1000 },
    '7eef12ae132cf351b92ac312965b578651922c841c0d56f3f637cbdce44ec708': { stitches: 1000 },
    'a51a6c4012471ff411c5c35158020c874a5894a02d2bb09c454bc466d65ec6e8': { stitches: 1000 },
    'ce448ef1dff0ecc0fc1780c64174659f0835244df6d7fa6093bc91216a58aeec': { stitches: 1000 },
    'c26c6b560afba8fb456b2c0a8ad1f2766547110d00a57dc9bc5d5482aa55d0ec': { stitches: 1000 },
    'bd6f451a54ac7f935db7e0f8029909cf30310ca024e84633bcb9225aa7be363f': { stitches: 1000 },
    '3d2834e553bb1c472d6f6eb0e9cd42b3668bc1759828715da88b424a17155c1b': { stitches: 1000 },
    'ac654570f720515a97b4dd53faf6e2a7231c0ad066896ea2bee82c7b76360a81': { stitches: 1000 },
    '3bd7168c21456648d32b2743c38669e66f673d7b492aeb76fe0143e184a37468': { stitches: 1000 },
    '9b864b4964786b451603d5fbe81c1c7ff2992fac8c98dbb04be863e435af148d': { all: true },
    '992173bbf0f7d5f042bfbc1bf69ca47c578d55ff6476f3824c93ac972ae1d833': { reset: true }
  };
  // tiny SHA-256 (works everywhere, even where crypto.subtle isn't available)
  function sha256(str) {
    const K = [], H = [];
    let n = 2, c = 0;
    const frac = x => ((x - Math.floor(x)) * 4294967296) >>> 0;
    while (c < 64) { let p = true; for (let d = 2; d * d <= n; d++) if (n % d === 0) { p = false; break; } if (p) { if (c < 8) H[c] = frac(Math.pow(n, 1 / 2)); K[c++] = frac(Math.pow(n, 1 / 3)); } n++; }
    const bytes = unescape(encodeURIComponent(str)).split('').map(ch => ch.charCodeAt(0));
    const bitLen = bytes.length * 8;
    bytes.push(0x80); while (bytes.length % 64 !== 56) bytes.push(0);
    for (let i = 7; i >= 0; i--) bytes.push(i > 3 ? 0 : (bitLen >>> (i * 8)) & 255);
    const rotr = (x, s) => (x >>> s) | (x << (32 - s));
    for (let o = 0; o < bytes.length; o += 64) {
      const w = [];
      for (let i = 0; i < 16; i++) w[i] = (bytes[o + 4 * i] << 24) | (bytes[o + 4 * i + 1] << 16) | (bytes[o + 4 * i + 2] << 8) | bytes[o + 4 * i + 3];
      for (let i = 16; i < 64; i++) {
        const s0 = rotr(w[i - 15], 7) ^ rotr(w[i - 15], 18) ^ (w[i - 15] >>> 3), s1 = rotr(w[i - 2], 17) ^ rotr(w[i - 2], 19) ^ (w[i - 2] >>> 10);
        w[i] = (w[i - 16] + s0 + w[i - 7] + s1) | 0;
      }
      let [a, b, cc, d, e, f, g, h] = H;
      for (let i = 0; i < 64; i++) {
        const t1 = (h + (rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25)) + ((e & f) ^ (~e & g)) + K[i] + w[i]) | 0;
        const t2 = ((rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22)) + ((a & b) ^ (a & cc) ^ (b & cc))) | 0;
        h = g; g = f; f = e; e = (d + t1) | 0; d = cc; cc = b; b = a; a = (t1 + t2) | 0;
      }
      [a, b, cc, d, e, f, g, h].forEach((v, i) => { H[i] = (H[i] + v) | 0; });
    }
    return H.map(v => (v >>> 0).toString(16).padStart(8, '0')).join('');
  }
  TT.unlockEverything = function () {
    let n = 0;
    const visit = (kind, list) => list.forEach(o => { if (o.locked && TT.isLocked(kind, o)) { P.unlocked.push(key(kind, o.id)); n++; } });
    for (const [slot, S] of Object.entries(TT.SLOTS)) visit(slot === 'animal' ? 'animal' : slot, S.items);
    visit('color', TT.COLORS); visit('fur', TT.FUR); visit('pattern', TT.PATTERNS); visit('tool', [TT.MIXER]);
    save();
    return n;
  };
  /* returns { ok, stitches } or { ok, all, count } or { error: 'bad' | 'used' } */
  TT.redeemCode = function (text) {
    const word = String(text || '').toLowerCase().replace(/[^a-z0-9]/g, '');
    if (!word) return { error: 'bad' };
    const h = sha256('tinytailors-secret:' + word);
    const prize = CODES[h];
    if (!prize) return { error: 'bad' };
    if (prize.reset) return { ok: true, reset: true }; // the app asks "are you sure?" and then calls TT.wipeGame()
    P.codes = P.codes || [];
    if (P.codes.includes(h)) return { error: 'used' };
    P.codes.push(h);
    if (prize.all) { const count = TT.unlockEverything(); return { ok: true, all: true, count }; }
    P.stitches += prize.stitches; save();
    return { ok: true, stitches: prize.stitches };
  };

  /* ---------- favorites ---------- */
  TT.isFav = (slot, id) => P.favs.includes(`${slot}:${id}`);
  TT.toggleFav = (slot, id) => { const k = `${slot}:${id}`; const i = P.favs.indexOf(k); i >= 0 ? P.favs.splice(i, 1) : P.favs.push(k); save(); return i < 0; };
})(window.TT);
