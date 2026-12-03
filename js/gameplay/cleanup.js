/* Fictional arcade goo, saved with the Freight board. Vehicle and slow timer are session-only. */
const CLEAN_BAY={x:268,y:490,w:140,h:100};
const GOO_R=34, GOO_SLOW_TIME=4;
let cleaner=false, gooSlow=0, mudSlow=0;
// Short-lived water and soap artwork only; never persisted in S.
const washEffects=[], practiceWashEffects=[];
const WASH_LIFE=2.1, WASH_LIMIT=32;
function addWashEffect(x,y,r=18,angle=0,effects=washEffects){
  if(effects.length>=WASH_LIMIT)effects.shift();
  const bubbles=Array.from({length:r>25?12:7},(_,i)=>({a:i*2.399+Math.random()*.35,dist:r*(.25+Math.random()*.7),size:2+Math.random()*4,delay:Math.random()*.18}));
  effects.push({x,y,r,angle,age:0,bubbles});
}
function updateWashEffects(dt,effects=washEffects){for(let i=effects.length-1;i>=0;i--){effects[i].age+=dt;if(effects[i].age>=WASH_LIFE)effects.splice(i,1);}}
function drawWashEffects(effects=washEffects){
  for(const f of effects){const t=f.age,fade=Math.max(0,1-t/WASH_LIFE);g.save();g.translate(f.x,f.y);g.rotate(f.angle);
    // A transparent wet patch with curved reflective highlights, below the vehicles.
    g.globalAlpha=fade*.65;g.fillStyle='#62cde849';g.strokeStyle='#a8ebff70';g.lineWidth=1.2;g.beginPath();g.ellipse(0,0,f.r*1.08,f.r*.73,0,0,TAU);g.fill();g.stroke();
    g.strokeStyle='#d9f7ff';g.beginPath();g.ellipse(-f.r*.12,-f.r*.08,f.r*.72,f.r*.42,0,3.6,5.35);g.stroke();
    for(const b of f.bubbles){const u=Math.max(0,t-b.delay);if(t<b.delay)continue;const d=b.dist*(.35+Math.min(1,u*2)*.65),x=Math.cos(b.a)*d,y=Math.sin(b.a)*d*.66;
      // Fresh water jets spread outward, followed by pale outlined soap bubbles.
      if(u<.45){g.globalAlpha=(1-u/.45)*.85;g.strokeStyle='#a5e7ff';g.lineWidth=1.6;g.beginPath();g.moveTo(x*.45,y*.45);g.lineTo(x*1.3,y*1.3);g.stroke();}
      const life=Math.max(0,1-u/1.3);if(life>0){g.globalAlpha=life*.9;g.fillStyle='#e0f7ffbb';g.strokeStyle='#effcff';g.lineWidth=.8;g.beginPath();g.arc(x,y-u*9,b.size*(.65+.35*Math.min(1,u*4)),0,TAU);g.fill();g.stroke();g.fillStyle='#ffffff';g.beginPath();g.arc(x-b.size*.25,y-u*9-b.size*.3,1,0,TAU);g.fill();}
    }
    // Little clean-surface glints after the foam settles.
    if(t>.35){g.globalAlpha=Math.sin(Math.PI*clamp((t-.35)/1.75,0,1))*.85;g.strokeStyle='#e9ffff';g.lineWidth=1.2;for(const [x,y] of [[-f.r*.42,-f.r*.18],[f.r*.53,f.r*.23]]){const s=3+2*Math.sin(t*7);g.beginPath();g.moveTo(x-s,y);g.lineTo(x+s,y);g.moveTo(x,y-s);g.lineTo(x,y+s);g.stroke();}}
    g.restore();
  }
}

