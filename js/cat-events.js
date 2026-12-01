/* Fixed-area guard and tile sabotage, with independent manual test triggers. */
let catEvent = null;
const CAT_NEAR = 94, CAT_SWIPE = 88;
const catDistance = (a,b) => Math.hypot(a.x-b.x, a.y-b.y);
const catCenter = z => ({x:X0+P[z][0]*C+C/2, y:Y0+P[z][1]*C+C/2});
function clearCatEvent() {
  catEvent = null;
  B.forEach(b => { b.stun = 0; b.knock = null; });
}
function catCandidates(type) {
  const list = ORD.filter(z => type === 1 ? !S.done[z] && S.rem[z] >= WT[z]-1e-6 : type === 3 ? !S.done[z] && !gooPuddles().some(p=>p.z===z) : S.done[z] && !AN.some(a=>a.z===z));
  if (type !== 1) return list;
  const far = list.filter(z=>catDistance(catCenter(z),T)>CAT_NEAR+55);
  return far.length ? far : list;
}
function startCatAttack(type, queued = false) {
  if (Q || INTRO || catEvent) return false;
  const candidates = catCandidates(type);
  if (!candidates.length) return false;
  const z = rnd(candidates), target=catCenter(z);
  const c = catEvent = {type,z,queued,x:target.x,y:target.y,h:0,swat:0,flip:1,t:0,state:'jump',fromX:target.x<W/2?-75:W+75,toX:target.x,anchor:target};
  // For sabotage, stand beside the tile so the claw marks remain visible.
  if (type===2 || type===3) { c.toX=target.x+(target.x<W/2?43:-43); c.y=target.y+14; }
  c.y=Math.max(84,c.y);
  c.x=c.fromX; c.flip=c.toX>=c.fromX?1:-1;
  msg=type===1?'Cat attack 1: guard! Chase it away.':type===3?'Cat attack 3: incoming goo!':'Cat attack 2: '+SY[z]+' is in danger!'; msgT=5;
  return true;
}
function finishCatEvent(all = false) {
  const queued=catEvent?.queued;
  clearCatEvent();
  if (all) S.catPending=0;
  else if (queued) S.catPending=Math.max(0,(S.catPending||0)-1);
  save(); ui();
}
function catFlee(c) {
  c.state='flee'; c.t=0; c.h=0;c.swat=0;c.fromX=c.x;
  c.toX=c.x<T.x?-90:W+90; c.flip=c.toX>c.x?1:-1;
}
function guardRobot(b) {
  const c=catEvent;
  if (!c || c.type!==1 || c.state!=='guard' || catDistance(c.anchor,b)>=CAT_SWIPE) return false;
  let dx=b.x-c.anchor.x,dy=b.y-c.anchor.y;
  if (Math.hypot(dx,dy)<1) dx=1;
  const d=Math.hypot(dx,dy);
  // Guard stays at one slot, and any robot entering the perimeter is repelled.
  c.flip=dx>=0?1:-1;c.swatT=.34;
  const distance=CAT_SWIPE+33;
  b.knock={x:b.x,y:b.y,tx:clamp(c.anchor.x+dx/d*distance,14,W-14),ty:clamp(c.anchor.y+dy/d*distance,14,H-14),t:0};
  b.stun=1.15;burst(b.x,b.y,5,'#b9e9df',75);
  return true;
}
function destroyCatTile(c) {
  // Return a restored tile to its original missing state; retain cash, upgrades and unrelated cargo.
  S.done[c.z]=0; S.rem[c.z]=WT[c.z];
  for(let i=AN.length;i--;) if(AN[i].z===c.z) AN.splice(i,1);
  win=null; if(FACT?.z===c.z) FACT=null;
  burst(c.anchor.x,c.anchor.y,12,CL[CAT[c.z]],100);
  msg=SY[c.z]+' was clawed away. Deliver it again!';msgT=5;
  save();ui();
}
function catEventUpdate(dt) {
  if (!catEvent && nDone===118) { if(S.catPending) finishCatEvent(true); return; }
  if (!catEvent) {
    if (!(S.catPending>0)) return;
    const choices=[1,2,3];
    for(let i=choices.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[choices[i],choices[j]]=[choices[j],choices[i]];}
    if(!choices.some(type=>startCatAttack(type,true))) {S.catPending--;save();return;}
  }
  const c=catEvent;c.t+=dt;
  if(c.type===1 && c.state==='guard' && (Math.min(catDistance(c,T),catDistance(c.anchor,T))<CAT_NEAR || nDone===118)) {
    catFlee(c); msg='Cat chased away! Robots back to work.';msgT=3;
  }
  if(c.state==='flee') {
    const u=Math.min(1,c.t/1.15);c.x=c.fromX+(c.toX-c.fromX)*u*u;
    if(u===1) finishCatEvent();return;
  }
  if(c.state==='jump') {
    const u=Math.min(1,c.t/.85);c.x=c.fromX+(c.toX-c.fromX)*ease(u);c.h=Math.sin(Math.PI*u)*75;
    if(u===1) {c.state=c.type===1?'guard':c.type===3?'pour':'countdown';c.t=0;c.h=0;c.flip=c.type!==1?(c.anchor.x>c.x?1:-1):c.flip;}
    return;
  }
  if(c.state==='guard') {
    c.swatT=Math.max(0,(c.swatT||0)-dt);c.swat=c.swatT?Math.sin(c.swatT/.34*Math.PI):0;return;
  }
  if(c.state==='pour') {
    if(c.t>=1.7) { addGoo(c.z); catFlee(c); msg='Goo spill! Use the cleanup bay.';msgT=5; }
    return;
  }
  if(c.state==='countdown') {
    c.swat=1;
    if(c.t>=3) {c.state='slash';c.t=0;}
  } else if(c.state==='slash') {
    c.swat=.25+.75*Math.abs(Math.cos(c.t*9));
    if(c.t>=.72) {c.state='fade';c.t=0;c.swat=0;}
  } else if(c.state==='fade' && c.t>=1.65) {destroyCatTile(c);catFlee(c);}
}
function drawCatTarget(t) {
  const c=catEvent;if(!c||c.state==='flee')return;
  const {x,y}=c.anchor;g.save();
  if(c.type===1) {
    g.fillStyle='rgba(255,180,62,.09)';g.strokeStyle='rgba(255,196,83,.65)';g.lineWidth=2;g.setLineDash([6,5]);
    g.beginPath();g.arc(x,y,CAT_SWIPE,0,TAU);g.fill();g.stroke();g.setLineDash([]);
  } else if(c.type===3) {
    if(c.state==='pour') drawGooPool(x,y,Math.max(.08,Math.min(1,c.t/1.7)),t);
    g.strokeStyle='#a7ff55';g.lineWidth=2;g.setLineDash([4,4]);g.beginPath();g.arc(x,y,36,0,TAU);g.stroke();g.setLineDash([]);
  } else {
    const s=C-4,tx=x-s/2,ty=y-s/2;
    if(c.state==='fade') {
      body(tx,ty,s,0);g.fillStyle='#262b34';g.fill();
      g.globalAlpha=Math.max(0,1-c.t/1.65);face(c.z,tx,ty,s,0);g.globalAlpha=1;
    }
    g.strokeStyle='#ff715d';g.lineWidth=2;g.beginPath();g.roundRect(tx-2,ty-2,s+4,s+4,6);g.stroke();
    if(c.state==='slash'||c.state==='fade') {
      const amount=c.state==='fade'?3:Math.min(3,1+Math.floor(c.t/.24));
      g.globalAlpha=c.state==='fade'?Math.max(0,1-c.t/1.65):1;
      g.lineCap='round';
      for(let i=0;i<amount;i++) {
        const offset=(i-1)*9;g.beginPath();g.moveTo(x-12+offset,y-16);g.lineTo(x+9+offset,y+16);g.strokeStyle='#10131a';g.lineWidth=6;g.stroke();g.strokeStyle='#ffe2d9';g.lineWidth=2;g.stroke();
      }
    }
  }
  g.restore();
}
function drawCatEvent(t) {
  if(!catEvent)return;const c=catEvent;
  g.save();g.translate(c.x,c.y);g.scale(.48,.48);g.translate(0,-572);
  drawChad({x:0,h:c.h/.48,rot:c.state==='jump'?-.12*Math.cos(c.t/.85*Math.PI):0,stretch:c.state==='jump'?1:0,swat:c.swat,flip:c.flip,phase:c.state==='flee'?c.t*40:0,mood:c.state==='flee'?1:2},t);g.restore();
  if(c.type===3 && c.state!=='flee') drawCatVial(c,t);
  if(c.state==='flee')return;
  const count=c.state==='countdown';const label=count?String(Math.max(1,3-Math.floor(c.t))):c.type===1?'Chase the cat!':c.type===3?(c.state==='pour'?'Goo spill!':'Uh oh…'):c.state==='fade'?'Element lost!':c.state==='slash'?'SCRATCH!':'Watch out!';
  g.save();g.font=count?'900 26px system-ui,sans-serif':'700 11px system-ui,sans-serif';g.textAlign='center';g.textBaseline='middle';
  const x=clamp(c.x,52,W-52),y=Math.max(count?20:12,c.y-c.h-65),w=count?38:100,h=count?35:20;
  g.fillStyle='#191d25';g.beginPath();g.roundRect(x-w/2,y-h/2,w,h,6);g.fill();g.fillStyle=count?'#ff8674':'#ffd36b';g.fillText(label,x,y);g.restore();
}
for(const type of [1,2,3]) $('catTest'+type).onclick=()=>{
  if(Q||INTRO)return;
  if(catEvent) {msg='Finish the current cat encounter first.';msgT=3;return;}
  if(!startCatAttack(type)) {msg=type===1?'Cat attack 1 needs an untouched element slot.':type===2?'Cat attack 2 needs a restored element. Deliver one first!':'Cat attack 3 needs an unfinished slot without goo.';msgT=5;}
};
/* Credits and short cartoon escape sequel. No real-world lock mechanism is simulated. */
function drawCreditsScene(t=0, escaping=false) {
  const canvas=$('creditsScene'), prev=g;
  g=canvas.getContext('2d');
  try {
    g.setTransform(1,0,0,1,0,0);
    const bg=g.createLinearGradient(0,0,0,360);bg.addColorStop(0,'#303a4a');bg.addColorStop(1,'#131922');g.fillStyle=bg;g.fillRect(0,0,640,360);
    g.fillStyle='#3e4a58';g.fillRect(0,292,640,68);
    g.strokeStyle='#26313f';g.lineWidth=2;for(let x=0;x<640;x+=64){g.beginPath();g.moveTo(x,292);g.lineTo(x+25,360);g.stroke();}
    g.fillStyle='#202833';g.beginPath();g.roundRect(155,94,330,198,15);g.fill();
    g.fillStyle='#59697c';g.beginPath();g.roundRect(169,108,302,171,10);g.fill();
    g.fillStyle='#8d9aa9';g.beginPath();g.roundRect(181,248,278,26,10);g.fill();
    const unlocked=escaping&&t>=1.8, opening=unlocked?ease(clamp((t-1.8)/.6,0,1)):0;
    const running=escaping&&t>=3.6;
    const catX=running?365+ease(clamp((t-3.6)/1.3,0,1))*425:escaping?318+ease(clamp((t-.15)/.65,0,1))*47:318;
    const catY=running?258+Math.sin(Math.PI*clamp((t-3.6)/.5,0,1))*-20:258;
    const flip=escaping&&t>=2.4&&t<3.0?-1:1;
    const cat=()=>{g.save();g.translate(catX,catY);g.scale(1.05,1.05);g.translate(0,-572);
      drawChad({x:0,h:0,rot:running?-.12:0,stretch:0,swat:escaping&&t>.6&&t<1.8?.55+.35*Math.sin(t*16):0,flip,phase:running?t*38:0,mood:escaping&&t>.4?2:3},t);g.restore();};
    if(!running)cat();
    // The right-hand door swings open following an exaggerated cartoon click.
    g.strokeStyle='#aebdce';g.lineWidth=5;g.beginPath();g.roundRect(155,94,330,198,15);g.stroke();
    for(const x of [181,217,253,289,325]){g.beginPath();g.moveTo(x,100);g.lineTo(x,286);g.stroke();}
    g.save();g.translate(474,0);g.scale(Math.max(.12,1-opening*.85),1);g.translate(-474,0);
    g.strokeStyle='#aebdce';g.lineWidth=5;g.strokeRect(350,100,124,186);
    for(const x of [378,406,442]){g.beginPath();g.moveTo(x,100);g.lineTo(x,286);g.stroke();}
    g.fillStyle=unlocked?'#8fce8a':'#ffd36b';g.beginPath();g.roundRect(339,192,24,22,5);g.fill();
    g.strokeStyle='#e4e8ed';g.lineWidth=3;g.beginPath();g.arc(351+(unlocked?5:0),192,6,Math.PI,TAU);g.stroke();g.restore();
    if(running)cat();
    g.fillStyle='#ffd36b';g.beginPath();g.roundRect(228,24,184,52,9);g.fill();g.strokeStyle='#e8a317';g.lineWidth=3;g.stroke();g.fillStyle='#30230d';g.font='900 28px system-ui,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('Time out',320,51);
    let caption='No more experiments for this little troublemaker.';
    if(escaping) caption=t<.6?'…':t<1.8?'*fiddle fiddle*':t<2.4?'CLICK!':t<3?'*looks left*':t<3.6?'*looks right*':t<4.9?'Freedom!':'Here we go again…';
    g.fillStyle='#d8e0ea';g.font='600 15px system-ui,sans-serif';g.fillText(caption,320,327);
    if(escaping&&t>4.9){g.fillStyle=`rgba(9,12,18,${clamp((t-4.9)/.65,0,1)})`;g.fillRect(0,0,640,360);}
  }finally{g=prev;}
}
const creditsDialog=$('creditsDialog');
let escapingCredits=false;
$('creditsOpen').onclick=()=>{
  if(Q||INTRO||nDone!==118||catEvent)return;
  Object.keys(K).forEach(k=>K[k]=0);drawCreditsScene();creditsDialog.showModal();
};
$('creditsClose').onclick=$('creditsDone').onclick=()=>{if(!escapingCredits)creditsDialog.close();};
creditsDialog.addEventListener('cancel',e=>{if(escapingCredits)e.preventDefault();});
function replayFreight() {
  clearCatEvent();resetCleanupVehicle();S={m:0,cap:0,spd:0,nb:0,done:[],rem:WT.slice(),catPending:0,catMilestone:0};MAIN=S;Q=null;
  B.length=0;bmode=0;win=null;FACT=null;moved=false;msg='';msgT=0;shake=0;Object.assign(T,{x:130,y:545,a:0,v:0});
  save();ui();startIntro(false);
}
$('creditsReplay').onclick=()=>{
  if(escapingCredits)return;
  escapingCredits=true;
  for(const id of ['creditsClose','creditsDone','creditsReplay'])$(id).disabled=true;
  $('replayNote').hidden=true;$('escapeStatus').hidden=false;$('escapeStatus').textContent='The cat is escaping…';
  let elapsed=0, previous=null;
  function frame(now){
    if(previous!==null)elapsed+=Math.min(.1,(now-previous)/1000);previous=now;
    drawCreditsScene(elapsed,true);
    if(elapsed<5.6){requestAnimationFrame(frame);return;}
    creditsDialog.close();escapingCredits=false;
    for(const id of ['creditsClose','creditsDone','creditsReplay'])$(id).disabled=false;
    $('replayNote').hidden=false;$('escapeStatus').hidden=true;replayFreight();
  }
  requestAnimationFrame(frame);
};
