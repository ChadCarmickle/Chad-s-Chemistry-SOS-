/* ===========================================================================
 * game.js - Chad's Chemistry SOS: game logic, drawing and quiz modes.
 * Plain script (no build step). Load order: game.js, intro.js, tutorial.js, main.js.
 * ======================================================================== */

// ---------- GAME CONSTANTS ----------
// Canvas size (W x H), tile size (C) and the board origin (X0, Y0).
const W = 840,
  H = 600,
  C = 46,
  X0 = 6,
  Y0 = 14,
  TAU = Math.PI * 2;
const BOARD_HEADROOM = 42;
const cv = document.getElementById("c");
let g = cv.getContext("2d");
// Preserve the 840 × 600 gameplay coordinates while rendering crisply on high-DPI screens.
let boardScale = 1;
function sizeBoard() {
  const width = cv.getBoundingClientRect().width || W;
  const scale = Math.max(1, Math.min(3, Math.ceil(width * (window.devicePixelRatio || 1) / W)));
  if (cv.width !== W * scale || cv.height !== (H + BOARD_HEADROOM) * scale) {
    cv.width = W * scale;
    cv.height = (H + BOARD_HEADROOM) * scale;
  }
  boardScale = scale;
}
function resetBoardTransform() { g.setTransform(boardScale, 0, 0, boardScale, 0, BOARD_HEADROOM * boardScale); }
sizeBoard();
window.addEventListener("resize", sizeBoard);
if (typeof ResizeObserver !== "undefined") new ResizeObserver(sizeBoard).observe(cv);
const $ = (i) => document.getElementById(i);
// ---------- ELEMENT DATA ----------
// Symbols and atomic weights indexed by atomic number (index 0 is unused).
const SY =
  "_ H He Li Be B C N O F Ne Na Mg Al Si P S Cl Ar K Ca Sc Ti V Cr Mn Fe Co Ni Cu Zn Ga Ge As Se Br Kr Rb Sr Y Zr Nb Mo Tc Ru Rh Pd Ag Cd In Sn Sb Te I Xe Cs Ba La Ce Pr Nd Pm Sm Eu Gd Tb Dy Ho Er Tm Yb Lu Hf Ta W Re Os Ir Pt Au Hg Tl Pb Bi Po At Rn Fr Ra Ac Th Pa U Np Pu Am Cm Bk Cf Es Fm Md No Lr Rf Db Sg Bh Hs Mt Ds Rg Cn Nh Fl Mc Lv Ts Og".split(
    " ",
  );
const WT =
  "0 1.008 4.003 6.94 9.012 10.81 12.011 14.007 15.999 18.998 20.18 22.99 24.305 26.982 28.085 30.974 32.06 35.45 39.948 39.098 40.078 44.956 47.867 50.942 51.996 54.938 55.845 58.933 58.693 63.546 65.38 69.723 72.63 74.922 78.971 79.904 83.798 85.468 87.62 88.906 91.224 92.906 95.95 98 101.07 102.906 106.42 107.868 112.414 114.818 118.71 121.76 127.6 126.904 131.293 132.905 137.327 138.905 140.116 140.908 144.242 145 150.36 151.964 157.25 158.925 162.5 164.93 167.259 168.934 173.045 174.967 178.486 180.948 183.84 186.207 190.23 192.217 195.084 196.967 200.592 204.38 207.2 208.98 209 210 222 223 226 227 232.038 231.036 238.029 237 244 243 247 247 251 252 257 258 259 266 267 268 269 270 277 278 281 282 285 286 289 290 293 294 294"
    .split(" ")
    .map(Number);
// P[z] = [column, row] of element z on the board; CAT[z] = family index into CL / NM.
const P = [],
  CAT = [];
for (let z = 1; z <= 118; z++) {
  let c, r;
  if (z == 1) [c, r] = [0, 0];
  else if (z == 2) [c, r] = [17, 0];
  else if (z <= 4) [c, r] = [z - 3, 1];
  else if (z <= 10) [c, r] = [z + 7, 1];
  else if (z <= 12) [c, r] = [z - 11, 2];
  else if (z <= 18) [c, r] = [z - 1, 2];
  else if (z <= 36) [c, r] = [z - 19, 3];
  else if (z <= 54) [c, r] = [z - 37, 4];
  else if (z <= 56) [c, r] = [z - 55, 5];
  else if (z <= 71) [c, r] = [z - 55, 8];
  else if (z <= 86) [c, r] = [z - 69, 5];
  else if (z <= 88) [c, r] = [z - 87, 6];
  else if (z <= 103) [c, r] = [z - 87, 9];
  else [c, r] = [z - 101, 6];
  P[z] = [c, r];
  const a = (...l) => l.includes(z);
  CAT[z] = a(3, 11, 19, 37, 55, 87)
    ? 0
    : a(4, 12, 20, 38, 56, 88)
      ? 1
      : z >= 57 && z <= 71
        ? 6
        : z >= 89 && z <= 103
          ? 7
          : a(2, 10, 18, 36, 54, 86, 118)
            ? 5
            : a(9, 17, 35, 53, 85, 117)
              ? 4
              : a(1, 6, 7, 8, 15, 16, 34)
                ? 3
                : a(5, 14, 32, 33, 51, 52)
                  ? 2
                  : a(13, 31, 49, 50, 81, 82, 83, 84, 113, 114, 115, 116)
                    ? 8
                    : 9;
}
// One colour per element family.
const CL = [
  "#e5744b",
  "#e8a33c",
  "#d6c443",
  "#5dbb6a",
  "#3fb8a6",
  "#4aa3df",
  "#8a7fe0",
  "#c471c4",
  "#d9667f",
  "#8c97a8",
];

// ---------- GAME STATE ----------
// S is the saved game. order = element being hauled, load = cargo on the truck.
// S is the saved game. m = cash, cap / spd / nb = truck-bed, engine and robot upgrade levels,
// done[z] = element z delivered, rem[z] = weight still to deliver (it starts at the atomic weight).
// Quiz modes swap in a blank copy (see setMode), so a quiz can never touch your save.
let S = { m: 0, cap: 0, spd: 0, nb: 0, range: 0, done: [], rem: WT.slice() };
try {
  const o = JSON.parse(localStorage.getItem("pf1"));
  if (o && o.rem && o.rem.length == 119) S = o;
} catch (e) {}
// Persist the Freight game (never saves while a quiz mode is active).
const save = () => {
  if (Q) return;
  try {
    localStorage.setItem("pf1", JSON.stringify(S));
  } catch (e) {}
};
// Runtime-only variables (never saved): INTRO = cutscene state or null, order = element the truck hauls,
// load = units on the truck, shake = screen-shake strength, msg / msgT = hint text and seconds left,
// nDone = how many elements are delivered.
let INTRO = null,
  order = 0,
  load = 0,
  shake = 0,
  msg = "",
  msgT = 0,
  nDone = 0;
// T = the player truck: position (x, y), heading a in radians, signed speed v in px/s.
// K = keys currently held (lower-case names), PT = particles, FL = floating "+$" texts,
// AN = puzzle-piece snap animations that are playing right now.
const T = { x: 130, y: 545, a: 0, v: 0 },
  K = {},
  PT = [],
  FL = [],
  AN = [];
// Upgrade formulas: truck capacity, speed (px/s) and the upgrade prices.
// ---------- TUNING KNOBS (change these numbers to rebalance the game) ----------
const MAX_PARTICLES = 160;
const SPEED = 1.35; // overall pace: multiplies truck and robot driving speed
const DROP_R = 70; // fixed quiz proximity, independent of Freight upgrades
const DELIVERY_RADII = [32, 50, 75, 105, 140, 180];
const DELIVERY_PRICES = [25, 50, 100, 200, 400];
const rangeLevel = () => Number.isInteger(S.range) ? Math.max(0, Math.min(DELIVERY_RADII.length - 1, S.range)) : 0;
const deliveryRadius = () => DELIVERY_RADII[rangeLevel()];
let rangePreview = 0, depotReloadDelay = 0;
const FAILS_FOR_SOLUTION = 3; // wrong drops in one quiz round before the Solution button unlocks
let moved = false; // becomes true when the truck first moves (hides the "how to drive" bubble)
// Early-game payout multiplier: the first deliveries pay a lot so upgrades arrive quickly, then it tapers off.
const earlyBoost = () => (nDone < 8 ? 4 : nDone < 25 ? 2.5 : 1.5);
// held("w", "arrowup") is true while any of the listed keys is down.
const held = (...keys) => keys.some((k) => K[k]);

// cap(): units the truck carries, +45% per bed level.   spd(): top speed in px/s (195 base, +28 per level, times SPEED).
// cc() / sc(): upgrade prices; they grow 1.7x and 1.8x per level so the first upgrades are cheap.
const MAX_DELIVERY_TRIPS = 5, BED_UPGRADES = 4, MAX_TRAILERS = 3, MAX_CARGO_LEVEL = BED_UPGRADES + MAX_TRAILERS;
const capacityAt = level => 5 * 1.45 ** Math.max(0, level);
const trailerCount = (level = S.cap) => Math.max(0, Math.min(MAX_TRAILERS, Math.floor(level) - BED_UPGRADES));
const tripsRequired = (z, capacity = cap()) => Math.ceil(WT[z] / capacity);
const weightLocked = z => !S.done[z] && tripsRequired(z) > MAX_DELIVERY_TRIPS;
const cap = () => capacityAt(S.cap),
  spd = () => (195 + 28 * S.spd) * SPEED,
  cc = () => Math.round(15 * 1.7 ** S.cap),
  sc = () => Math.round(25 * 1.8 ** S.spd);
if (!S.nb) S.nb = 0;
S.range = rangeLevel();
// Migrate old ten-element milestones without retroactively queuing attacks.
const CAT_INTERVAL = 5;
if (!Number.isInteger(S.catRestoreCount)) S.catRestoreCount = S.done.filter(Boolean).length;
if (!Number.isInteger(S.catPending) || S.catPending < 0) S.catPending = 0;
// ---------- ROBOTS AND GLOBAL FLAGS ----------
// DL = per-tile delay of the top-to-bottom win wave; ORD = tiles in that order; WORD = by weight.
// win = win-animation state (null until you finish).
// Q = quiz state (null in Freight).   MAIN = the real game state while a quiz borrows S.
let win = null,
  Q = null,
  MAIN = S;
// DL[z] = seconds after the win animation starts that element z jumps: 0.4 s per table row plus
// 0.03 s per column, so the shine runs top to bottom and left to right inside each row.
const DL = [];
for (let z = 1; z <= 118; z++) DL[z] = P[z][1] * 0.4 + P[z][0] * 0.03;
// ORD = elements sorted by DL (the order the wave reaches them), WORD = elements sorted by weight (used by hints).
const ORD = Array.from({ length: 118 }, (_, i) => i + 1).sort((a, b) => DL[a] - DL[b]),
  WORD = Array.from({ length: 118 }, (_, i) => i + 1).sort((a, b) => WT[a] - WT[b] || a - b);
// lift(z) = 0 when tile z is not jumping, otherwise 0..1 progress through its 0.7 s jump.
const lift = (z) => {
  if (!win) return 0;
  const u = (win.t - DL[z]) / 0.7;
  return u > 0 && u < 1 ? u : 0;
};
// B = the robot crew (see addBot).   botCap / botSp / botCost = robot capacity (40% of the truck), speed, price.
const B = [],
  botCap = () => cap() * 0.4,
  botSp = () => (80 + 10 * S.spd) * SPEED * 1.2,
  botCost = () => Math.round(60 * 1.9 ** S.nb);
