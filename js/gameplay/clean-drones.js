/* Separate autonomous cleanup fleet. Saved count, session-only positions. */
const CLEAN_DRONE_PRICES=[90,140,220,330], CLEAN_DRONE_SPEED=130, CLEAN_DRONE_HOME={x:CLEAN_BAY.x+25,y:CLEAN_BAY.y+65};
const droneHome=i=>({x:CLEAN_DRONE_HOME.x+i*30,y:CLEAN_DRONE_HOME.y});
const cleaningDrones=[];
const cleaningCount=()=>Math.max(0,Math.min(CLEAN_DRONE_PRICES.length,Math.floor(Number(S.cleanDrones)||0)));
const cleaningEnabled=()=>true; // Purchased drones always operate, including old saves.
function syncCleaningDrones(){while(cleaningDrones.length>cleaningCount())cleaningDrones.pop();while(cleaningDrones.length<cleaningCount()){const i=cleaningDrones.length;cleaningDrones.push({...droneHome(i),a:0,target:null,parked:true});}}
function updateCleaningUI(){const n=cleaningCount(),btn=$('cleanDroneBuy');btn.hidden=!!Q;btn.disabled=!!Q||!S.cleanerUnlocked||n===4||S.m<CLEAN_DRONE_PRICES[n];btn.textContent=!S.cleanerUnlocked?`🔒 Cleaning drones · ${nDone}/59`:n===4?'Cleaning drones max · 4':`Buy cleaning drone (${n}) · $${CLEAN_DRONE_PRICES[n]}`;}
$('cleanDroneBuy').onclick=()=>{const n=cleaningCount();if(Q||INTRO||onboardingOpen()||!S.cleanerUnlocked||n>=4||S.m<CLEAN_DRONE_PRICES[n])return;S.m-=CLEAN_DRONE_PRICES[n];S.cleanDrones=n+1;syncCleaningDrones();save();ui();msg='Cleaning drone deployed!';msgT=3;};
function moveCleaningDrone(d,target,dt){const dx=target.x-d.x,dy=target.y-d.y,len=Math.hypot(dx,dy);if(len<.001)return true;const step=Math.min(len,CLEAN_DRONE_SPEED*dt);d.x+=dx/len*step;d.y+=dy/len*step;d.a=Math.atan2(dy,dx);return len<=step;}
function parkCleaningDrone(d,home,dt){d.target=null;if(moveCleaningDrone(d,home,dt)){d.x=home.x;d.y=home.y;d.a=0;d.parked=true;}else d.parked=false;}
function updateCleaningDrones(dt){syncCleaningDrones();const goo=gooPuddles(),mud=mudPrints(),claimed=new Set();let changed=false;
  cleaningDrones.forEach((d,i)=>{const home=droneHome(i);
    if(!cleaningEnabled()){parkCleaningDrone(d,home,dt);return;}
    const targets=[...goo.map(p=>({p,list:goo,...catCenter(p.z),color:'#9fffd5'})),...mud.map(p=>({p,list:mud,x:p.x,y:p.y,color:'#c19362'}))].filter(t=>!claimed.has(t.p));
    let target=targets.find(t=>t.p===d.target);if(!target){targets.sort((a,b)=>Math.hypot(a.x-d.x,a.y-d.y)-Math.hypot(b.x-d.x,b.y-d.y));target=targets[0];}
    if(!target){parkCleaningDrone(d,home,dt);return;}
    d.parked=false;d.target=target.p;claimed.add(target.p);if(moveCleaningDrone(d,target,dt)){const ix=target.list.indexOf(target.p);if(ix>=0){target.list.splice(ix,1);changed=true;addWashEffect(target.x,target.y,target.list===goo?GOO_R:15,d.a);}d.target=null;}
  });if(changed)save();
}
function drawCleaningDrone(d,t){g.save();g.translate(d.x,d.y);g.rotate(d.a||0);if(d.parked)g.scale(.75,.75);g.fillStyle='#142834';g.strokeStyle='#91e4ec';g.lineWidth=1.3;g.beginPath();g.roundRect(-10,-8,20,16,4);g.fill();g.stroke();g.fillStyle='#55cbd0';g.fillRect(-5,-5,10,10);for(const side of [-1,1]){g.save();g.translate(6,side*9);g.rotate(d.parked?0:t*14*side);g.fillStyle='#e8bc65';g.beginPath();g.arc(0,0,5,0,TAU);g.fill();g.strokeStyle='#6d5631';for(let i=0;i<4;i++){g.rotate(Math.PI/2);g.beginPath();g.moveTo(0,0);g.lineTo(5,0);g.stroke();}g.restore();}g.restore();}
function drawCleaningDrones(t){cleaningDrones.forEach(d=>drawCleaningDrone(d,t));}
