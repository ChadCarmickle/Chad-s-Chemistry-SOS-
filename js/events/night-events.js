/* Night-only cosmetic flashlight stroll. No freight state is modified. */
const NIGHT_CAT_DURATION = 7;
let nightCatWait = 8;
function startNightCat() {
  if (Q || INTRO || catEvent || tricksterChase || nDone === 118 || timeLabel() !== 'Night') return false;
  tricksterChase = { kind: 'nightCat', t: 0, duration: NIGHT_CAT_DURATION, dir: Math.random() < .5 ? 1 : -1, y: Y0 + 7.36 * C + 12 };
  return true;
}
function nightCatPose(c) {
  const u = c.t / c.duration;
  const distance = u < .43 ? u / .43 * .5 : u < .58 ? .5 : .5 + (u - .58) / .42 * .5;
  const x = -75 + (W + 150) * distance;
  const waiting = u >= .43 && u < .58;
  const stride = waiting ? 0 : c.t * TAU * 3.6;
  const y = c.y - 2.5 * (1 - Math.cos(stride * 2));
  const cx = c.dir === 1 ? x : W - x;
  return { x: cx, y: c.y, lampX: cx + c.dir * 30, lampY: y - 19, angle: (c.dir === 1 ? 0 : Math.PI) + c.dir * (.12 + (waiting ? Math.sin((u-.43)/.15 * TAU)*.45 : Math.sin(c.t*7)*.07)), waiting };
}
function drawNightCat(c) {
  const p = nightCatPose(c);
  chaseCat(p.x, p.y, c.dir, c.t, false, 'Mrrp!', !p.waiting);
  g.save(); g.translate(p.lampX, p.lampY); g.rotate(p.angle);
  g.fillStyle = '#e2b65c'; g.strokeStyle = '#785a2c'; g.lineWidth = .8;
  g.beginPath(); g.roundRect(-10,-3,12,6,2); g.fill(); g.stroke();
  g.fillStyle = '#b8c6d0'; g.fillRect(0,-4,5,8);
  g.fillStyle = '#fff3bd'; g.fillRect(5,-3,2,6); g.restore();
}
function tickNightCat(dt) {
  if (timeLabel() !== 'Night') { nightCatWait = 8; if (tricksterChase?.kind === 'nightCat') tricksterChase = null; return; }
  nightCatWait = Math.max(0, nightCatWait - dt);
}
function tryNightCat() { return nightCatWait <= 0 && startNightCat(); }
function finishNightCat() { nightCatWait = 18 + Math.random()*12; }