// Add one robot to the crew, parked in the depot.
// A robot is a plain object: x, y = where it is; hx, hy = its parking spot in the depot; z = element it works on
// (0 = idle); l = units on board; r = "stop after this delivery" flag. Parking spots form rows of six.
function addBot() {
  const i = B.length,
    hx = 26 + (i % 6) * 40,
    hy = 575 - Math.floor(i / 6) * 26;
  B.push({ x: hx, y: hy, hx, hy, z: 0, l: 0, r: 0 });
}
for (let i = 0; i < S.nb; i++) addBot();
// Units of element z not yet loaded on the truck or a robot.
// A crate is only loaded if nobody else already carries that material, so the truck and the robots never over-deliver.
// avail = remaining weight - the truck's cargo - every robot's cargo for element z.
function avail(z) {
  return S.rem[z] - (order == z ? load : 0) - B.reduce((s, b) => s + (b.z == z ? b.l : 0), 0);
}
// Right-click an assigned tile to recall its crew; otherwise dispatch an idle robot.
function assign(z, addAnother = false) {
  if (!canTakeFreightJob(z)) { explainFreightLock(z); return; }
  const assigned = B.filter(b => b.z === z);
  if (assigned.length && !addAnother) {
    assigned.forEach(b => { if (b.l) b.r = 1; else { b.z = 0; b.r = 0; } });
    msg = "Robots recalled (loaded robots finish their trip)."; msgT = 3;
    return;
  }
  const b = B.find(b => !b.z);
  if (b) { b.z = z; b.r = 0; msg = "Robot dispatched to " + SY[z]; }
  else msg = S.nb ? "No idle robots" : "Buy a robot first";
  msgT = 2.5;
}
// Robot AI: go to the depot, load, drive to the slot, unload, repeat.
// Each robot is a tiny state machine driven by two facts, "assigned?" (b.z) and "loaded?" (b.l):
// idle -> drive home; assigned + empty -> go home and load; assigned + loaded -> drive to the slot and unload.
// Loaded robots slow down by up to 30%, like the truck. Arrival means "within 4 px".
function botsUpd(dt) {
  B.forEach((b) => {
    const mudFactor=botMudFactor(b,dt);
    if (catHoldsRobot(b)) return;
    if (b.stun > 0) {
      b.stun -= dt;
      if (b.knock) {
        const k=b.knock, u=Math.min(1,(k.t+=dt)/.24), e=1-(1-u)**2;
        b.x=k.x+(k.tx-k.x)*e; b.y=k.y+(k.ty-k.y)*e;
        if (u===1) b.knock=null;
      }
      return;
    }
    if (guardRobot(b)) return;
    if (b.z && S.done[b.z] && !b.l) b.z = 0;
    const fly = b.z && b.l;
    let tx = b.hx,
      ty = b.hy;
    if (fly) {
      const [c, r] = P[b.z];
      tx = X0 + c * C + C / 2;
      ty = Y0 + r * C + C / 2;
    }
    const dx = tx - b.x,
      dy = ty - b.y,
      d = Math.hypot(dx, dy),
      st = Math.min(d, botSp() * (1 - (0.3 * b.l) / botCap()) * mudFactor * dt);
    if (d > 0.5) {
      b.x += (dx / d) * st;
      b.y += (dy / d) * st;
    }
    if (d < 4) {
      if (fly) {
        const z = b.z,
          l = b.l;
        b.l = 0;
        credit(z, l);
        if (b.r) {
          b.z = 0;
          b.r = 0;
        }
      } else if (b.z) {
        const a = Math.min(avail(b.z), botCap());
        if (a > 1e-6) b.l = a;
      }
    }
  });
}
// Lift-and-shine effect for tiles during the win animation (top to bottom).
// Only tiles inside their personal 0.7 s jump window are drawn here, on top of everything else.
// Each one rises 12 px, grows 22% and glows, and a white diagonal band sweeps across it (the shine).
function winFx() {
  if (!win) return;
  for (const z of ORD) {
    const u = lift(z);
    if (!u) continue;
    const [c, r] = P[z],
      s = C - 4,
      x = X0 + c * C + 2,
      y = Y0 + r * C + 2,
      e = Math.sin(u * Math.PI);
    g.save();
    g.shadowColor = "#fff";
    g.shadowBlur = 24 * e;
    g.translate(x + s / 2, y + s / 2 - 12 * e);
    g.scale(1 + 0.22 * e, 1 + 0.22 * e);
    face(z, -s / 2, -s / 2, s, 0);
    g.shadowBlur = 0;
    g.save();
    body(-s / 2, -s / 2, s, 0);
    g.clip();
    const bx = -s * 0.9 + u * s * 1.8;
    g.fillStyle = "rgba(255,255,255,.8)";
    g.beginPath();
    g.moveTo(bx, -s / 2);
    g.lineTo(bx + s * 0.28, -s / 2);
    g.lineTo(bx - s * 0.07, s / 2);
    g.lineTo(bx - s * 0.35, s / 2);
    g.fill();
    g.restore();
    g.restore();
  }
}
// Congratulations panel at the bottom once the shine wave has finished.
// Bottom-right panel. win.a is its fade-in alpha, which only starts once the whole wave has finished.
function winMsg() {
  if (!win || !win.a) return;
  const x = 420,
    y = 492,
    w = 414,
    h = 96;
  g.globalAlpha = win.a;
  g.fillStyle = "#1b2029";
  g.beginPath();
  g.roundRect(x, y, w, h, 10);
  g.fill();
  g.strokeStyle = "#ffd34d";
  g.lineWidth = 2;
  g.stroke();
  g.textAlign = "center";
  g.textBaseline = "alphabetic";
  g.fillStyle = "#ffd34d";
  g.font = "700 19px system-ui,sans-serif";
  g.fillText("Congratulations, freight master!", x + w / 2, y + 38);
  g.fillStyle = "#c9ced6";
  g.font = "14px system-ui,sans-serif";
  g.fillText("All 118 elements delivered. The table is whole again!", x + w / 2, y + 64, w - 20);
  g.fillText("Final cash $" + S.m.toLocaleString() + " with " + S.nb + " robots on the crew", x + w / 2, y + 82);
  g.globalAlpha = 1;
}
// ---------- QUIZ MODES ----------
// Guess by weight, Diatomic seven, Ion charges, Element families.
// Quiz data. MODES = tab names, NM = family names (indexed like CAT[] and the colours in CL).
const MODES = ["Freight", "Guess by weight", "Diatomic seven", "Ion charges", "Element families"];
const NM = [
  "alkali metals",
  "alkaline earth metals",
  "metalloids",
  "nonmetals",
  "halogens",
  "noble gases",
  "lanthanides",
  "actinides",
  "post-transition metals",
  "transition metals",
];
// Ion-charge answers: every element accepted for each charge. Main-group ions plus Ag, Zn, Cd and Sc;
// elements with many common charges (iron, copper ...) are left out on purpose.
const CH = {
  "+1": [3, 11, 19, 37, 55, 87, 47],
  "+2": [4, 12, 20, 38, 56, 88, 30, 48],
  "+3": [13, 31, 49, 21],
  "-1": [9, 17, 35, 53],
  "-2": [8, 16, 34, 52],
  "-3": [7, 15],
};
// Hints for the ion-charge mode, two per charge, from vague to almost-a-giveaway.
const CHH = {
  "+1": ["Look at the far-left column (or silver)", "Group 1 metals give up one electron"],
  "+2": ["The second column from the left (or zinc, cadmium)", "Group 2 metals give up two electrons"],
  "+3": ["The boron column metals, or scandium", "Aluminum gives up three electrons"],
  "-1": ["The column just left of the noble gases", "Halogens gain one electron"],
  "-2": ["Two columns left of the noble gases", "The oxygen family gains two electrons"],
  "-3": ["Three columns left of the noble gases", "Nitrogen and phosphorus gain three electrons"],
};
// Where-to-look hints for the families mode, one per family, shown first.
const CHT = [
  "The far-left column, just below hydrogen",
  "The second column from the left",
  "A diagonal staircase between metals and nonmetals",
  "",
  "The column just left of the noble gases",
  "The far-right column",
  "The upper long row under the table",
  "The lower long row under the table",
];
const DI = [1, 7, 8, 9, 17, 35, 53],
  rnd = (a) => a[Math.floor(Math.random() * a.length)],
  hn = (r) => Math.min(r.h.length, 1 + r.miss + Math.floor(r.t / 20));
