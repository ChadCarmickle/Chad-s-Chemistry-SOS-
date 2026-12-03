/* Welcome, hold-to-skip and isolated practice course. No training data enters S or save(). */
const PATCH_VERSION = '2026.12.03.14.7';
const PATCH_NOTES = [
  ['New', 'Restored elements glow at night; unfinished tiles fade out at dusk.'],
  ['New', 'Final cleanup washes all mud and goo before the automatic credits.'],
  ['Fixed', 'Night cat lighting no longer uses invalid coordinates.'],
  ['Changed', 'Cargo-focused center panel, clear zone labels and four corner lights at each work zone.'],
  ['New', 'Auto, Day and Night control under Weather. Cleanup drones park in a horizontal row.'],
  ['New', 'Warm depot lamps, small lane lights, and Day/Night cheat controls.'],
  ['New', 'Christmas lights gently flicker; a robot removes them after three active minutes.'],
  ['New', 'First-night flashlight hint, darker elements, and a nighttime cat with a flashlight.'],
  ['Changed', 'Short tutorial instructions and a new flashlight practice lesson.'],
  ['Fixed', 'New puppy onesie with floppy ears and an open face, replacing the old dog hood.'],
  ['New', 'Autumn bonus: the turkey pulls the cat in a red wagon.'],
  ['Fixed', 'The Element Journal is drawn below the truck and trailers, while remaining clickable.'],
  ['Fixed', 'Seasonal costume artwork now follows the cat’s actual movement, with a redesigned ghost sheet, bat wings and dog hood.'],
  ['Fixed', 'Rain boots, umbrella pickup, chase spacing and seasonal prop alignment refined.'],
  ['Changed', 'Source files are organized by engine, gameplay, artwork, interface and weather.'],
  ['New', 'Autumn harvest tractor, ghost, bat and dog costumes, and a turkey chase followed by a wagon ride.'],
  ['New', 'Winter at 90 restorations: the cat hangs glowing Christmas lights along the open lane.'],
  ['Changed', 'Pumpkins grow only in randomized spots along the open lane, not on element tiles.'],
  ['New', 'Day/night cycle and F headlights. Restore 25 elements for summer rain, 60 for autumn, 90 for winter, and 113 for the cherry blossom finale.'],
  ['New', 'Optional hard hat after the hazard milestone, glowing pumpkins, candy trail and autumn cat scenes.'],
  ['New', 'Credits open automatically after the completion celebration.'],
  ['Changed', 'Cargo trailers now pivot independently at their hitches and follow the truck through turns.'],
  ['New', 'Elements needing more than five truck trips are marked red and locked until cargo capacity improves.'],
  ['New', 'After four Bigger bed upgrades, attach up to three small cargo trailers. Each increases capacity.'],
  ['New', 'Hydrogen first-delivery guide and optional automatic job selection after the first restoration.'],
  ['New', 'Hazard transport upgrade opens the two bottom rows after 20 main-table restorations; cleaning drones unlock at 59.'],
  ['New', 'Milestone arrows for hazard transport and $10,000 cash. First natural mud attack spells CAT.'],
  ['Changed', 'Intro narration punctuation cleaned up.'],
  ['Changed', 'Chad’s Chemistry SOS branding throughout, header Reset and Truck color controls, and viewport-fit desktop layout.'],
  ['Changed', 'Upgrade Workshop now focuses on the three truck upgrades; defense and robot lessons remain separate.'],
  ['New', 'Six weather-specific cat scenes: umbrellas, snowballs, a snowman wagon and cherry blossom antics.'],
  ['Changed', 'Robot revenge now features a spray bottle; cheats moved to the header, cleaning drones always active.'],
  ['Fixed', 'Extra board headroom keeps cat dialogue visible at the top.'],
  ['New', 'Weather: clear skies, gentle snowfall, rain and cherry blossoms.'],
  ['Changed', 'Larger upgrade controls, numbered purchase shortcuts and game modes on the right.'],
  ['Changed', 'Muddy paw attacks trace circles, triangles, zigzags or CAT without crossing the HUD.'],
  ['New', 'Chemistry SOS Academy upgrade demonstrations and an in-board practice shop.'],
  ['Changed', 'Depot defense now catches the cat’s attention, then leads it along a randomized 4.5-second laser chase.'],
  ['New', 'Street sweepers and cleaning drones leave water spray, soap bubbles and a sparkling wet surface. Training demonstrates both effects.'],
  ['New', 'Depot laser defense: automatic robot rescue, B power toggle, recharge and three uptime upgrades. Existing beam purchases migrate for free.'],
  ['New', 'Buy autonomous cleaning drones to remove goo and muddy paws.'],
  ['Fixed', 'Chemistry SOS Academy now has Back, Skip, Enter/Space progression, exit confirmation and a neutral window border.'],
  ['New', 'Muddy paws: the fifth cat attack leaves persistent tracks that slow trucks and robots. Sweep them away in the cleanup vehicle.'],
  ['New', 'Mouse chase: a harmless cartoon encounter where the cat bonks into a restored element and loses the mouse.'],
  ['New', 'Upgrade truck delivery range from 32 to 180 px. The glowing ring shows your actual unload area.'],
  ['New', 'Robot revenge: after the cat chases a courier, three atom robots chase it back, one hauling a spray bottle.'],
  ['Fixed', 'The cosmetic cat chase uses a continuous running gait and fully clears the screen before changing direction.'],
  ['New', 'Cheats live in a locked top-bar menu with an explicit confirmation.'],
  ['New', 'A harmless cat-and-atom chase crosses the board occasionally.'],
  ['Changed', 'Grouped Freight controls and randomized, highlighted opening reaction narration.'],
  ['New', 'Cat attacks every five restorations, with five attacks in a saved, non-repeating rotation.'],
  ['New', 'Robot ambush: the cat rolls onto its back, plays with a loaded atom for three seconds, then swats it off the board.'],
  ['Changed', 'Sneak behind the clawing cat to startle it and save the element. Follow the green marker!'],
  ['Changed', 'Atom robots carry element tiles on tiny hooks.'],
  ['New', 'Seven Chemistry SOS Academy lessons, including spill cleanup and street sweeper training.'],
  ['Fixed', 'After selecting helium, drive or press Enter to continue. Maze corners are more forgiving.'],
  ['Changed', 'Tiny atom robots, purple cinematic effects and Enter-to-continue training.'],
  ['New', 'Hold the intro skip button for 1.5 seconds to skip the cinematic.'],
  ['Changed', 'Left-click selects a freight job; right-click dispatches or recalls robots. Shift + right-click adds another robot to a job.'],
  ['New', 'Patch notes appear once per version and can be reopened any time.']
];
const tutDlg = $('tut'), patchDlg = $('patchDialog'), promptDlg = $('trainingPrompt'), trainDlg = $('trainingDialog');
const clearDriveKeys = () => { Object.keys(K).forEach(k => K[k] = 0); };
function onboardingOpen() { return patchDlg.open || promptDlg.open || trainDlg.open || $('trainingExitConfirm').open || $('cheatsWarning').open || $('cheatsMenu').open; }
function openModal(d) { clearDriveKeys(); if (!d.open) d.showModal(); }
function closeModal(d) { clearDriveKeys(); if (d.open) d.close(); }
function openTutorial() { openModal(tutDlg); }
function closeTutorial() { closeModal(tutDlg); }
$('help').onclick = openTutorial;
$('tutOk').onclick = closeTutorial;
$('patchVersion').textContent = 'Update ' + PATCH_VERSION;
for (const [type, description] of PATCH_NOTES) {
  const line = document.createElement('p'), tag = document.createElement('strong');
  tag.textContent = type; line.append(tag, document.createTextNode(' ' + description)); $('patchEntries').append(line);
}
function maybePatchNotes() {
  let seen = false;
  try { seen = localStorage.getItem('pf-patch-version') === PATCH_VERSION; } catch (_) {}
  if (!seen) openModal(patchDlg);
}
function closePatch() { try { localStorage.setItem('pf-patch-version', PATCH_VERSION); } catch (_) {} closeModal(patchDlg); }
$('patchOpen').onclick = () => openModal(patchDlg);
$('patchDone').onclick = closePatch;
patchDlg.addEventListener('cancel', e => { e.preventDefault(); closePatch(); });
function maybeTutorial() { openModal(promptDlg); }
$('trainingNo').onclick = () => closeModal(promptDlg);
promptDlg.addEventListener('cancel', e => { e.preventDefault(); closeModal(promptDlg); });
$('trainingYes').onclick = () => { closeModal(promptDlg); startTraining(); };
$('trainingOpen').onclick = () => startTraining();

