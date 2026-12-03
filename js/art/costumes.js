/* Costume layers in drawChad's native coordinate space (facing right).
 * The cloth and accessories inherit the cat's exact body transform.
 */
function drawGhostSheet(t, run) {
    const ripple = run ? Math.sin(t * 12) * 5 : 0;
    g.save();
    g.fillStyle = '#f6f5fc';
    g.strokeStyle = '#a5b5c9';
    g.lineWidth = 2.5;
    g.beginPath();
    g.moveTo(-74, -30);
    g.quadraticCurveTo(-58, -47, -41, -69);
    g.quadraticCurveTo(-18, -84, 15, -78);
    g.quadraticCurveTo(24, -91, 34, -96);
    g.quadraticCurveTo(38, -121, 45, -114);
    g.lineTo(55, -102);
    g.quadraticCurveTo(65, -119, 70, -108);
    g.quadraticCurveTo(79, -97, 82, -79);
    g.quadraticCurveTo(87, -60, 74, -45);
    g.quadraticCurveTo(67, -30, 68, -16);
    g.quadraticCurveTo(59, -26, 49, -14);
    g.quadraticCurveTo(38, -26, 26, -12);
    g.quadraticCurveTo(14, -24, 1, -13);
    g.quadraticCurveTo(-11, -26, -24, -14 + ripple);
    g.quadraticCurveTo(-44, -23, -53, -20);
    g.quadraticCurveTo(-59, -33, -74, -30);
    g.closePath();
    g.fill();
    g.stroke();
    // A single eye opening in profile, with Chad's familiar green eye.
    g.fillStyle = '#232a38';
    g.beginPath();
    g.ellipse(61, -80, 12, 14, -.12, 0, TAU);
    g.fill();
    g.fillStyle = '#d8ef76';
    g.beginPath();
    g.ellipse(63, -80, 5.7, 8, 0, 0, TAU);
    g.fill();
    g.fillStyle = '#12151c';
    g.beginPath();
    g.ellipse(64, -80, 2, 5, 0, 0, TAU);
    g.fill();
    g.fillStyle = '#fff';
    g.beginPath();
    g.arc(60, -84, 1.5, 0, TAU);
    g.fill();
    g.fillStyle = '#303747';
    g.beginPath();
    g.ellipse(76, -63, 4, 6, -.2, 0, TAU);
    g.fill();
    g.strokeStyle = '#c0cadb';
    g.lineWidth = 2;
    for (const [x, y] of [[-35, -60], [-8, -65], [18, -59], [43, -49]]) {
        g.beginPath();
        g.moveTo(x, y);
        g.quadraticCurveTo(x - 5, y + 20, x - 2, -24);
        g.stroke();
    }
    g.restore();
}
function drawBatWing(t, far) {
    g.save();
    g.translate(far ? 5 : -6, -58);
    g.rotate(Math.sin(t * 13) * (far ? .14 : -.23));
    g.fillStyle = far ? '#352743' : '#58406f';
    g.strokeStyle = '#b29bcb';
    g.lineWidth = 2.6;
    g.beginPath();
    g.moveTo(8, 0);
    g.quadraticCurveTo(-10, -31, -49, -55);
    g.lineTo(-55, -20);
    g.quadraticCurveTo(-38, -31, -35, -5);
    g.quadraticCurveTo(-21, -19, -16, 9);
    g.quadraticCurveTo(-1, -6, 8, 0);
    g.closePath();
    g.fill();
    g.stroke();
    g.strokeStyle = '#8b75a6';
    g.lineWidth = 2;
    for (const [x, y] of [[-49, -55], [-35, -5], [-16, 9]]) {
        g.beginPath();
        g.moveTo(8, 0);
        g.lineTo(x, y);
        g.stroke();
    }
    g.restore();
}
/* A soft puppy onesie: tan body, cream chest and floppy ears. The face
 * opening leaves the cat's own glasses, whiskers and green eye exposed. */
function drawDogSuit(t, run) {
    g.save();
    g.fillStyle = '#c99964'; g.strokeStyle = '#795238'; g.lineWidth = 2.8;
    g.beginPath(); g.ellipse(-4, -53, 44, 24, 0, 0, TAU); g.fill(); g.stroke();
    g.fillStyle = '#e7bd89'; g.beginPath(); g.ellipse(21, -47, 18, 14, -.32, 0, TAU); g.fill();
    g.fillStyle = '#9a633e'; g.beginPath(); g.ellipse(-23, -63, 15, 9, -.3, 0, TAU); g.fill();
    g.strokeStyle = '#efca99'; g.lineWidth = 2; g.beginPath(); g.moveTo(-37,-42); g.quadraticCurveTo(-4,-27,27,-40); g.stroke();
    g.restore();
}
function drawDogHood(front, t, run) {
    const flop = run ? Math.sin(t * 13) * .13 : 0;
    g.save(); g.lineWidth = 2.5; g.strokeStyle = '#765131';
    if (!front) {
        // Hood silhouette extends around the original round face, not over it.
        g.fillStyle = '#c99964';
        g.beginPath(); g.ellipse(48,-79,34,32,-.12,0,TAU); g.fill(); g.stroke();
        g.fillStyle = '#e7bd89';
        g.beginPath(); g.ellipse(52,-81,30,27,0,0,TAU); g.fill();
        g.save(); g.translate(68,-103); g.rotate(-.28-flop);
        g.fillStyle='#91603e'; g.beginPath(); g.moveTo(-7,-2); g.bezierCurveTo(7,-9,16,7,13,29); g.quadraticCurveTo(5,39,-3,29); g.lineTo(-9,7); g.closePath(); g.fill(); g.stroke(); g.restore();
    } else {
        // Near ear hangs behind the eye, preserving the whole face opening.
        g.save(); g.translate(30,-101); g.rotate(.1+flop);
        g.fillStyle='#a66f45'; g.beginPath(); g.moveTo(-9,0); g.bezierCurveTo(-22,7,-20,31,-11,40); g.quadraticCurveTo(1,48,6,34); g.lineTo(8,6); g.quadraticCurveTo(1,-5,-9,0); g.closePath(); g.fill(); g.stroke();
        g.strokeStyle='#d6a674'; g.lineWidth=2; g.beginPath();g.moveTo(-11,8);g.quadraticCurveTo(-16,24,-9,34);g.stroke();g.restore();
        // Red collar and bone-shaped tag at the throat.
        g.strokeStyle='#a43c45'; g.lineWidth=9; g.beginPath();g.moveTo(23,-51);g.quadraticCurveTo(38,-42,49,-49);g.stroke();
        g.strokeStyle='#f38379'; g.lineWidth=5;g.stroke();
        g.fillStyle='#ffe4a0';g.strokeStyle='#916d32';g.lineWidth=1.5;
        g.beginPath();g.roundRect(32,-43,13,6,2);g.fill();g.stroke();
        for(const x of [32,45]){g.beginPath();g.arc(x,-40,3.5,0,TAU);g.fill();g.stroke();}
    }
    g.restore();
}
