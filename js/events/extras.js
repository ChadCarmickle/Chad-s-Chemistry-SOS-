/* Optional session-only cheats and a purely cosmetic cat chase. */
let cheatsEnabled = false;
const cheatWarningDialog = $('cheatsWarning'), cheatMenuDialog = $('cheatsMenu');
function canUseCheats(){ return cheatsEnabled && !Q && !INTRO; }
function setCheatsEnabled(enabled){
  cheatsEnabled=enabled;
  $('cheatsState').textContent=enabled?'Enabled':'Locked';
  $('cheatsOpen').classList.toggle('enabled',enabled);
}
$('cheatsOpen').onclick=()=>{if(Q||INTRO)return; openModal(cheatsEnabled?cheatMenuDialog:cheatWarningDialog);};
$('cheatsCancel').onclick=()=>closeModal(cheatWarningDialog);
$('cheatsConfirm').onclick=()=>{if(Q||INTRO)return;setCheatsEnabled(true);closeModal(cheatWarningDialog);openModal(cheatMenuDialog);};
$('cheatsClose').onclick=()=>closeModal(cheatMenuDialog);
$('cheatsDisable').onclick=()=>{setCheatsEnabled(false);closeModal(cheatMenuDialog);};
for(const d of [cheatWarningDialog,cheatMenuDialog]) d.addEventListener('cancel',e=>{e.preventDefault();closeModal(d);});

// Two linked, decorative scenes. They never use real robot or cargo state.
const CHASE_TIME = 5.2, CHASE_GAP = .65, CHASE_TOTAL = CHASE_TIME*2+CHASE_GAP;
let tricksterChase=null, chaseWait=12+Math.random()*10, nextMouse=false;
function resetTricksterChase(){tricksterChase=null;chaseWait=12+Math.random()*10;nextMouse=false;nightCatWait=8;resetWeatherScenes(weatherMode,false);}
function startTricksterChase(){
  if(Q||INTRO||catEvent||tricksterChase||nDone===118)return false;
  tricksterChase={kind:"robots",t:0,dir:Math.random()<.5?1:-1,z:rnd([1,2,6,8,10,18]),y:378};
  return true;
}
function updateTricksterChase(dt){
  tickWeatherScenes(dt);
  tickNightCat(dt);
  if(catEvent||nDone===118){if(tricksterChase)chaseWait=22+Math.random()*18;tricksterChase=null;return;}
  if(tricksterChase){
    tricksterChase.t+=dt;
    if(tricksterChase.t>=((tricksterChase.kind==="weather"||tricksterChase.kind==="nightCat")?tricksterChase.duration:tricksterChase.kind==="mouse"?MOUSE_TOTAL:CHASE_TOTAL)){if(tricksterChase.kind==="weather")finishWeatherScene(tricksterChase);else if(tricksterChase.kind==="nightCat")finishNightCat();else nextMouse=tricksterChase.kind!=="mouse";tricksterChase=null;chaseWait=22+Math.random()*18;}
  }else if(tryNightCat()||tryWeatherScene())return;else if((chaseWait-=dt)<=0){if(!(nextMouse&&startMouseChase())&&!startTricksterChase())chaseWait=5;}
}
function chaseCat(x,y,dir,elapsed,scared,label,running=true,costume=null){
  // Coordinates are anchored to the cat's feet, with the full gait moving all four legs.
  const stride=running?elapsed*TAU*3.6:0, bounce=2.5*(1-Math.cos(stride*2));
  g.save();g.translate(x,y);g.scale(.34,.34);g.translate(0,-572);
  drawChad({x:0,h:bounce/.34,rot:.04*Math.sin(stride),stretch:0,swat:0,flip:dir,phase:running?stride+.001:0,mood:scared?1:2,wide:scared,gallop:running,costume},elapsed);
  g.restore();
  if(label!==''&&x>35&&x<W-35){g.save();g.textAlign='center';g.textBaseline='middle';g.font='italic 700 11px system-ui,sans-serif';g.lineWidth=3;g.strokeStyle='#12151b';g.fillStyle=scared?'#e5f7ff':'#f4dc9b';const text=label??(scared?'MEOW!':'Mrrp!');g.strokeText(text,x,Math.max(-28,y-48));g.fillText(text,x,Math.max(-28,y-48));g.restore();}
}
function chaseAtom(x,y,elapsed,z=0,sprayBottle=false,dir=1){
  const bob=y+2.6*Math.sin(elapsed*TAU*2.2+x*.02);
  drawBot({x,y:bob,z,l:z?1:0});
  if(!sprayBottle)return;
  g.save();g.translate(x,bob);
  const swing=2*Math.sin(elapsed*TAU*1.7);
  g.strokeStyle='#c7d3df';g.lineWidth=1.15;g.beginPath();g.moveTo(0,7);g.quadraticCurveTo(swing-3,12,swing,15);g.lineTo(swing+2,12);g.stroke();
  g.translate(swing,21);g.scale(dir,1);drawSprayBottle();
  g.restore();
}
function drawTricksterChase(t){
  const c=tricksterChase;if(!c||catEvent||INTRO||Q)return;
  if(c.kind==="nightCat"){drawNightCat(c);return;}
  if(c.kind==="weather"){drawWeatherScene(c);return;}
  if(c.kind==="mouse"){drawMouseChase(c);return;}
  const second=c.t>=CHASE_TIME+CHASE_GAP;
  if(c.t>=CHASE_TIME&&!second)return; // give the entire first cast time to clear the board
  const elapsed=second?c.t-CHASE_TIME-CHASE_GAP:c.t;
  const dir=second?-c.dir:c.dir, p=Math.min(1,elapsed/CHASE_TIME);
  // All actors travel with a consistent speed and remain spaced, including off-screen entry/exit.
  const lead=-70+(W+330)*p, x=dir===1?lead:W-lead, y=c.y;
  if(!second){
    chaseAtom(x,y-27,elapsed,c.z);
    chaseCat(x-dir*90,y,dir,elapsed,false);
  }else{
    chaseCat(x,y,dir,elapsed,true);
    chaseAtom(x-dir*61,y-28,elapsed,0,false,dir);
    chaseAtom(x-dir*108,y-22,elapsed+.2,0,false,dir);
    chaseAtom(x-dir*155,y-35,elapsed+.4,0,true,dir);
  }
}
$('chaseTest').onclick=()=>{
  if(!canUseCheats())return;closeModal(cheatMenuDialog);
  if(!startTricksterChase()){msg='Finish the current cat encounter first.';msgT=3;}
};