// at(x, y) = the nearest EMPTY slot whose centre is within DROP_R of the point, or 0 if none is close enough.
// Quiz drops use it to decide which slot the truck is "parked at".
const at = (x, y) => {
  let best = 0,
    bestD = DROP_R;
  for (let z = 1; z <= 118; z++) {
    if (S.done[z]) continue;
    const [c, r] = P[z],
      d = Math.hypot(x - (X0 + c * C + C / 2), y - (Y0 + r * C + C / 2));
    if (d < bestD) {
      bestD = d;
      best = z;
    }
  }
  return best;
};
// Switch between Freight (0) and the quiz modes (1-4). Quiz modes use a throw-away
// copy of the game state so the saved Freight game is never touched.
// Leaving Freight stores the real game in MAIN; entering a quiz creates a throw-away state object.
// Everything transient (cargo, particles, animations, robots, win) is reset so modes never leak into each other.
// Q.N = rounds in the session; Q.cats = shuffled family order for the families mode.
function setMode(m) {
  clearCatEvent();
  resetBeam();
  resetTricksterChase();
  rangePreview = depotReloadDelay = 0;
  resetCleanupVehicle();
  INTRO = null;
  if (!Q) MAIN = S;
  order = 0;
  load = 0;
  B.forEach((b) => {
    b.z = 0;
    b.l = 0;
    b.r = 0;
  });
  AN.length = 0;
  PT.length = 0;
  FL.length = 0;
  win = null;
  FACT = null;
  Object.assign(T, { x: 130, y: 545, a: 0, v: 0 });
  if (!m) {
    S = MAIN;
    Q = null;
  } else {
    S = { m: 0, cap: 0, spd: 0, nb: 0, range: 0, done: [], rem: WT.slice() };
    Q = {
      m,
      n: 0,
      pts: 0,
      max: 0,
      car: 0,
      wait: 0,
      N: [0, 10, 1, 8, 5][m],
      cats: [5, 0, 4, 1, 2, 6, 7].sort(() => Math.random() - 0.5),
    };
    nextRound();
  }
  ui();
}
// Start the next quiz round, or finish the session.
// Rounds are built lazily so each one can look at which slots are still empty.
function nextRound() {
  const q = Q;
  if (q.n >= q.N) {
    q.end = 1;
    q.r = null;
  } else {
    q.r = mkRound(q);
    q.car = 0;
  }
  ui(); // new round: reset the Solution button
}
// Build a quiz round: prompt text, how many crates, answer check and hints.
// Returns { txt, need, ok(z), h[] }: the prompt, how many crates are needed, an answer test and ordered hints.
// Mode 1: a random unfilled element; hints narrow family -> period -> column -> neighbours by weight.
// Mode 2: the seven diatomic elements in any order.   Mode 3: any element with the asked ion charge.
// Mode 4: four members of one family.   q.max adds up the best possible score (10 per crate).
function mkRound(q) {
  const m = q.m,
    F = (z) => !S.done[z],
    all = Array.from({ length: 118 }, (_, i) => i + 1);
  let r;
  if (m == 1) {
    const z = rnd(all.filter(F)),
      [c, y] = P[z],
      i = WORD.indexOf(z),
      nb = (j) => (WORD[j] ? SY[WORD[j]] + " (" + WT[WORD[j]] + ")" : "nothing");
    r = {
      txt: "Deliver the element weighing " + WT[z] + " u",
      need: 1,
      ok: (k) => k == z,
      h: [
        "Family: " + NM[CAT[z]],
        y > 7
          ? "It lives in the " + (y == 8 ? "lanthanide" : "actinide") + " row below the table"
          : "It sits in period " + (y + 1) + " (row " + (y + 1) + " from the top)",
        "It is column " + (c + 1) + " from the left",
        "It falls between " + nb(i - 1) + " and " + nb(i + 1) + " by weight",
      ],
    };
  } else if (m == 2)
    r = {
      txt: "Deliver all 7 diatomic elements",
      need: 7,
      ok: (z) => DI.includes(z),
      h: [
        "Have No Fear Of Ice Cold Beer",
        "Four of them are halogens (the column before the noble gases)",
        "The other three are hydrogen, nitrogen and oxygen",
      ],
    };
  else if (m == 3) {
    const ch = rnd(Object.keys(CH).filter((k) => CH[k].some(F)));
    r = {
      txt: "Deliver any element that forms a " + ch + " ion",
      need: 1,
      ok: (z) => CH[ch].includes(z),
      h: CHH[ch],
    };
  } else {
    const k = q.cats[q.n],
      mem = all.filter((z) => CAT[z] == k && F(z)).sort(() => Math.random() - 0.5);
    r = {
      txt: "Here are some " + NM[k] + ". Can you deliver them?",
      need: Math.min(4, mem.length),
      ok: (z) => CAT[z] == k,
      h: [CHT[k], "One example: " + SY[mem[0]], "Another: " + SY[mem[1] || mem[0]]],
    };
  }
  r.got = 0;
  r.t = 0;
  r.miss = 0;
  q.max += r.need * 10;
  return r;
}
// Quiz per-frame logic: round timer, hint timer and crate pick-up at the depot.
// Per-frame quiz logic. Freeze for 2 s between rounds, otherwise tick the hint timer and give the truck
// a crate whenever it drives into the depot empty-handed.
function qUpd(dt) {
  const q = Q,
    r = q.r;
  if (q.end || !r) return;
  if (q.wait > 0) {
    q.wait -= dt;
    if (q.wait <= 0) nextRound();
    return;
  }
  r.t += dt;
  if (!q.car && T.x < X0 + 250 && T.y > 490) {
    q.car = 1;
    burst(T.x, T.y, 10, "#e8a317", 90);
  }
}
// Quiz: unload the crate on the slot under the truck and judge the answer.
// Judges a drop. No empty slot under the truck: message only. Correct: points (10, or 5 once a second hint is
// showing), snap animation, fun fact; the round ends when enough crates arrived.
// Wrong: miss counter plus screen shake, and the miss unlocks the next hint.
function qDrop() {
  const q = Q;
  if (!q || !q.car || q.end || q.wait > 0) return;
  const z = at(T.x, T.y),
    r = q.r;
  if (!z) {
    msg = "Park next to an empty slot, then unload";
    msgT = 2.5;
    return;
  }
  if (r.ok(z)) {
    const p = hn(r) > 1 ? 5 : 10;
    q.pts += p;
    r.got++;
    q.car = 0;
    S.done[z] = 1;
    S.rem[z] = 0;
    AN.push({ z, t: 0 });
    showFact(z);
    FL.push({ x: T.x, y: T.y - 14, s: "+" + p, l: 1.2 });
    if (r.got >= r.need) {
      q.n++;
      q.wait = 1.2; // short pause before the next round
      msg = "Round complete!";
      msgT = 2;
    }
  } else {
    r.miss++;
    shake = 0.5;
    burst(T.x, T.y, 12, "#ff6b6b", 140);
    msg = r.miss >= FAILS_FOR_SOLUTION ? "Solution button unlocked!" : "Not that one. A new hint is up!";
    msgT = 2.5;
    ui(); // refresh the Solution button's failure counter
  }
}
// Info card for quiz modes: prompt, round, score and what to do next.
// Quiz info card. Line 1 = mode name, 2 = prompt, 3 = round / score / crates delivered, 4 = what to do next.
function qhud() {
  const q = Q,
    r = q.r,
    x = X0 + 2 * C,
    y = Y0 + 4,
    w = 10 * C - 6,
    h = 3 * C - 8;
  g.fillStyle = "#1b2029";
  g.beginPath();
  g.roundRect(x, y, w, h, 10);
  g.fill();
  g.textAlign = "left";
  g.textBaseline = "alphabetic";
  g.fillStyle = "#e8a317";
  g.font = "700 18px system-ui,sans-serif";
  g.fillText(MODES[q.m], x + 16, y + 28);
  g.fillStyle = "#fff";
  g.font = "600 14px system-ui,sans-serif";
  g.fillText(q.end ? "All rounds done!" : r.txt, x + 16, y + 54);
  g.fillStyle = "#c9ced6";
  g.font = "13px system-ui,sans-serif";
  g.fillText(
    "Round " +
      Math.min(q.n + 1, q.N) +
      " of " +
      q.N +
      " · Score " +
      q.pts +
      (q.end ? "" : " · Delivered " + r.got + " of " + r.need),
    x + 16,
    y + 76,
  );
  g.fillText(
    q.end
      ? "Pick a mode above to play again."
      : q.car
        ? "Crate loaded. Park on a slot and press Space or Unload."
        : "Drive to the depot to pick up a crate.",
    x + 16,
    y + 98,
  );
  if (msgT > 0) {
    g.fillStyle = "#ff8a65";
    g.fillText(msg, x + 16, y + 118);
  }
}
// Bottom panel in quiz modes: the hints unlocked so far, or the final score.
// Bottom panel: the hints unlocked so far (one at the start, +1 per wrong drop, +1 every 20 s), or the final score.
function qHint() {
  const q = Q;
  if (!q) return;
  const x = 270,
    y = 492,
    w = 564,
    h = 96;
  g.fillStyle = "#1b2029";
  g.beginPath();
  g.roundRect(x, y, w, h, 10);
  g.fill();
  g.textAlign = "left";
  g.textBaseline = "alphabetic";
  if (q.end) {
    g.fillStyle = "#ffd34d";
    g.font = "700 22px system-ui,sans-serif";
    g.fillText("Nice driving! Final score " + q.pts + " of " + q.max, x + 16, y + 40);
    g.fillStyle = "#c9ced6";
    g.font = "14px system-ui,sans-serif";
    g.fillText("Choose a mode above to go again.", x + 16, y + 68);
    return;
  }
  const r = q.r;
  if (!r) return;
  const n = hn(r);
  g.fillStyle = "#8b929c";
  g.font = "12px system-ui,sans-serif";
  g.fillText("Hints (more appear over time or after a wrong drop)", x + 16, y + 18);
  g.fillStyle = "#ffd34d";
  g.font = "14px system-ui,sans-serif";
  for (let i = 0; i < n; i++) g.fillText(i + 1 + ". " + r.h[i], x + 16, y + 38 + i * 16);
}
// Mode tabs: each button's data-m attribute is the mode number (0 = Freight).
document.querySelectorAll("[data-m]").forEach((b) => (b.onclick = () => setMode(+b.dataset.m)));
$("ul").onclick = qDrop;
// ---------- FUN FACTS ----------
// FX holds hand-written facts; showFact() tops the pool up with generated ones (max 5 per element).
// FACT = the fun-fact card on screen, { z, txt, t }. t starts negative so it appears after the snap lands.
let FACT = null;
// LF[z] remembers the last fact shown for element z so the next delivery never repeats it.
const LF = [];
// Element names by atomic number.   CN = colour words used by generated facts ("glows orange").
const NAMES =
  "_ Hydrogen Helium Lithium Beryllium Boron Carbon Nitrogen Oxygen Fluorine Neon Sodium Magnesium Aluminum Silicon Phosphorus Sulfur Chlorine Argon Potassium Calcium Scandium Titanium Vanadium Chromium Manganese Iron Cobalt Nickel Copper Zinc Gallium Germanium Arsenic Selenium Bromine Krypton Rubidium Strontium Yttrium Zirconium Niobium Molybdenum Technetium Ruthenium Rhodium Palladium Silver Cadmium Indium Tin Antimony Tellurium Iodine Xenon Cesium Barium Lanthanum Cerium Praseodymium Neodymium Promethium Samarium Europium Gadolinium Terbium Dysprosium Holmium Erbium Thulium Ytterbium Lutetium Hafnium Tantalum Tungsten Rhenium Osmium Iridium Platinum Gold Mercury Thallium Lead Bismuth Polonium Astatine Radon Francium Radium Actinium Thorium Protactinium Uranium Neptunium Plutonium Americium Curium Berkelium Californium Einsteinium Fermium Mendelevium Nobelium Lawrencium Rutherfordium Dubnium Seaborgium Bohrium Hassium Meitnerium Darmstadtium Roentgenium Copernicium Nihonium Flerovium Moscovium Livermorium Tennessine Oganesson".split(
    " ",
  );
