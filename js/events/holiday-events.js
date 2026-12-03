/* Decorative seasonal props and animations; no freight, money or inventory mutation. */
const HOLIDAY_COLORS = ['#ff6469', '#ffdc64', '#78e2a3', '#71baff', '#e9a2ff'];
const HOLIDAY_LANE = Y0 + 7.5 * C;
const LIGHT_FIRST = 24, LIGHT_LAST = W - 24, LIGHT_COUNT = 30;
function lightY(x) { return HOLIDAY_LANE - 11 + 5 * Math.sin((x - LIGHT_FIRST) / (LIGHT_LAST - LIGHT_FIRST) * TAU * 5); }
function holidayLightSpan() {
    const scene = tricksterChase?.kind === 'weather' ? tricksterChase : null;
    const p = scene ? clamp((scene.t - 1) / 8, 0, 1) : 0;
    const front = LIGHT_FIRST + (LIGHT_LAST - LIGHT_FIRST) * p;
    if (scene?.scene === 'hangLights') return scene.dir === 1 ? [LIGHT_FIRST, front] : [W-front, LIGHT_LAST];
    if (scene?.scene === 'removeLights') return scene.dir === 1 ? [front, LIGHT_LAST] : [LIGHT_FIRST, W-front];
    return winterLightsReady ? [LIGHT_FIRST,LIGHT_LAST] : null;
}
function holidayBulbPower(t, i) {
    // Staggered gentle twinkle; no full-screen flashing.
    return .28 + .72 * Math.pow(.5 + .5 * Math.sin(t * 2.2 + i * 1.47), 2);
}
function drawWinterLights(t, glow = false) {
    if (Q || weatherMode !== 'snow') return;
    const span = holidayLightSpan();
    if (!span || span[1] - span[0] < 1) return;
    const [start,end] = span;
    g.save();g.lineWidth = 1.4;
    if (!glow) {
        g.strokeStyle = '#405e49';g.beginPath();g.moveTo(start,lightY(start));
        for(let x=start;x<end;x+=4)g.lineTo(x,lightY(x));
        g.lineTo(end,lightY(end));g.stroke();
    }
    for(let i=0;i<LIGHT_COUNT;i++) {
        const x = LIGHT_FIRST + (LIGHT_LAST-LIGHT_FIRST)*i/(LIGHT_COUNT-1);
        if(x<start || x>end) continue;
        const y=lightY(x), color=HOLIDAY_COLORS[i%HOLIDAY_COLORS.length], power=holidayBulbPower(t,i);
        if(glow) {
            const a=nightAmount()*power;if(a<=0)continue;
            const halo=g.createRadialGradient(x,y+5,0,x,y+5,13);
            halo.addColorStop(0,color);halo.addColorStop(1,'transparent');
            g.globalAlpha=a*.65;g.fillStyle=halo;g.fillRect(x-13,y-8,26,26);g.globalAlpha=a;
        } else {g.fillStyle='#506458';g.fillRect(x-1.5,y,3,3);g.globalAlpha=.35+.65*power;}
        g.fillStyle=color;g.beginPath();g.ellipse(x,y+5,2.7,4,0,0,TAU);g.fill();
        g.fillStyle='#fff';g.globalAlpha*=.65;g.beginPath();g.arc(x-.7,y+3.7,.9,0,TAU);g.fill();g.globalAlpha=1;
    }
    g.restore();
}
function lightCollectorPose(c) {
    const p=clamp((c.t-1)/8,0,1), side=x=>c.dir===1?x:W-x;
    const front=side(LIGHT_FIRST+(LIGHT_LAST-LIGHT_FIRST)*p);
    const x=c.t<1?side(-50+(LIGHT_FIRST+50)*c.t):c.t>9?side(LIGHT_LAST+(W-LIGHT_LAST+65)*(c.t-9)):front;
    return {x, y:lightY(front)-25, front,p};
}
function drawLightCollector(c) {
    const {x,y,front,p}=lightCollectorPose(c),bob=y+2.6*Math.sin(c.t*TAU*2.2+x*.02);
    chaseAtom(x,y,c.t);
    g.save();g.strokeStyle='#bdc8d0';g.lineWidth=1.2;g.beginPath();g.moveTo(x,bob+7);g.lineTo(x,bob+15);g.stroke();
    // The decorative robot gathers the wire onto a little spool below its hook.
    g.translate(x,bob+20);g.fillStyle='#aa8455';g.strokeStyle='#e2bf83';g.beginPath();g.roundRect(-8,-5,16,10,2);g.fill();g.stroke();
    g.strokeStyle='#456c51';g.lineWidth=1.4;for(let i=0;i<Math.ceil(p*7);i++){g.beginPath();g.ellipse(0,0,3+i*.58,2+i*.28,0,0,TAU);g.stroke();}
    for(let i=0;i<Math.ceil(p*5);i++){g.fillStyle=HOLIDAY_COLORS[i];g.beginPath();g.arc(-5+i*2.5,5+(i%2)*2,1.6,0,TAU);g.fill();}
    g.restore();
    if(c.t>=1&&c.t<=9){g.save();g.strokeStyle='#456c51';g.lineWidth=1.3;g.beginPath();g.moveTo(x,bob+24);g.lineTo(front,lightY(front));g.stroke();g.restore();}
    weatherLabel('Packing up the lights!',x,y-22);
}
function holidayWheel(x, y, r, t) { g.save(); g.translate(x, y); g.rotate(t * 5); g.fillStyle = '#20242b'; g.strokeStyle = '#79828b'; g.lineWidth = 1; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fill(); g.stroke(); g.strokeStyle = '#424c55'; for (let j = 0; j < 8; j++) {
    g.rotate(TAU / 8);
    g.beginPath();
    g.moveTo(r * .77, -2);
    g.lineTo(r - 1, 2);
    g.stroke();
} g.fillStyle = '#e5b84f'; g.beginPath(); g.arc(0, 0, r * .45, 0, TAU); g.fill(); g.restore(); }
function hayBale(x, y) { g.save(); g.translate(x, y); g.fillStyle = '#e3b44f'; g.strokeStyle = '#91672b'; g.lineWidth = .8; g.beginPath(); g.roundRect(-12, -8, 24, 16, 3); g.fill(); g.stroke(); g.strokeStyle = '#b88632'; for (let i = 0; i < 6; i++) {
    g.beginPath();
    g.moveTo(-10, -6 + i * 2.3);
    g.lineTo(10, -5 + i * 2.3);
    g.stroke();
} g.strokeStyle = '#8e632d'; g.lineWidth = 1.6; for (const dx of [-6, 6]) {
    g.beginPath();
    g.moveTo(dx, -8);
    g.lineTo(dx, 8);
    g.stroke();
} g.restore(); }
function harvestTractor(x, y, dir, t) {
    // Draw the actual cat in the driver's seat, then the vehicle in front of its paws.
    chaseCat(x - dir * 10, y - 16, dir, t, false, '', false);
    g.save();
    g.translate(x, y);
    g.scale(dir, 1);
    g.strokeStyle = '#aeb8c2';
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(-25, -9);
    g.lineTo(-47, -9);
    g.stroke();
    g.fillStyle = '#a67a45';
    g.strokeStyle = '#714c2c';
    g.beginPath();
    g.roundRect(-105, -13, 59, 12, 2);
    g.fill();
    g.stroke();
    hayBale(-92, -19);
    hayBale(-79, -19);
    pumpkinArt(-64, -19, 9, false);
    pumpkinArt(-53, -18, 7, false);
    g.fillStyle = '#ae814d';
    g.fillRect(-105, -10, 59, 4);
    holidayWheel(-94, 0, 7, t);
    holidayWheel(-56, 0, 7, t);
    g.fillStyle = '#568c47';
    g.strokeStyle = '#b3d09a';
    g.beginPath();
    g.roundRect(-28, -18, 52, 14, 4);
    g.fill();
    g.stroke();
    g.beginPath();
    g.roundRect(5, -26, 30, 19, 4);
    g.fill();
    g.stroke();
    g.fillStyle = '#d4e5a6';
    g.fillRect(29, -24, 5, 10);
    g.fillStyle = '#343c42';
    g.fillRect(12, -33, 3, 12);
    g.fillRect(10, -34, 7, 3);
    g.strokeStyle = '#293238';
    g.beginPath();
    g.moveTo(3, -17);
    g.lineTo(0, -29);
    g.stroke();
    g.beginPath();
    g.ellipse(0, -29, 5, 2, 0, 0, TAU);
    g.stroke();
    holidayWheel(-17, -3, 14, t);
    holidayWheel(25, 0, 8, t);
    g.restore();
}
function costumeCat(x, y, dir, t, kind) {
    chaseCat(x, y, dir, t, false, '', true, kind);
}
function drawTurkey(x, y, dir, t, running = true) {
    g.save();
    g.translate(x, y - (running ? Math.abs(Math.sin(t * 20)) * 2 : 0));
    g.scale(dir, 1);
    g.strokeStyle = '#734a31';
    g.lineWidth = .8;
    for (let i = 0; i < 7; i++) {
        g.save();
        g.translate(-8, -8);
        g.rotate(-1.1 + i * .37);
        g.fillStyle = ['#a85a38', '#d89240', '#794a39'][i % 3];
        g.beginPath();
        g.ellipse(0, -8, 4.2, 12, 0, 0, TAU);
        g.fill();
        g.stroke();
        g.restore();
    }
    g.fillStyle = '#a56b43';
    g.beginPath();
    g.ellipse(0, -8, 12, 8, 0, 0, TAU);
    g.fill();
    g.stroke();
    g.fillStyle = '#d8a37a';
    g.beginPath();
    g.ellipse(11, -15, 4, 7, 0, 0, TAU);
    g.fill();
    g.beginPath();
    g.arc(13, -20, 5, 0, TAU);
    g.fill();
    g.fillStyle = '#d64b43';
    g.beginPath();
    g.ellipse(16, -15, 2.1, 3.5, 0, 0, TAU);
    g.fill();
    g.fillStyle = '#f3bc54';
    g.beginPath();
    g.moveTo(16, -21);
    g.lineTo(22, -19);
    g.lineTo(16, -17);
    g.fill();
    g.fillStyle = '#25232a';
    g.beginPath();
    g.arc(14, -21, 1.2, 0, TAU);
    g.fill();
    g.strokeStyle = '#e1a74c';
    g.lineWidth = 1.5;
    for (let i = 0; i < 2; i++) {
        let a = running ? Math.sin(t * 18 + i * Math.PI) * 4 : 0;
        g.beginPath();
        g.moveTo(-3 + i * 7, -3);
        g.lineTo(-3 + i * 7 + a, 2);
        g.lineTo(1 + i * 7 + a, 2);
        g.stroke();
    }
    g.restore();
}
function turkeyWagon(x, y, dir, t) { chaseCat(x, y, dir, t, false, '', true); g.save(); g.translate(x, y); g.scale(dir, 1); g.strokeStyle = '#bdc9d3'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(-15, -14); g.lineTo(-36, -7); g.stroke(); g.fillStyle = '#b8424a'; g.strokeStyle = '#ef9290'; g.beginPath(); g.roundRect(-83, -13, 47, 12, 3); g.fill(); g.stroke(); drawTurkey(-60, -13, 1, t, false); g.fillStyle = '#b8424a'; g.fillRect(-83, -8, 47, 5); holidayWheel(-74, 0, 6, t); holidayWheel(-45, 0, 6, t); g.restore(); }
function turkeyPullsCat(x, y, dir, t) {
    // Passenger is seated in the wagon; no actual game truck or robot is used.
    drawTurkey(x, y, dir, t, true);
    g.save(); g.translate(x,y); g.scale(dir,1);
    g.strokeStyle='#c1b7a6'; g.lineWidth=1.7; g.beginPath();
    g.moveTo(-8,-5); g.lineTo(-35,-8); g.stroke();
    g.fillStyle='#9e3543'; g.strokeStyle='#ee9294'; g.lineWidth=1.3;
    g.beginPath(); g.roundRect(-96,-17,61,15,3); g.fill();g.stroke();
    g.restore();
    chaseCat(x-dir*66,y-12,dir,t,false,'',false);
    g.save();g.translate(x,y);g.scale(dir,1);
    g.fillStyle='#be4752';g.strokeStyle='#ed8990';g.lineWidth=1;
    g.beginPath();g.roundRect(-96,-13,61,12,3);g.fill();g.stroke();
    g.fillStyle='#e7777b';g.fillRect(-93,-12,55,2);
    holidayWheel(-84,0,7,t);holidayWheel(-47,0,7,t);
    g.restore();
}
function drawHolidayScene(c) {
    const { scene, t, dir, y } = c;
    const side = x => dir === 1 ? x : W - x;
    const progress = clamp(t / c.duration, 0, 1);
    const x = side(-120 + (W + 270) * progress);
    if (scene === 'harvestTractor') {
        harvestTractor(x, y, dir, t);
        weatherLabel('Harvest delivery!', x, y - 66);
        return;
    }
    if (['ghostCostume', 'batCostume', 'dogCostume'].includes(scene)) {
        costumeCat(x, y, dir, t, scene);
        weatherLabel({ ghostCostume: 'Boo!', batCostume: 'Bat cat!', dogCostume: 'Woof?' }[scene], x, y - 55);
        return;
    }
    if (scene === 'turkeyChase') {
        drawTurkey(x + dir * 75, y, dir, t, true);
        chaseCat(x, y, dir, t, false, '', true);
        weatherLabel('Gobble gobble!', x + dir * 75, y - 38);
        weatherLabel('Come back!', x, y - 55);
        return;
    }
    if (scene === 'turkeyWagon') {
        turkeyWagon(x, y, dir, t);
        weatherLabel('Turkey taxi!', x, y - 53);
        return;
    }
    if (scene === 'turkeyPullsCat') {
        turkeyPullsCat(x, y, dir, t);
        weatherLabel('My turn! Gobble!', x, y - 45);
        weatherLabel('Wheee!', x - dir * 66, y - 65);
        return;
    }
    if (scene === 'removeLights') { drawLightCollector(c); return; }
    if (scene === 'hangLights') {
        const p = clamp((t - 1) / 8, 0, 1), front = side(LIGHT_FIRST + (LIGHT_LAST - LIGHT_FIRST) * p), cx = t < 1 ? side(-50 + (LIGHT_FIRST + 50) * t) : t > 9 ? side(LIGHT_LAST + (W - LIGHT_LAST + 65) * (t - 9)) : front;
        chaseCat(cx, y, dir, t, false, '', true);
        g.save();
        g.translate(cx + dir * 15, y - 21);
        g.strokeStyle = '#456c51';
        g.lineWidth = 1.5;
        g.beginPath();
        g.moveTo(0, 0);
        g.lineTo(front - (cx + dir * 15), lightY(front) - y + 21);
        g.stroke();
        for (let i = 0; i < 3; i++) {
            g.fillStyle = HOLIDAY_COLORS[i];
            g.beginPath();
            g.ellipse(i * 3 - 3, 3 + Math.sin(t * 8 + i) * 2, 2, 3, 0, 0, TAU);
            g.fill();
        }
        g.restore();
        weatherLabel('Deck the halls!', cx, y - 52);
    }
}
