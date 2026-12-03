/* Stationary fictional arcade defense. Old truck-beam ownership migrates for free. */
const BEAM_PRICE=120, BEAM_CHASE_TIME=4.5, DEFENSE_DURATIONS=[20,35,50,75], DEFENSE_PRICES=[100,200,350], DEFENSE_RECHARGE=15;
const DEFENSE_POS={x:65,y:464};
let beamOn=false, defenseCharge=1, defenseReadout='';
const defenseOwned=()=>S.beam===true;
const defenseLevel=()=>Math.max(0,Math.min(3,Math.floor(Number(S.defenseLevel)||0)));
const defenseDuration=()=>DEFENSE_DURATIONS[defenseLevel()];
function resetBeam(){beamOn=false;defenseReadout='';}
function updateBeamUI(){
  const btn=$('beamUpgrade'), power=$('beamPower'), up=$('beamDuration'), owned=defenseOwned(), lv=defenseLevel();
  btn.hidden=!!Q||owned; btn.disabled=!!Q||S.m<BEAM_PRICE;btn.textContent=`Buy laser defense · $${BEAM_PRICE}`;
  power.hidden=up.hidden=$('beamHint').hidden=!!Q||!owned;
  power.disabled=!!Q||(!beamOn&&defenseCharge<.999);power.textContent=beamOn?'Defense ON · B':'Defense OFF · B';power.classList.toggle('beam-active',beamOn&&!Q);power.setAttribute('aria-pressed',String(beamOn));
  up.disabled=!!Q||lv===3||S.m<DEFENSE_PRICES[lv];up.textContent=lv===3?'Defense uptime max · 75s':`Uptime ${defenseDuration()} → ${DEFENSE_DURATIONS[lv+1]}s · $${DEFENSE_PRICES[lv]}`;
  const txt=beamOn?`Guarding · ${Math.ceil(defenseCharge*defenseDuration())}s left` : defenseCharge<.999?`Recharging · ${Math.ceil((1-defenseCharge)*DEFENSE_RECHARGE)}s` : 'Ready · B to activate';
  if(txt!==defenseReadout){$('beamHint').textContent=txt;defenseReadout=txt;}
  updateCleaningUI();
}
function toggleBeam(){
  if(Q||INTRO||onboardingOpen())return;
  if(!defenseOwned()){msg='Buy the depot laser defense first.';msgT=3;return;}
  if(!beamOn&&defenseCharge<.999){msg='Defense is recharging.';msgT=3;return;}
  beamOn=!beamOn;updateBeamUI();msg=beamOn?'Depot defense online! Automatic robot protection.':'Depot defense offline; recharging.';msgT=3;
}
$('beamUpgrade').onclick=()=>{if(Q||INTRO||onboardingOpen()||defenseOwned()||S.m<BEAM_PRICE)return;S.m-=BEAM_PRICE;S.beam=true;S.defenseLevel=0;defenseCharge=1;save();ui();msg='Depot defense installed! Press B to power on.';msgT=4;};
$('beamPower').onclick=toggleBeam;
$('beamDuration').onclick=()=>{let lv=defenseLevel();if(Q||INTRO||onboardingOpen()||!defenseOwned()||lv===3||S.m<DEFENSE_PRICES[lv])return;S.m-=DEFENSE_PRICES[lv];S.defenseLevel=lv+1;save();ui();};
function updateDefense(dt){
  if(!defenseOwned())return;
  if(beamOn){defenseCharge=Math.max(0,defenseCharge-dt/defenseDuration());if(defenseCharge<=1e-8){defenseCharge=0;beamOn=false;msg='Defense depleted. Recharging.';msgT=3;}}
  else defenseCharge=Math.min(1,defenseCharge+dt/DEFENSE_RECHARGE);
  const readout=beamOn?`Guarding · ${Math.ceil(defenseCharge*defenseDuration())}s left` : defenseCharge<.999?`Recharging · ${Math.ceil((1-defenseCharge)*DEFENSE_RECHARGE)}s` : 'Ready · B to activate';
  if(readout!==defenseReadout)updateBeamUI();
}
// Choose a route in board coordinates. Keep every dot inside the board, even near edges.
function defenseLure(cat,w=W,h=H){
  const bound=(x,y)=>({x:clamp(x,28,w-28),y:clamp(y,54,h-32)});
  const origin={x:cat.x,y:cat.y-12};
  const options=[];
  for(let i=0;i<16;i++){
    const a=i*TAU/16, target=bound(origin.x+Math.cos(a)*340,origin.y+Math.sin(a)*230);
    if(Math.hypot(target.x-origin.x,target.y-origin.y)>175)options.push(target);
  }
  const end=options.length?options[Math.floor(Math.random()*options.length)]:bound(w/2,h/2);
  const dx=end.x-origin.x,dy=end.y-origin.y,d=Math.hypot(dx,dy)||1,ux=dx/d,uy=dy/d;
  const near=bound(origin.x+ux*38,origin.y+uy*38);
  const start=bound(origin.x+ux*95,origin.y+uy*95);
  const bend=(Math.random()<.5?-1:1)*(35+Math.random()*35);
  const mid=bound(origin.x+dx*.57-uy*bend,origin.y+dy*.57+ux*bend);
  cat.beamRoute={start,near,mid,end,elapsed:0};cat.beamTarget={...start};
  return cat.beamTarget;
}
function followBeam(cat,aim,dt,w,h){
  if(!cat.beamRoute)defenseLure(cat,w,h);
  const r=cat.beamRoute;r.elapsed=Math.min(BEAM_CHASE_TIME,r.elapsed+dt);
  const t=r.elapsed, mix=(a,b,u)=>({x:a.x+(b.x-a.x)*ease(clamp(u,0,1)),y:a.y+(b.y-a.y)*ease(clamp(u,0,1))});
  // Spot the dot, let it beckon closer, then chase a curved two-leg route.
  const target=t<.65?r.start:t<1.25?mix(r.start,r.near,(t-.65)/.6):t<2.85?mix(r.near,r.mid,(t-1.25)/1.6):mix(r.mid,r.end,(t-2.85)/1.65);
  cat.beamTarget={...target};
  const dx=target.x-cat.x,dy=target.y+12-cat.y,d=Math.hypot(dx,dy);
  if(Math.abs(dx)>2)cat.flip=dx>0?1:-1;
  if(t<1.25)return; // first look and crouch, then pounce after the dot
  const step=Math.min(d,225*dt);
  if(d>8){cat.x=clamp(cat.x+dx/d*step,24,w-24);cat.y=clamp(cat.y+dy/d*step,55,h-16);}
}
function beamChaseLabel(cat){return (cat.beamRoute?.elapsed||0)<1.25?'Ooh, a dot!':'Laser!';}
function beamEscapeDirection(cat,w=W){const dx=cat.beamRoute?cat.beamRoute.end.x-cat.beamRoute.start.x:0;return Math.abs(dx)>24?Math.sign(dx):cat.x<w/2?-1:1;}

