/* Five rotating cartoon cat encounters. Manual test buttons do not consume the rotation. */
let catEvent = null;
const CAT_NEAR = 94, CAT_SWIPE = 88, CAT_RESCUE_TIME = 6, CAT_PLAY_TIME = 3;
const CAT_TYPES = [1,2,3,4,5];
const catDistance = (a,b) => Math.hypot(a.x-b.x, a.y-b.y);
const catCenter = z => ({x:X0+P[z][0]*C+C/2, y:Y0+P[z][1]*C+C/2});
function clearCatEvent() {
  catEvent = null;
  B.forEach(b => { b.stun = 0; b.knock = null; });
}
function catCandidates(type) {
  if(type===5) return [1];
  if(type===4) return B.filter(b=>b.z && b.l>1e-6 && !S.done[b.z] && Math.hypot(b.x-b.hx,b.y-b.hy)>18);
  const list = ORD.filter(z => type === 1 ? !S.done[z] && S.rem[z] >= WT[z]-1e-6 : type === 3 ? !S.done[z] && !gooPuddles().some(p=>p.z===z) : S.done[z] && !AN.some(a=>a.z===z));
  if (type !== 1) return list;
  const far = list.filter(z=>catDistance(catCenter(z),T)>CAT_NEAR+55);
  return far.length ? far : list;
}
function catHoldsRobot(b) {return catEvent?.type===4 && catEvent.bot===b && ['jump','play'].includes(catEvent.state);}
function catPlaysWithRobot(b) {return catEvent?.type===4 && catEvent.bot===b && catEvent.state==='play';}
// Arc-length paths preserve evenly spaced paw prints at turns. Ink is off during letter transitions.
function makeMudRoute(pattern){
  const names=['Zigzag','Triangle','Circle','CAT'];const name=pattern||rnd(names);
  const points=[];const put=(x,y,ink=true)=>points.push({x,y,ink});
  const ox=30+Math.random()*35,oy=179+Math.random()*30, sx=650+Math.random()*55,sy=224+Math.random()*28;
  const flip=Math.random()<.5;const point=(x,y,ink=true)=>put(ox+(flip&&name!=='CAT'?1-x:x)*sx,oy+y*sy,ink);
  const stroke=(pts)=>pts.forEach(([x,y],i)=>point(x,y,i!==0));
  if(name==='Triangle')stroke([[.15,.85],[.5,.05],[.85,.85],[.15,.85]]);
  else if(name==='Circle'){for(let i=0;i<=48;i++){const a=i/48*TAU;point(.5+.33*Math.cos(a),.5+.43*Math.sin(a),i>0);}}
  else if(name==='CAT'){
    stroke([[.28,.12],[.09,.12],[.035,.28],[.035,.72],[.09,.88],[.28,.88]]);
    stroke([[.34,.88],[.46,.12],[.59,.88]]);stroke([[.39,.58],[.54,.58]]);
    stroke([[.66,.12],[.94,.12]]);stroke([[.80,.12],[.80,.88]]);
  }else{stroke([[0,.25],[.15,.75],[.3,.15+Math.random()*.2],[.48,.8],[.65,.25],[.82,.65+Math.random()*.2],[1,.35]]);}
  const first=points[0],last=points.at(-1);const entry=first.x<W/2?-70:W+70,exit=last.x<W/2?-70:W+70;
  points.unshift({x:entry,y:first.y,ink:false});points.push({x:exit,y:last.y,ink:false});
  let length=0;for(let i=1;i<points.length;i++){points[i].start=length;length+=Math.hypot(points[i].x-points[i-1].x,points[i].y-points[i-1].y);points[i].end=length;}
  return {name,points,length};
}
function mudRouteAt(route,d){const pts=route.points;let i=1;while(i<pts.length-1&&d>pts[i].end)i++;const p=pts[i],q=pts[i-1],u=clamp((d-p.start)/Math.max(.001,p.end-p.start),0,1);return {x:q.x+(p.x-q.x)*u,y:q.y+(p.y-q.y)*u,a:Math.atan2(p.y-q.y,p.x-q.x),ink:p.ink};}
function startCatAttack(type, queued = false) {
  if (Q || INTRO || catEvent || nDone===118 || !CAT_TYPES.includes(type)) return false;
  if(type===5){
    const route=makeMudRoute(S.firstMudPlayed ? undefined : "CAT");
    if(queued&&!S.firstMudPlayed){S.firstMudPlayed=true;save();}
    catEvent={type,state:"mudRun",t:0,queued,dir:1,route,nextPrint:0,x:route.points[0].x,y:route.points[0].y};
    msg="Muddy paws! "+route.name+" tracks — clean them before they slow your crew.";msgT=5;return true;
  }
  const candidates = catCandidates(type);
  if (!candidates.length) return false;
  const choice=rnd(candidates), bot=type===4?choice:null, z=bot?bot.z:choice;
  const target=bot?{x:bot.x,y:bot.y}:catCenter(z);
  const c = catEvent = {type,z,bot,queued,x:target.x,y:target.y,h:0,swat:0,flip:1,t:0,state:'jump',fromX:target.x<W/2?-75:W+75,toX:target.x,anchor:target};
  if (type===2 || type===3) { c.toX=target.x+(target.x<W/2?43:-43); c.y=target.y+14; }
  if (type!==4) c.y=Math.max(84,c.y);
  else {c.toX=clamp(target.x-20,36,W-36);c.y=clamp(target.y+23,64,H-24);}
  c.x=c.fromX; c.flip=c.toX>=c.fromX?1:-1;
  msg=type===1?'Cat attack 1: guard! Chase it away.':type===3?'Cat attack 3: incoming goo!':type===4?'Cat attack 4: robot ambush!':'Cat attack 2: '+SY[z]+' is in danger! Approach the cat from behind.'; msgT=5;
  return true;
}
// The persistent shuffle bag contains only attacks not yet used in this round.
// Ineligible attacks stay in the bag. If none can run, the queued event waits.
function startQueuedCatAttack(){
  if(!(S.catPending>0))return false;
  let bag=Array.isArray(S.catBag)?[...new Set(S.catBag.filter(t=>CAT_TYPES.includes(t)))]:[];
  if(S.catRotationVersion!==5){if(bag.length&&!bag.includes(5))bag.push(5);S.catRotationVersion=5;}
  if(!bag.length){bag=CAT_TYPES.slice();for(let i=bag.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[bag[i],bag[j]]=[bag[j],bag[i]];}}
  S.catBag=bag;
  const eligible=bag.filter(t=>t!==S.catLast && catCandidates(t).length);
  if(!eligible.length)return false;
  const type=eligible[0];
  if(!startCatAttack(type,true))return false;
  S.catBag=bag.filter(t=>t!==type); S.catLast=type; S.catPending--; save();
  return true;
}
function finishCatEvent(all = false) {
  clearCatEvent();
  if (all) S.catPending=0;
  save(); ui();
}
function catFlee(c) {
  c.state='flee'; c.t=0; c.h=0;c.swat=0;c.fromX=c.x;
  c.toX=c.x<T.x?-90:W+90; c.flip=c.toX>c.x?1:-1;
}
function catScare(c){
  c.state='startled';c.t=0;c.swat=0;c.h=0;
  msg='You startled the cat! '+SY[c.z]+' is safe.';msgT=4;
}
function behindCat(c){
  const dx=T.x-c.x,dy=T.y-c.y;
  return Math.hypot(dx,dy)<108 && dx*c.flip < -22 && Math.abs(dy)<70;
}
function guardRobot(b) {
  const c=catEvent;
  if (!c || c.type!==1 || c.state!=='guard' || catDistance(c.anchor,b)>=CAT_SWIPE) return false;
  let dx=b.x-c.anchor.x,dy=b.y-c.anchor.y;
  if (Math.hypot(dx,dy)<1) dx=1;
  const d=Math.hypot(dx,dy);
  c.flip=dx>=0?1:-1;c.swatT=.34;
  const distance=CAT_SWIPE+33;
  b.knock={x:b.x,y:b.y,tx:clamp(c.anchor.x+dx/d*distance,14,W-14),ty:clamp(c.anchor.y+dy/d*distance,14,H-14),t:0};
  b.stun=1.15;burst(b.x,b.y,5,'#b9e9df',75);
  return true;
}
function destroyCatTile(c) {
  S.done[c.z]=0; S.rem[c.z]=WT[c.z];
  for(let i=AN.length;i--;) if(AN[i].z===c.z) AN.splice(i,1);
  win=null; if(FACT?.z===c.z) FACT=null;
  burst(c.anchor.x,c.anchor.y,12,CL[CAT[c.z]],100);
  msg=SY[c.z]+' was clawed away. Deliver it again!';msgT=5;
  save();ui();
}
function toyPosition(c){return {x:c.x+Math.cos(c.t*7)*17,y:c.y-48+Math.sin(c.t*9)*7};}
function swatCatRobot(c){
  const b=c.bot, i=B.indexOf(b);
  if(i<0){catFlee(c);return;}
  const pos=toyPosition(c);
  // Undelivered cargo is still in S.rem: removing the bot releases its reservation.
  c.ghost={...b,...pos};c.ghostStart=pos;c.ghostEnd=pos.x<W/2?-55:W+55;
  B.splice(i,1); S.nb=B.length;
  B.forEach((r,j)=>{r.hx=26+(j%6)*40;r.hy=575-Math.floor(j/6)*26;});
  c.bot=null;c.state='robotSwat';c.t=0;c.flip=c.ghostEnd>pos.x?1:-1;c.swat=1;
  burst(pos.x,pos.y,8,'#c7ecff',100);
  msg='Robot lost! Its cargo is back in the depot. Buy a replacement or deliver it yourself.';msgT=6;
  save();ui();
}
function catEventUpdate(dt) {
  if (nDone===118) { if(catEvent||S.catPending) finishCatEvent(true); return; }
  if (!catEvent && !startQueuedCatAttack()) return;
  const c=catEvent;c.t+=dt;
  if(c.state==='beamChase'){
    followBeam(c, null, dt, W,H);
    if(c.t>=BEAM_CHASE_TIME){const dir=beamEscapeDirection(c);catFlee(c);c.toX=dir>0?W+90:-90;c.flip=dir;}return;
  }
  if(c.type===5){
    const d=Math.min(c.route.length,c.t*240), pos=mudRouteAt(c.route,d);
    c.x=pos.x;c.y=pos.y;c.dir=Math.cos(pos.a)>=0?1:-1;
    while(c.nextPrint<=d){const p=mudRouteAt(c.route,c.nextPrint), side=Math.round(c.nextPrint/22)%2?5:-5;
      if(p.ink)addMudPrint(p.x-Math.sin(p.a)*side,p.y+Math.cos(p.a)*side,p.a);c.nextPrint+=22;
    }
    if(d>=c.route.length)finishCatEvent();return;
  }
  if(c.type===1 && c.state==='guard' && (Math.min(catDistance(c,T),catDistance(c.anchor,T))<CAT_NEAR || nDone===118)) {
    catFlee(c); msg='Cat chased away! Robots back to work.';msgT=3;
  }
  if(c.state==='flee') {
    const u=Math.min(1,c.t/1.15);c.x=c.fromX+(c.toX-c.fromX)*u*u;
    if(u===1) finishCatEvent();return;
  }
  if(c.state==='startled'){
    const u=Math.min(1,c.t/.65);c.h=Math.sin(Math.PI*u)*74;
    if(u===1)catFlee(c);return;
  }
  if(c.state==='jump') {
    const u=Math.min(1,c.t/.85);c.x=c.fromX+(c.toX-c.fromX)*ease(u);c.h=Math.sin(Math.PI*u)*75;
    if(u===1) {c.state=c.type===1?'guard':c.type===3?'pour':c.type===4?'play':'countdown';c.t=0;c.h=0;if(c.type===2||c.type===3)c.flip=c.anchor.x>c.x?1:-1;}
    return;
  }
  if(c.state==='guard') {
    c.swatT=Math.max(0,(c.swatT||0)-dt);c.swat=c.swatT?Math.sin(c.swatT/.34*Math.PI):0;return;
  }
  if(c.state==='pour') {
    if(c.t>=1.7) { addGoo(c.z); catFlee(c); msg='Goo spill! Use the cleanup bay.';msgT=5; }
    return;
  }
  if(c.state==='play'){
    if(beamOn && defenseOwned()){
      const b=c.bot,pos=toyPosition(c);
      if(b && B.includes(b)){b.x=clamp(pos.x,14,W-14);b.y=clamp(pos.y,14,H-14);c.bot=null; c.state='beamChase';c.t=0;c.swat=0;c.h=0;c.beamTarget=defenseLure(c);msg='Robot saved! Depot defense distracted the cat.';msgT=4;return;}
    }
    c.swat=.5+.5*Math.sin(c.t*11);
    if(c.t>=CAT_PLAY_TIME)swatCatRobot(c);return;
  }
  if(c.state==='robotSwat'){
    const u=Math.min(1,c.t/.75);c.ghost.x=c.ghostStart.x+(c.ghostEnd-c.ghostStart.x)*u;c.ghost.y=c.ghostStart.y-95*Math.sin(Math.PI*u)-18*u;c.swat=Math.max(0,1-u*2);
    if(u===1)catFlee(c);return;
  }
  if((c.state==='countdown'||c.state==='slash')&&behindCat(c)){catScare(c);return;}
  if(c.state==='countdown') {
    c.swat=1;
    if(c.t>=CAT_RESCUE_TIME) {c.state='slash';c.t=0;}
  } else if(c.state==='slash') {
    c.swat=.25+.75*Math.abs(Math.cos(c.t*9));
    if(c.t>=.72) {c.state='fade';c.t=0;c.swat=0;}
  } else if(c.state==='fade' && c.t>=1.65) {destroyCatTile(c);catFlee(c);}
}
function drawCatTarget(t) {
  const c=catEvent;if(!c||c.type===5||['flee','startled','beamChase'].includes(c.state))return;
  const {x,y}=c.anchor;g.save();
  if(c.type===4){
    if(c.state==='jump'){g.strokeStyle='#ffc76b';g.lineWidth=2;g.setLineDash([4,3]);g.beginPath();g.arc(x,y,24,0,TAU);g.stroke();}
  } else if(c.type===1) {
    g.fillStyle='rgba(255,180,62,.09)';g.strokeStyle='rgba(255,196,83,.65)';g.lineWidth=2;g.setLineDash([6,5]);
    g.beginPath();g.arc(x,y,CAT_SWIPE,0,TAU);g.fill();g.stroke();g.setLineDash([]);
  } else if(c.type===3) {
    if(c.state==='pour') drawGooPool(x,y,Math.max(.08,Math.min(1,c.t/1.7)),t);
    g.strokeStyle='#a7ff55';g.lineWidth=2;g.setLineDash([4,4]);g.beginPath();g.arc(x,y,36,0,TAU);g.stroke();g.setLineDash([]);
  } else {
    const s=C-4,tx=x-s/2,ty=y-s/2;
    if(c.state==='countdown'||c.state==='slash'){
      // A visible green approach marker on the cat's rear side.
      const px=c.x-c.flip*66,py=c.y;
      g.fillStyle='rgba(109,240,165,.13)';g.strokeStyle='#81e9ae';g.lineWidth=2;g.setLineDash([4,4]);g.beginPath();g.arc(px,py,31,0,TAU);g.fill();g.stroke();g.setLineDash([]);
      g.beginPath();g.moveTo(px-c.flip*12,py);g.lineTo(px+c.flip*12,py);g.lineTo(px+c.flip*5,py-6);g.moveTo(px+c.flip*12,py);g.lineTo(px+c.flip*5,py+6);g.stroke();
      g.font='bold 10px system-ui,sans-serif';g.textAlign='center';g.fillStyle='#a4ffbd';g.fillText('SNEAK HERE',px,py+44);
    }
    if(c.state==='fade') {
      body(tx,ty,s,0);g.fillStyle='#262b34';g.fill();
      g.globalAlpha=Math.max(0,1-c.t/1.65);face(c.z,tx,ty,s,0);g.globalAlpha=1;
    }
    g.strokeStyle='#ff715d';g.lineWidth=2;g.beginPath();g.roundRect(tx-2,ty-2,s+4,s+4,6);g.stroke();
    if(c.state==='slash'||c.state==='fade') {
      const amount=c.state==='fade'?3:Math.min(3,1+Math.floor(c.t/.24));
      g.globalAlpha=c.state==='fade'?Math.max(0,1-c.t/1.65):1;g.lineCap='round';
      for(let i=0;i<amount;i++) {
        const offset=(i-1)*9;g.beginPath();g.moveTo(x-12+offset,y-16);g.lineTo(x+9+offset,y+16);g.strokeStyle='#10131a';g.lineWidth=6;g.stroke();g.strokeStyle='#ffe2d9';g.lineWidth=2;g.stroke();
      }
    }
  }
  g.restore();
}
function drawCatEvent(t) {
  if(!catEvent)return;
  if(catEvent.type===5){const m=catEvent;chaseCat(m.x,m.y,m.dir,m.t,false,"Muddy paws!");return;}
  const c=catEvent,playing=c.state==='play',scared=c.state==='startled';
  if(c.state==='beamChase'){chaseCat(c.x,c.y,c.flip,c.t,false,beamChaseLabel(c),c.beamRoute.elapsed>=1.25);return;}
  if(c.state==='flee'&&c.beamRoute){chaseCat(c.x,c.y,c.flip,c.t,false,'');return;}
  g.save();g.translate(c.x,c.y);
  if(playing||c.state==='robotSwat'){
    // Roll smoothly onto the back, then roll upright for the final swat.
    const angle=playing?Math.PI*ease(Math.min(1,c.t/.28))+.13*Math.sin(c.t*7):Math.PI*(1-ease(Math.min(1,c.t/.18)));
    g.translate(0,-25);g.rotate(angle);g.translate(0,25);
  }
  g.scale(.48,.48);g.translate(0,-572);
  drawChad({x:0,h:c.h/.48,rot:c.state==='jump'?-.12*Math.cos(c.t/.85*Math.PI):scared?-.18:0,stretch:c.state==='jump'||scared?1:0,swat:c.swat,flip:c.flip,phase:c.state==='flee'?c.t*40:0,mood:c.state==='flee'?1:2,wide:scared},t);g.restore();
  if(playing){const pos=toyPosition(c);g.save();g.translate(pos.x,pos.y);g.rotate(c.t*9);drawBot({...c.bot,x:0,y:0});g.restore();}
  if(c.state==='robotSwat'){g.save();g.translate(c.ghost.x,c.ghost.y);g.rotate(c.t*18);drawBot({...c.ghost,x:0,y:0});g.restore();}
  if(c.type===3 && c.state!=='flee') drawCatVial(c,t);
  if(c.state==='flee')return;
  const count=c.state==='countdown',label=scared?'MEOW!':playing?'Playing… '+Math.max(1,Math.ceil(CAT_PLAY_TIME-c.t)):c.state==='robotSwat'?'SWAT!':count?'Behind the cat! '+Math.max(1,Math.ceil(CAT_RESCUE_TIME-c.t)):c.type===1?'Chase the cat!':c.type===3?(c.state==='pour'?'Goo spill!':'Uh oh…'):c.state==='fade'?'Element lost!':c.state==='slash'?'SCRATCH!':c.type===4?'Robot in danger!':'Watch out!';
  g.save();g.font='700 12px system-ui,sans-serif';g.textAlign='center';g.textBaseline='middle';
  const w=Math.max(92,g.measureText(label).width+18),x=clamp(c.x,w/2+3,W-w/2-3),y=Math.max(-26,c.y-c.h-75),h=23;
  g.fillStyle='#191d25';g.beginPath();g.roundRect(x-w/2,y-h/2,w,h,6);g.fill();g.fillStyle=count?'#ff9a87':scared?'#a6ffbd':'#ffd36b';g.fillText(label,x,y);g.restore();
}
for(const type of CAT_TYPES) $('catTest'+type).onclick=()=>{
  if(!canUseCheats())return;
  closeModal($("cheatsMenu"));
  if(catEvent) {msg='Finish the current cat encounter first.';msgT=3;return;}
  if(!startCatAttack(type)) {msg=type===1?'Cat attack 1 needs an untouched element slot.':type===2?'Cat attack 2 needs a restored element. Deliver one first!':type===3?'Cat attack 3 needs an unfinished slot without goo.':type===4?'Cat attack 4 needs a robot carrying cargo. Buy and dispatch one first!':'Finish the current encounter first.';msgT=5;}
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
  if(!finalWashReady()){msg='Final cleanup in progress!';msgT=3;return;}
  Object.keys(K).forEach(k=>K[k]=0);drawCreditsScene();creditsDialog.showModal();S.autoCreditsShown=true;save();
};
$('creditsClose').onclick=$('creditsDone').onclick=()=>{if(!escapingCredits)creditsDialog.close();};
creditsDialog.addEventListener('cancel',e=>{if(escapingCredits)e.preventDefault();});
function replayFreight() {
  clearCatEvent();resetBeam();defenseCharge=1;resetCleanupVehicle();rangePreview=depotReloadDelay=0;S={m:0,cap:0,spd:0,nb:0,range:0,done:[],rem:WT.slice(),catPending:0,catRestoreCount:0,catBag:[],catLast:0};MAIN=S;Q=null;
  B.length=0;win=null;FACT=null;moved=false;msg='';msgT=0;shake=0;Object.assign(T,{x:130,y:545,a:0,v:0});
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
