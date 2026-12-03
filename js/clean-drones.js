/* Separate autonomous cleanup fleet. Saved count, session-only positions. */
const CLEAN_DRONE_PRICES=[90,140,220,330], CLEAN_DRONE_SPEED=130, CLEAN_DRONE_HOME={x:382,y:565};
const cleaningDrones=[];
const cleaningCount=()=>Math.max(0,Math.min(CLEAN_DRONE_PRICES.length,Math.floor(Number(S.cleanDrones)||0)));
const cleaningEnabled=()=>S.cleanAuto!==false;
function syncCleaningDrones(){while(cleaningDrones.length>cleaningCount())cleaningDrones.pop();while(cleaningDrones.length<cleaningCount()){const i=cleaningDrones.length;cleaningDrones.push({x:CLEAN_DRONE_HOME.x-i*24,y:CLEAN_DRONE_HOME.y,a:0,target:null});}}
function updateCleaningUI(){const n=cleaningCount(),btn=$('cleanDroneBuy'),power=$('cleanDronePower');btn.hidden=!!Q;power.hidden=!!Q||!n;btn.disabled=!!Q||n===4||S.m<CLEAN_DRONE_PRICES[n];btn.textContent=n===4?'Cleaning drones max · 4':`Buy cleaning drone (${n}) · $${CLEAN_DRONE_PRICES[n]}`;power.textContent=cleaningEnabled()?'Auto-clean ON':'Auto-clean OFF';power.setAttribute('aria-pressed',String(cleaningEnabled()));power.classList.toggle('on',cleaningEnabled());}
$('cleanDroneBuy').onclick=()=>{const n=cleaningCount();if(Q||INTRO||onboardingOpen()||n>=4||S.m<CLEAN_DRONE_PRICES[n])return;S.m-=CLEAN_DRONE_PRICES[n];S.cleanDrones=n+1;syncCleaningDrones();save();ui();msg='Cleaning drone deployed!';msgT=3;};
$('cleanDronePower').onclick=()=>{if(Q||INTRO||onboardingOpen()||!cleaningCount())return;S.cleanAuto=!cleaningEnabled();save();ui();};
function moveCleaningDrone(d,target,dt){const dx=target.x-d.x,dy=target.y-d.y,len=Math.hypot(dx,dy);if(len<.001)return true;const step=Math.min(len,CLEAN_DRONE_SPEED*dt);d.x+=dx/len*step;d.y+=dy/len*step;d.a=Math.atan2(dy,dx);return len<=step;}
function updateCleaningDrones(dt){syncCleaningDrones();const goo=gooPuddles(),mud=mudPrints(),claimed=new Set();let changed=false;
  cleaningDrones.forEach((d,i)=>{const home={x:CLEAN_DRONE_HOME.x-i*24,y:CLEAN_DRONE_HOME.y};
    if(!cleaningEnabled()){d.target=null;moveCleaningDrone(d,home,dt);return;}
    const targets=[...goo.map(p=>({p,list:goo,...catCenter(p.z),color:'#9fffd5'})),...mud.map(p=>({p,list:mud,x:p.x,y:p.y,color:'#c19362'}))].filter(t=>!claimed.has(t.p));
    let target=targets.find(t=>t.p===d.target);if(!target){targets.sort((a,b)=>Math.hypot(a.x-d.x,a.y-d.y)-Math.hypot(b.x-d.x,b.y-d.y));target=targets[0];}
    if(!target){d.target=null;moveCleaningDrone(d,home,dt);return;}
    d.target=target.p;claimed.add(target.p);if(moveCleaningDrone(d,target,dt)){const ix=target.list.indexOf(target.p);if(ix>=0){target.list.splice(ix,1);changed=true;addWashEffect(target.x,target.y,target.list===goo?GOO_R:15,d.a);}d.target=null;}
  });if(changed)save();
}
function drawCleaningDrone(d,t){g.save();g.translate(d.x,d.y);g.rotate(d.a||0);g.fillStyle='#142834';g.strokeStyle='#91e4ec';g.lineWidth=1.3;g.beginPath();g.roundRect(-10,-8,20,16,4);g.fill();g.stroke();g.fillStyle='#55cbd0';g.fillRect(-5,-5,10,10);for(const side of [-1,1]){g.save();g.translate(6,side*9);g.rotate(t*14*side);g.fillStyle='#e8bc65';g.beginPath();g.arc(0,0,5,0,TAU);g.fill();g.strokeStyle='#6d5631';for(let i=0;i<4;i++){g.rotate(Math.PI/2);g.beginPath();g.moveTo(0,0);g.lineTo(5,0);g.stroke();}g.restore();}g.restore();}
function drawCleaningDrones(t){cleaningDrones.forEach(d=>drawCleaningDrone(d,t));}
