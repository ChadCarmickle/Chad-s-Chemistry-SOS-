/* Cosmetic weather scenes. Shared encounter slot means real attacks take priority. */
const WEATHER_SCENES = { rain: ['umbrellaRun', 'umbrellaDrop'], snow: ['hangLights', 'snowball', 'snowman', 'removeLights'], blossom: ['petalCatch', 'petalPounce'], fall: ['candyTrail', 'harvestTractor', 'ghostCostume', 'batCostume', 'dogCostume', 'turkeyChase', 'turkeyWagon', 'turkeyPullsCat'] };
const WEATHER_LENGTH = { umbrellaRun: 5.2, umbrellaDrop: 9, snowball: 6.5, snowman: 7, petalCatch: 6, petalPounce: 7, candyTrail: 8, harvestTractor: 9, ghostCostume: 6, batCostume: 6, dogCostume: 6, turkeyChase: 7, turkeyWagon: 8, turkeyPullsCat: 8, hangLights: 10, removeLights: 10 };
let weatherSceneWait = 18, weatherSceneIndex = 0, winterLightsReady = false, winterLightsRemoved = false, winterLightsAge = 0, lastTurkeyBonus = false;
const WINTER_LIGHTS_LIFETIME = 180; // active gameplay seconds after installation
function resetWeatherScenes(nextMode = weatherMode, resetLights = true) {
    lastTurkeyBonus = false;
    if (resetLights) { winterLightsReady = false; winterLightsRemoved = false; winterLightsAge = 0; }
    weatherSceneWait = nextMode === 'snow' && !winterLightsReady && !winterLightsRemoved ? 2 : 18;
    weatherSceneIndex = nextMode === 'snow' && (winterLightsReady || winterLightsRemoved) ? 1 : 0;
    if (tricksterChase?.kind === 'weather') tricksterChase = null;
}
function tickWeatherScenes(dt) {
    if (!WEATHER_SCENES[weatherMode] || nDone === 118) return;
    weatherSceneWait = Math.max(0, weatherSceneWait - dt);
    if (weatherMode === 'snow' && winterLightsReady && !winterLightsRemoved)
        winterLightsAge = Math.min(WINTER_LIGHTS_LIFETIME, winterLightsAge + dt);
}
function startWeatherScene(scene) { if (Q || INTRO || catEvent || tricksterChase || nDone === 118 || !WEATHER_SCENES[weatherMode]?.includes(scene))
    return false; tricksterChase = { kind: 'weather', scene, weather: weatherMode, t: 0, duration: WEATHER_LENGTH[scene], dir: Math.random() < .5 ? 1 : -1, y: 378 }; return true; }
function tryWeatherScene() {
    const choices = WEATHER_SCENES[weatherMode];
    if (!choices) return false;
    if (weatherMode === 'snow' && winterLightsReady && winterLightsAge >= WINTER_LIGHTS_LIFETIME) return startWeatherScene('removeLights');
    if (weatherSceneWait > 0) return false;
    let scene = weatherMode === 'snow' ? (!winterLightsReady && !winterLightsRemoved ? 'hangLights' : choices[weatherSceneIndex === 2 ? 2 : 1]) : choices[weatherSceneIndex % choices.length];
    // The reverse wagon is a random bonus, never interrupting the linked turkey chase/ride.
    if (weatherMode === 'fall' && scene !== 'turkeyWagon' && !lastTurkeyBonus && Math.random() < .22) scene = 'turkeyPullsCat';
    return startWeatherScene(scene);
}
function finishWeatherScene(c) {
    if (c.scene === 'hangLights') { winterLightsReady = true; winterLightsRemoved = false; winterLightsAge = 0; }
    if (c.scene === 'removeLights') { winterLightsReady = false; winterLightsRemoved = true; winterLightsAge = 0; return; }
    const choices = WEATHER_SCENES[c.weather];
    if (c.scene === 'turkeyPullsCat') {
        lastTurkeyBonus = true; // Resume the normal rotation on the next encounter.
        weatherSceneWait = 24 + Math.random() * 20;
        return;
    }
    lastTurkeyBonus = false;
    const count = c.weather === 'fall' ? choices.length - 1 : choices.length;
    weatherSceneIndex = (choices.indexOf(c.scene) + 1) % count;
    if (c.weather === 'snow' && (weatherSceneIndex === 0 || weatherSceneIndex >= 3)) weatherSceneIndex = 1;
    weatherSceneWait = c.scene === 'snowball' ? 120 : c.scene === 'turkeyChase' ? 12 : 24 + Math.random() * 20;
}
