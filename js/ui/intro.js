/* ===========================================================================
 * intro.js - opening cutscene.
 * Title screen ("Chad's Chemistry SOS"), then Chad the lab cat leaps onto the black
 * chemistry bench, knocks one flask over so it pours into another, sees the mix start
 * to bubble and flees. BOOM: the glowing tiles scatter. A cartoon atom asks for help.
 *
 * Uses globals from game.js: g, W, H, C, X0, Y0, TAU, P, CAT, CL, T, PT, FL, AN,
 * face(), body(), slot(), depot(), hud(), truck(), burst(), ui().
 * ======================================================================== */

const BX = 470,
  BY = 542; // blast centre = the beaker on the bench
const T_BOOM = 7.2; // seconds until the explosion (a longer, slower build-up)
const T_READY = 10.2; // seconds until the atom dialog appears
const GROUND = 572; // y of the bench surface Chad and the flasks stand on
const CAT_X = 276; // where Chad lands and stands
// One story variant per opening. The fourth is explicitly fictional, not a chemistry claim.
const INTRO_REACTIONS = [
  {label:'POTASSIUM HYDROXIDE', detail:'The reaction formed potassium hydroxide!', tag:'REACTION PRODUCT'},
  {label:'HYDROGEN GAS', detail:'Hydrogen gas was released and ignited!', tag:'FLAMMABLE GAS'},
  {label:'EXOTHERMIC REACTION', detail:'A burst of heat scattered the periodic table!', tag:'HEAT RELEASE'},
  {label:'COULOMB-STYLE BLAST', detail:'In our sci-fi story, an atomic shockwave scattered the elements!', tag:'FICTIONAL GAME EFFECT'}
];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const ease = (u) => u * u * (3 - 2 * u); // smoothstep 0..1

/** Create the intro state. Every element becomes a "piece" with its own explosion fate. skip = true skips the title. */
// Each element becomes a "piece" with its own fate: slide and settle (30%), fly off the table (35%) or hop up and
// drop down onto the bench (35%). d = how long the shockwave needs to reach it from the beaker (about 1000 px/s).
function startIntro(skip) {
  clearCatEvent();
  resetBeam();
  resetTricksterChase();
  rangePreview = depotReloadDelay = 0;
  resetCleanupVehicle();
  Object.keys(K).forEach(k => K[k] = 0);
  lockIntroControls(true);
  resetIntroHold();
  buildIntroAtlas();
  const pcs = [];
  for (let z = 1; z <= 118; z++) {
    const [c, r] = P[z];
    const x0 = X0 + c * C + C / 2,
      y0 = Y0 + r * C + C / 2; // tile centre on the board
    const away = Math.atan2(y0 - BY, x0 - BX) + (Math.random() - 0.5) * 0.9; // direction away from the blast
    const roll = Math.random();
    // fate: 0 = slides and settles on the bench, 1 = flies off the table and off screen, 2 = pops up then drops down
    const kind = roll < 0.3 ? 0 : roll < 0.65 ? 1 : 2;
    const p = { x0, y0, kind, w: (Math.random() - 0.5) * 16, d: Math.hypot(x0 - BX, y0 - BY) / 1000 }; // d = shockwave delay
    if (kind === 2) {
      // droppers: little sideways drift, hop, then gravity
      p.vx = (Math.random() - 0.5) * 300;
      p.vy = -(250 + Math.random() * 350);
      p.fl = 440 + Math.random() * 125; // fl = landing height
    } else {
      const sp = kind === 1 ? 900 + Math.random() * 600 : 380 + Math.random() * 450;
      p.vx = Math.cos(away) * sp;
      p.vy = Math.sin(away) * sp;
    }
    pcs[z] = p;
  }
  // t = cutscene clock, tt = always-running clock (pulsing UI), title = waiting for the first click
  INTRO = { t: 0, tt: 0, title: skip ? 0 : 1, hit: 0, land: 0, go: 0, g: 0, pcs, reaction: rnd(INTRO_REACTIONS) };
  order = 0;
  load = 0;
  win = null;
  FACT = null;
  AN.length = 0;
  PT.length = 0;
  FL.length = 0;
}