const MUD_R=16, MUD_SLOW_TIME=2, MUD_FACTOR=.55;
function mudOverMenu(p){return p.x>=82&&p.x<=796&&p.y<160;}
function mudPrints(){if(!Array.isArray(S.mud))S.mud=[];if(S.mud.some(mudOverMenu))S.mud=S.mud.filter(p=>!mudOverMenu(p));return S.mud;}
function mudAt(x,y){return mudPrints().some(p=>(x-p.x)**2+(y-p.y)**2<=MUD_R**2);}
function addMudPrint(x,y,a){
  if(x<12||x>W-12||y<165||y>H-120)return;
  const prints=mudPrints();
  if(prints.some(p=>Math.hypot(p.x-x,p.y-y)<10))return;
  prints.push({x,y,a});save();
}
function botMudFactor(b,dt){
  b.mudSlow=Math.max(0,(b.mudSlow||0)-dt);
  if(mudAt(b.x,b.y))b.mudSlow=MUD_SLOW_TIME;
  return b.mudSlow>0?MUD_FACTOR:1;
}
function drawMud(){
  for(const p of mudPrints()){g.save();g.translate(p.x,p.y);g.rotate(p.a);
    g.fillStyle="#754b2e";g.strokeStyle="#c19362";g.lineWidth=.9;
    g.beginPath();g.ellipse(-3,0,6,5.5,0,0,TAU);g.fill();g.stroke();
    for(const [x,y] of [[2,-6],[6,-2.3],[6,2.3],[2,6]]){g.beginPath();g.ellipse(x,y,2.8,2.5,0,0,TAU);g.fill();g.stroke();}
    g.restore();
  }
}
function updateMud(dt){
  mudSlow=Math.max(0,mudSlow-dt);const prints=mudPrints();let removed=0;
  if(cleaner){for(let i=prints.length-1;i>=0;i--){const p=prints[i];if(Math.hypot(T.x-p.x,T.y-p.y)>MUD_R+13)continue;prints.splice(i,1);removed++;addWashEffect(p.x,p.y,15,T.a);}
    if(removed){msg="Mud cleaned! "+prints.length+" prints remaining.";msgT=2;save();}
  }else if(mudAt(T.x,T.y)){if(mudSlow<=0){msg="Muddy paws! Truck slowed.";msgT=3;}mudSlow=MUD_SLOW_TIME;}
}
function gooPuddles(){
  if(!Array.isArray(S.goo)) S.goo=[];
  return S.goo;
}
function isSweeper(){return !Q && cleaner;}
function resetCleanupVehicle(){resetConvoy();cleaner=false;gooSlow=0;mudSlow=0;washEffects.length=0;B.forEach(b=>b.mudSlow=0);}
function inCleanupBay(x,y){return x>=CLEAN_BAY.x && x<=CLEAN_BAY.x+CLEAN_BAY.w && y>=CLEAN_BAY.y && y<=CLEAN_BAY.y+CLEAN_BAY.h;}
function swapCleanupVehicle(){
  if(Q||INTRO||onboardingOpen()||$('paintDialog').open||$('creditsDialog').open||$('journalDialog').open||$('tut').open)return false;
  if(!inCleanupBay(T.x,T.y)){msg='Park inside the blue cleanup bay first.';msgT=3;return false;}
  if(load){msg='Deliver your cargo before swapping vehicles.';msgT=3;return false;}
  cleaner=!cleaner;resetConvoy();gooSlow=0;mudSlow=0;T.v=0;moved=true;updateBeamUI();
  msg=cleaner?'Street sweeper ready!':'Freight truck ready!';msgT=3;
  return true;
}
function addGoo(z){
  if(!gooPuddles().some(p=>p.z===z)){gooPuddles().push({z});save();}
}
function cleanupSpeedFactor(){return Q?1:cleaner?.82:Math.min(gooSlow>0?.43:1,mudSlow>0?MUD_FACTOR:1);}
function cleanupUpdate(dt){
  updateWashEffects(dt);
  updateMud(dt);
  gooSlow=Math.max(0,gooSlow-dt);
  const pools=gooPuddles();
  let cleaned=false;
  for(let i=pools.length-1;i>=0;i--){
    const p=pools[i],a=catCenter(p.z);
    if(Math.hypot(T.x-a.x,T.y-a.y)>GOO_R+12)continue;
    if(cleaner){
      pools.splice(i,1);cleaned=true;addWashEffect(a.x,a.y,GOO_R,T.a);
    }else{
      if(gooSlow<=0){msg='Sticky goo! Truck slowed.';msgT=3;}
      gooSlow=GOO_SLOW_TIME;
    }
  }
  if(cleaned){msg='Goo cleaned! '+pools.length+' remaining.';msgT=3;save();}
}
function drawGooPool(x,y,scale,t){
  g.save();g.translate(x,y);g.scale(scale,scale);
  // A bounded layered silhouette: no per-frame blur or particle flood.
  g.fillStyle='#69f13a24';g.beginPath();g.arc(0,0,GOO_R+5,0,TAU);g.fill();
  g.fillStyle='#48a91c';g.strokeStyle='#b3ff58';g.lineWidth=2;
  g.beginPath();for(let i=0;i<24;i++){const a=i/24*TAU,r=GOO_R*(.91+.07*Math.sin(i*2.4)+.035*Math.cos(i*1.3));const px=Math.cos(a)*r,py=Math.sin(a)*r;i?g.lineTo(px,py):g.moveTo(px,py);}g.closePath();g.fill();g.stroke();
  g.fillStyle='#8aff34b8';g.beginPath();g.ellipse(-3,2,25,23,-.25,0,TAU);g.fill();
  for(let i=0;i<5;i++){const a=i*2.4,r=8+i*3;g.strokeStyle='#daff8c';g.lineWidth=1.3;g.beginPath();g.arc(Math.cos(a)*r,Math.sin(a)*r,2.5+1.3*Math.sin(t*2+i),0,TAU);g.stroke();}
  g.strokeStyle='#e4ffa5';g.lineWidth=2.5;g.lineCap='round';g.beginPath();g.arc(-4,-3,19,3.65,4.65);g.stroke();g.restore();
}
function drawGoo(t){for(const p of gooPuddles()){const a=catCenter(p.z);drawGooPool(a.x,a.y,1,t);}}
function drawCatVial(c,t){
  // Small glass prop held by the cartoon cat's muzzle; green stream only during pouring.
  const pouring=c.state==='pour',x=c.x+c.flip*36,y=c.y-c.h-30;
  if(pouring){
    const a=c.anchor;g.save();g.strokeStyle='#afff5b';g.lineWidth=3;g.lineCap='round';g.setLineDash([5,5]);g.lineDashOffset=-t*35;
    g.beginPath();g.moveTo(x+c.flip*9,y+12);g.quadraticCurveTo(x+c.flip*15,y+27,a.x,a.y);g.stroke();g.restore();
  }
  g.save();g.translate(x,y);g.scale(c.flip,1);g.rotate(pouring?2.25:-.65);
  g.fillStyle='#c7eaf5d9';g.strokeStyle='#ecfaff';g.lineWidth=1.2;g.beginPath();g.roundRect(-4,-10,9,22,3);g.fill();g.stroke();
  g.fillStyle='#8cff36';g.beginPath();g.roundRect(-2,1,5,Math.max(1,8-(pouring?c.t*4:0)),1);g.fill();
  g.fillStyle='#e4f3f4';g.fillRect(-4,-12,9,3);g.restore();
}
function sweeperArt(phase=0){
  g.fillStyle='#10212b';for(const x of [-22,13]){g.fillRect(x,-16,11,5);g.fillRect(x,11,11,5);}
  g.fillStyle='#2385ab';g.strokeStyle='#8fdff1';g.lineWidth=1.2;g.beginPath();g.roundRect(-33,-13,55,26,5);g.fill();g.stroke();
  g.fillStyle='#d3e9ed';g.beginPath();g.roundRect(-28,-9,23,18,3);g.fill();g.fillStyle='#70929d';g.fillRect(-23,-6,13,2);g.fillRect(-23,0,13,2);
  g.fillStyle='#184459';g.beginPath();g.roundRect(0,-10,19,20,3);g.fill();g.fillStyle='#9ee7f4';g.fillRect(12,-8,5,16);
  g.fillStyle='#ffce67';g.beginPath();g.arc(-2,0,3,0,TAU);g.fill();
  g.strokeStyle='#899daa';g.lineWidth=3;g.beginPath();g.moveTo(14,-9);g.lineTo(27,-14);g.moveTo(14,9);g.lineTo(27,14);g.stroke();
  for(const side of [-1,1]){g.save();g.translate(27,side*13);g.rotate(phase*side);g.fillStyle='#e9b858';g.beginPath();g.arc(0,0,10,0,TAU);g.fill();g.strokeStyle='#594d38';g.lineWidth=1.5;for(let i=0;i<10;i++){const a=i*TAU/10;g.beginPath();g.moveTo(0,0);g.lineTo(Math.cos(a)*9,Math.sin(a)*9);g.stroke();}g.fillStyle='#c9dce0';g.beginPath();g.arc(0,0,3,0,TAU);g.fill();g.restore();}
}
let brushPhase=0;
function drawSweeper(){g.save();g.translate(T.x,T.y);g.rotate(T.a);g.scale(.8,.8);if(Math.abs(T.v)>5)brushPhase+=.24;sweeperArt(brushPhase);g.restore();}
function drawCleanupBay(t){
  const {x,y,w,h}=CLEAN_BAY,near=inCleanupBay(T.x,T.y);
  g.save();g.translate(x,y);g.fillStyle='#1b303b';g.beginPath();g.roundRect(0,0,w,h,9);g.fill();
  g.strokeStyle=near?'#b5f5ff':'#4eafd0';g.lineWidth=near?2.8:1.8;g.setLineDash([6,4]);g.stroke();g.setLineDash([]);
  g.fillStyle='#294652';g.fillRect(9,23,w-18,28);
  g.fillStyle='#223c48';g.fillRect(9,53,w-18,24);
  g.strokeStyle='#52737d';g.lineWidth=.7;g.setLineDash([2,3]);for(let i=1;i<4;i++){g.beginPath();g.moveTo(10+i*30,54);g.lineTo(10+i*30,76);g.stroke();}g.setLineDash([]);
  g.strokeStyle='#55747d';g.lineWidth=2;for(let xx=13;xx<w-8;xx+=11){g.beginPath();g.moveTo(xx,50);g.lineTo(xx+8,44);g.stroke();}
  g.fillStyle='#b7ecfa';g.textAlign='center';g.textBaseline='middle';g.font='800 12px system-ui,sans-serif';g.fillText('CLEANUP BAY',w/2,13);
  // Show the parked alternate vehicle.
  g.save();g.translate(w/2,36);g.scale(.55,.55);
  if(!cleaner)sweeperArt(0);else{g.fillStyle=truckPaint;g.fillRect(-35,-13,40,26);g.fillStyle='#151a20';g.fillRect(-31,-9,32,18);g.fillStyle=truckPaint;g.beginPath();g.roundRect(7,-11,20,22,4);g.fill();g.fillStyle='#7fc4ee';g.fillRect(18,-8,5,16);}
  g.restore();g.font='700 10px system-ui,sans-serif';g.fillStyle=near?'#d9fffc':'#8ebdcd';g.fillText(near?(load?'Unload cargo first':cleaner?'E / Click: freight':'E / Click: sweeper'):'Park here to swap',w/2,85);
  g.restore();
}

