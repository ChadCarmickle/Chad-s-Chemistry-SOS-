/* Shared cat artwork for the intro, encounters, costumes and training. */
function drawChad(pz, tt) {
  if (pz.x < -110) return; // not on screen yet / already gone
  const x = pz.x,
    y = 572 - pz.h,
    run = pz.phase;
  g.fillStyle = "rgba(0,0,0,.45)"; // contact shadow on the bench
  g.beginPath();
  g.ellipse(x, 574, Math.max(20, 48 - pz.h * 0.2), 6, 0, 0, TAU);
  g.fill();
  g.save();
  g.translate(x, y);
  g.scale(pz.flip, 1);
  g.rotate(pz.rot);
  const FUR = "#0a0a0d",
    RIM = "#555d6e",
    COAT = "#f1f4f8",
    EDGE = "#aab2c0";
  g.lineCap = "round";
  g.lineJoin = "round";
  const limb = (x1, y1, x2, y2, w) => {
    // black limb with a light rim so it shows on the black bench
    g.strokeStyle = RIM;
    g.lineWidth = w + 4;
    g.beginPath();
    g.moveTo(x1, y1);
    g.lineTo(x2, y2);
    g.stroke();
    g.strokeStyle = FUR;
    g.lineWidth = w;
    g.beginPath();
    g.moveTo(x1, y1);
    g.lineTo(x2, y2);
    g.stroke();
  };
  const walk = (off) => (pz.stretch || !run ? 0 : Math.sin(run + off) * 0.7); // running leg swing
  const boot = (fx, fy) => {
    if (pz.costume !== 'rain') return;
    g.fillStyle = '#f7cf35';
    g.strokeStyle = '#97721b';
    g.lineWidth = 2.5;
    g.beginPath(); g.roundRect(fx-6,fy-12,19,15,4); g.fill(); g.stroke();
    g.fillStyle = '#ffed93'; g.fillRect(fx-3,fy-10,10,3);
    g.fillStyle = '#b28a25'; g.fillRect(fx-5,fy+1,17,2);
  };
  const leg = (lx, a) => {
    if (!pz.gallop) {
      const fx = lx+Math.sin(a)*36, fy = -38+Math.cos(a)*36;
      limb(lx,-38,fx,fy,11); boot(fx,fy); return;
    }
    // Articulated running legs: lift the paw on the recovery stroke and bend the knee.
    const stride = a / .7, lift = Math.max(0, stride) * 13;
    const fx = lx + stride*24, fy = -2-lift, kx = lx + stride*9 + (lx<0?-7:8), ky = -21-lift*.4;
    limb(lx,-38,kx,ky,10); limb(kx,ky,fx,fy,8); limb(fx,fy,fx+6,fy,7); boot(fx,fy);
  };

  if (pz.costume === 'batCostume') drawBatWing(tt, true);
  leg(-30, pz.stretch ? -1.3 : walk(0));
  leg(-16, pz.stretch ? -1.1 : walk(Math.PI)); // back legs
  const wag = pz.mood === 3 ? 38 : Math.sin(tt * 6) * 8 + (pz.stretch ? -22 : 0) + (run ? -26 : 0); // tail
  g.strokeStyle = RIM;
  g.lineWidth = 14;
  g.beginPath();
  g.moveTo(-44, -58);
  g.quadraticCurveTo(-92, -58 + wag, -78, -112 + wag);
  g.stroke();
  g.strokeStyle = FUR;
  g.lineWidth = 10;
  g.stroke();
  g.fillStyle = FUR;
  g.strokeStyle = RIM;
  g.lineWidth = 3; // body
  g.beginPath();
  g.ellipse(0, -54, 46, 24, 0, 0, TAU);
  g.fill();
  g.stroke();

  // The dog onesie replaces the lab coat rather than layering over it.
  if (pz.costume === 'dogCostume') drawDogSuit(tt, run);
  else {
  // lab coat: shell, flapping tail, buttons, pocket with a pen, collar
  const flap = run ? Math.sin(run * 1.2) * 8 - 14 : pz.stretch ? -12 : 0;
  g.fillStyle = COAT;
  g.strokeStyle = EDGE;
  g.lineWidth = 2;
  g.beginPath();
  g.ellipse(-4, -52, 42, 22, 0, 0, TAU);
  g.fill();
  g.stroke();
  g.beginPath();
  g.moveTo(-34, -64);
  g.lineTo(-72, -34 + flap);
  g.lineTo(-26, -34);
  g.closePath();
  g.fill();
  g.stroke();
  g.fillStyle = EDGE;
  [-14, -2, 10].forEach((bx) => {
    g.beginPath();
    g.arc(bx, -50, 2.4, 0, TAU);
    g.fill();
  });
  g.strokeRect(-24, -50, 14, 11);
  g.strokeStyle = "#2a6fdb";
  g.lineWidth = 3;
  g.beginPath();
  g.moveTo(-16, -52);
  g.lineTo(-16, -44);
  g.stroke();
  g.fillStyle = COAT;
  g.strokeStyle = EDGE;
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(28, -70);
  g.lineTo(40, -58);
  g.lineTo(22, -52);
  g.closePath();
  g.fill();
  g.stroke();

  }
  leg(30, pz.stretch ? 1.3 : pz.swat ? 0.3 + 1.9 * pz.swat : walk(Math.PI / 2)); // front legs (one swings up to swat)
  leg(16, pz.stretch ? 1.1 : walk(Math.PI * 1.5));

  // Costume artwork uses the same coordinate system, gait, bounce and facing.
  if (pz.costume === 'ghostCostume') {
    drawGhostSheet(tt, run);
    g.restore();
    return;
  }
  if (pz.costume === 'batCostume') drawBatWing(tt, false);
  if (pz.costume === 'dogCostume') drawDogHood(false, tt, run);

  // head: ears, face, eye behind round glasses
  g.fillStyle = FUR;
  g.strokeStyle = RIM;
  g.lineWidth = 3;
  if (pz.costume !== 'dogCostume') {
  g.beginPath();
  g.moveTo(36, -92);
  g.lineTo(41, -113);
  g.lineTo(54, -97);
  g.closePath();
  g.fill();
  g.stroke();
  g.beginPath();
  g.moveTo(56, -97);
  g.lineTo(67, -111);
  g.lineTo(71, -86);
  g.closePath();
  g.fill();
  g.stroke();
  }
  g.beginPath();
  g.arc(50, -76, 25, 0, TAU);
  g.fill();
  g.stroke();
  const ex = 60,
    ey = -80,
    wide = pz.wide;
  g.fillStyle = "#d8f24a";
  g.beginPath();
  g.ellipse(ex, ey, 8, wide ? 11 : 8, 0, 0, TAU);
  g.fill();
  g.fillStyle = "#050507";
  g.beginPath();
  if (wide) g.ellipse(ex + 1, ey, 2.4, 2.4, 0, 0, TAU);
  else g.ellipse(ex + 1, ey, 2.2, 6, 0, 0, TAU);
  g.fill();
  g.fillStyle = "rgba(190,230,255,.15)";
  g.beginPath();
  g.arc(ex, ey, 12, 0, TAU);
  g.fill(); // lens tint
  g.strokeStyle = "#e8ecf2";
  g.lineWidth = 3;
  g.beginPath();
  g.arc(ex, ey, 13, 0, TAU);
  g.stroke();
  g.beginPath();
  g.moveTo(ex - 13, ey);
  g.lineTo(34, ey - 3);
  g.stroke(); // temple arm
  g.fillStyle = "#7a4452";
  g.beginPath();
  g.ellipse(73, -72, 4, 3, 0, 0, TAU);
  g.fill(); // nose
  if (wide) {
    g.fillStyle = "#2a1118";
    g.beginPath();
    g.ellipse(70, -62, 4, 5, 0, 0, TAU);
    g.fill();
  } else {
    g.strokeStyle = RIM;
    g.lineWidth = 2;
    g.beginPath();
    if (pz.mood === 3) g.arc(68, -57, 7, Math.PI + .3, TAU - .3);
    else g.arc(68, -64, 5, 0.1, Math.PI - 0.4);
    g.stroke();
  }
  g.strokeStyle = "#cfd5de";
  g.lineWidth = 1.5; // whiskers
  [0, 1, 2].forEach((i) => {
    g.beginPath();
    g.moveTo(70, -70 + i * 4);
    g.lineTo(94, -78 + i * 8);
    g.stroke();
  });
  if (wide) {
    g.fillStyle = "#8fd3ff";
    g.beginPath();
    g.arc(32, -104 + Math.sin(tt * 10) * 3, 4, 0, TAU);
    g.fill();
  } // sweat drop
  // expressions: curious raised brow while he studies the flasks, evil grin once he bumps one
  if (pz.mood === 1) {
    g.strokeStyle = RIM;
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(ex - 10, ey - 19);
    g.quadraticCurveTo(ex, ey - 27, ex + 10, ey - 19);
    g.stroke();
  } else if (pz.mood === 3) {
    g.strokeStyle = RIM; g.lineWidth = 3;
    g.beginPath(); g.moveTo(ex - 12, ey - 13); g.quadraticCurveTo(ex - 2, ey - 18, ex + 10, ey - 22); g.stroke();
  } else if (pz.mood === 2) {
    g.fillStyle = FUR;
    g.beginPath();
    g.moveTo(ex - 12, ey - 12);
    g.lineTo(ex + 13, ey - 12);
    g.lineTo(ex + 13, ey + 1);
    g.closePath();
    g.fill(); // eyelid slanting down to the nose = evil eye
    g.strokeStyle = "#e8ecf2";
    g.lineWidth = 3;
    g.beginPath();
    g.arc(ex, ey, 13, 0, TAU);
    g.stroke(); // glasses redrawn over the lid
    g.strokeStyle = RIM;
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(ex - 13, ey - 20);
    g.lineTo(ex + 12, ey - 12);
    g.stroke(); // slanted brow
    g.lineWidth = 2.5;
    g.beginPath();
    g.moveTo(58, -63);
    g.quadraticCurveTo(70, -50, 80, -67);
    g.stroke(); // wide grin
    g.fillStyle = "#fff";
    [
      [64, -57],
      [72, -57.5],
    ].forEach(([fx, fy]) => {
      g.beginPath();
      g.moveTo(fx - 2.5, fy);
      g.lineTo(fx + 2.5, fy);
      g.lineTo(fx, fy + 5);
      g.fill();
    }); // fangs
  }
  if (pz.costume === 'dogCostume') drawDogHood(true, tt, run);
  g.restore();
}