// Keep the side controls from interrupting the opening cinematic.
function lockIntroControls(locked) {
  document.querySelectorAll('.top, .panel').forEach(el => { el.inert = locked; });
  document.body.classList.toggle('intro-locked', locked);
  $('journalOpen').hidden = locked;
  $('introSkip').hidden = !locked;
  $('cheatsCorner').hidden = locked || !!Q;
  if (!locked) resetIntroHold();
}
function introNext() {
  const I = INTRO;
  if (!I || I.go) return;
  if (I.title) { I.title = 0; return; }
  // Ordinary clicks cannot skip the cinematic; the hold button can.
  if (I.t < T_READY + .5) return;
  I.go = 1;
  I.g = 0;
  Object.keys(K).forEach(k => K[k] = 0);
  Object.assign(T, { x: 130, y: 545, a: 0, v: 0 });
}

// Both the normal fade and the deliberate 1.5-second skip reach this path.
function finishIntro() {
  if (!INTRO) return;
  INTRO = null;
  PT.length = 0; FL.length = 0; shake = 0;
  Object.keys(K).forEach(k => K[k] = 0);
  Object.assign(T, {x: 130, y: 545, a: 0, v: 0});
  lockIntroControls(false);
  ui();
  maybeTutorial();
}

/** A few grey dust puffs at (x, y). */
// Grey puffs: p.s is the puff size, p.l the life that upd() counts down.
function dust(x, y, n) {
  for (let i = 0; i < n && PT.length < MAX_PARTICLES; i++)
    PT.push({
      x: x + (Math.random() - 0.5) * 30,
      y: y - 4,
      vx: (Math.random() - 0.5) * 80,
      vy: -20 - Math.random() * 30,
      l: 0.9,
      c: "#8b929c",
      s: 6 + Math.random() * 5,
    });
}

/** Advance the cutscene clocks, particles and the landing / explosion triggers. */
// Runs instead of upd() while INTRO is set. tt keeps running for pulsing effects; t is the cutscene clock and
// stays at 0 on the title screen. It also triggers the landing dust, the explosion and the sparks and smoke.
function introUpd(dt) {
  const I = INTRO;
  I.tt += dt;
  PT.forEach((p) => {
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.l -= dt * 1.3;
  });
  for (let i = PT.length; i--;) if (PT[i].l <= 0) PT.splice(i, 1);
  if (I.title) return; // frozen until the player clicks
  I.t += dt;
  if (I.go) {
    // fading into the real game
    I.g += dt;
    if (I.g >= 0.8) {
      finishIntro();
    }
    return;
  }
  const t = I.t,
    tau = t - T_BOOM,
    pz = chadPose(t);
  if (!I.land && t >= 2) {
    I.land = 1;
    dust(CAT_X, 572, 8);
  } // Chad lands
  if (t > 5.6 && t < 6.6 && Math.random() < Math.min(1, dt * 30)) dust(pz.x, 572, 1); // dust trail while fleeing
  if (!I.hit && t >= T_BOOM) {
    // BOOM
    I.hit = 1;
    shake = 1.1;
    burst(BX, BY, 32, "#ba70ff", 420);
    burst(BX, BY, 16, "#e9d2ff", 320);
  }
  if (tau > 0 && tau < 1.4) {
    // Time-based emission instead of spawning on every display refresh.
    I.sparkBudget = (I.sparkBudget || 0) + dt * 80;
    const count = Math.floor(I.sparkBudget); I.sparkBudget -= count;
    for (let i = 0; i < count && PT.length < MAX_PARTICLES; i++) {
      const z = 1 + Math.floor(Math.random() * 118),
        p = I.pcs[z],
        tz = tau - p.d;
      if (tz > 0 && tz < 1.2) {
        const q = pieceAt(p, tz);
        PT.push({
          x: q.x,
          y: q.y,
          vx: (Math.random() - 0.5) * 60,
          vy: (Math.random() - 0.5) * 60,
          l: 0.5,
          c: CL[CAT[z]],
          s: 3,
        });
      }
    }
  }
  if (tau > 0 && tau < 1.6 && PT.length < MAX_PARTICLES && Math.random() < Math.min(1, dt * 24))
    // blast smoke
    PT.push({
      x: BX + (Math.random() - 0.5) * 60,
      y: BY,
      vx: (Math.random() - 0.5) * 120,
      vy: -60 - Math.random() * 90,
      l: 1.4,
      c: "#5c636e",
      s: 10 + Math.random() * 10,
    });
}

