/* Cheats-only seasonal preview controls. */
const weatherTests = $('weatherTests');
for (const [mode, scenes] of Object.entries(WEATHER_SCENES)) {
    for (const scene of scenes) {
        const b = document.createElement('button');
        b.className = 'btn';
        b.type = 'button';
        b.textContent = ({ umbrellaRun: 'Rain · umbrella run', umbrellaDrop: 'Rain · umbrella rescue', snowball: 'Snow · snowball', snowman: 'Snow · snowman wagon', petalCatch: 'Blossoms · petal thief', petalPounce: 'Blossoms · petal pounce', candyTrail: 'Autumn · candy trail', harvestTractor: 'Autumn · harvest tractor', ghostCostume: 'Autumn · ghost costume', batCostume: 'Autumn · bat costume', dogCostume: 'Autumn · dog costume', turkeyChase: 'Autumn · turkey chase', turkeyWagon: 'Autumn · turkey wagon', turkeyPullsCat: 'Autumn · turkey pulls cat', hangLights: 'Winter · hang Christmas lights', removeLights: 'Winter · robot removes lights' })[scene];
        b.onclick = () => { if (!canUseCheats())
            return; closeModal(cheatMenuDialog); if (catEvent || tricksterChase) {
            msg = 'Finish the current cat encounter first.';
            msgT = 3;
            return;
        } setWeather(mode); if(scene==='removeLights'){winterLightsReady=true;winterLightsRemoved=false;winterLightsAge=WINTER_LIGHTS_LIFETIME;} if(scene==='hangLights'){winterLightsReady=false;winterLightsRemoved=false;winterLightsAge=0;} startWeatherScene(scene); };
        weatherTests.append(b);
    }
}

const nightPreview=document.createElement('button');
nightPreview.className='btn';nightPreview.type='button';nightPreview.textContent='Night · flashlight cat';
nightPreview.onclick=()=>{if(!canUseCheats())return;closeModal(cheatMenuDialog);if(catEvent||tricksterChase){msg='Finish the current cat encounter first.';msgT=3;return;}if(seasonOwner!==S)updateSeasons(0);if(timeMode==='day')setTimeMode('auto');dayClock=DAY_SECONDS+DUSK_SECONDS+2;startNightCat();updateSeasonUI();};
weatherTests.append(nightPreview);

// Set the current phase; the normal automatic cycle continues from there.
function cheatSetTime(night){
    if(!canUseCheats())return;
    closeModal(cheatMenuDialog);
    if(seasonOwner!==S)updateSeasons(0);
    setTimeMode('auto');dayClock=night?DAY_SECONDS+DUSK_SECONDS:0;
    if(!night)tickNightCat(0);
    updateSeasonUI();
}
$('cheatDay').onclick=()=>cheatSetTime(false);
$('cheatNight').onclick=()=>cheatSetTime(true);
