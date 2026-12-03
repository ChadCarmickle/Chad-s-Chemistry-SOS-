/* Seasonal progression, night lighting, optional hard hat, and completion ceremony. */
const SEASON_THRESHOLDS=[{n:25,mode:'rain'},{n:60,mode:'fall'},{n:113,mode:'blossom'}];
const DAY_SECONDS=105,DUSK_SECONDS=15,NIGHT_SECONDS=45,DAWN_SECONDS=15,CYCLE_SECONDS=180,CREDITS_DELAY=7;
let timeMode='auto'; // session-only lighting preference
let seasonOwner=null,dayClock=0,headlights=false,creditElapsed=0,pumpkins=[],lastSeasonUI='', nightHintLeft=0;
const nightLayer=document.createElement('canvas');nightLayer.width=W;nightLayer.height=H+BOARD_HEADROOM;
const nightCtx=nightLayer.getContext('2d');
function nightAmount(clock=dayClock){const t=((clock%CYCLE_SECONDS)+CYCLE_SECONDS)%CYCLE_SECONDS;return t<DAY_SECONDS?0:t<DAY_SECONDS+DUSK_SECONDS?(t-DAY_SECONDS)/DUSK_SECONDS:t<DAY_SECONDS+DUSK_SECONDS+NIGHT_SECONDS?1:1-(t-DAY_SECONDS-DUSK_SECONDS-NIGHT_SECONDS)/DAWN_SECONDS;}
function timeLabel(){const t=dayClock%CYCLE_SECONDS;return t<DAY_SECONDS?'Day':t<DAY_SECONDS+DUSK_SECONDS?'Dusk':t<DAY_SECONDS+DUSK_SECONDS+NIGHT_SECONDS?'Night':'Dawn';}
function updateSeasonUI(){const hat=$('hardHat'),light=$('headlightsToggle'),status=$('dayNightStatus');const visible=!Q&&!INTRO;
  const state=[visible,!!S.hazardUnlocked,!!S.hardHat,headlights,timeLabel(),timeMode].join('|');if(state===lastSeasonUI)return;lastSeasonUI=state;
  hat.hidden=!visible||!S.hazardUnlocked;hat.textContent=`Hard hat: ${S.hardHat?'ON':'OFF'}`;hat.setAttribute('aria-pressed',String(!!S.hardHat));hat.classList.toggle('on',!!S.hardHat);
  light.disabled=!visible;light.textContent=`${headlights?'💡':'☾'} Flashlight ${headlights?'ON':'OFF'} · F`;light.setAttribute('aria-pressed',String(headlights));light.classList.toggle('on',headlights);status.textContent=Q?'Quiz · daylight':`${timeLabel()} · ${timeMode==='auto'?'automatic cycle':'fixed lighting'}`;const cycle=$('dayNightToggle');cycle.disabled=!visible;cycle.textContent=`Cycle: ${{auto:'Auto',day:'Day',night:'Night'}[timeMode]}`;cycle.classList.toggle('on',timeMode!=='auto');
}
function setTimeMode(mode){
  if(!['auto','day','night'].includes(mode))return;
  timeMode=mode;
  if(mode==='day'){dayClock=0;nightHintLeft=0;tickNightCat(0);}
  if(mode==='night')dayClock=DAY_SECONDS+DUSK_SECONDS+2;
  updateSeasonUI();
}
$('dayNightToggle').onclick=()=>{if(!progressionReady())return;if(seasonOwner!==S)updateSeasons(0);setTimeMode({auto:'day',day:'night',night:'auto'}[timeMode]);};
function toggleHeadlights(){if(!progressionReady())return;headlights=!headlights;updateSeasonUI();}
$('headlightsToggle').onclick=toggleHeadlights;
$('hardHat').onclick=()=>{if(!progressionReady()||!S.hazardUnlocked)return;S.hardHat=!S.hardHat;save();updateSeasonUI();};
function growPumpkins(){// Decorative only: stable positions until the next fall season.
  pumpkins=[];const laneY=Y0+7.36*C,spots=Array.from({length:14},(_,i)=>X0+25+i*58);
  for(let i=0;i<7&&spots.length;i++){const x=spots.splice(Math.floor(Math.random()*spots.length),1)[0]+(Math.random()-.5)*12;const r=6+Math.random()*3;pumpkins.push({x,y:laneY+(Math.random()-.5)*8,r,age:-i*1.2});}
}
function updateSeasons(dt){if(!progressionReady())return;
  if(seasonOwner!==S){seasonOwner=S;dayClock=timeMode==='night'?DAY_SECONDS+DUSK_SECONDS+2:0;headlights=false;creditElapsed=0;lastSeasonUI='';pumpkins=[];nightHintLeft=0;nightCatWait=8;}
  if(timeMode==='auto')dayClock=(dayClock+dt)%CYCLE_SECONDS;
  if(timeLabel()==='Night'&&!S.firstNightHintSeen){S.firstNightHintSeen=true;nightHintLeft=12;save();}
  nightHintLeft=Math.max(0,nightHintLeft-dt);
  const stage=SEASON_THRESHOLDS.reduce((level,p,i)=>nDone>=p.n?i+1:level,0);
  const prior=Number(S.seasonStage)||0;
  if(stage>prior){S.seasonStage=stage;setWeather(SEASON_THRESHOLDS[stage-1].mode);msg=stage===1?'Summer rain has arrived!':stage===2?'Autumn has arrived!':'The final elements! Cherry blossoms are here.';msgT=5;save();}
  // Keep V13 seasonStage numbering intact; winter has its own saved milestone.
  if(nDone>=90&&nDone<113&&prior<3&&!S.winterSeasonSeen){S.winterSeasonSeen=true;setWeather('snow');msg='Winter has arrived! Watch for Christmas lights.';msgT=5;save();}
  if(S.hazardUnlocked&&typeof S.hardHat!=='boolean'){S.hardHat=true;save();}
  if(weatherMode==='fall'){if(!pumpkins.length)growPumpkins();for(const p of pumpkins)p.age=Math.min(4,p.age+dt);}else pumpkins=[];
  if(nDone===118){
    updateFinalWash(dt);
    if(!S.autoCreditsShown&&!catEvent){
      creditElapsed+=dt;
      if(creditElapsed>=CREDITS_DELAY && finalWashReady()){
        $('creditsOpen').click();
        if($('creditsDialog').open){S.autoCreditsShown=true;save();}
      }
    }
  }else {creditElapsed=0;resetFinalWash();}
  updateSeasonUI();
}
function drawHardHat(){// Called inside the rotated truck's existing local coordinate space.
  g.save();g.translate(12,0);g.rotate(Math.PI/2);g.fillStyle='#f7cc3f';g.strokeStyle='#8d641c';g.lineWidth=.8;g.beginPath();g.ellipse(0,0,8,6.3,0,0,TAU);g.fill();g.stroke();g.fillStyle='#ffe782';g.beginPath();g.ellipse(0,-1,5.8,4.7,0,0,TAU);g.fill();g.fillStyle='#d89a22';g.fillRect(-1,-5,2,9);g.fillStyle='#ffdf59';g.beginPath();g.roundRect(-9,3,18,3,1);g.fill();g.stroke();g.restore();
}
function renderNightHint(){
  const el=$('nightHint');
  if(!progressionReady()||seasonOwner!==S||nightHintLeft<=0||timeLabel()!=='Night'){el.hidden=true;return;}
  const r=$('headlightsToggle').getBoundingClientRect();el.hidden=false;
  el.style.left=Math.max(8,Math.min(innerWidth-el.offsetWidth-8,r.left-el.offsetWidth-12))+'px';
  el.style.top=Math.max(8,Math.min(innerHeight-el.offsetHeight-8,r.top+(r.height-el.offsetHeight)/2))+'px';
}
// Erase a directional cone from a darkness layer (used by both Freight and training).
function cutFlashlight(c,x,y,angle,reach=240,halfWidth=108){
  c.save();c.translate(x,y);c.rotate(angle);
  const grad=c.createLinearGradient(0,0,reach,0);
  grad.addColorStop(0,'rgba(0,0,0,1)');grad.addColorStop(.70,'rgba(0,0,0,1)');grad.addColorStop(1,'rgba(0,0,0,0)');
  c.fillStyle=grad;c.beginPath();c.moveTo(0,-8);c.lineTo(reach,-halfWidth);c.quadraticCurveTo(reach+12,0,reach,halfWidth);c.lineTo(0,8);c.closePath();c.fill();c.restore();
}
function drawNight(){if(Q||INTRO)return false;const amount=nightAmount();if(amount<=.005)return false;const c=nightCtx;c.setTransform(1,0,0,1,0,0);c.globalCompositeOperation='source-over';c.clearRect(0,0,W,H+BOARD_HEADROOM);c.fillStyle=`rgba(3,8,20,${amount})`;c.fillRect(0,0,W,H+BOARD_HEADROOM);c.globalCompositeOperation='destination-out';
  function hole(x,y,r,strength){if(![x,y,r,strength].every(Number.isFinite)||r<=0)return;const grad=c.createRadialGradient(x,y+BOARD_HEADROOM,0,x,y+BOARD_HEADROOM,r);grad.addColorStop(0,`rgba(0,0,0,${strength})`);grad.addColorStop(.52,`rgba(0,0,0,${strength*.85})`);grad.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=grad;c.fillRect(x-r,y+BOARD_HEADROOM-r,r*2,r*2);}
  function revealRect(x,y,w,h,r){c.fillStyle='#000';c.beginPath();c.roundRect(x,y+BOARD_HEADROOM,w,h,r);c.fill();}
  cutElementNightLights(c,amount);
  cutUtilityLights(hole,dayClock,revealRect);
  if(headlights)hole(T.x,T.y,33,1);
  if(headlights)cutFlashlight(c,T.x+Math.cos(T.a)*14,T.y+BOARD_HEADROOM+Math.sin(T.a)*14,T.a);
  if(tricksterChase?.kind==='nightCat'&&timeLabel()==='Night'){const p=nightCatPose(tricksterChase);hole(p.x,p.y-19,46,1);cutFlashlight(c,p.lampX,p.lampY+BOARD_HEADROOM,p.angle,130,54);}
  if(weatherMode==='fall')for(const p of pumpkins)if(p.age>0)hole(p.x,p.y,p.r*3,.5);
  // Keep the in-world journal readable, including any vehicle crossing it.
  if (!$('journalOpen').hidden) { const r=journalBoardRect(); c.fillStyle='rgba(0,0,0,.96)'; c.beginPath(); c.roundRect(r.x,r.y+BOARD_HEADROOM,r.w,r.h,7);c.fill(); }
  c.globalCompositeOperation='source-over';g.drawImage(nightLayer,0,-BOARD_HEADROOM,W,H+BOARD_HEADROOM);return true;
}