/** Where piece p is tz seconds after the shockwave reached it. Returns {x, y, rot, sc} (sc = size multiplier). */
// Closed-form motion, so it works for any frame time and for skipping ahead. Fliers move in a straight line and grow.
// Droppers solve a quadratic for the first touchdown, bounce once with 35% energy and rest. Sliders use friction.
function pieceAt(p, tz) {
  if (tz <= 0) return { x: p.x0, y: p.y0, rot: 0, sc: 1 };
  if (p.kind === 1)
    // flies straight off the table, growing as it nears the viewer
    return { x: p.x0 + p.vx * tz, y: p.y0 + p.vy * tz, rot: p.w * tz * 1.6, sc: 1 + tz * 0.9 };
  if (p.kind === 2) {
    // hops up, falls with gravity, bounces once on the bench
    const G = 1800,
      fl = p.fl;
    const t1 = (-p.vy + Math.sqrt(p.vy * p.vy - 2 * G * (p.y0 - fl))) / G; // time of the first touchdown
    let y;
    if (tz < t1) y = p.y0 + p.vy * tz + 0.5 * G * tz * tz;
    else {
      const vb = -(p.vy + G * t1) * 0.35,
        t2 = (2 * Math.abs(vb)) / G,
        k = tz - t1; // bounce keeps 35% of the speed
      y = k < t2 ? fl + vb * k + 0.5 * G * k * k : fl;
    }
    const m = Math.min(tz, t1 + 0.3); // sideways drift and spin stop shortly after landing
    return { x: p.x0 + p.vx * m, y, rot: p.w * m * 0.5, sc: 1 };
  }
  const e = (1 - Math.exp(-3 * tz)) / 3; // slider: friction slows it, it stays on screen
  return { x: clamp(p.x0 + p.vx * e, 24, W - 24), y: clamp(p.y0 + p.vy * e, 24, H - 24), rot: p.w * e, sc: 1 };
}

/** The black, glossy chemistry bench every tile lies on. */
// Background: a radial gradient (lit centre, black edges), a faint diagonal reflection and a bright front edge.
function drawBench() {
  const bg = g.createRadialGradient(W / 2, H / 2, 60, W / 2, H / 2, 520);
  bg.addColorStop(0, "#20242c");
  bg.addColorStop(1, "#040506");
  g.fillStyle = bg;
  g.fillRect(0, 0, W, H);
  g.fillStyle = "rgba(255,255,255,.04)"; // diagonal glossy reflection
  g.beginPath();
  g.moveTo(0, H * 0.55);
  g.lineTo(W * 0.45, 0);
  g.lineTo(W * 0.62, 0);
  g.lineTo(0, H * 0.8);
  g.fill();
  g.fillStyle = "rgba(255,255,255,.06)";
  g.fillRect(0, H - 5, W, 5); // front edge of the bench
}

/** Erlenmeyer flask with a sticker. (px, py) = its bottom-right corner, the edge it tips over; sc = size.
 *  The liquid surface is drawn level with the bench (gravity) however far the glass tilts. */
// Everything is drawn in unit coordinates and scaled by sc; the pivot is the bottom-right corner so the bottle
// can tip over its edge. The liquid is clipped to the glass and filled with a level band, so it stays flat.
function flask(px, py, rot, sc, col, lvl, label) {
  const shape = () => {
    g.beginPath();
    g.moveTo(-8, -40);
    g.lineTo(8, -40);
    g.lineTo(8, -22);
    g.lineTo(26, 6);
    g.lineTo(-26, 6);
    g.lineTo(-8, -22);
    g.closePath();
  };
  g.save();
  g.translate(px, py);
  g.rotate(rot);
  g.translate(-26 * sc, -6 * sc);
  g.scale(sc, sc);
  shape();
  g.fillStyle = "rgba(190,230,255,.12)";
  g.fill(); // glass
  if (lvl > 0.01) {
    // liquid
    g.save();
    shape();
    g.clip();
    resetBoardTransform();
    const top = GROUND - lvl * 26 * sc * (1 - rot / 1.7);
    g.fillStyle = col;
    g.fillRect(0, top, W, GROUND - top + 2);
    g.fillStyle = "rgba(255,255,255,.4)";
    g.fillRect(0, top, W, 2); // surface shine
    g.restore();
  }
  shape();
  g.strokeStyle = "#cfeaff";
  g.lineWidth = 1.8;
  g.stroke(); // glass walls
  g.fillStyle = "#cfeaff";
  g.fillRect(-10, -42, 20, 4); // lip
  g.strokeStyle = "rgba(255,255,255,.55)";
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(-14, -2);
  g.lineTo(-9, -20);
  g.stroke(); // gloss
  if (label) {
    // sticker
    g.fillStyle = "#f4f6f8";
    g.fillRect(-16, -9, 32, 12);
    g.fillStyle = "#10131a";
    g.font = "700 8px system-ui,sans-serif";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText(label, 0, -3);
  }
  g.restore();
}

