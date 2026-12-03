/* Rain, snow and blossom animations; shared prop artwork. */
function drawSprayBottle() { g.save(); g.strokeStyle = '#8ac6e0'; g.fillStyle = '#bceafb'; g.lineWidth = 1; g.beginPath(); g.roundRect(-6, -4, 12, 15, 3); g.fill(); g.stroke(); g.fillStyle = '#52a7d0'; g.fillRect(-5, 3, 10, 5); g.fillStyle = '#e9f6ff'; g.fillRect(-3, -8, 6, 5); g.fillStyle = '#f4d05e'; g.beginPath(); g.roundRect(-5, -11, 12, 4, 1); g.fill(); g.fillRect(3, -7, 2, 4); g.restore(); }
function weatherLabel(text, x, y) { if (x < 20 || x > W - 20)
    return; g.save(); g.font = 'italic 700 12px system-ui'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 3; g.strokeStyle = '#12151b'; g.fillStyle = '#ffe29b'; const margin = Math.ceil(g.measureText(text).width / 2) + 5; const tx = clamp(x, margin, W - margin), ty = Math.max(-27, y); g.strokeText(text, tx, ty); g.fillText(text, tx, ty); g.restore(); }
function umbrella(x, y, dir, angle = 0) { g.save(); g.translate(x, y); g.scale(dir, 1); g.rotate(angle); g.strokeStyle = '#b08c2b'; g.fillStyle = '#ffda43'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(-29, 0); g.quadraticCurveTo(-22, -26, 0, -27); g.quadraticCurveTo(22, -26, 29, 0); g.quadraticCurveTo(20, -6, 10, 0); g.quadraticCurveTo(0, -6, -10, 0); g.quadraticCurveTo(-20, -6, -29, 0); g.fill(); g.stroke(); g.strokeStyle = '#a77b21'; g.beginPath(); g.moveTo(0, -26); g.quadraticCurveTo(-13, -17, -10, 0); g.moveTo(0, -26); g.quadraticCurveTo(13, -17, 10, 0); g.stroke(); g.strokeStyle = '#c5d0db'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, -3); g.lineTo(0, 25); g.quadraticCurveTo(0, 33, 8, 29); g.stroke(); g.restore(); }
function rainCat(x, y, dir, t, withUmbrella = true, running = true, scared = false) {
    chaseCat(x, y, dir, t, scared, '', running, 'rain');
    if (withUmbrella) {
        const stride = running ? t * TAU * 3.6 : 0;
        const bounce = 2.5 * (1 - Math.cos(stride * 2));
        umbrella(x + dir * 9, y - 38 - bounce, dir);
    }
}
function snowball(x, y, r, t) { g.save(); g.translate(x, y); g.fillStyle = '#eaf7ff'; g.strokeStyle = '#a5c8df'; g.lineWidth = 1.5; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fill(); g.stroke(); g.rotate(t * 3); g.strokeStyle = '#bdd8e8'; g.beginPath(); g.arc(0, 0, r * .65, -.8, .75); g.stroke(); g.restore(); }
function snowWagon(x, y, dir, t) { g.save(); g.translate(x, y); g.scale(dir, 1); g.strokeStyle = '#b6c4ce'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(23, -8); g.lineTo(53, -14); g.stroke(); g.fillStyle = '#a62e45'; g.strokeStyle = '#f08a97'; g.beginPath(); g.roundRect(-24, -15, 48, 12, 3); g.fill(); g.stroke(); for (const a of [-15, 15]) {
    g.fillStyle = '#222932';
    g.beginPath();
    g.arc(a, 0, 6, 0, TAU);
    g.fill();
    g.strokeStyle = '#a7b2bb';
    g.stroke();
} for (const [cy, r] of [[-23, 12], [-38, 9], [-49, 7]])
    snowball(0, cy, r, 0); g.fillStyle = '#1a2430'; for (let j = 0; j < 2; j++) {
    g.beginPath();
    g.arc(1, -24 - j * 9, 1.6, 0, TAU);
    g.fill();
} g.fillRect(-7, -58, 14, 3); g.fillRect(-5, -65, 10, 7); g.fillStyle = '#ed8d36'; g.beginPath(); g.moveTo(4, -49); g.lineTo(12, -47); g.lineTo(4, -46); g.fill(); g.strokeStyle = '#df5061'; g.lineWidth = 3; g.beginPath(); g.moveTo(-7, -41); g.lineTo(7, -41); g.lineTo(11, -32); g.stroke(); g.restore(); }
function scenePetal(x, y, t, size = 5) { g.save(); g.translate(x, y); g.rotate(t * 2.2); g.fillStyle = '#ffc2dc'; g.strokeStyle = '#eb87b3'; g.lineWidth = .7; g.beginPath(); g.ellipse(0, 0, size, size * .53, 0, 0, TAU); g.fill(); g.stroke(); g.restore(); }
function drawWeatherScene(c) {
    const { scene, t, dir, y } = c;
    const mx = W / 2, side = v => dir === 1 ? v : W - v;
    const traverse = (duration, pad = 75) => side(-pad + (W + 2 * pad) * clamp(t / duration, 0, 1));
    if (scene === 'candyTrail') {
        drawAutumnScene(c);
        return;
    }
    if (scene === 'hangLights' || scene === 'removeLights' || c.weather === 'fall') {
        drawHolidayScene(c);
        return;
    }
    if (scene === 'umbrellaRun') {
        const x = traverse(c.duration);
        rainCat(x, y, dir, t);
        weatherLabel('Splish splash!', x, y - 77);
        return;
    }
    if (scene === 'umbrellaDrop') {
        const stop = 2.4, drop = 3.15, exit = 4.85, pickup = 6.6;
        const u = clamp((t - stop) / (drop - stop), 0, 1), landX = mx + dir * 10;
        const x = side(-70 + (mx + 70) * clamp(t / stop, 0, 1));
        if (t < stop) {
            rainCat(x, y, dir, t, true, true);
            weatherLabel('Rainy day!', x, y - 77);
            return;
        }
        if (t < drop) {
            rainCat(mx, y, dir, t, false, false, true);
            umbrella(mx + dir * (9 + u), y - 38 + 25 * u * u, dir, 1.2 * u);
            weatherLabel('Oh no!', mx, y - 77);
            return;
        }
        if (t < exit) {
            const cx = side(mx + (W / 2 + 75) * clamp((t - drop) / (exit - drop), 0, 1));
            rainCat(cx, y, dir, t, false, true, true);
            weatherLabel('MEOW!', cx, y - 52);
        }
        const rx = t < pickup ? side(-60 + (mx + 60 + 10) * clamp((t - exit) / (pickup - exit), 0, 1)) :
            side(mx + 10 + (W / 2 + 85) * clamp((t - pickup) / (c.duration - pickup), 0, 1));
        if (t < pickup)
            umbrella(landX, y - 13, dir, 1.2);
        if (t >= exit) {
            chaseAtom(rx, y - 35, t);
            if (t >= pickup) {
                const lift = clamp((t - pickup) / .35, 0, 1);
                g.strokeStyle = '#b9d7e5';
                g.beginPath();
                g.moveTo(rx, y - 25);
                g.lineTo(rx, y - 13 - 4 * lift);
                g.stroke();
                umbrella(rx, y - 13 - 4 * lift, dir, 1.2 - .35 * lift);
            }
            weatherLabel(t < pickup ? 'Umbrella recovery' : 'Recovered!', rx, y - 69);
        }
        return;
    }
    if (scene === 'snowball') {
        const x = traverse(c.duration, 90), r = 8 + 16 * clamp(t / c.duration, 0, 1);
        chaseCat(x, y, dir, t, false, '', true);
        snowball(x + dir * (25 + r), y - r, r, t);
        weatherLabel('Snowball!', x, y - 53);
        return;
    }
    if (scene === 'snowman') {
        const x = traverse(c.duration, 100);
        chaseCat(x, y, dir, t, false, '', true);
        snowWagon(x - dir * 68, y, dir, t);
        weatherLabel('Snowman delivery!', x, y - 56);
        return;
    }
    if (scene === 'petalCatch') {
        const catchAt = 2.7, x = traverse(c.duration, 60), u = clamp(t / catchAt, 0, 1), px = t < catchAt ? side(-60 + (W + 120) * catchAt / c.duration) + Math.sin(t * 5) * 12 * (1 - u) : x + dir * 22, py = t < catchAt ? y - 110 + u * 86 : y - 24;
        if (t < catchAt)
            scenePetal(px, py, t, 6);
        chaseCat(x, y, dir, t, false, '', true);
        if (t >= catchAt)
            scenePetal(x + dir * 22, y - 24, dir * .5, 6);
        weatherLabel(t < catchAt ? 'A petal!' : 'Mine!', x, y - 53);
        return;
    }
    if (scene === 'petalPounce') {
        const stop = 2.2, jumpEnd = 4.3, runX = side(-60 + (mx + 60) * clamp(t / stop, 0, 1));
        let x = runX, h = 0;
        if (t >= stop && t < jumpEnd) {
            let u = (t - stop) / (jumpEnd - stop);
            h = Math.sin(u * Math.PI * 2) ** 2 * 47;
            x = mx + dir * Math.sin(u * Math.PI) * 24;
        }
        else if (t >= jumpEnd)
            x = side(mx + (W / 2 + 70) * clamp((t - jumpEnd) / (c.duration - jumpEnd), 0, 1));
        chaseCat(x, y - h, dir, t, false, '', t < stop || t >= jumpEnd);
        if (t < jumpEnd) {
            for (let i = 0; i < 5; i++)
                scenePetal(mx + (i - 2) * 22 + Math.sin(t * 3 + i) * 9, y - 70 + ((t * 17 + i * 11) % 55), t + i, 4);
        }
        else
            scenePetal(x + dir * 22, y - 24, dir * .5, 5);
        weatherLabel(t < stop ? 'Petals!' : t < jumpEnd ? 'Pounce!' : 'Got one!', x, y - h - 50);
    }
}