// Hold is cancelled on release, pointer exit, blur, or hidden tab. Keyboard: Space or Enter while focused.
const skipBtn = $('introSkip'), HOLD_MS = 1500;
let holdStarted = null, holdFrame = 0, holdPointer = null;
function resetIntroHold() {
  cancelAnimationFrame(holdFrame); holdFrame = 0; holdStarted = null;
  if (holdPointer !== null && skipBtn.hasPointerCapture(holdPointer)) skipBtn.releasePointerCapture(holdPointer);
  holdPointer = null; $('introSkipFill').style.width = '0%'; $('introSkipLabel').textContent = 'Hold to skip · 1.5s';
}
function beginHold() {
  if (!INTRO || onboardingOpen() || holdStarted !== null) return;
  holdStarted = performance.now();
  function tick(now) {
    if (holdStarted === null || !INTRO || document.hidden) { resetIntroHold(); return; }
    const fraction = Math.min(1, (now - holdStarted) / HOLD_MS);
    $('introSkipFill').style.width = `${fraction * 100}%`;
    $('introSkipLabel').textContent = `Hold to skip · ${(Math.ceil(15 * (1 - fraction)) / 10).toFixed(1)}s`;
    if (fraction >= 1) { resetIntroHold(); finishIntro(); } else holdFrame = requestAnimationFrame(tick);
  }
  holdFrame = requestAnimationFrame(tick);
}
skipBtn.addEventListener('pointerdown', e => { if (e.button !== 0) return; e.preventDefault(); if (holdStarted !== null) return; holdPointer = e.pointerId; skipBtn.setPointerCapture(e.pointerId); beginHold(); });
skipBtn.addEventListener('pointermove', e => { if (holdPointer !== e.pointerId) return; const b = skipBtn.getBoundingClientRect(); if (e.clientX < b.left || e.clientX > b.right || e.clientY < b.top || e.clientY > b.bottom) resetIntroHold(); });
for (const evt of ['pointerup','pointercancel','lostpointercapture','blur']) skipBtn.addEventListener(evt, resetIntroHold);
skipBtn.addEventListener('keydown', e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); if (!e.repeat) beginHold(); } });
skipBtn.addEventListener('keyup', e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); resetIntroHold(); } });
window.addEventListener('blur', resetIntroHold);
document.addEventListener('visibilitychange', () => { if (document.hidden) resetIntroHold(); });