const mixa = (a, b, k) => a.map((v, i) => Math.round(v + (b[i] - v) * k)); // blend two [r,g,b] colours
const bFill = (t) => 0.45 + 0.35 * clamp((t - 4) / 1.4, 0, 1); // beaker liquid level 0..1 (rises while pouring)

/** Beaker B: red potassium solution. When the water pours in it turns purple, then bright violet, bubbles and glows. */
// Timeline: water starts to arrive at t = 4.0 s, colour red -> purple from 4.2 s, bright violet with bubbles
// and glow from 5.2 s. The sticker and the label are drawn last so the liquid never hides them.
function beaker(t) {
  const fill = bFill(t),
    liq = fill * 56;
  const k = clamp((t - 4.2) / 1.2, 0, 1); // red -> purple as the water mixes in
  const bub = clamp((t - 5.2) / 1.2, 0, 1); // the reaction starts: bright violet, bubbles, glow
  const col = "rgb(" + mixa(mixa([255, 80, 90], [150, 90, 230], k), [198, 112, 255], bub) + ")";
  const x = BX - 28,
    top = BY - 30;
  g.save();
  g.shadowColor = "#bb65ff";
  g.shadowBlur = 45 * bub * (0.75 + 0.25 * Math.sin(t * 12));
  g.fillStyle = "rgba(190,230,255,.12)";
  g.fillRect(x, top, 56, 60); // glass
  g.fillStyle = col;
  g.fillRect(x + 2, BY + 28 - liq, 52, liq); // liquid
  g.shadowBlur = 0;
  g.fillStyle = "rgba(255,255,255,.4)";
  g.fillRect(x + 2, BY + 28 - liq, 52, 2); // surface shine
  g.strokeStyle = "rgba(255,255,255,.5)";
  g.lineWidth = 1.5; // graduation marks
  for (let i = 1; i <= 4; i++) {
    const gy = BY + 28 - i * 12;
    g.beginPath();
    g.moveTo(x + 2, gy);
    g.lineTo(x + 12, gy);
    g.stroke();
  }
  g.strokeStyle = "#cfeaff";
  g.lineWidth = 3;
  g.strokeRect(x, top, 56, 60); // glass walls
  g.fillStyle = "#cfeaff";
  g.fillRect(x - 4, top - 3, 64, 5); // rim lip
  g.fillStyle = "rgba(255,255,255,.45)";
  g.fillRect(x + 45, top + 6, 3, 40); // gloss
  g.fillStyle = "#f4f6f8";
  g.fillRect(x + 8, BY - 2, 40, 26); // sticker with hazard stripe
  g.fillStyle = "#c23b3b";
  g.fillRect(x + 8, BY - 2, 40, 4);
  g.fillStyle = "#10131a";
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.font = "800 15px system-ui,sans-serif";
  g.fillText("K", BX, BY + 10);
  g.font = "700 6.5px system-ui,sans-serif";
  g.fillText("POTASSIUM", BX, BY + 20);
  if (bub > 0)
    for (let i = 0; i < 3 + Math.floor(bub * 6); i++) {
      // rising bubbles
      const by = BY + 24 - ((t * 50 + i * 19) % (liq + 1));
      g.strokeStyle = "rgba(255,255,255,.85)";
      g.lineWidth = 1.5;
      g.beginPath();
      g.arc(BX - 20 + ((i * 9) % 40), by, 2 + (i % 3), 0, TAU);
      g.stroke();
    }
  g.restore();
}

