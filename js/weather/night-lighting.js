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