function drawDefenseUnit(pos,on,charge,aim,t){
  const {x,y}=pos;g.save();g.translate(x,y);
  if(on){g.strokeStyle='#60edc4'+(Math.floor(100+50*Math.sin(t*5)).toString(16).padStart(2,'0'));g.lineWidth=1.5;g.beginPath();g.arc(0,0,23+3*Math.sin(t*4),0,TAU);g.stroke();}
  g.fillStyle='#1b2935';g.strokeStyle=on?'#67e9bf':'#657487';g.lineWidth=1.5;g.beginPath();g.roundRect(-20,-13,40,26,5);g.fill();g.stroke();
  g.fillStyle='#52687c';g.fillRect(-15,-9,30,18);g.fillStyle='#111820';g.fillRect(-12,8,24,4);g.fillStyle=on?'#71f0be':'#9caabd';g.fillRect(-12,8,24*charge,4);
  g.save();g.rotate(aim?Math.atan2(aim.y-y,aim.x-x):on?t*1.5:-Math.PI/2);g.fillStyle='#afbecf';g.beginPath();g.roundRect(-7,-5,22,10,3);g.fill();g.fillStyle=on||aim?'#ff587a':'#596676';g.fillRect(11,-4,5,8);g.restore();g.restore();
  if(aim){g.save();g.strokeStyle='#ff526db0';g.lineWidth=1.5;g.beginPath();g.moveTo(x,y);g.lineTo(aim.x,aim.y);g.stroke();g.fillStyle='#ff526d55';g.beginPath();g.arc(aim.x,aim.y,10+2*Math.sin(t*9),0,TAU);g.fill();g.strokeStyle='#ff6c89aa';g.lineWidth=1;g.beginPath();g.arc(aim.x,aim.y,13+3*Math.sin(t*7),0,TAU);g.stroke();g.fillStyle='#ffebf0';g.beginPath();g.arc(aim.x,aim.y,3,0,TAU);g.fill();g.restore();}
}
function drawDefense(t){if(defenseOwned())drawDefenseUnit(DEFENSE_POS,beamOn,defenseCharge,catEvent?.state==='beamChase'?catEvent.beamTarget:null,t);}
