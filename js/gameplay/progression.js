/* Freight-only progression. Milestones are permanent; practice and quizzes do not write them. */
const HAZARD_PRICE=500, HAZARD_MILESTONE=20, CLEANER_MILESTONE=59;
const hazardTile=z=>(z>=57&&z<=71)||(z>=89&&z<=103);
const mainRestored=()=>S.done.reduce((n,v,z)=>n+(v&&z>=1&&z<=118&&!hazardTile(z)?1:0),0);
let progressHint=null, hintOwner=null;
function progressionReady(){return !Q&&!INTRO&&!onboardingOpen()&&!$('paintDialog').open&&!$('creditsDialog').open&&!$('journalDialog').open&&!$('tut').open;}
function canTakeFreightJob(z){return !Q&&(!hazardTile(z)||S.hazardTransport===true)&&(S.firstDeliveryUnlocked||z===1)&&!weightLocked(z);}
function explainFreightLock(z){msg=!S.firstDeliveryUnlocked&&z!==1?'Restore Hydrogen first!':weightLocked(z)?`${SY[z]} needs ${tripsRequired(z)} trips. Upgrade cargo (1).`:'Hazard transport upgrade required.';msgT=3;}
function drawWeightLock(z,x,y,s){
  g.save();g.beginPath();g.roundRect(x+1,y+1,s-2,s-2,5);g.fillStyle='rgba(150,24,35,.14)';g.fill();g.strokeStyle='#f3606f';g.lineWidth=2;g.stroke();
  g.fillStyle='#ffd1d4';g.font='700 9px system-ui';g.textAlign='center';g.textBaseline='bottom';g.fillText(tripsRequired(z)+' trips',x+s/2,y+s-3);
  g.restore();
}
function updateProgressionUI(){
  const a=$('autoSelect'),h=$('hazardUpgrade'); a.hidden=h.hidden=!!Q;
  if(Q)return;
  let changed=false;
  if(nDone>=1&&!S.firstDeliveryUnlocked){S.firstDeliveryUnlocked=true;changed=true;}
  if((mainRestored()>=HAZARD_MILESTONE||S.hazardTransport)&&!S.hazardUnlocked){S.hazardUnlocked=true;changed=true;}
  if((nDone>=CLEANER_MILESTONE||Number(S.cleanDrones)>0)&&!S.cleanerUnlocked){S.cleanerUnlocked=true;changed=true;}
  if(changed)save();
  a.disabled=!S.firstDeliveryUnlocked;a.textContent=!S.firstDeliveryUnlocked?'🔒 Auto-select · 1 element':`Auto-select: ${S.autoSelect?'ON':'OFF'}`;a.setAttribute('aria-pressed',String(!!S.autoSelect));a.classList.toggle('beam-active',!!S.autoSelect);
  h.disabled=!S.hazardUnlocked||!!S.hazardTransport||S.m<HAZARD_PRICE;
  h.textContent=S.hazardTransport?'✓ Hazard transport installed':!S.hazardUnlocked?`🔒 Hazard transport · ${mainRestored()}/20`:`Hazard transport · $${HAZARD_PRICE}`;
  h.title='Game-only safety upgrade for the two detached bottom rows (lanthanides and actinides).';
}
$('autoSelect').onclick=()=>{if(!progressionReady()||!S.firstDeliveryUnlocked)return;S.autoSelect=!S.autoSelect;save();ui();};
$('hazardUpgrade').onclick=()=>{if(!progressionReady()||!S.hazardUnlocked||S.hazardTransport||S.m<HAZARD_PRICE)return;S.m-=HAZARD_PRICE;S.hazardTransport=true;save();ui();msg='Hazard transport installed! Both bottom rows are open.';msgT=4;};
function updateProgression(dt){
  if(!progressionReady())return;
  if(hintOwner!==S){hintOwner=S;progressHint=null;}
  if(progressHint){progressHint.left-=dt;if(progressHint.left<=0||(progressHint.key==='hazardHintSeen'&&S.hazardTransport))progressHint=null;}
  if(!progressHint){
    let next=null;
    if(S.hazardUnlocked&&!S.hazardTransport&&!S.hazardHintSeen)next={key:'hazardHintSeen',target:'hazardUpgrade',text:'New truck upgrade unlocked!',left:12};
    else if(S.m>10000&&!S.cashHintSeen)next={key:'cashHintSeen',target:'bc',text:'Spend your $ here for upgrades?',left:12};
    if(next){progressHint=next;S[next.key]=true;save();}
  }
  if(S.autoSelect&&S.firstDeliveryUnlocked&&!order&&!load&&!isSweeper()){
    // Leave robot assignments alone; choose the lightest remaining eligible job.
    const z=WORD.find(z=>!S.done[z]&&canTakeFreightJob(z)&&!B.some(b=>b.z===z)&&avail(z)>1e-6);
    if(z)order=z;
  }
}
function renderProgressHint(){const el=$('progressHint');if(!progressionReady()||!progressHint||hintOwner!==S){el.hidden=true;return;}
  const b=$(progressHint.target).getBoundingClientRect();if(b.bottom<0||b.top>innerHeight){el.hidden=true;return;}
  el.hidden=false; if(el.textContent!==progressHint.text)el.textContent=progressHint.text;
  const w=el.offsetWidth, h=el.offsetHeight;el.style.left=Math.max(8,Math.min(innerWidth-w-8,b.right+12))+'px';el.style.top=Math.max(8,Math.min(innerHeight-h-8,b.top+(b.height-h)/2))+'px';
}
function drawHazardLock(x,y,s){g.save();g.fillStyle='#e8b64b';g.font='bold 10px system-ui';g.textAlign='right';g.textBaseline='top';g.fillText('⚠',x+s-3,y+2);g.restore();}
function drawFirstJobGuide(t){if(S.firstDeliveryUnlocked||order||S.done[1])return;const x=X0+C/2,y=Y0-10;g.save();g.textAlign='left';g.textBaseline='middle';g.font='800 15px system-ui';g.fillStyle='#ffd36b';g.fillText('Click this',x+12,y-11);g.strokeStyle='#ffd36b';g.lineWidth=2.4;g.beginPath();g.roundRect(X0+2,Y0+2,C-4,C-4,6);g.stroke();g.strokeStyle='#ffd36b';g.lineWidth=3;g.beginPath();g.moveTo(x,y-20+Math.sin(t*5)*3);g.lineTo(x,y+7);g.lineTo(x-6,y);g.moveTo(x,y+7);g.lineTo(x+6,y);g.stroke();g.restore();}

function hazardLabelRect(){g.save();g.font='700 10px system-ui';const w=Math.ceil(g.measureText('⚠ HAZARD TRANSPORT REQUIRED').width)+12;g.restore();return {x:X0+2*C,y:Y0+8*C-20,w,h:17};}
function drawHazardRowLabel(){if(S.hazardTransport)return;const r=hazardLabelRect();g.save();g.fillStyle='#171b22';g.beginPath();g.roundRect(r.x,r.y,r.w,r.h,4);g.fill();g.font='700 10px system-ui';g.textAlign='left';g.textBaseline='middle';g.fillStyle='#e8b64b';g.fillText('⚠ HAZARD TRANSPORT REQUIRED',r.x+6,r.y+r.h/2);g.restore();}