const CN = ["orange", "golden", "yellow", "green", "teal", "blue", "purple", "magenta", "pink", "steel gray"];
// Hand-written facts: FX[z] is an array of 1-3 sentences. Elements without an entry rely on generated facts.
const FX = {
  1: [
    "Hydrogen is the most common element in the universe and the fuel that makes the Sun shine.",
    "Most hydrogen atoms are just one proton and one electron, with no neutrons at all.",
    "Hydrogen is so light it slowly drifts off Earth into space.",
  ],
  2: [
    "Sound travels faster through helium than through air. Inhaling helium is unsafe.",
    "Helium was found on the Sun before anyone found it on Earth.",
    "Helium will not freeze at normal pressure, even at absolute zero.",
  ],
  3: [
    "Lithium is soft enough to slice with a butter knife, and it floats on water.",
    "Lithium helps power the rechargeable battery in your phone.",
    "Lithium burns with a bright crimson flame.",
  ],
  6: [
    "Diamonds and pencil “lead” are both pure carbon, just arranged differently.",
    "Carbon is the backbone of every living thing and makes up nearly a fifth of your body.",
  ],
  7: [
    "Nitrogen makes up about four fifths of the air you breathe.",
    "Liquid nitrogen is cold enough to make a frozen rose shatter like glass.",
    "Nitrogen is a big part of the fertilizer that helps plants grow.",
  ],
  8: [
    "Oxygen makes up about a fifth of the air, and ocean algae make a lot of it.",
    "Liquid oxygen is a pale blue.",
    "Oxygen is the most common element in Earth’s crust.",
  ],
  9: ["Fluorine is the most reactive element there is.", "Fluoride, made from fluorine, helps keep your teeth strong."],
  10: [
    "Neon glows red-orange inside a glass tube, the classic sign light.",
    "Neon’s name comes from the Greek word for new.",
  ],
  11: [
    "Sodium zooms around and fizzes when dropped into water.",
    "Table salt is sodium holding hands with chlorine.",
    "Sodium gives some street lamps their yellow-orange glow.",
  ],
  12: [
    "Magnesium burns with a dazzling white light, so old camera flashes used it.",
    "Magnesium sits at the center of chlorophyll, the green stuff in leaves.",
  ],
  13: [
    "Aluminum was once rarer than gold, and fancy dinner guests got aluminum forks.",
    "Aluminum is the most common metal in Earth’s crust.",
  ],
  14: [
    "Silicon is the main ingredient in sand and in computer chips.",
    "Silicon is the second most common element in Earth’s crust.",
  ],
  15: [
    "Phosphorus was discovered in 1669 because it glowed in the dark.",
    "Your bones and teeth are packed with phosphorus.",
  ],
  16: ["Sulfur is the reason rotten eggs and volcanoes smell so funky.", "Sulfur burns with an eerie blue flame."],
  17: ["Chlorine keeps swimming pools clean.", "Chlorine gas is yellow-green."],
  18: [
    "Argon is the third most common gas in the air.",
    "Argon’s name comes from a Greek word meaning lazy, because it hardly reacts with anything.",
  ],
  19: ["Bananas are famous for their potassium.", "Potassium bursts into lilac flames when it meets water."],
  20: ["Calcium builds your bones and teeth.", "Seashells, chalk and eggshells are mostly calcium carbonate."],
  22: ["Titanium is as strong as steel but much lighter, so it shows up in bikes and jets."],
  26: [
    "Iron in your blood carries oxygen around your body.",
    "Earth’s core is mostly iron.",
    "Rust is just iron mixing with oxygen and water.",
  ],
  29: [
    "Copper turns green as it ages, just like the Statue of Liberty.",
    "Copper wire carries electricity into nearly every home.",
  ],
  30: ["Zinc coats steel to stop it from rusting.", "Your body needs a little zinc to heal cuts."],
  35: [
    "Bromine is one of only two elements that are liquid at room temperature.",
    "Bromine’s name comes from a Greek word for stench.",
  ],
  47: [
    "Silver conducts electricity better than any other metal.",
    "Silver has been used for coins and jewelry for thousands of years.",
  ],
  50: [
    "A “tin” can is really steel with a thin coat of tin.",
    "Tin mixed with copper makes bronze, which gave a whole age its name.",
  ],
  53: ["Iodine turns into a purple vapor when you heat it.", "Your thyroid needs iodine to work."],
  54: [
    "Xenon lights up some car headlights with a bright white glow.",
    "Xenon’s name comes from a Greek word for stranger.",
  ],
  79: [
    "One gram of gold can be hammered into a sheet about a square meter wide.",
    "Gold never rusts or tarnishes, which is why old treasure still shines.",
  ],
  80: [
    "Mercury is a shiny metal that is liquid at room temperature.",
    "Old thermometers used mercury because it expands evenly when warm.",
  ],
  82: [
    "Pencil “lead” has no lead in it. It is graphite.",
    "Ancient Romans used heavy, soft lead for their water pipes.",
  ],
  92: ["Uranium glass glows bright green under a blacklight.", "Uranium fuels nuclear power plants."],
  118: [
    "Oganesson is named after Yuri Oganessian, who was alive when it got his name.",
    "Only a few atoms of oganesson have ever been made, and each one vanished in a blink.",
  ],
};
// Pick a random fun fact (hand-written plus generated) for element z and show it.
// Pool = hand-written facts for z (if any) + five generated ones in random order, cut to five.
// Then pick a random one that differs from the last fact shown for z.
// Generated facts: proton count, weight rank, period and column, tile colour, neighbours by weight.
function showFact(z) {
  const N = NAMES[z],
    i = WORD.indexOf(z),
    [c, r] = P[z],
    nb = (j) => (WORD[j] ? NAMES[WORD[j]] : null),
    lt = WT.slice(1).filter((w) => w < WT[z]).length;
  const gen = [
    N + " is element number " + z + ", which is how many protons every atom of it has.",
    lt
      ? N + " is heavier than " + lt + " other elements, weighing about " + WT[z] + " units."
      : N + " is the lightest element of all, at about " + WT[z] + " units.",
    r > 7
      ? N + " lives in the " + (r == 8 ? "lanthanide" : "actinide") + " row tucked under the main table."
      : N + " lives in period " + (r + 1) + ", column " + (c + 1) + " from the left.",
    "In this game " + N + " glows " + CN[CAT[z]] + ", the color of the " + NM[CAT[z]] + ".",
    !nb(i - 1)
      ? N + " is first in line when you sort by weight."
      : !nb(i + 1)
        ? N + " is last in line when you sort by weight."
        : "By weight, " + N + " sits between " + nb(i - 1) + " and " + nb(i + 1) + ".",
  ].sort(() => Math.random() - 0.5);
  const pool = (FX[z] || []).concat(gen).slice(0, 5);
  let k;
  do k = Math.floor(Math.random() * pool.length);
  while (pool.length > 1 && pool[k] == LF[z]);
  LF[z] = pool[k];
  FACT = { z, txt: pool[k], t: -0.8 };
  if (!Q) recordJournalFact(z, FACT.txt);
}
// Draw text word-wrapped to a maximum width.
// Greedy word wrap: keep adding words while measureText fits maxWidth, otherwise print the line and start the next.
function wrap(t, x, y, mw, lh) {
  let l = "";
  for (const wd of t.split(" ")) {
    const s = l ? l + " " + wd : wd;
    if (g.measureText(s).width > mw && l) {
      g.fillText(l, x, y);
      y += lh;
      l = wd;
    } else l = s;
  }
  g.fillText(l, x, y);
}
// Slide-up card with the fun fact for the element just delivered.
// Slide-up card: fades in over a third of a second, stays about 6 s, fades out. Drawn last so it covers other panels.
function factCard() {
  const f = FACT;
  if (!f || f.t < 0) return;
  const a = Math.max(0, Math.min(1, f.t * 3, (7 - f.t) * 3)),
    x = Q ? 270 : 420,
    y = 492,
    w = Q ? 564 : 414,
    h = 96,
    col = CL[CAT[f.z]];
  g.save();
  g.globalAlpha = a;
  g.translate(0, (1 - a) * 12);
  g.fillStyle = "#1b2029";
  g.beginPath();
  g.roundRect(x, y, w, h, 10);
  g.fill();
  g.strokeStyle = col;
  g.lineWidth = 2;
  g.stroke();
  g.fillStyle = col;
  g.beginPath();
  g.roundRect(x + 12, y + 14, 56, 56, 8);
  g.fill();
  g.fillStyle = "#10131a";
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.font = "700 26px system-ui,sans-serif";
  g.fillText(SY[f.z], x + 40, y + 42);
  g.textAlign = "left";
  g.textBaseline = "alphabetic";
  g.fillStyle = col;
  g.font = "700 13px system-ui,sans-serif";
  g.fillText("Fun fact: " + NAMES[f.z], x + 82, y + 24);
  g.fillStyle = "#e8eaed";
  g.font = Q ? "15px system-ui,sans-serif" : "13px system-ui,sans-serif";
  wrap(f.txt, x + 82, y + 42, w - 94, 16);
  g.restore();
}
// Tiny atom-shaped delivery robots with a dangling element tile on a hook.
function drawBot(b) {
  g.save(); g.translate(b.x,b.y);
  const color=b.l?CL[CAT[b.z]]:'#68e7dc';
  g.lineWidth=1.15; g.strokeStyle='#a3d9ee';
  for(let i=0;i<3;i++){
    g.save();g.rotate(i*Math.PI/3);g.beginPath();g.ellipse(0,0,8,3.2,0,0,TAU);g.stroke();
    g.fillStyle='#c9f5ff';g.beginPath();g.arc(i===1?-7:7,0,1.5,0,TAU);g.fill();g.restore();
  }
  g.fillStyle=color;g.beginPath();g.arc(0,0,3.3,0,TAU);g.fill();
  g.strokeStyle='#ecfaff';g.lineWidth=.65;g.stroke();
  // The atom carries its cargo on a little dangling hook, not inside its nucleus.
  if (b.l && b.z) {
    const sway=Math.sin(performance.now()/170+(b.x+b.y)*.035)*1.4;
    g.strokeStyle='#c7d3df';g.lineWidth=1;g.beginPath();g.moveTo(0,7);g.quadraticCurveTo(sway-3,11,sway,13);g.lineTo(sway+2,11);g.stroke();
    g.fillStyle=CL[CAT[b.z]];g.strokeStyle='#e6edf5';g.lineWidth=.7;
    g.beginPath();g.roundRect(sway-6,13,12,12,2);g.fill();g.stroke();
    g.fillStyle='#10151b';g.font='bold 7px system-ui,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(SY[b.z],sway,19);
  }
  g.restore();
}