// Completion-only cleanup: clear every saved hazard, then wash dirty regions in
// a bounded sweep. No purchase, reward or real drone is required.
let finalWashOwner=null, finalWash=null;
function resetFinalWash(){finalWashOwner=null;finalWash=null;}
function finalWashReady(){return !gooPuddles().length&&!mudPrints().length&&(!finalWash||finalWash.elapsed>=finalWash.end);}
function updateFinalWash(dt){
  if(Q||INTRO||nDone!==118)return;
  if(finalWashOwner!==S){finalWashOwner=S;finalWash=null;}
  const goo=gooPuddles(),mud=mudPrints();
  if(goo.length||mud.length){
    // A 6 x 4 grid bounds the number of wash effects even with a very long mud trail.
    const cells=new Map();
    function group(x,y,r){
      if(!Number.isFinite(x)||!Number.isFinite(y))return;
      const key=clamp(Math.floor(x/(W/6)),0,5)+6*clamp(Math.floor(y/(H/4)),0,3);
      let cell=cells.get(key);if(!cell){cell={x:0,y:0,n:0,r:0};cells.set(key,cell);}
      cell.x+=x;cell.y+=y;cell.n++;cell.r=Math.max(cell.r,r);
    }
    for(const p of goo){if(P[p.z]){const a=catCenter(p.z);group(a.x,a.y,GOO_R);}}
    for(const p of mud)group(p.x,p.y,MUD_R);
    const spots=[...cells.values()].map(c=>({x:c.x/c.n,y:c.y/c.n,r:Math.min(48,c.r+Math.sqrt(c.n)*5)})).sort((a,b)=>a.y-b.y||a.x-b.x);
    goo.length=0;mud.length=0;gooSlow=0;mudSlow=0;B.forEach(b=>b.mudSlow=0);
    save();
    finalWash={spots,elapsed:0,next:0,end:2.5+WASH_LIFE};
    msg='Final cleanup! Washing the periodic table.';msgT=5;
  }
  if(!finalWash)return;
  finalWash.elapsed+=dt;
  const f=finalWash;
  while(f.next<f.spots.length&&f.elapsed>=2.5*f.next/Math.max(1,f.spots.length-1)){
    const p=f.spots[f.next++];addWashEffect(p.x,p.y,p.r,0);
  }
}