const lessons = [
 ['First gear', 'Hold W to drive.'],
 ['Steering course', 'WASD to steer and reverse.'],
 ['Select an element', 'Left-click helium (He).'],
 ['Load and deliver', 'Load at the depot, then deliver to He.'],
 ['Weight and capacity', 'Watch how weight changes the number of trips.'],
 ['Robot crew', 'Buy a robot (6), then right-click H.'],
 ['Spill cleanup', 'Drive over goo, then use E to swap vehicles.'],
 ['Depot laser defense', 'Buy defense (4), then press B.'],
 ['Autonomous cleanup', 'Buy a cleaning drone (7).'],
 ['Upgrade workshop', 'Try upgrades 1, 2 and 3.'],
 ['Night driving', 'Press F for flashlight.']
];
let practiceFlashlight=false;
const practiceNightLayer=document.createElement('canvas');
practiceNightLayer.width=840;practiceNightLayer.height=400;
const practiceNightCtx=practiceNightLayer.getContext('2d');
const yard = $('trainingCanvas'), ctx = yard.getContext('2d'), TW = 840, TH = 400, trainingCap = 5;
const trainingKeys = {}, trainingTruck = {x:0,y:0,a:0,v:0};
const mazeWalls = [[260,0,32,210],[510,190,32,210]];
const practiceTiles = [{z:1,x:590,y:105},{z:2,x:690,y:105},{z:8,x:690,y:205}];
const depotZone = {x:40,y:250,w:190,h:115};
const practiceBay={x:65,y:265,w:175,h:105}, practiceGoo={x:420,y:200};
let practiceCleanerDrone=null, practiceMud=[], practiceDroneGoo=true;
let cleanupStage=0, practiceSlow=0, practiceSweeper=false, spillPresent=true;
let practiceBeamOwned=false, practiceBeamOn=false, practiceCat=null, beamStage=0, beamTimer=0;
let lesson = 0, completed = false, practiceOrder = 0, practiceLoad = 0, delivered = false, practiceBot = null, practiceCash = 60, demoTime = 0, trainingFrame = 0, trainingLast = 0;
const isInside = (x,y,r) => x>=r.x && x<=r.x+r.w && y>=r.y && y<=r.y+r.h;
function clearTrainingKeys() { for(const k in trainingKeys) trainingKeys[k]=0; }
function startTraining() { lesson = 0; openModal(trainDlg); setupLesson(); trainingLast=0; cancelAnimationFrame(trainingFrame); trainingFrame=requestAnimationFrame(trainingLoop); }
function exitTraining() { cancelAnimationFrame(trainingFrame); clearTrainingKeys(); closeModal(trainDlg); }
const exitConfirm=$('trainingExitConfirm');
function requestTrainingExit(){clearTrainingKeys();openModal(exitConfirm);}
function cancelTrainingExit(){closeModal(exitConfirm);clearTrainingKeys();trainDlg.focus({preventScroll:true});}
$('trainingExit').onclick = requestTrainingExit;
$('trainingStay').onclick=cancelTrainingExit;
$('trainingLeave').onclick=()=>{closeModal(exitConfirm);exitTraining();};
exitConfirm.addEventListener('cancel',e=>{e.preventDefault();cancelTrainingExit();});
trainDlg.addEventListener('cancel', e => {e.preventDefault(); requestTrainingExit();});
trainDlg.addEventListener('close', () => { cancelAnimationFrame(trainingFrame); clearTrainingKeys(); });
function setupLesson() {
  practiceFlashlight=false;
  workshopIndex=0;workshopBought=false;workshopTime=0;
  practiceWashEffects.length=0;
  practiceCleanerDrone=null;practiceMud=[{x:560,y:245},{x:610,y:270},{x:655,y:290}];practiceDroneGoo=true;
  practiceBeamOwned=false;practiceBeamOn=false;practiceCat={x:465,y:240,t:0,flip:1,beamTarget:null};beamStage=0;beamTimer=0;
  cleanupStage=0; practiceSlow=0; practiceSweeper=false; spillPresent=true;
  completed=false; practiceOrder=lesson===3?2:0; practiceLoad=0; delivered=false; practiceBot=null; practiceCash=lesson===7?BEAM_PRICE:lesson===8?CLEAN_DRONE_PRICES[0]:60; demoTime=0; clearTrainingKeys();
  Object.assign(trainingTruck, lesson===1 ? {x:100,y:115,a:Math.PI/2,v:0} : lesson===3 ? {x:95,y:200,a:0,v:0} : {x:95,y:200,a:0,v:0});
  $('trainingProgress').textContent = `LESSON ${lesson+1} / ${lessons.length}`;
  $('trainingTitle').textContent = lessons[lesson][0]; $('trainingInstructions').textContent = lessons[lesson][1];
  $('trainingNext').textContent=lesson===lessons.length-1?'Finish (Enter / Space)':'Next (Enter / Space)'; $('trainingNext').disabled=true; $('trainingBack').disabled=lesson===0; $('trainingSkip').textContent=lesson===lessons.length-1?'Skip & exit':'Skip lesson';
  $('trainingBuy').hidden=lesson!==5&&lesson!==7&&lesson!==8; $('trainingBuy').disabled=false; $('trainingBuy').textContent=lesson===7?'Buy practice defense · $120':lesson===8?'Buy practice cleaning drone · $90':'Buy practice robot · $60';
  $('trainingShop').hidden=![5,7,8,9].includes(lesson); $('trainingUpgradeButtons').hidden=lesson!==9; $('trainingCursor').hidden=lesson!==5&&lesson!==9; $('trainingCursor').style.setProperty('--cursor-target','20%'); if(lesson===9)refreshWorkshop(); else if(lesson===5)requestAnimationFrame(()=>{if(lesson!==5||$('trainingCursor').hidden)return;const b=$('trainingBuy').getBoundingClientRect(),r=$('trainingBoard').getBoundingClientRect();$('trainingCursor').style.setProperty('--cursor-target',`${(b.top+b.height/2-r.top)/r.height*100}%`);});
  $('trainingWeight').hidden=lesson!==4; $('trainingWeight').textContent=lesson===4?'Capacity: 5 units per trip · Trips = round up (weight ÷ capacity)':'';
  $('trainingStatus').textContent = ['Reach the green zone.','Reach the exit.','Choose He.','Go to the depot.','He: 1 trip · O: 4 trips','Practice cash: $60','Drive through the spill.','Practice cash: $120','Practice cash: $90','Choose the first upgrade.','Too dark? Turn on your light.'][lesson];
}
function finishLesson(message) { if(completed)return; completed=true; clearTrainingKeys(); $('trainingStatus').textContent=message+' · Enter / Space'; $('trainingNext').disabled=false; }
function advanceTraining(){ if(!completed)return; if(lesson===lessons.length-1)exitTraining(); else {lesson++;setupLesson();} }
$('trainingNext').onclick=advanceTraining;
function skipTrainingLesson(){if(lesson===lessons.length-1){requestTrainingExit();return;}lesson++;setupLesson();}
$('trainingSkip').onclick=skipTrainingLesson;
$('trainingBack').onclick=()=>{if(lesson>0){lesson--;setupLesson();}};
$('trainingReset').onclick=setupLesson;
$('trainingBuy').onclick=()=>{ if(lesson===8&&!practiceCleanerDrone){practiceCash-=CLEAN_DRONE_PRICES[0];practiceCleanerDrone={x:130,y:305,a:0};$('trainingBuy').disabled=true;$('trainingStatus').textContent='Watch the drone clean.';return;} if(lesson===7&&!practiceBeamOwned){practiceBeamOwned=true; practiceCash-=BEAM_PRICE; $('trainingBuy').disabled=true; $('trainingBuy').textContent='Defense installed'; $('trainingStatus').textContent='Press B to power on.';return;} if(lesson!==5||practiceBot)return; practiceCash-=60; practiceBot={x:130,y:305,hx:130,hy:305,z:0,l:0}; $('trainingBuy').disabled=true; $('trainingCursor').hidden=true; $('trainingStatus').textContent='Right-click H.'; };
const movementKeys=['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright'];
function practiceSwap(){
  if(lesson!==6||completed||!isInside(trainingTruck.x,trainingTruck.y,practiceBay))return;
  if(cleanupStage===1){practiceSweeper=true;practiceSlow=0;cleanupStage=2;trainingTruck.v=0;$('trainingStatus').textContent='Drive over the spill.';}
  else if(cleanupStage===3){practiceSweeper=false;trainingTruck.v=0;finishLesson('Cleanup complete!');}
}
window.addEventListener('keydown',e=>{
  if(!trainDlg.open||exitConfirm.open)return;
  const k=e.key.toLowerCase();
  if(/^[1-7]$/.test(k)&&!e.ctrlKey&&!e.altKey&&!e.metaKey&&!e.shiftKey){e.preventDefault();e.stopImmediatePropagation();if(!e.repeat){if(lesson===9)purchaseWorkshop(Number(k)-1);else if((lesson===5&&k==='6')||(lesson===7&&k==='4')||(lesson===8&&k==='7'))$('trainingBuy').click();}return;}
  if(k==='enter'||k===' '){e.preventDefault();e.stopImmediatePropagation();if(!e.repeat){if(completed)advanceTraining();else skipTrainingLesson();}return;}
  if(k==='f'&&lesson===10){e.preventDefault();e.stopImmediatePropagation();if(!e.repeat){practiceFlashlight=!practiceFlashlight;if(practiceFlashlight)finishLesson('Elements revealed!');}return;}
  if(k==='b'&&lesson===7){e.preventDefault();e.stopImmediatePropagation();if(!e.repeat&&practiceBeamOwned&&!completed&&beamStage!==4){practiceBeamOn=!practiceBeamOn;if(practiceBeamOn&&beamStage===0){beamStage=1;beamTimer=0;} $('trainingStatus').textContent=practiceBeamOn?'Defense ON · Watch the cat.':'Defense OFF · Press B.';}return;}
  if(k==='e'&&lesson===6){e.preventDefault();if(!e.repeat)practiceSwap();return;}
  if(movementKeys.includes(k)){
    e.preventDefault();
    // Selecting He is a completed objective, not a dead end: driving starts the next lesson.
    if(lesson===2&&completed)advanceTraining();
    trainingKeys[k]=1;
  }
},true);
window.addEventListener('keyup',e=>{trainingKeys[e.key.toLowerCase()]=0;});
window.addEventListener('blur',clearTrainingKeys);
document.addEventListener('visibilitychange',()=>{if(document.hidden)clearTrainingKeys();});
yard.addEventListener('contextmenu',e=>e.preventDefault());
yard.addEventListener('pointerdown',e=>{
  if(!trainDlg.open||exitConfirm.open||completed)return;
  const r=yard.getBoundingClientRect(),x=(e.clientX-r.left)*TW/r.width,y=(e.clientY-r.top)*TH/r.height;
  if(lesson===6&&e.button===0&&isInside(x,y,practiceBay)){practiceSwap();return;}
  const tile=practiceTiles.find(t=>x>=t.x&&x<=t.x+64&&y>=t.y&&y<=t.y+64);
  if(!tile)return;
  if(lesson===2&&e.button===0&&tile.z===2){practiceOrder=2;finishLesson('Job accepted!');}
  if(lesson===5&&e.button===2&&tile.z===1&&practiceBot&&!practiceBot.z){practiceBot.z=1; practiceBot.l=WT[1]; $('trainingStatus').textContent='Watch the robot deliver.';}
});
function updateTraining(dt) {
  if(exitConfirm.open)return;
  updateWashEffects(dt,practiceWashEffects);
  if(completed)return;
  if(lesson===9){workshopTime+=dt;if(workshopBought&&workshopTime>=3.8){workshopIndex++;workshopBought=false;workshopTime=0;if(workshopIndex===WORKSHOP.length){refreshWorkshop();finishLesson('Upgrades complete!');}else{refreshWorkshop();$('trainingStatus').textContent='Try '+WORKSHOP[workshopIndex][0]+' next.';}}return;}
  if(lesson===8){if(practiceCleanerDrone){const target=practiceDroneGoo?practiceGoo:practiceMud[0];if(target&&moveCleaningDrone(practiceCleanerDrone,target,dt)){addWashEffect(target.x,target.y,practiceDroneGoo?GOO_R:15,practiceCleanerDrone.a,practiceWashEffects);if(practiceDroneGoo)practiceDroneGoo=false;else practiceMud.shift();}if(!practiceDroneGoo&&!practiceMud.length)finishLesson('All hazards cleaned!');}return;}
  if(lesson===7){
    if(beamStage===1){beamTimer+=dt;practiceCat.t+=dt;
      if(practiceBeamOn&&beamTimer>=.35){beamStage=2;beamTimer=0;practiceCat.beamTarget=defenseLure(practiceCat,TW,TH);$('trainingStatus').textContent='Robot saved!';}
      else if(beamTimer>=CAT_PLAY_TIME){beamStage=4;practiceBeamOn=false;$('trainingStatus').textContent='Robot lost. Retry.';}
    }else if(beamStage===2){beamTimer+=dt;followBeam(practiceCat,null,dt,TW,TH);if(beamTimer>=BEAM_CHASE_TIME){beamStage=3;beamTimer=0;practiceCat.flip=beamEscapeDirection(practiceCat,TW);}}
    else if(beamStage===3){beamTimer+=dt;practiceCat.x+=practiceCat.flip*520*dt;if(beamTimer>=1.8)finishLesson('Robot rescued!');}
    return;
  }
  if(lesson===0||lesson===1||lesson===3||lesson===6){
    const collision=lesson===1?(x,y)=>mazeWalls.some(([a,b,w,h])=>Math.hypot(x-Math.max(a,Math.min(a+w,x)),y-Math.max(b,Math.min(b+h,y)))<9 || (x>=a&&x<=a+w&&y>=b&&y<=b+h)):null;
    practiceSlow=Math.max(0,practiceSlow-dt);
    const cleanupFactor=lesson===6?(practiceSweeper?.82:practiceSlow>0?.43:1):1;
    driveVehicle(trainingTruck,trainingKeys,dt,195*SPEED*(1-.45*practiceLoad/trainingCap)*cleanupFactor,TW,TH,collision);
    const {x,y}=trainingTruck;
    if(lesson===0&&x>660&&Math.abs(y-200)<70)finishLesson('Nice driving!');
    if(lesson===1&&x>690&&y<150)finishLesson('Course complete!');
    if(lesson===6&&spillPresent&&Math.hypot(x-practiceGoo.x,y-practiceGoo.y)<=GOO_R+12){
      if(practiceSweeper){spillPresent=false;addWashEffect(practiceGoo.x,practiceGoo.y,GOO_R,trainingTruck.a,practiceWashEffects);cleanupStage=3;$('trainingStatus').textContent='Return to the bay. Press E.';}
      else {practiceSlow=GOO_SLOW_TIME;if(cleanupStage===0){cleanupStage=1;$('trainingStatus').textContent='Truck slowed! Park in the blue bay. Press E.';}}
    }
    if(lesson===3){
      if(!practiceLoad&&isInside(x,y,depotZone)){practiceLoad=WT[2];$('trainingStatus').textContent=`Cargo: ${practiceLoad.toFixed(1)} / 5 u · Loaded! Drive to He.`;}
      if(practiceLoad&&Math.hypot(x-722,y-137)<=DELIVERY_RADII[0]){practiceLoad=0;delivered=true;finishLesson('Delivery complete!');}
    }
  }
  if(lesson===4){demoTime+=dt;if(demoTime>=7.2)finishLesson('Bigger beds mean fewer trips.');}
  if(lesson===5&&practiceBot?.z){const b=practiceBot,dx=622-b.x,dy=137-b.y,d=Math.hypot(dx,dy),step=Math.min(d,80*SPEED*1.2*dt);if(d>0){b.x+=dx/d*step;b.y+=dy/d*step;}if(d<4){b.l=0;b.z=0;delivered=true;finishLesson('Robot delivery complete!');}}
}
function label(text,x,y,size=17,color='#dbe5ed'){ctx.fillStyle=color;ctx.font=`600 ${size}px system-ui`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(text,x,y);}
function zone(x,y,w,h,text,color='#65d2a0'){ctx.fillStyle=color+'22';ctx.fillRect(x,y,w,h);ctx.strokeStyle=color;ctx.lineWidth=2;ctx.setLineDash([7,5]);ctx.strokeRect(x,y,w,h);ctx.setLineDash([]);label(text,x+w/2,y+18,15,color);}
function practiceTile(t){const {z,x,y}=t;ctx.fillStyle=delivered&&z===(lesson===5?1:2)?CL[CAT[z]]:'#39444f';ctx.fillRect(x,y,64,64);ctx.strokeStyle=z===practiceOrder||(lesson===5&&z===1&&practiceBot?.z)?'#ffd36b':'#71808e';ctx.lineWidth=3;ctx.strokeRect(x,y,64,64);label(SY[z],x+32,y+27,24);label(WT[z].toFixed(1)+' u',x+32,y+51,12);}
function drawTraining(){
  ctx.fillStyle='#12151b';ctx.fillRect(0,0,TW,TH);ctx.strokeStyle='#222b34';ctx.lineWidth=1;
  for(let x=0;x<TW;x+=40){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,TH);ctx.stroke();}for(let y=0;y<TH;y+=40){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(TW,y);ctx.stroke();}
  const prev=g;g=ctx;
  try {
    if(lesson===9){drawWorkshop();return;}
    if(lesson===10){
      const vehicle={x:290,y:200,a:0};
      for(let row=0;row<4;row++)for(let col=0;col<6;col++)practiceTile({z:1+row*6+col,x:350+col*73,y:45+row*76});
      const c=practiceNightCtx;c.clearRect(0,0,TW,TH);c.fillStyle='#030814';c.fillRect(0,0,TW,TH);
      if(practiceFlashlight){c.globalCompositeOperation='destination-out';cutFlashlight(c,vehicle.x+14,vehicle.y,0,310,150);c.globalCompositeOperation='source-over';}
      ctx.drawImage(practiceNightLayer,0,0);drawFreightTruck(vehicle,0,0,5);
      label(practiceFlashlight?'F · ON':'F · OFF',vehicle.x,vehicle.y+44,17,'#ffd36b');return;
    }
    if(lesson===7){
      zone(40,145,145,110,'DEPOT','#e8a317');
      drawFreightTruck(trainingTruck,0,0,5);
      if(practiceBeamOwned)drawDefenseUnit({x:112,y:130},practiceBeamOn,1,beamStage===2?practiceCat.beamTarget:null,performance.now()/1000);
      if(beamStage<2){
        const c=practiceCat;ctx.save();ctx.translate(c.x,c.y-25);ctx.rotate(Math.PI+.13*Math.sin(c.t*7));ctx.translate(0,25);ctx.scale(.48,.48);ctx.translate(0,-572);drawChad({x:0,h:0,rot:0,stretch:0,swat:.5+.5*Math.sin(c.t*11),flip:1,phase:0,mood:2,wide:false},c.t);ctx.restore();
        drawBot({x:465+Math.cos(c.t*7)*13,y:192,z:8,l:1});
        label(beamStage===1?'Robot in danger · '+Math.max(0,CAT_PLAY_TIME-beamTimer).toFixed(1)+'s':'Practice robot captured',465,96,18,'#ffd36b');
        if(practiceBeamOn)label('Automatic targeting active',420,46,15,'#8cf0ae');
      }else if(beamStage===4){label('Try again using Retry lesson',420,100,19,'#ff9bac');}
      else {drawBot({x:Math.min(780,465+Math.max(0,beamStage===2?beamTimer:BEAM_CHASE_TIME+beamTimer)*100),y:115,z:8,l:1});if(!completed)chaseCat(practiceCat.x,practiceCat.y,practiceCat.flip,performance.now()/1000,false,beamStage===2?beamChaseLabel(practiceCat):'Meow!',beamStage!==2||practiceCat.beamRoute.elapsed>=1.25);label('Robot safe!',680,65,20,'#8cf0ae');}
    }
    if(lesson===8){zone(45,265,170,105,'CLEANUP BAY','#62c8ed');if(practiceDroneGoo)drawGooPool(practiceGoo.x,practiceGoo.y,1,performance.now()/1000);for(const p of practiceMud){ctx.fillStyle='#95633c';ctx.beginPath();ctx.ellipse(p.x,p.y,8,6,0,0,TAU);ctx.fill();for(let i=0;i<4;i++){ctx.beginPath();ctx.arc(p.x+8,p.y-9+i*6,3,0,TAU);ctx.fill();}}drawWashEffects(practiceWashEffects);if(practiceCleanerDrone)drawCleaningDrone(practiceCleanerDrone,performance.now()/1000);label(`Hazards remaining: ${Number(practiceDroneGoo)+practiceMud.length}`,420,35,19,'#9ee7f4');}
    if(lesson===0){zone(660,130,145,140,'FINISH');label('W  →',360,170,24,'#ffd36b');}
    if(lesson===1){mazeWalls.forEach(([x,y,w,h])=>{ctx.fillStyle='#866943';ctx.fillRect(x,y,w,h);ctx.strokeStyle='#d0a96c';ctx.strokeRect(x,y,w,h);});zone(690,35,115,115,'EXIT');label('Drive around the barriers',420,24,16);}
    if(lesson===2||lesson===3||lesson===5){zone(depotZone.x,depotZone.y,depotZone.w,depotZone.h,'DEPOT','#e8a317');practiceTiles.forEach(practiceTile);if(lesson===3){ctx.strokeStyle='#ffd36b';ctx.setLineDash([6,5]);ctx.beginPath();ctx.arc(722,137,DELIVERY_RADII[0],0,TAU);ctx.stroke();ctx.setLineDash([]);label(`Cargo ${practiceLoad.toFixed(1)} / 5.0 u`,340,28,19);ctx.fillStyle='#35424c';ctx.fillRect(235,46,210,10);ctx.fillStyle='#65d2a0';ctx.fillRect(235,46,210*practiceLoad/5,10);}}
    if(lesson===6){
      zone(practiceBay.x,practiceBay.y,practiceBay.w,practiceBay.h,'CLEANUP BAY','#62c8ed');
      label(isInside(trainingTruck.x,trainingTruck.y,practiceBay)?'E / Click: swap':'Park here to swap',practiceBay.x+practiceBay.w/2,practiceBay.y+88,13,'#9ee7f4');
      if(spillPresent)drawGooPool(practiceGoo.x,practiceGoo.y,1,performance.now()/1000);
      drawWashEffects(practiceWashEffects);
      if(practiceSlow>0&&!practiceSweeper)label('SLOWED · '+practiceSlow.toFixed(1)+'s',420,30,20,'#b3ff58');
      else label(practiceSweeper?'STREET SWEEPER':'FREIGHT TRUCK',420,30,17,'#9ee7f4');
      ctx.save();ctx.translate(practiceBay.x+practiceBay.w/2,practiceBay.y+54);ctx.scale(.65,.65);if(!practiceSweeper)sweeperArt(0);else drawFreightTruck({x:0,y:0,a:0},0,0,5);ctx.restore();
    }
    if(lesson===4){for(const [i,z,trips] of [[0,2,1],[1,8,4]]){const yy=115+i*170,phase=Math.min(trips,demoTime/1.7),done=Math.min(trips,Math.floor(phase)),fraction=phase-done;label(`${SY[z]} · ${WT[z].toFixed(1)} u · ${done}/${trips} trips`,420,yy-68,20);zone(60,yy-35,100,74,'DEPOT','#e8a317');zone(680,yy-35,100,74,'DROP');ctx.strokeStyle='#52636e';ctx.beginPath();ctx.moveTo(160,yy);ctx.lineTo(680,yy);ctx.stroke();const x=done===trips?730:110+620*(fraction<.75?fraction/.75:(1-fraction)/.25);drawFreightTruck({x,y:yy,a:fraction>.75&&done<trips?Math.PI:0},done===trips||fraction>.75?0:Math.min(5,WT[z]-done*5),z,5);}}
    else if(lesson===5){if(practiceBot)drawBot(practiceBot);}
    else if(lesson===6&&practiceSweeper){ctx.save();ctx.translate(trainingTruck.x,trainingTruck.y);ctx.rotate(trainingTruck.a);ctx.scale(.8,.8);sweeperArt(performance.now()/90);ctx.restore();}
    else if(lesson!==7&&lesson!==8)drawFreightTruck(trainingTruck,practiceLoad,practiceOrder,5);
  } finally {g=prev;}
}
function trainingLoop(ts){if(!trainDlg.open)return;const dt=trainingLast?Math.min(.05,(ts-trainingLast)/1000):0;trainingLast=ts;updateTraining(dt);drawTraining();trainingFrame=requestAnimationFrame(trainingLoop);}