// Refresh cash, counters and upgrade-button labels; hide Freight-only controls in quiz modes.
function ui() {
  nDone = S.done.filter(Boolean).length;
  updateProgressionUI();
  updateSeasonUI();
  updateJournalBadge();
  $("n").textContent = nDone;
  $("m").textContent = "$" + S.m.toLocaleString();
  const cargoMax = S.cap >= MAX_CARGO_LEVEL;
  const cargoName = S.cap < BED_UPGRADES ? 'Bigger bed' : `Add trailer ${trailerCount()+1}/${MAX_TRAILERS}`;
  $("bc").textContent = cargoMax ? `Cargo max · ${trailerCount()} trailers · ${cap().toFixed(1)} u` : `${cargoName} ${cap().toFixed(1)} → ${capacityAt(S.cap+1).toFixed(1)} u · $${cc()}`;
  $("bc").disabled = !!Q || cargoMax || S.m < cc();
  $("bc").title = 'Unlock red-outlined elements by increasing capacity. At most five truck trips per element. Four bed upgrades, then up to three trailers.';
  $("bs").textContent = S.spd >= 8 ? "Engine maxed" : "Faster engine · $" + sc();
  $("bs").disabled = S.spd >= 8 || S.m < sc();
  const rl = rangeLevel(), maxRange = rl === DELIVERY_RADII.length - 1;
  $("rangeUpgrade").textContent = maxRange ? `Delivery range max · ${deliveryRadius()} px` : `Delivery range ${deliveryRadius()} → ${DELIVERY_RADII[rl+1]} px · $${DELIVERY_PRICES[rl]}`;
  $("rangeUpgrade").disabled = !!Q || maxRange || S.m < DELIVERY_PRICES[rl];
  $("rangeUpgrade").title = 'Increase the distance from an element at which your truck can unload.';
  updateBeamUI();
  $("bb").textContent = S.nb >= 12 ? "Robots maxed" : "Buy robot (" + S.nb + ") · $" + botCost();
  $("bb").disabled = S.nb >= 12 || S.m < botCost();
  $("cheatsCorner").hidden = !!Q || !!INTRO;
  document.querySelectorAll(".freight-group-label").forEach(el => el.hidden = !!Q);
  document.querySelectorAll("[data-m]").forEach((b) => b.classList.toggle("on", +b.dataset.m == (Q ? Q.m : 0)));
  $("creditsOpen").hidden = !!Q || nDone !== 118;
  ["bc", "bs", "rangeUpgrade", "bb", "bt", "br", "cheatCash", "catTest1", "catTest2", "catTest3", "catTest4"].forEach((i) => ($(i).hidden = !!Q));
  $("ul").hidden = !Q;
  document.querySelector(".cash").hidden = !!Q;
  // Solution button: quiz modes only; unlocks after FAILS_FOR_SOLUTION wrong drops in the current round.
  const misses = Q && Q.r ? Q.r.miss : 0;
  $("sol").hidden = !Q;
  $("sol").disabled = !Q || !Q.r || misses < FAILS_FOR_SOLUTION;
  $("solN").textContent = misses >= FAILS_FOR_SOLUTION ? "" : "(" + misses + "/" + FAILS_FOR_SOLUTION + ")";
  $("sol").classList.toggle("ready", !$("sol").disabled); // beaker glows green once unlocked
  // Freight panel: dimmed with an explanation while a quiz is running.
  $("freight").classList.toggle("dim", !!Q);
  $("fnote").hidden = !Q;
}
$("bb").onclick = () => {
  if (S.nb < 12 && S.m >= botCost()) {
    S.m -= botCost();
    S.nb++;
    addBot();
    save();
    ui();
  }
};
$("cheatCash").onclick = () => {
  if (!canUseCheats()) return;
  S.m += 1000;
  save(); ui();
  msg = "Cheat: +$1,000"; msgT = 2.5;
};
$("bt").onclick = () => {
  if (!canUseCheats()) return;
  closeModal($("cheatsMenu"));
  clearCatEvent(); S.catPending = 0; S.catRestoreCount = 117; S.catBag = []; S.catLast = 0;
  for (let z = 2; z <= 118; z++) {
    S.done[z] = 1;
    S.rem[z] = 0;
  }
  S.done[1] = 0;
  S.rem[1] = WT[1];
  order = 0;
  load = 0;
  B.forEach((b) => {
    b.z = 0;
    b.l = 0;
    b.r = 0;
  });
  win = null;
  save();
  ui();
};
let rc = 0;
$("br").onclick = () => {
  if (!rc) {
    rc = 1;
    $("br").textContent = "Click again to erase save";
    setTimeout(() => {
      rc = 0;
      $("br").textContent = "Reset game";
    }, 3000);
  } else {
    try {
      localStorage.removeItem("pf1");
    } catch (e) {}
    location.reload();
  }
};
$("bc").onclick = () => {
  if (!Q && S.cap < MAX_CARGO_LEVEL && S.m >= cc()) {
    const before = WORD.filter(z => weightLocked(z)).length;
    S.m -= cc();
    S.cap++;
    const unlocked = before - WORD.filter(z => weightLocked(z)).length;
    msg = (S.cap > BED_UPGRADES ? `Trailer ${trailerCount()} attached!` : 'Bigger bed installed!') + (unlocked ? ` ${unlocked} weight locks cleared.` : '');
    msgT = 4;
    save();
    ui();
  }
};
$("rangeUpgrade").onclick = () => {
  const rl = rangeLevel();
  if (Q || INTRO || rl >= DELIVERY_PRICES.length || S.m < DELIVERY_PRICES[rl]) return;
  S.m -= DELIVERY_PRICES[rl]; S.range = rl + 1;
  rangePreview = 3;
  msg = `Delivery range upgraded to ${deliveryRadius()} px!`; msgT = 3;
  save(); ui();
};
$("bs").onclick = () => {
  if (S.spd < 8 && S.m >= sc()) {
    S.m -= sc();
    S.spd++;
    save();
    ui();
  }
};

// ---------- INPUT ----------
// Keyboard: WASD / arrows drive, Space unloads in quiz modes, Esc drops an empty job.
// Pointer: click a gray slot to choose it. Held keys are stored in the table K.
// Space / Enter advance the intro, Space unloads in quiz modes, arrow keys never scroll the page.
addEventListener("keydown", (e) => {
  // Form controls and modal dialogs own their keyboard input, not the truck.
  if (onboardingOpen() || $("paintDialog").open || $("creditsDialog").open || $("journalDialog").open || $("tut").open || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target?.tagName || "")) return;
  if (INTRO) {
    if (e.key === " " || e.key === "Enter") { e.preventDefault(); if (!e.repeat) introNext(); }
    return;
  }
  if (e.key.toLowerCase() === "f" && !e.repeat && !Q && !e.ctrlKey && !e.metaKey && !e.altKey) { e.preventDefault(); toggleHeadlights(); return; }
  if (e.key.toLowerCase() === "b" && !e.repeat && !Q) { e.preventDefault(); toggleBeam(); return; }
  if (!Q && /^[1-9]$/.test(e.key) && !e.ctrlKey && !e.altKey && !e.metaKey && !e.shiftKey) {
    e.preventDefault(); if(!e.repeat){const button=$(['bc','bs','rangeUpgrade','beamUpgrade','beamDuration','bb','cleanDroneBuy','hazardUpgrade','autoSelect'][Number(e.key)-1]);if(!button.hidden&&!button.disabled)button.click();}return;
  }
  K[e.key.toLowerCase()] = 1;
  if (e.key.startsWith("Arrow") || e.key == " ") e.preventDefault();
  if (e.key.toLowerCase() === "e" && !e.repeat && !Q) swapCleanupVehicle();
  if (e.key == "Escape" && !load) order = 0;
  if (e.key == " " && Q && !e.repeat) qDrop();
});
addEventListener("keyup", (e) => (K[e.key.toLowerCase()] = 0));
addEventListener("blur", () => Object.keys(K).forEach(k => K[k] = 0));
// Solution button (bottom-left): reveals the right slot(s) once the player has failed enough times.
$("sol").onclick = () => {
  if (Q && Q.r && Q.r.miss >= FAILS_FOR_SOLUTION) Q.r.reveal = true;
};
cv.addEventListener("pointerdown", (e) => {
  if (onboardingOpen() || (e.button !== 0 && e.button !== 2)) return;
  const b = cv.getBoundingClientRect(),
    x = ((e.clientX - b.left) * W) / b.width,
    y = ((e.clientY - b.top) * (H + BOARD_HEADROOM)) / b.height - BOARD_HEADROOM;
  if (INTRO) {
    if (e.button !== 0) return;
    const titleButton = INTRO.title && x >= 250 && x <= 590 && y >= 389 && y <= 451;
    const finalDialog = !INTRO.title && x >= 94 && x <= 746 && y >= 286 && y <= 500;
    if (titleButton || finalDialog) introNext();
    return;
  }
  if (e.button === 0 && !Q && inCleanupBay(x,y)) { swapCleanupVehicle(); return; }
  for (let z = 1; z <= 118; z++) {
    const [c, r] = P[z],
      tx = X0 + c * C,
      ty = Y0 + r * C;
    if (x >= tx && x < tx + C && y >= ty && y < ty + C && !S.done[z] && !Q) {
      if (!canTakeFreightJob(z)) { explainFreightLock(z); break; }
      if (e.button === 2) assign(z, e.shiftKey);
      else if (isSweeper()) { msg = "Return to the bay for the freight truck."; msgT = 3; }
      else if (!load) order = order == z ? 0 : z;
      else {
        msg = "Finish this delivery first";
        msgT = 2.5;
      }
      break;
    }
  }
});

cv.addEventListener("contextmenu", e => e.preventDefault());

// Spawn n coloured sparks at (x, y) that fly out at up to sp pixels per second.
// ---------- EFFECTS AND DELIVERY ----------
// Particles live in PT: l = remaining life (1 -> 0), s = optional size. upd() moves them, draw() paints them.
function burst(x, y, n, col, sp) {
  for (let i = 0; i < n && PT.length < MAX_PARTICLES; i++) {
    const a = Math.random() * TAU,
      s = sp * (0.3 + Math.random());
    PT.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, l: 1, c: col });
  }
}
// The truck unloads its cargo onto the target slot.
// The truck unloads onto the target slot; credit() does the paying and the completing.
function deliver() {
  const l = load;
  load = 0;
  depotReloadDelay = .65; // paced depot-overlap deliveries, never dozens of payouts per second
  credit(order, l);
}
// Pay for l units delivered to element z. When nothing is left the element is
// completed: snap animation, completion bonus and a fun fact.
// 1) subtract l from the remaining weight. 2) pay l x earlyBoost() (at least $2). 3) floating "+$" text and sparks.
// 4) If nothing remains: mark the element done, pay a bonus of (2 x atomic weight + 10) x earlyBoost(), start the snap animation,
// show a fun fact and drop the job. The truck and the robots share this function.
function credit(z, l) {
  const [c, r] = P[z],
    cx = X0 + c * C + C / 2,
    cy = Y0 + r * C + C / 2;
  S.rem[z] = Math.max(0, S.rem[z] - l);
  const boost = earlyBoost(); // early deliveries pay more
  const pay = Math.max(2, Math.round(l * boost));
  S.m += pay;
  FL.push({ x: cx, y: cy - 10, s: "+$" + pay, l: 1 });
  burst(cx, cy, 10, CL[CAT[z]], 120);
  if (S.rem[z] <= 1e-6) {
    S.rem[z] = 0;
    const newlyDone = !S.done[z];
    S.done[z] = 1;
    if (!Q && newlyDone) {
      S.catRestoreCount = (S.catRestoreCount || 0) + 1;
      if (S.catRestoreCount % CAT_INTERVAL === 0) S.catPending = (S.catPending || 0) + 1;
    }
    const b = Math.round((WT[z] * 2 + 10) * boost);
    S.m += b;
    FL.push({ x: cx, y: cy - 34, s: "+$" + b + " bonus", l: 1.4 });
    AN.push({ z, t: 0 });
    showFact(z);
    if (order == z) order = 0;
  }
  save();
  ui();
}

// Per-frame logic: truck driving, loading/unloading, robots, quiz rounds,
// particles, floating text and the win check.
// ---------- PER-FRAME UPDATE ----------
// Work order each frame: intro (returns early) -> truck driving -> robots -> quiz -> depot loading ->
// slot unloading -> snap-animation clocks -> particles -> floating text -> win trigger.
// Shared driving physics for the real game and the isolated training yard.
function driveVehicle(vehicle, keys, dt, maxSpeed, width, height, blocked = null) {
  const f = (keys.arrowup || keys.w ? 1 : 0) - (keys.arrowdown || keys.s ? 1 : 0);
  const steer = (keys.arrowright || keys.d ? 1 : 0) - (keys.arrowleft || keys.a ? 1 : 0);
  const target = f * (f > 0 ? maxSpeed : maxSpeed * .5);
  vehicle.v += (target - vehicle.v) * Math.min(1, 6 * dt);
  vehicle.a += steer * 3.4 * dt * Math.max(-1, Math.min(1, vehicle.v / 70));
  const x = Math.max(14, Math.min(width - 14, vehicle.x + Math.cos(vehicle.a) * vehicle.v * dt));
  const y = Math.max(14, Math.min(height - 14, vehicle.y + Math.sin(vehicle.a) * vehicle.v * dt));
  if (!blocked || !blocked(x, y)) { vehicle.x = x; vehicle.y = y; }
  else vehicle.v = 0;
}
// Articulated cargo convoy. Each axle follows its own moving front hitch rather
// than sharing the truck's rotation. Distances are in board pixels (art scale .8).
const CONVOY_SCALE = .8, TRUCK_REAR = 36 * CONVOY_SCALE,
  TRAILER_LINK = 32 * CONVOY_SCALE, TRAILER_AXLE = 20 * CONVOY_SCALE,
  MAX_HITCH_ANGLE = 70 * Math.PI / 180;
