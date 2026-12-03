/* Corner lamps illuminate the whole work zone; path markers avoid the hazard label. */
const NIGHT_ZONES = [
  {x:X0,y:490,w:250,h:100,kind:'depot'},
  {...CLEAN_BAY,kind:'cleanup'}
];
const NIGHT_LAMPS = [
  ...NIGHT_ZONES.flatMap(z=>[3,z.w-3].flatMap(dx=>[3,z.h-3].map(dy=>({x:z.x+dx,y:z.y+dy,r:24,kind:z.kind})))),
  {x:W-28,y:H-24,r:48,kind:'depot'},
  ...Array.from({length:7},(_,i)=>({x:52+i*(W-104)/6,y:Y0+7*C+12,r:19,kind:'path'}))
];
function cutUtilityLights(hole,t,revealRect) {
  for(const z of NIGHT_ZONES)revealRect(z.x,z.y,z.w,z.h,10);
  if(!S.hazardTransport){const r=hazardLabelRect();revealRect(r.x,r.y,r.w,r.h,4);}
  for(const l of NIGHT_LAMPS)hole(l.x,l.y,l.r,l.kind==='path'?.73:.95);
  const scene=tricksterChase;
  if(scene?.kind==='weather'&&scene.scene==='removeLights'){
    const p=lightCollectorPose(scene);hole(p.x,p.y,30,.9);
  }
  if(scene?.kind==='nightCat'){
    const p=nightCatPose(scene);
    const dir=scene.dir||1;
    for(let i=1;i<=3;i++)hole(p.x-dir*i*19,p.y+2,15-i*2,.48/i);
  }
}
function drawUtilityLights(t,glow=false) {
  if(Q||INTRO)return;
  const amount=nightAmount();
  for(const l of NIGHT_LAMPS){
    g.save();g.translate(l.x,l.y);
    const path=l.kind==='path',cool=path||l.kind==='cleanup',r=path?1.8:2.5;
    if(glow){
      if(amount<=.005){g.restore();continue;}
      // Local halos stay on the perimeter, not across the zone labels.
      const s=path?9:7,halo=g.createRadialGradient(0,0,0,0,0,s);
      halo.addColorStop(0,cool?'rgba(182,223,255,.48)':'rgba(255,205,125,.48)');halo.addColorStop(1,cool?'rgba(182,223,255,0)':'rgba(255,205,125,0)');
      g.globalAlpha=amount;g.fillStyle=halo;g.fillRect(-s,-s,2*s,2*s);
    } else {
      g.fillStyle='#394651';g.strokeStyle='#84909a';g.lineWidth=.7;
      g.beginPath();g.roundRect(-r-1,-r-1,2*r+2,2*r+2,2);g.fill();g.stroke();
    }
    g.fillStyle=glow?(cool?'#d5edff':'#fff0b8'):'#a8a298';g.beginPath();g.arc(0,0,r,0,TAU);g.fill();g.restore();
  }
}

// Restored tiles are small self-lit surfaces. Two inexpensive colored outlines
// replace per-tile shadow blurs and gradients; the night mask exposes the glow.
function drawRestoredTileHalos(){
  if(Q||INTRO)return;
  const amount=nightAmount();if(amount<=.005)return;
  g.save();
  for(let z=1;z<=118;z++){
    if(!S.done[z]||AN.some(a=>a.z===z))continue;
    const [col,row]=P[z],x=X0+col*C+2,y=Y0+row*C+2,s=C-4;
    g.strokeStyle=CL[CAT[z]];
    g.globalAlpha=amount*.25;g.lineWidth=5;
    g.beginPath();g.roundRect(x-1,y-1,s+2,s+2,7);g.stroke();
    g.globalAlpha=amount*.75;g.lineWidth=2;
    g.beginPath();g.roundRect(x-.5,y-.5,s+1,s+1,6);g.stroke();
  }
  g.restore();
}
function unfinishedDuskOpacity(z,amount){
  // Different switch-off times and a single soft dip/recovery, not rapid flashes.
  const offset=((z*37)%101)/100;
  const u=clamp((amount-offset*.28)/.72,0,1);
  const envelope=Math.sin(Math.PI*u);
  return clamp(u+.20*envelope*Math.sin(u*TAU*1.5+offset*TAU),0,1);
}
function cutElementNightLights(c,amount){
  c.save();
  if(timeLabel()==='Dusk'){
    // Replace the mask inside each unfinished tile during the dusk transition.
    // By full night, all unfinished tiles are fully dark again.
    c.globalCompositeOperation='source-over';
    for(let z=1;z<=118;z++){
      if(S.done[z])continue;
      const [col,row]=P[z],x=X0+col*C+2,y=Y0+row*C+2+BOARD_HEADROOM,s=C-4;
      c.clearRect(x,y,s,s);
      c.fillStyle=`rgba(3,8,20,${unfinishedDuskOpacity(z,amount)})`;
      c.fillRect(x,y,s,s);
    }
  }
  c.globalCompositeOperation='destination-out';
  for(let z=1;z<=118;z++){
    if(!S.done[z]||AN.some(a=>a.z===z))continue;
    const [col,row]=P[z],x=X0+col*C+2,y=Y0+row*C+2+BOARD_HEADROOM,s=C-4;
    // Keep the reveal local to this tile, so unfinished neighbors stay dark.
    c.fillStyle='rgba(0,0,0,.38)';c.beginPath();c.roundRect(x-1.5,y-1.5,s+3,s+3,7);c.fill();
    c.fillStyle='#000';c.beginPath();c.roundRect(x,y,s,s,6);c.fill();
  }
  c.restore();
}