/** Chad's pose at cutscene time t: leaps in, studies the flasks, bumps one, grins evilly, then runs for it. */
// Chad's animation as pure data. Phases: wait off-screen, leap (0.9-2.0 s), stand and swat (until 5.6 s),
// flee left with a quadratic ease. mood 1 = curious, 2 = evil. flip = -1 mirrors him when running left.
function chadPose(t) {
  const base = { x: -120, h: 0, rot: 0, stretch: 0, swat: 0, flip: 1, phase: 0, mood: 0 }; // mood: 1 curious, 2 evil
  if (t < 0.9) return base; // waiting off-screen
  if (t < 2.0) {
    // 0.9-2.0s: big leap onto the bench
    const u = (t - 0.9) / 1.1;
    return {
      ...base,
      x: -90 + (CAT_X + 90) * u,
      h: 150 * Math.sin(Math.PI * u),
      rot: (u - 0.5) * 0.7,
      stretch: 1,
    };
  }
  if (t < 5.6) {
    // lands, wonders what the flasks are, bumps flask A, enjoys it
    const sw = t > 3.0 && t < 3.7 ? Math.sin((Math.PI * (t - 3.0)) / 0.7) : 0;
    return { ...base, x: CAT_X, swat: sw, rot: -0.2 * sw, mood: t < 4.0 ? 1 : 2 };
  }
  const u = Math.min(1, (t - 5.6) / 1.0); // turns and runs left, faster and faster
  return { ...base, x: CAT_X - (CAT_X + 140) * u * u, flip: -1, phase: t * 30, mood: 2 };
}

/** Chad: a pure black cat in a white lab coat and round glasses (side view, feet at y = 572 - h). */
// Side view, feet at the origin: contact shadow, back legs, tail, body, lab coat (shell, flap, buttons, pocket,
// collar), front legs, head with ears, eye behind round glasses, nose, mouth, whiskers, then the mood overlay.
// Every black part has a lighter rim so the cat stays readable on the black bench.
/** Props on the bench: beaker B (potassium, red) and flask A (water, blue) that Chad topples onto B's rim. */
// Beaker first (it shakes harder before the blast), then the flask, which topples over its edge at 3.3 s and
// rests against the beaker's rim at 4.2 s. The stream runs from the tilted mouth down to the liquid surface.
function drawProps(t) {
  g.save(); // beaker shakes harder and harder before it blows
  g.translate((Math.random() - 0.5) * clamp((t - 5.2) / 2, 0, 1) * 6, 0);
  beaker(t);
  g.restore();
  const px = BX - 75; // flask A's bottom-right corner = the edge it tips over
  const u = clamp((t - 3.3) / 0.9, 0, 1); // Chad's paw bumps it at 3.3s
  let rot = 1.35 * u * u; // gravity: slow start, quick finish
  if (t > 4.2) rot += Math.sin((t - 4.2) * 30) * 0.03 * Math.exp(-(t - 4.2) * 8); // tiny bounce as it lands on the rim
  const lvl = 1 - 0.88 * clamp((t - 4.1) / 1.3, 0, 1); // the water drains while it pours
  flask(px, GROUND, rot, 1.6, "#3c8cff", lvl, "H\u2082O");
  if (t > 4.1 && t < 5.5) {
    // thin stream from the mouth down into the beaker
    const mx = px - 41.6 * Math.cos(rot) + 73.6 * Math.sin(rot),
      my = GROUND - 41.6 * Math.sin(rot) - 73.6 * Math.cos(rot);
    const sy = BY + 28 - bFill(t) * 56;
    g.strokeStyle = "#3c8cff";
    g.lineWidth = 5;
    g.lineCap = "round";
    g.beginPath();
    g.moveTo(mx, my + 2);
    g.quadraticCurveTo(mx + 4, (my + sy) / 2, mx + 6, sy);
    g.stroke();
  }
}