const convoy = [];
let convoyLeader = null;
const angleDelta = (a,b) => Math.atan2(Math.sin(a-b),Math.cos(a-b));
function rearHitch(p, distance) {
  return {x:p.x-Math.cos(p.a)*distance,y:p.y-Math.sin(p.a)*distance,a:p.a};
}
function resetConvoy(){convoy.length=0;convoyLeader=null;}
function straightTrailer(lead, distance){
  const h=rearHitch(lead,distance);
  return {x:h.x,y:h.y,a:h.a};
}
function syncConvoy(vehicle,count){
  if(!count){resetConvoy();return;}
  // A mode change, teleport or respawn cannot drag the chain across the board.
  if(!convoyLeader || Math.hypot(vehicle.x-convoyLeader.x,vehicle.y-convoyLeader.y)>45 ||
     Math.abs(angleDelta(vehicle.a,convoyLeader.a))>1.0){
    resetConvoy();convoyLeader={x:vehicle.x,y:vehicle.y,a:vehicle.a};
  }
  convoy.length=Math.min(convoy.length,count);
  while(convoy.length<count){
    const i=convoy.length;
    convoy.push(straightTrailer(i?convoy[i-1]:convoyLeader,i?TRAILER_LINK:TRUCK_REAR));
  }
}
function updateConvoy(vehicle,count){
  syncConvoy(vehicle,count);
  if(!count)return;
  const from=convoyLeader,dx=vehicle.x-from.x,dy=vehicle.y-from.y,da=angleDelta(vehicle.a,from.a);
  if(Math.abs(dx)+Math.abs(dy)+Math.abs(da)<1e-8)return;
  // Short spatial substeps keep sharp turns stable even at maximum engine speed.
  const steps=Math.max(1,Math.ceil(Math.hypot(dx,dy)/2),Math.ceil(Math.abs(da)/.045));
  for(let k=1;k<=steps;k++){
    const u=k/steps;
    let lead={x:from.x+dx*u,y:from.y+dy*u,a:from.a+da*u};
    for(let i=0;i<count;i++){
      const p=convoy[i],h=rearHitch(lead,i?TRAILER_LINK:TRUCK_REAR);
      const ax=p.x-Math.cos(p.a)*TRAILER_AXLE,ay=p.y-Math.sin(p.a)*TRAILER_AXLE;
      const vx=h.x-ax,vy=h.y-ay;
      const desired=Math.hypot(vx,vy)>1e-6?Math.atan2(vy,vx):p.a;
      // Stop a reversing trailer folding all the way through its towing vehicle.
      const bend=Math.max(-MAX_HITCH_ANGLE,Math.min(MAX_HITCH_ANGLE,angleDelta(desired,lead.a)));
      p.x=h.x;p.y=h.y;p.a=lead.a+bend;
      lead=p;
    }
  }
  convoyLeader={x:vehicle.x,y:vehicle.y,a:vehicle.a};
}
function upd(dt) {
  if (onboardingOpen() || $("paintDialog").open || $("creditsDialog").open || $("journalDialog").open || $("tut").open) return; // do not advance deliveries or quiz timers during customization
  if (INTRO) {
    introUpd(dt);
    return;
  }
  const attached = Q || isSweeper() ? 0 : trailerCount();
  syncConvoy(T,attached);
  driveVehicle(T, K, dt, spd() * (1 - (0.45 * load) / cap()) * cleanupSpeedFactor(), W, H);
  updateConvoy(T,attached);
  if (Math.abs(T.v) > 8) moved = true;
  msgT -= dt;
  rangePreview = Math.max(0, rangePreview - dt);
  depotReloadDelay = Math.max(0, depotReloadDelay - dt);
  if (!Q) { updateDefense(dt); catEventUpdate(dt); updateTricksterChase(dt); cleanupUpdate(dt); updateCleaningDrones(dt); botsUpd(dt); }
  if (Q) qUpd(dt);
  if (FACT) {
    FACT.t += dt;
    if (FACT.t > 7) FACT = null;
  }
  if (!Q && !win && nDone == 118 && !AN.length) win = { t: 0, n: 0, a: 0, m: 0 };
  if (win) {
    win.t += dt;
    while (win.n < 118 && win.t >= DL[ORD[win.n]]) {
      const z = ORD[win.n++],
        [c, r] = P[z];
      burst(X0 + c * C + C / 2, Y0 + r * C + C / 2, 5, "#ffffff", 90);
    }
    if (win.t > DL[ORD[117]] + 0.8) win.m = 1;
    if (win.m) win.a = Math.min(1, win.a + dt);
    if (win.t > 8.5) {
      win.t = 0;
      win.n = 0;
    }
  }
  if (!Q) { updateProgression(dt); updateSeasons(dt); }
  if (!Q && !isSweeper() && order && !load && depotReloadDelay <= 0 && T.x < X0 + 250 && T.y > 490) {
    const a = Math.min(avail(order), cap());
    if (a > 1e-6) {
      load = a;
      burst(T.x, T.y, 10, "#e8a317", 90);
    }
  }
  // Freight unload radius scales with the saved truck upgrade; quiz proximity is unchanged.
  if (!Q && load && order) {
    const [c, r] = P[order];
    if (Math.hypot(T.x - (X0 + c * C + C / 2), T.y - (Y0 + r * C + C / 2)) <= deliveryRadius()) deliver();
  }
  AN.forEach((a) => {
    a.t += dt;
    if (!a.s && a.t >= 0.8) {
      a.s = 1;
      shake = 1;
      const [c, r] = P[a.z];
      burst(X0 + c * C + C / 2, Y0 + r * C + C / 2, 30, CL[CAT[a.z]], 230);
    }
  });
  for (let i = AN.length; i--;) if (AN[i].t > 1.5) AN.splice(i, 1);
  PT.forEach((p) => {
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.l -= dt * 1.3;
  });
  for (let i = PT.length; i--;) if (PT[i].l <= 0) PT.splice(i, 1);
  FL.forEach((f) => {
    f.y -= 30 * dt;
    f.l -= dt * 0.9;
  });
  for (let i = FL.length; i--;) if (FL[i].l <= 0) FL.splice(i, 1);
}

// Build (but do not fill) a tile outline. k = 1 adds the two puzzle-piece knobs.
// ---------- DRAWING ----------
// Builds the path only; callers decide whether to fill, stroke or clip it.
// The two puzzle knobs are circles merged into the rectangle by the nonzero fill rule.
function body(x, y, s, k) {
  g.beginPath();
  g.roundRect(x, y, s, s, 6);
  if (k) {
    const r = 7;
    g.moveTo(x + s / 2 + r, y - 3);
    g.arc(x + s / 2, y - 3, r, 0, TAU);
    g.moveTo(x + s + 3 + r, y + s / 2);
    g.arc(x + s + 3, y + s / 2, r, 0, TAU);
  }
}
// Draw a finished, coloured element tile with symbol, number and weight.
// Finished tile: family colour, dark outline, big symbol in the middle, atomic number top-left, weight at the bottom.
function face(z, x, y, s, k) {
  body(x, y, s, k);
  g.fillStyle = CL[CAT[z]];
  g.fill();
  if (!k) {
    g.strokeStyle = "rgba(0,0,0,.25)";
    g.lineWidth = 1.5;
    g.stroke();
  }
  g.fillStyle = "#10131a";
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.font = "700 17px system-ui,sans-serif";
  g.fillText(SY[z], x + s / 2, y + s / 2 + 1);
  g.font = "8px system-ui,sans-serif";
  g.textAlign = "left";
  g.fillText(z, x + 3, y + 9);
  g.textAlign = "center";
  g.fillText(WT[z] < 100 ? WT[z].toFixed(1) : Math.round(WT[z]), x + s / 2, y + s - 5);
}

// Draw one board slot: gray and cracked while missing, filling up while in
// progress, coloured once delivered.
// Three looks. Finished: a coloured face. Empty: dark gray, crack lines seeded by z (so they never change),
// a chipped corner on every third tile, and a coloured fill rising with delivery progress.
// The selected slot gets a pulsing gold outline (brighter while the truck carries its cargo).
function slot(z, t) {
  const [c, r] = P[z],
    x = X0 + c * C + 2,
    y = Y0 + r * C + 2,
    s = C - 4;
  if (S.done[z] && !AN.some((a) => a.z == z)) {
    if (lift(z)) {
      body(x, y, s, 0);
      g.fillStyle = "#1b2029";
      g.fill();
    } else face(z, x, y, s, 0);
    return;
  }
  body(x, y, s, 0);
  g.fillStyle = "#262b34";
  g.fill();
  const p = 1 - S.rem[z] / WT[z];
  if (p > 0) {
    g.save();
    body(x, y, s, 0);
    g.clip();
    g.fillStyle = CL[CAT[z]] + "cc";
    g.fillRect(x, y + s * (1 - p), s, s * p);
    g.restore();
  }
  let q = z * 7919;
  const rn = () => (q = (q * 9301 + 49297) % 233280) / 233280;
  g.strokeStyle = "#0c0e12";
  g.lineWidth = 1.5;
  g.beginPath();
  let px = x + rn() * s,
    py = y;
  g.moveTo(px, py);
  for (let i = 0; i < 4; i++) {
    px += (rn() - 0.5) * s * 0.6;
    py += s * 0.25;
    g.lineTo(Math.min(x + s, Math.max(x, px)), py);
  }
  g.stroke();
  if (z % 3 == 0) {
    const k = z % 4,
      cx = x + (k & 1 ? s : 0),
      cy = y + (k & 2 ? s : 0);
    g.fillStyle = "#12151b";
    g.beginPath();
    g.moveTo(cx, cy);
    g.lineTo(cx + (k & 1 ? -1 : 1) * s * 0.35, cy);
    g.lineTo(cx, cy + (k & 2 ? -1 : 1) * s * 0.35);
    g.fill();
  }
  const sel = order == z;
  g.save();
  if (sel && load) {
    g.shadowColor = "#ffd34d";
    g.shadowBlur = 16;
  }
  g.setLineDash(sel ? [] : [3, 3]);
  g.strokeStyle = sel ? "#ffd34d" : "#3b414d";
  g.lineWidth = sel ? 2.5 + Math.sin(t * 6) : 1;
  body(x, y, s, 0);
  g.stroke();
  g.restore();
  g.fillStyle = p > 0 ? "rgba(255,255,255,.9)" : "#4b5262";
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.font = "700 16px system-ui,sans-serif";
  g.fillText(SY[z], x + s / 2, y + s / 2);
  if (!Q && weightLocked(z)) drawWeightLock(z,x,y,s);
  if (!Q && hazardTile(z) && !S.hazardTransport) drawHazardLock(x,y,s);
  const nb = B.filter((b) => b.z == z).length;
  if (nb) {
    g.fillStyle = "#4fd1c5";
    g.beginPath();
    g.arc(x + s - 8, y + s - 8, 7, 0, TAU);
    g.fill();
    g.fillStyle = "#10131a";
    g.font = "700 10px system-ui,sans-serif";
    g.fillText(nb, x + s - 8, y + s - 7);
  }
}