// Cosmetic mouse encounter: the mouse passes the tile, the cat bonks and hops away.
const MOUSE_TOTAL=5.4;
function startMouseChase(){
  if(Q||INTRO||catEvent||tricksterChase||nDone===118)return false;
  const targets=ORD.filter(z=>S.done[z]&&!AN.some(a=>a.z===z));
  if(!targets.length)return false;
  const z=rnd(targets), a=catCenter(z), dir=a.x>=W/2?1:-1;
  tricksterChase={kind:'mouse',t:0,z,dir,x:a.x,y:a.y};return true;
}
function drawMouse(x,y,dir,t){
  g.save();g.translate(x,y);g.scale(dir,1);g.translate(0,-Math.abs(Math.sin(t*21))*2);
  g.lineCap='round';g.strokeStyle='#c59196';g.lineWidth=1.8;g.beginPath();g.moveTo(-8,0);g.quadraticCurveTo(-19,-9,-24,2+Math.sin(t*15)*2);g.stroke();
  g.fillStyle='#aeb4be';g.strokeStyle='#626b77';g.lineWidth=1;g.beginPath();g.ellipse(-2,-2,10,6,0,0,TAU);g.fill();g.stroke();
  g.beginPath();g.ellipse(7,-3,5,4,0,0,TAU);g.fill();g.stroke();g.beginPath();g.arc(4,-8,3.5,0,TAU);g.fill();g.stroke();
  g.fillStyle='#edb1b7';g.beginPath();g.arc(4,-8,2,0,TAU);g.fill();g.beginPath();g.arc(12,-3,1.5,0,TAU);g.fill();g.fillStyle='#1b2028';g.beginPath();g.arc(8,-4,1.3,0,TAU);g.fill();g.restore();
}
function drawMouseChase(c){
  const {x,y,dir,t}=c, edge=x-dir*(C/2+13), start=dir===1?-65:W+65, ground=y+14;
  const approach=2.15, daze=1.05, angry=.75, exit=approach+daze+angry;
  const runX=start+(edge-start)*Math.min(1,t/approach);
  // Mouse stays in front of the cat and exits beyond the element.
  const mouseX=t<approach?runX+dir*58:edge+dir*(58+(W+100)*Math.min(1,(t-approach)/1.2));
  if(t<approach+1.2)drawMouse(mouseX,ground-3,dir,t);
  if(t<approach){chaseCat(runX,ground,dir,t,false,'Squeak!');return;}
  const after=t-approach;
  if(t<exit){
    const bounce=after<.23?Math.sin(after/.23*Math.PI)*10:0;
    g.save();g.translate(edge-dir*bounce,ground);g.scale(.34,.34);g.translate(0,-572);
    drawChad({x:0,h:0,rot:after<daze?-.13*Math.sin(after*12):.08*Math.sin(after*8),stretch:0,swat:0,flip:dir,phase:0,mood:after<daze?1:2,wide:after<daze},t);g.restore();
    g.save();g.textAlign='center';g.font='bold 14px system-ui';g.fillStyle=after<daze?'#ffe196':'#ff9876';g.strokeStyle='#12151b';g.lineWidth=3;
    const label=after<.45?'BONK!':after<daze?'✦  ?  ✦':'HISS!';const labelX=clamp(edge,35,W-35),labelY=Math.max(-26,ground-47);g.strokeText(label,labelX,labelY);g.fillText(label,labelX,labelY);
    if(after<.45){g.strokeStyle='#fff3b5';g.lineWidth=2;for(let i=0;i<5;i++){const a=-Math.PI/2+(i-2)*.55;g.beginPath();g.moveTo(x-dir*22+Math.cos(a)*8,y+Math.sin(a)*8);g.lineTo(x-dir*22+Math.cos(a)*19,y+Math.sin(a)*19);g.stroke();}}
    g.restore();return;
  }
  const u=Math.min(1,(t-exit)/(MOUSE_TOTAL-exit));
  const out=dir===1?-85:W+85, cx=edge+(out-edge)*ease(u), jump=Math.sin(Math.PI*u)*63;
  chaseCat(cx,ground-jump,-dir,t,true,'Hmph!');
}
$('mouseTest').onclick=()=>{
  if(!canUseCheats())return;closeModal(cheatMenuDialog);
  if(!startMouseChase()){msg='Mouse chase needs a restored element and no active encounter.';msgT=4;}
};