// Animated practice workshop. No changes to S or real upgrade prices.
const WORKSHOP=[['Bigger bed','5.0 → 7.25 units per load'],['Faster engine','195 → 223 base px/s'],['Delivery range','32 → 50 px unload radius']];
let workshopIndex=0,workshopBought=false,workshopTime=0;
const workshopButtons=WORKSHOP.map(([name],i)=>{const b=document.createElement('button');b.className='btn';b.type='button';b.textContent=`${i+1} · ${name}`;b.onclick=()=>purchaseWorkshop(i);$('trainingUpgradeButtons').append(b);return b;});
function refreshWorkshop(){const cursor=$('trainingCursor');cursor.hidden=workshopBought||workshopIndex>=WORKSHOP.length;requestAnimationFrame(()=>{if(lesson!==9||cursor.hidden)return;const b=workshopButtons[workshopIndex].getBoundingClientRect(),board=$('trainingBoard').getBoundingClientRect();cursor.style.setProperty('--cursor-target',`${(b.top+b.height/2-board.top)/board.height*100}%`);});workshopButtons.forEach((b,i)=>{b.disabled=i!==workshopIndex||workshopBought;b.classList.toggle('demo-selected',i===workshopIndex);b.classList.toggle('demo-done',i<workshopIndex||(i===workshopIndex&&workshopBought));});}
function purchaseWorkshop(i){if(lesson!==9||completed||workshopBought||i!==workshopIndex||i>=WORKSHOP.length||exitConfirm.open)return;workshopBought=true;workshopTime=0;refreshWorkshop();$('trainingStatus').textContent='Practice upgrade: '+WORKSHOP[i][0]+' — '+WORKSHOP[i][1];}
function drawWorkshop(){const i=Math.min(workshopIndex,WORKSHOP.length-1),after=workshopBought||completed,t=workshopTime;label(WORKSHOP[i][0],550,30,24,'#ffd36b');label(WORKSHOP[i][1],550,59,17,'#a8e5f0');label(after?'UPGRADE APPLIED':'BEFORE · Click the highlighted upgrade',550,88,15,after?'#8df0b3':'#aebdcc');
  const track=(y)=>{ctx.strokeStyle='#506472';ctx.setLineDash([7,6]);ctx.beginPath();ctx.moveTo(325,y);ctx.lineTo(790,y);ctx.stroke();ctx.setLineDash([]);};
  if(i===0){label('Cargo capacity',550,130,16);const cap=after?7.25:5;drawFreightTruck({x:550,y:220,a:0},cap,8,cap);ctx.fillStyle='#36444f';ctx.fillRect(385,280,330,18);ctx.fillStyle='#68d0a1';ctx.fillRect(385,280,330*cap/7.25,18);label(cap.toFixed(2)+' units',550,326,21,'#a9f4cb');label('Red tiles unlock at 5 trips or fewer.',550,360,13,'#ffc0c7');}
  else if(i===1){track(165);track(275);label('Before · 195',390,130,15);label(after?'After · 223':'Current · 195',390,238,15);const v=t%2.8;drawFreightTruck({x:335+v*145,y:165,a:0},0,0,5);drawFreightTruck({x:335+v*(after?166:145),y:275,a:0},0,0,5);}
  else if(i===2){zone(510,170,80,80,'He','#e8a317');ctx.strokeStyle='#ffd36b';ctx.setLineDash([5,5]);ctx.beginPath();ctx.arc(550,210,after?50:32,0,TAU);ctx.stroke();ctx.setLineDash([]);drawFreightTruck({x:after?596:620,y:210,a:Math.PI},0,0,5);label(after?'Unload from farther away!':'Drive closer to unload',550,320,17);}

}