/** Cartoon atom, scared ("oh no!"): trembling, raised worried brows, big eyes, open mouth, sweat drop. */
// The atom trembles (fast small sine on x), hovers (slow sine on y) and has three orbits turning at different phases.
// Face: big eyes with tiny pupils, brows high in the middle (worried), an open "oh" mouth and a sweat drop.
function drawAtom(cx, cy, tt) {
  cy += Math.sin(tt * 3) * 4;
  cx += Math.sin(tt * 28) * 1.2; // hovers and trembles
  for (let i = 0; i < 3; i++) {
    // three tilted electron orbits
    const a = (i * Math.PI) / 3 + tt * 0.35,
      th = tt * 2.4 + i * 2.1;
    g.save();
    g.translate(cx, cy);
    g.rotate(a);
    g.strokeStyle = "rgba(127,208,255,.9)";
    g.lineWidth = 2.5;
    g.beginPath();
    g.ellipse(0, 0, 68, 24, 0, 0, TAU);
    g.stroke();
    g.fillStyle = "#9fe0ff";
    g.beginPath();
    g.arc(68 * Math.cos(th), 24 * Math.sin(th), 6, 0, TAU);
    g.fill();
    g.restore();
  }
  const ng = g.createRadialGradient(cx - 8, cy - 8, 4, cx, cy, 32);
  ng.addColorStop(0, "#ffb08a");
  ng.addColorStop(1, "#ff6a4a");
  g.fillStyle = ng;
  g.beginPath();
  g.arc(cx, cy, 30, 0, TAU);
  g.fill();
  g.fillStyle = "#fff";
  [-11, 11].forEach((o) => {
    g.beginPath();
    g.arc(cx + o, cy - 5, 9, 0, TAU);
    g.fill();
  }); // big eyes
  g.fillStyle = "#2a1410";
  [-11, 11].forEach((o) => {
    g.beginPath();
    g.arc(cx + o, cy - 3, 2.5, 0, TAU);
    g.fill();
  }); // tiny pupils
  g.strokeStyle = "#2a1410";
  g.lineWidth = 2.5;
  g.beginPath(); // brows: inner ends HIGH = worried
  g.moveTo(cx - 20, cy - 13);
  g.lineTo(cx - 6, cy - 20);
  g.moveTo(cx + 20, cy - 13);
  g.lineTo(cx + 6, cy - 20);
  g.stroke();
  g.fillStyle = "#2a1410";
  g.beginPath();
  g.ellipse(cx, cy + 17, 6, 8, 0, 0, TAU);
  g.fill(); // open "oh" mouth
  g.fillStyle = "#8fd3ff";
  g.beginPath();
  g.arc(cx + 31, cy - 20 + Math.sin(tt * 5) * 2, 4.5, 0, TAU);
  g.fill(); // sweat drop
}

// Build the tiles once at the logical artwork resolution. The expensive shadow,
// paths and three text labels are rasterized once, never during the explosion.
let introAtlas = null;
const INTRO_TILE = 74, INTRO_ATLAS_COLS = 12;
function buildIntroAtlas() {
  if (introAtlas) return;
  const atlas = document.createElement("canvas");
  atlas.width = INTRO_TILE * INTRO_ATLAS_COLS;
  atlas.height = INTRO_TILE * 10;
  const previous = g;
  g = atlas.getContext("2d");
  try {
    for (let z = 1; z <= 118; z++) {
      const x = ((z - 1) % INTRO_ATLAS_COLS) * INTRO_TILE + INTRO_TILE / 2;
      const y = Math.floor((z - 1) / INTRO_ATLAS_COLS) * INTRO_TILE + INTRO_TILE / 2;
      // A single soft radial halo, baked into each sprite.
      const halo = g.createRadialGradient(x, y, 15, x, y, 36);
      halo.addColorStop(0, CL[CAT[z]] + "80");
      halo.addColorStop(1, CL[CAT[z]] + "00");
      g.fillStyle = halo; g.fillRect(x - 36, y - 36, 72, 72);
      face(z, x - (C - 4) / 2, y - (C - 4) / 2, C - 4, 0);
    }
    introAtlas = atlas;
  } finally { g = previous; }
}