// Draw the depot zone; it pulses when the truck should go and load up.
// The dashed depot rectangle. It pulses amber whenever the truck should go there to load up.
// Fixed scrap locations keep the yard stable across frames. Element tiles are decorative,
// not interactive, and only undelivered elements are scattered in Freight mode.
const yardScrap = [
  [16,36,12,-.25], [31,43,13,.36], [49,33,11,-.42], [63,45,13,.25],
  [20,57,13,.14], [42,59,12,-.24], [61,65,10,.51], [78,53,11,-.33],
  [15,78,10,.35], [72,78,12,-.19], [179,33,12,-.4], [197,42,11,.25],
  [216,32,13,.32], [232,46,11,-.2], [186,59,14,.2], [207,65,13,-.37],
  [230,69,12,.35], [219,82,10,-.15], [170,76,11,.23], [194,83,10,-.42]
];
function yardTile(z, x, y, size, rotation) {
  g.save(); g.translate(x, y); g.rotate(rotation);
  g.fillStyle = "#11151a"; g.fillRect(-size/2+1, -size/2+2, size, size);
  g.fillStyle = CL[CAT[z]]; g.fillRect(-size/2, -size/2, size, size);
  g.strokeStyle = "#ffffff45"; g.lineWidth = .8; g.strokeRect(-size/2+.4, -size/2+.4, size-.8, size-.8);
  g.fillStyle = "#171a20"; g.font = "800 " + Math.max(6, size * .54) + "px system-ui,sans-serif";
  g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(SY[z], 0, .3);
  g.restore();
}
// Small tracked excavator with an articulated arm, scoop and subtle dust during each dig.
function yardCrane(t) {
  const phase = t * 1.65, dig = (1 + Math.sin(phase)) / 2;
  const base = [120, 33], elbow = [139 + 5 * Math.cos(phase), 36 - 12 * dig],
    tip = [159 + 7 * Math.cos(phase), 46 + 11 * (1-dig)];
  g.save(); g.translate(base[0], base[1]);
  g.fillStyle = "#151719"; g.beginPath(); g.ellipse(3, 9, 23, 12, 0, 0, TAU); g.fill();
  for (const y of [-9, 7]) {
    g.fillStyle = "#11151b"; g.beginPath(); g.roundRect(-16, y, 32, 7, 3); g.fill();
    g.strokeStyle = "#66666a"; g.lineWidth = .8;
    for (let x = -12; x < 15; x += 4) { g.beginPath(); g.moveTo(x, y+1); g.lineTo(x, y+6); g.stroke(); }
  }
  g.fillStyle = "#a96c1d"; g.beginPath(); g.roundRect(-14,-7,28,15,4); g.fill();
  g.fillStyle = "#e8a317"; g.beginPath(); g.roundRect(-13,-9,19,14,3); g.fill();
  g.fillStyle = "#536773"; g.fillRect(-10,-6,8,9); g.fillStyle = "#a0d8e9"; g.fillRect(-9,-5,5,3);
  g.fillStyle = "#6e4818"; g.fillRect(1,-5,4,8); g.restore();
  g.lineCap = "round"; g.lineJoin = "round";
  for (const [color, width] of [["#382819",8],["#d99b31",5],["#ffcc60",1.5]]) {
    g.strokeStyle = color; g.lineWidth = width; g.beginPath();
    g.moveTo(base[0]+7, base[1]); g.lineTo(...elbow); g.lineTo(...tip); g.stroke();
  }
  g.fillStyle = "#473827"; g.beginPath(); g.arc(...elbow,3,0,TAU); g.fill();
  g.save(); g.translate(...tip); g.rotate(.35 + dig * .7);
  g.fillStyle = "#81766a"; g.strokeStyle = "#28231f"; g.lineWidth = 1;
  g.beginPath(); g.moveTo(-4,-4); g.lineTo(5,-4); g.lineTo(7,3); g.lineTo(1,7); g.lineTo(-5,4); g.closePath(); g.fill(); g.stroke();
  g.strokeStyle = "#d2b899"; g.beginPath(); g.moveTo(1,7); g.lineTo(8,4); g.stroke(); g.restore();
  if (dig < .32) {
    g.fillStyle = "rgba(207,173,122," + (.32-dig) + ")";
    for (let i=0;i<4;i++) { g.beginPath(); g.arc(tip[0]+(i-1.5)*5,tip[1]+5-i*2,2+i*.6,0,TAU); g.fill(); }
  }
}
function depot(t) {
  const x = X0, y = 490, w = 250, h = 100,
    hot = Q ? !Q.car && !Q.end : !isSweeper() && order && !load;
  g.save(); g.translate(x,y);
  g.beginPath(); g.roundRect(0,0,w,h,10); g.clip();
  g.fillStyle = "#332d27"; g.fillRect(0,0,w,h);
  // Mottled gravel, worn tire tracks and a clear central loading lane.
  for (let i=0;i<130;i++) {
    const px=(i*67+19)%w, py=(i*31+13)%h;
    g.fillStyle = i%3===0 ? "#b0926927" : "#10131840";
    g.fillRect(px,py,1+i%3,1+i%2);
  }
  g.fillStyle = "#494238"; g.fillRect(84,48,82,52);
  g.strokeStyle = "#211e1b65"; g.lineWidth = 3; g.setLineDash([4,4]);
  for (const xx of [99,151]) { g.beginPath(); g.moveTo(xx,51); g.lineTo(xx,100); g.stroke(); }
  g.setLineDash([]);
  // Uneven scrap heaps, a few discarded tires and the element fragments.
  for (const [cx,cy,rx,ry] of [[38,54,34,25],[207,56,34,27],[64,76,20,11],[182,77,16,10]]) {
    g.fillStyle = "#1d1c1b88"; g.beginPath(); g.ellipse(cx,cy,rx,ry,0,0,TAU); g.fill();
  }
  for (const [cx,cy] of [[9,62],[54,80],[237,56],[200,22]]) {
    g.fillStyle = "#14171a"; g.beginPath(); g.arc(cx,cy,5,0,TAU); g.fill();
    g.strokeStyle = "#64615c"; g.lineWidth = 1; g.beginPath(); g.arc(cx,cy,2.4,0,TAU); g.stroke();
  }
  const remaining = Q ? ORD : ORD.filter(z => !S.done[z]);
  yardScrap.forEach(([px,py,size,rot],i) => {
    if (i < remaining.length) yardTile(remaining[Math.floor(i*remaining.length/Math.min(remaining.length,yardScrap.length))],px,py,size,rot);
  });
  yardCrane(t);
  if (hot) { g.fillStyle = "rgba(232,163,23," + (.06+.04*Math.sin(t*5)) + ")"; g.fillRect(0,0,w,h); }
  // Clear loading-zone label and the original amber dashed boundary.
  g.fillStyle = "#171a1de8"; g.beginPath(); g.roundRect(8,6,64,18,4); g.fill();
  g.fillStyle = "#ffd36b"; g.font = "800 11px system-ui,sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("DEPOT",40,15);
  g.fillStyle = "#d6c8ac"; g.font = "700 8px system-ui,sans-serif"; g.textAlign = "right"; g.fillText("SALVAGE YARD",w-14,12);
  g.restore();
  g.save(); g.beginPath(); g.roundRect(x+1,y+1,w-2,h-2,10);
  g.setLineDash([8,6]); g.strokeStyle = hot ? "#ffcf65" : "#e8a317"; g.lineWidth = hot ? 2.5 : 1.8; g.stroke(); g.restore();
}

// Info card shown at the top of the board in Freight mode.
// Freight info card: title, current job, what to do next, cargo bar and the short red warning message.
function hud() {
  if (Q) return qhud();
  const x = X0 + 2 * C,
    y = Y0 + 4,
    w = 10 * C - 6,
    h = 3 * C - 8;
  g.fillStyle = "#1b2029";
  g.beginPath();
  g.roundRect(x, y, w, h, 10);
  g.fill();

  const cargoText = isSweeper() ? "Cleanup mode" : "Cargo " + load.toFixed(1) + " / " + cap().toFixed(1) + " u";
  const rightText = isSweeper() ? (gooPuddles().length + " spills · " + mudPrints().length + " muddy prints") : "Range: " + deliveryRadius() + " px";

  let l1, l2;
  if (isSweeper()) {
    l1 = "Clean goo and muddy paw prints.";
    l2 = "Press E at the bay to swap back.";
  } else if (nDone == 118) {
    l1 = "All 118 elements restored!";
    l2 = finalWashReady() ? "Credits are ready." : "Final cleanup in progress.";
  } else if (order) {
    const r = S.rem[order];
    l1 = "Job: " + SY[order] + " · " + r.toFixed(1) + " u left · about " + Math.ceil(r / cap()) + " trips";
    l2 = load ? "Drive into the glowing ring to unload." : "Return to the depot to load cargo.";
  } else {
    l1 = !S.firstDeliveryUnlocked ? "Click Hydrogen (H) for your first job." : "Left-click a gray element to accept a job.";
    l2 = "Tip: red tiles need more cargo capacity.";
  }

  g.textAlign = "left";
  g.textBaseline = "alphabetic";
  g.fillStyle = "#f0f3f7";
  g.font = "700 15px system-ui,sans-serif";
  g.fillText(cargoText, x + 16, y + 24);
  g.textAlign = "right";
  g.fillStyle = "#9aa4b3";
  g.font = "600 12px system-ui,sans-serif";
  g.fillText(rightText, x + w - 16, y + 24);

  g.textAlign = "left";
  g.fillStyle = "#e7ebf1";
  g.font = "700 14px system-ui,sans-serif";
  g.fillText(l1, x + 16, y + 49);
  g.fillStyle = "#b6bdc8";
  g.font = "12px system-ui,sans-serif";
  g.fillText(l2, x + 16, y + 67);

  const bw = w - 32;
  g.fillStyle = "#0d0f13";
  g.fillRect(x + 16, y + 77, bw, 12);
  g.fillStyle = order ? CL[CAT[order]] : isSweeper() ? "#67c9ff" : "#555";
  g.fillRect(x + 16, y + 77, (bw * load) / cap(), 12);

  g.fillStyle = "#8b929c";
  g.font = "11px system-ui,sans-serif";
  if(msgT<=0) g.fillText(isSweeper() ? "Cleanup vehicle active" : Math.max(gooSlow,mudSlow) > 0 ? "Slowed · " + Math.ceil(Math.max(gooSlow,mudSlow)) + "s" : nDone===118 ? "All deliveries complete." : "Tip: press F at night for the flashlight.", x + 16, y + 105);
  if (msgT > 0) {
    g.fillStyle = "#ff8a65";
    g.textAlign = "right";
    g.fillText(msg, x + w - 16, y + 105);
  }
}

// Puzzle-piece drop-in animation for a freshly delivered element.
// 0 - 0.8 s: the piece falls from 180 px above, spinning and shrinking to size.
// 0.8 s: the snap. Squash-and-bounce, a white ring and the burst of particles (started in upd).
function drawAnim(a) {
  const [c, r] = P[a.z],
    x = X0 + c * C + 2,
    y = Y0 + r * C + 2,
    s = C - 4,
    t = a.t;
  let off = 0,
    rot = 0,
    sc = 1;
  if (t < 0.8) {
    const e = (t / 0.8) ** 2;
    off = -(1 - e) * 180;
    rot = (1 - e) * 0.8;
    sc = 1 + (1 - e) * 0.7;
  } else {
    const k = t - 0.8;
    sc = 1 + Math.sin(k * 22) * 0.14 * Math.exp(-k * 8);
    g.strokeStyle = "rgba(255,255,255," + Math.max(0, 0.8 - k * 1.6) + ")";
    g.lineWidth = 3;
    g.beginPath();
    g.arc(x + s / 2, y + s / 2, s * 0.6 + k * 110, 0, TAU);
    g.stroke();
  }
  g.save();
  g.shadowColor = CL[CAT[a.z]];
  g.shadowBlur = t < 0.8 ? 18 : Math.max(0, 24 - (t - 0.8) * 40);
  g.translate(x + s / 2, y + s / 2 + off);
  g.rotate(rot);
  g.scale(sc, sc);
  face(a.z, -s / 2, -s / 2, s, 1);
  g.restore();
}

