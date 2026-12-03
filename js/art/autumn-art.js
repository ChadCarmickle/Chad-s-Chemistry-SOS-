/* Autumn decorations and trick-or-treat scene. */
function pumpkinArt(x, y, r, lit = false) { g.save(); g.translate(x, y); g.lineWidth = .7; g.strokeStyle = '#9e4a20'; for (const [dx, rr] of [[-r * .43, .60], [r * .43, .60], [0, .72]]) {
    g.fillStyle = dx === 0 ? '#f39830' : '#df7528';
    g.beginPath();
    g.ellipse(dx, 0, r * rr, r * .8, 0, 0, TAU);
    g.fill();
    g.stroke();
} g.strokeStyle = '#79924d'; g.lineWidth = Math.max(1, r * .2); g.beginPath(); g.moveTo(0, -r * .7); g.lineTo(r * .12, -r * 1.04); g.stroke(); if (lit) {
    g.fillStyle = '#ffdf79';
    for (const s of [-1, 1]) {
        g.beginPath();
        g.moveTo(s * r * .48, -r * .29);
        g.lineTo(s * r * .16, -r * .3);
        g.lineTo(s * r * .34, -r * .03);
        g.fill();
    }
    g.beginPath();
    g.moveTo(-r * .51, r * .15);
    g.lineTo(-r * .22, r * .39);
    g.lineTo(r * .20, r * .39);
    g.lineTo(r * .51, r * .15);
    g.lineTo(r * .12, r * .24);
    g.lineTo(-r * .12, r * .24);
    g.closePath();
    g.fill();
} g.restore(); }
function drawPumpkins(t, glowing = false) { if (Q || weatherMode !== 'fall')
    return; for (const p of pumpkins) {
    if (p.age <= 0)
        continue;
    const r = p.r * Math.min(1, p.age / 2.5);
    if (glowing) {
        const a = nightAmount();
        if (a <= 0)
            continue;
        g.save();
        const grad = g.createRadialGradient(p.x, p.y, 0, p.x, p.y, r * 3.6);
        grad.addColorStop(0, `rgba(255,162,43,${.23 * a})`);
        grad.addColorStop(1, 'rgba(255,162,43,0)');
        g.fillStyle = grad;
        g.fillRect(p.x - r * 4, p.y - r * 4, r * 8, r * 8);
        g.globalAlpha = a;
        pumpkinArt(p.x, p.y, r, true);
        g.restore();
    }
    else
        pumpkinArt(p.x, p.y, r, false);
} }
function drawCandy(x, y, i) { g.save(); g.translate(x, y); g.rotate(i * .73); g.fillStyle = ['#f3a94c', '#ef6b91', '#b5a0eb', '#80d5ba'][i % 4]; g.beginPath(); g.moveTo(-5, -3); g.lineTo(-2, -1); g.lineTo(2, -1); g.lineTo(5, -3); g.lineTo(5, 3); g.lineTo(2, 1); g.lineTo(-2, 1); g.lineTo(-5, 3); g.closePath(); g.fill(); g.fillStyle = '#fff5dc'; g.beginPath(); g.ellipse(0, 0, 2.8, 2, 0, 0, TAU); g.fill(); g.restore(); }
function candyBag(x, y, t, dir) { g.save(); g.translate(x, y); g.scale(dir, 1); g.rotate(.15 * Math.sin(t * 13)); g.strokeStyle = '#e9bd8b'; g.lineWidth = 1.5; g.beginPath(); g.arc(0, -4, 5, Math.PI, TAU); g.stroke(); g.fillStyle = '#ba6f37'; g.beginPath(); g.roundRect(-7, -3, 14, 15, 3); g.fill(); g.strokeStyle = '#7c4629'; g.stroke(); g.fillStyle = '#ffd9a1'; g.font = 'bold 6px system-ui'; g.textAlign = 'center'; g.fillText('BOO', 0, 7); g.restore(); }
function drawAutumnScene(c) {
    const { scene, t, dir, y } = c;
    const side = x => dir === 1 ? x : W - x;
    const travel = -75 + (W + 190) * clamp(t / 6.7, 0, 1), x = side(travel);
    chaseCat(x, y, dir, t, false, '', true);
    candyBag(x - dir * 4, y - 15, t, dir);
    const mouseTravel = -100 + (W + 210) * clamp((t - .65) / 7.35, 0, 1), mx = side(mouseTravel);
    for (let i = 0; i < 14; i++) {
        const drop = 35 + i * 55;
        if (travel >= drop && mouseTravel < drop + 7) {
            const fall = clamp((travel - drop) / 36, 0, 1);
            drawCandy(side(drop), y - 3 + (i % 2 ? 4 : -3) - 17 * (1 - fall * fall), i);
        }
        else if (mouseTravel >= drop + 7 && mouseTravel < drop + 25) {
            g.save();
            g.fillStyle = '#f9d9a8';
            for (let j = 0; j < 3; j++)
                g.fillRect(side(drop) + j * 3, y - 11 - j * 2, 2, 2);
            g.restore();
        }
    }
    if (t > .65) {
        drawMouse(mx, y - 2, dir, t);
        weatherLabel('Nom nom!', mx, y - 29);
    }
    weatherLabel('Trick or treat!', x, y - 55);
}