/** Draw one frame of the intro (called by draw() instead of the normal board while INTRO is set). */
// Order: (real board fading in) -> bench -> glowing tiles -> props and Chad -> fireball, ring, flash -> particles ->
// then either the title box (and stop) or captions and the atom dialog.
function introDraw(t) {
  const I = INTRO,
    tt = I.title ? 0 : I.t,
    tau = tt - T_BOOM,
    s = C - 4;
  if (I.go) {
    // the real board fades in underneath
    g.globalAlpha = Math.min(1, I.g / 0.8);
    for (let z = 1; z <= 118; z++) slot(z, t);
    depot(t);
    hud();
    truck();
    g.globalAlpha = 1;
  }
  const fa = I.go ? Math.max(0, 1 - I.g / 0.8) : 1; // intro opacity
  g.globalAlpha = fa;
  drawBench();
  g.fillStyle = "rgba(255,255,255,.07)";
  g.fillRect(0, 573, W, 2); // front edge of the bench

  // tiles: glowing while intact and flying, burnt gray once they settle
  for (let z = 1; z <= 118; z++) {
    const p = I.pcs[z],
      tz = tau - p.d,
      q = pieceAt(p, tz);
    const burnt = tz > 0 ? Math.min(0.88, tz / 0.9) : 0;
    const radius = INTRO_TILE * q.sc * .72;
    if (q.x < -radius || q.x > W + radius || q.y < -radius || q.y > H + radius) continue;
    g.save();
    g.globalAlpha = fa;
    g.translate(q.x, q.y);
    g.rotate(q.rot);
    g.scale(q.sc, q.sc);
    const sx = ((z - 1) % INTRO_ATLAS_COLS) * INTRO_TILE;
    const sy = Math.floor((z - 1) / INTRO_ATLAS_COLS) * INTRO_TILE;
    g.drawImage(introAtlas, sx, sy, INTRO_TILE, INTRO_TILE, -INTRO_TILE / 2, -INTRO_TILE / 2, INTRO_TILE, INTRO_TILE);
    if (burnt) {
      g.globalAlpha = fa * burnt;
      g.fillStyle = "#262b34";
      g.beginPath(); g.roundRect(-s / 2, -s / 2, s, s, 6); g.fill();
    }
    g.restore();
  }
  g.globalAlpha = fa;
  if (tau <= 0) drawProps(tt); // everything on the bench is destroyed by the blast
  const pz = chadPose(tt);
  drawChad(pz, I.tt);
  g.globalAlpha = 1;

  // explosion: fireball, shockwave ring, white flash
  if (tau > 0 && tau < 0.7) {
    const a = 1 - tau / 0.7,
      rad = 20 + tau * 300;
    const fb = g.createRadialGradient(BX, BY, 0, BX, BY, rad);
    fb.addColorStop(0, `rgba(246,220,255,${a})`);
    fb.addColorStop(0.5, `rgba(178,80,255,${a * 0.7})`);
    fb.addColorStop(1, "rgba(125,35,220,0)");
    g.fillStyle = fb;
    g.beginPath();
    g.arc(BX, BY, rad, 0, TAU);
    g.fill();
  }
  if (tau > 0 && tau < 0.9) {
    g.strokeStyle = `rgba(211,151,255,${1 - tau / 0.9})`;
    g.lineWidth = 6;
    g.beginPath();
    g.arc(BX, BY, tau * 1000, 0, TAU);
    g.stroke();
  }
  if (tau > 0 && tau < 0.35) {
    g.globalAlpha = (1 - tau / 0.35) * 0.85;
    g.fillStyle = "#fff";
    g.fillRect(0, 0, W, H);
    g.globalAlpha = 1;
  }
  PT.forEach((p) => {
    g.globalAlpha = clamp(p.l, 0, 1);
    g.fillStyle = p.c;
    g.beginPath();
    g.arc(p.x, p.y, p.s || 3, 0, TAU);
    g.fill();
  });
  g.globalAlpha = 1;
  g.textAlign = "center";
  g.textBaseline = "alphabetic";

  // title screen: big box + pulsing button (the cutscene clock is frozen until the click)
  if (I.title) {
    g.fillStyle = "rgba(2,4,8,.55)";
    g.fillRect(0, 0, W, H);
    const bx = 110,
      by = 120,
      bw = 620,
      bh = 230;
    g.save();
    g.shadowColor = "#e8a317";
    g.shadowBlur = 16 + 6 * Math.sin(I.tt * 2);
    g.fillStyle = "#10151d";
    g.beginPath();
    g.roundRect(bx, by, bw, bh, 22);
    g.fill();
    g.lineWidth = 4;
    g.strokeStyle = "#e8a317";
    g.stroke();
    g.restore();
    g.fillStyle = "#c9ced6";
    g.font = "600 20px system-ui,sans-serif";
    g.fillText("A periodic table rescue mission", W / 2, by + 48);
    g.fillStyle = "#ffd34d";
    g.font = "900 56px system-ui,sans-serif";
    g.fillText("Chad\u2019s", W / 2, by + 112);
    g.fillStyle = "#ffffff";
    g.font = "900 64px system-ui,sans-serif";
    g.fillText("Chemistry SOS", W / 2, by + 182);
    const pw = 320,
      ph = 56,
      sc = 1 + 0.04 * Math.sin(I.tt * 4);
    g.save();
    g.translate(W / 2, by + bh + 70);
    g.scale(sc, sc);
    g.fillStyle = "#e8a317";
    g.beginPath();
    g.roundRect(-pw / 2, -ph / 2, pw, ph, 28);
    g.fill();
    g.fillStyle = "#2a1c00";
    g.font = "800 24px system-ui,sans-serif";
    g.textBaseline = "middle";
    g.fillText("Click to play game", 0, 2);
    g.restore();
    return;
  }

  // captions
  g.lineWidth = 4;
  g.strokeStyle = "#05070a";
  g.fillStyle = "#e8eaed";
  g.font = "italic 700 24px system-ui,sans-serif";
  const say = (str, dx) => {
    const sx = pz.x + pz.flip * dx;
    g.strokeText(str, sx, GROUND - 150);
    g.fillText(str, sx, GROUND - 150);
  };
  if (pz.x > -60) {
    if (tt > 2.4 && tt < 3.1) say("*hmm?*", 40);
    if (tt > 4.3 && tt < 5.5) say("*heh heh heh*", 60);
  }
  if (tt < 1.1) {
    g.globalAlpha = Math.min(1, tt * 2) * Math.max(0, 1 - Math.max(0, tt - 0.8) * 3.3);
    g.fillStyle = "#c9ced6";
    g.font = "600 16px system-ui,sans-serif";
    g.fillText("118 elements, all neatly in order\u2026", W / 2, 300);
    g.globalAlpha = 1;
  }
  if (tau > 0 && tau < 1.4) {
    g.save();
    g.translate(W / 2, 200);
    g.rotate(-0.1);
    g.globalAlpha = Math.min(1, (1.4 - tau) * 1.5);
    g.fillStyle = "#d2a0ff";
    g.font = "900 " + Math.round(54 + Math.min(tau, 0.2) * 120) + "px system-ui,sans-serif";
    g.fillText("BOOM!", 0, 0);
    g.restore();
  }

  // dialog: a cartoon atom asks for help
  const da = I.go ? fa : Math.min(1, (tt - T_READY) * 2.5);
  if (tt >= T_READY && da > 0) {
    g.globalAlpha = da;
    const x = 94, y = 286, w = 652, h = 214;
    const reaction = I.reaction || INTRO_REACTIONS[0];
    g.save();
    g.shadowColor = '#ae72fa'; g.shadowBlur = 20;
    g.fillStyle = '#191c2b'; g.beginPath(); g.roundRect(x,y,w,h,16); g.fill();
    g.shadowBlur = 0; g.strokeStyle = '#b98af5'; g.lineWidth = 2; g.stroke();
    g.restore();
    drawAtom(x+78,y+108,I.tt);
    g.textAlign='left'; g.textBaseline='alphabetic';
    const tx=x+156;
    g.fillStyle='#d4b2ff'; g.font='800 13px system-ui,sans-serif';
    g.fillText('⚠ LAB EMERGENCY  /  '+reaction.tag,tx,y+24);
    g.fillStyle='#fff'; g.font='800 18px system-ui,sans-serif';
    g.fillText('Oh no! Jamie’s cat knocked over',tx,y+49);
    g.fillText('H₂O and potassium (K)!',tx,y+72);
    g.fillStyle='#33254b'; g.beginPath(); g.roundRect(tx-5,y+83,w-169,38,7); g.fill();
    g.fillStyle='#e3bbff'; g.font='900 23px system-ui,sans-serif';
    g.fillText(reaction.label,tx+5,y+110,w-190);
    g.fillStyle='#e5e8f0'; g.font='600 15px system-ui,sans-serif';
    wrap(reaction.detail,tx,y+141,w-176,19);
    g.fillStyle='#ffd36b'; g.font='700 15px system-ui,sans-serif';
    g.fillText('Help restore all 118 elements!',tx,y+181);
    g.globalAlpha=da*(.72+.28*Math.sin(I.tt*4));
    g.fillStyle='#c3b3d9'; g.font='12px system-ui,sans-serif';
    g.fillText(tt>=T_READY+.5?'Click here or press Space to start':'Get ready…',tx,y+200);
    g.globalAlpha = 1;
  }
}

if (Q) setMode(0);
$("ri").onclick = () => {
  // "Replay intro" button: skips the title screen
  if (Q) setMode(0);
  startIntro(true);
};