// Draw the player truck (top-down view) including its cargo.
// Drawn rotated about its centre: shadow, trailer with a cargo window (fills with the cargo colour),
// cab, wheels, tail lights and head lights.
function truck() {
  if (isSweeper()) { drawSweeper(); return; }
  drawFreightTruck(T, load, order, cap(), !!(Q && Q.car), Q ? 0 : S.cap);
}
function drawCargoTrailer(p,cargo,element,capacity){
  g.save();g.translate(p.x,p.y);g.rotate(p.a);g.scale(CONVOY_SCALE,CONVOY_SCALE);
  const x=-32;
  g.strokeStyle='#a7b2bf';g.lineWidth=3;g.beginPath();g.moveTo(x+25,0);g.lineTo(0,0);g.stroke();
  g.fillStyle='#d1d9e1';g.beginPath();g.arc(0,0,2,0,TAU);g.fill();
  g.fillStyle='#222';g.fillRect(x+5,-15,8,4);g.fillRect(x+5,11,8,4);g.fillRect(x+17,-15,7,4);g.fillRect(x+17,11,7,4);
  g.fillStyle=truckPaint;g.beginPath();g.roundRect(x,-11,25,22,3);g.fill();
  g.strokeStyle='rgba(255,255,255,.3)';g.lineWidth=1;g.stroke();
  g.fillStyle='#14171c';g.fillRect(x+3,-8,19,16);
  if(cargo>0&&element&&capacity>0){g.fillStyle=CL[CAT[element]];g.fillRect(x+3,-8,19*Math.min(1,cargo/capacity),16);}
  g.fillStyle='#ff5a4d';g.fillRect(x-1,-8,2,4);g.fillRect(x-1,4,2,4);
  g.restore();
}
function drawFreightTruck(vehicle, cargo, element, capacity, quizCargo = false, cargoLevel = 0) {
  const trailers=trailerCount(cargoLevel),baseCapacity=trailers?capacityAt(BED_UPGRADES):capacity;
  if(trailers){
    // Training/intro examples can render a straight independent chain without mutating gameplay.
    let chain=[];
    if(vehicle===T&&!INTRO&&!Q&&!isSweeper()){
      updateConvoy(vehicle,trailers);chain=convoy;
    }else{
      for(let i=0;i<trailers;i++)chain.push(straightTrailer(i?chain[i-1]:vehicle,i?TRAILER_LINK:TRUCK_REAR));
    }
    let allocated=baseCapacity;
    const cargoParts=chain.map((p,i)=>{
      const c=i===trailers-1?capacity-allocated:capacityAt(BED_UPGRADES+i+1)-capacityAt(BED_UPGRADES+i);
      const part={p,load:Math.max(0,cargo-allocated),capacity:c};allocated+=c;return part;
    });
    // Paint rear-to-front so the hitch stays visually tucked under its towing vehicle.
    for(let i=cargoParts.length-1;i>=0;i--){const part=cargoParts[i];drawCargoTrailer(part.p,part.load,element,part.capacity);}
  }
  g.save();g.translate(vehicle.x,vehicle.y);g.rotate(vehicle.a);g.scale(CONVOY_SCALE,CONVOY_SCALE);
  g.shadowColor = "rgba(0,0,0,.5)";
  g.shadowBlur = 8;
  g.fillStyle = truckPaint;
  g.fillRect(-36, -13, 40, 26);
  g.shadowBlur = 0;
  g.fillStyle = "#14171c";
  g.fillRect(-32, -9, 32, 18);
  if (cargo) {
    g.fillStyle = CL[CAT[element]];
    g.fillRect(-32, -9, 32 * Math.min(1, cargo / baseCapacity), 18);
  }
  if (quizCargo) {
    g.fillStyle = "#4fd1c5";
    g.fillRect(-32, -9, 32, 18);
  }
  g.fillStyle = truckPaint === DEFAULT_PAINT ? "#f2c14e" : truckPaint;
  g.beginPath();
  g.roundRect(6, -11, 20, 22, 4);
  g.fill();
  g.strokeStyle = "rgba(255,255,255,.30)";
  g.lineWidth = 1;
  g.stroke();
  g.strokeRect(-35.5, -12.5, 39, 25);
  g.fillStyle = "#7fc4ee";
  g.fillRect(18, -8, 5, 16);
  g.fillStyle = "#222";
  [-28, -6, 14].forEach((x) => {
    g.fillRect(x, -16, 10, 3);
    g.fillRect(x, 13, 10, 3);
  });
  g.fillStyle = "#ff5a4d";
  g.fillRect(-37, -11, 2, 6);
  g.fillRect(-37, 5, 2, 6);
  g.fillStyle = "#fff7c2";
  g.fillRect(26, -9, 2, 5);
  g.fillRect(26, 4, 2, 5);
  if(vehicle===T && !Q && !INTRO && S.hazardUnlocked && S.hardHat) drawHardHat();
  g.restore();
}

// Target ring exactly matches the Freight delivery check, even before loading.
function drawDropZone(t) {
  if (Q || isSweeper()) return;
  const radius = deliveryRadius();
  g.save();
  if (order) {
    const [c,r] = P[order], x = X0 + c*C + C/2, y = Y0 + r*C + C/2;
    g.beginPath(); g.arc(x,y,radius,0,TAU);
    g.fillStyle = load ? 'rgba(255,211,77,.075)' : 'rgba(255,211,77,.035)'; g.fill();
    g.strokeStyle = `rgba(255,211,77,${load ? .65 + .2*Math.sin(t*6) : .38})`;
    g.lineWidth = 2; g.setLineDash([8,6]); g.stroke();
  }
  if (rangePreview > 0) {
    g.beginPath(); g.arc(T.x,T.y,radius,0,TAU); g.setLineDash([4,5]);
    g.strokeStyle = 'rgba(102,225,205,'+Math.min(.8,rangePreview)+')'; g.lineWidth=2; g.stroke();
  }
  g.restore();
}

// After the Solution button is pressed: a pulsing green frame and a bobbing arrow on every correct, still-empty slot.
function drawSolution(t) {
  const r = Q && Q.r;
  if (!r || !r.reveal) return;
  for (let z = 1; z <= 118; z++) {
    if (S.done[z] || !r.ok(z)) continue;
    const [c, row] = P[z],
      cx = X0 + c * C + C / 2,
      cy = Y0 + row * C + C / 2,
      wave = Math.sin(t * 6);
    g.strokeStyle = "rgba(90,255,140," + (0.7 + 0.3 * wave) + ")";
    g.lineWidth = 4;
    g.beginPath();
    g.roundRect(cx - C / 2 - 1, cy - C / 2 - 1, C + 2, C + 2, 8);
    g.stroke();
    const ay = cy - C / 2 - 8 - 3 * wave; // arrow tip height
    g.fillStyle = "#5aff8c";
    g.beginPath();
    g.moveTo(cx, ay + 2);
    g.lineTo(cx - 7, ay - 10);
    g.lineTo(cx + 7, ay - 10);
    g.fill();
  }
}

// "How to drive" speech bubble above the truck until the player moves for the first time.
function drawControlsHint(t) {
  if (moved) return;
  const k = 1 + 0.04 * Math.sin(t * 6);
  g.save();
  g.translate(T.x, T.y - 50);
  g.scale(k, k);
  g.fillStyle = "#fff8dc";
  g.beginPath();
  g.roundRect(-100, -28, 200, 46, 10);
  g.fill();
  g.beginPath(); // little pointer towards the truck
  g.moveTo(-8, 18);
  g.lineTo(0, 28);
  g.lineTo(8, 18);
  g.fill();
  g.fillStyle = "#2a1c00";
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.font = "700 14px system-ui,sans-serif";
  g.fillText("Drive with W A S D", 0, -13);
  g.font = "600 12px system-ui,sans-serif";
  g.fillText("or the arrow keys", 0, 5);
  g.restore();
}

// Render one whole frame: board, panels, robots, truck, particles.
// Draw order: background -> (intro replaces everything below) -> board slots -> win effect -> depot and info card ->
// snap animations -> robots -> truck -> particles -> floating text.
function draw(t) {
  resetBoardTransform();
  g.fillStyle = "#12151b";
  g.fillRect(0, -BOARD_HEADROOM, W, H + BOARD_HEADROOM);
  if (shake > 0) {
    g.translate((Math.random() - 0.5) * shake * 14, (Math.random() - 0.5) * shake * 14);
    shake = Math.max(0, shake - 0.03);
  }
  if (INTRO) return introDraw(t);
  if (!Q) drawRestoredTileHalos();
  for (let z = 1; z <= 118; z++) slot(z, t);
  if (!Q) drawHazardRowLabel();
  winFx();
  if (!Q) { drawGoo(t); drawMud(); drawWashEffects(); drawCatTarget(t); }
  drawDropZone(t);
  drawSolution(t);
  depot(t);
  if (!Q) drawCleanupBay(t);
  drawWeather(t);
  drawPumpkins(t);
  drawWinterLights(t);
  drawUtilityLights(t);
  hud();
  winMsg();
  qHint();
  factCard();
  drawJournalBoard();
  AN.forEach(drawAnim);
  (Q ? [] : B).filter(b=>!catPlaysWithRobot(b)).forEach(drawBot);
  if (!Q) { drawCatEvent(t); drawTricksterChase(t); }
  truck();
  if (!Q) { drawDefense(t); drawCleaningDrones(t); }
  if(drawNight()){if(nDone===118)drawWashEffects();drawPumpkins(t,true);drawWinterLights(t,true);drawUtilityLights(t,true);hud();winMsg();factCard();truck();if(tricksterChase?.kind==='nightCat')drawNightCat(tricksterChase);if(tricksterChase?.kind==='weather'&&tricksterChase.scene==='removeLights')drawLightCollector(tricksterChase);}
  if (!catEvent) drawControlsHint(t);
  if (!Q) drawFirstJobGuide(t);
  PT.forEach((p) => {
    g.globalAlpha = Math.max(0, p.l);
    g.fillStyle = p.c;
    g.fillRect(p.x - 3, p.y - 3, 6, 6);
  });
  g.globalAlpha = 1;
  g.font = "700 15px system-ui,sans-serif";
  g.textAlign = "center";
  g.textBaseline = "alphabetic";
  FL.forEach((f) => {
    g.fillStyle = "rgba(125,255,160," + Math.min(1, f.l) + ")";
    g.fillText(f.s, f.x, f.y);
  });
}

// ---------- MAIN LOOP ----------
// Started from main.js once every script has loaded.
let last = 0;
// Main loop: fixed-cap time step, update, draw, repeat.
// dt is capped at 50 ms so a background tab does not teleport the truck when you come back.
function loop(ts) {
  const elapsed = last ? (ts - last) / 1000 : 0;
  const dt = Math.min(INTRO ? 0.12 : 0.05, elapsed);
  last = ts;
  upd(dt);
  draw(ts / 1000);
  renderProgressHint();
  renderNightHint();
  requestAnimationFrame(loop);
}
