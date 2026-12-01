/* Truck paint is a cosmetic preference, independent of freight saves and quiz modes. */
const DEFAULT_PAINT = "#E8A317";
let truckPaint = DEFAULT_PAINT;
try {
  const savedPaint = localStorage.getItem("pf-truck-paint");
  if (/^#[0-9a-f]{6}$/i.test(savedPaint || "")) truckPaint = savedPaint.toUpperCase();
} catch (e) {}
const paintDialog = $("paintDialog"), paintWheel = $("paintWheel");
let paintHSV = { h: 0, s: 0, v: 1 };
function hexToHSV(hex) {
  const [r,g,b] = [1,3,5].map(i => parseInt(hex.slice(i,i+2),16)/255);
  const max = Math.max(r,g,b), min = Math.min(r,g,b), delta = max-min;
  let h = 0;
  if (delta) {
    if (max === r) h = ((g-b)/delta)%6;
    else if (max === g) h = (b-r)/delta+2;
    else h = (r-g)/delta+4;
  }
  return {h:(h*60+360)%360, s:max ? delta/max : 0, v:max};
}
function hsvToHex({h,s,v}) {
  const f = n => {
    const k = (n+h/60)%6;
    return v-v*s*Math.max(0,Math.min(k,4-k,1));
  };
  return "#"+[f(5),f(3),f(1)].map(x=>Math.round(x*255).toString(16).padStart(2,"0")).join("").toUpperCase();
}
function setTruckPaint(hex, fromHex = false) {
  truckPaint = hex.toUpperCase();
  document.documentElement.style.setProperty("--truck-paint",truckPaint);
  document.documentElement.style.setProperty("--truck-cab",truckPaint === DEFAULT_PAINT ? "#f2c14e" : truckPaint);
  $("paintOpen").title = "Current color: " + truckPaint;
  if (!fromHex) $("paintHex").value = truckPaint;
  $("paintHex").removeAttribute("aria-invalid");
  $("paintHexHint").textContent = "Enter a six-digit hex code.";
  try { localStorage.setItem("pf-truck-paint",truckPaint); } catch(e) {}
}
function updatePaintControls() {
  const {h,s,v} = paintHSV, a = h*Math.PI/180;
  $("paintMarker").style.left = (50+50*s*Math.cos(a))+"%";
  $("paintMarker").style.top = (50+50*s*Math.sin(a))+"%";
  $("paintShade").style.opacity = 1-v;
  $("paintHue").value = Math.min(359,Math.round(h)); $("paintHueValue").textContent = Math.round(h)%360+"°";
  $("paintSat").value = Math.round(s*100); $("paintSatValue").textContent = Math.round(s*100)+"%";
  $("paintBright").value = Math.round(v*100); $("paintBrightValue").textContent = Math.round(v*100)+"%";
}
function applyHSV() { setTruckPaint(hsvToHex(paintHSV)); updatePaintControls(); }
function chooseWheel(e) {
  const r = paintWheel.getBoundingClientRect(), dx = (e.clientX-r.left-r.width/2)/(r.width/2), dy = (e.clientY-r.top-r.height/2)/(r.height/2);
  paintHSV.h = (Math.atan2(dy,dx)*180/Math.PI+360)%360;
  paintHSV.s = Math.min(1,Math.hypot(dx,dy));
  applyHSV();
}
paintWheel.addEventListener("pointerdown", e => { if(e.button!==0) return; paintWheel.setPointerCapture(e.pointerId); chooseWheel(e); });
paintWheel.addEventListener("pointermove", e => { if(paintWheel.hasPointerCapture(e.pointerId)) chooseWheel(e); });
$("paintHue").addEventListener("input",e=>{paintHSV.h=+e.target.value;applyHSV();});
$("paintSat").addEventListener("input",e=>{paintHSV.s=+e.target.value/100;applyHSV();});
$("paintBright").addEventListener("input",e=>{paintHSV.v=+e.target.value/100;applyHSV();});
$("paintHex").addEventListener("input", e=>{
  const value=e.target.value.trim(), hex=value.startsWith("#")?value:"#"+value;
  if (/^#[0-9a-f]{6}$/i.test(hex)) { paintHSV=hexToHSV(hex); setTruckPaint(hex,true); updatePaintControls(); }
  else { e.target.setAttribute("aria-invalid","true"); $("paintHexHint").textContent="Use a color such as #36A2EB."; }
});
$("paintHex").addEventListener("blur",()=>{ $("paintHex").value=truckPaint; $("paintHex").removeAttribute("aria-invalid"); $("paintHexHint").textContent="Enter a six-digit hex code."; });
$("paintOpen").onclick=()=>{
  Object.keys(K).forEach(k=>K[k]=0); T.v=0;
  paintHSV=hexToHSV(truckPaint); setTruckPaint(truckPaint); updatePaintControls();
  if (!paintDialog.open) paintDialog.showModal();
};
$("paintReset").onclick=()=>{paintHSV=hexToHSV(DEFAULT_PAINT);setTruckPaint(DEFAULT_PAINT);updatePaintControls();};
$("paintDone").onclick=$("paintClose").onclick=()=>paintDialog.close();
paintDialog.addEventListener("close",()=>{$("paintOpen").focus();});
paintHSV=hexToHSV(truckPaint); setTruckPaint(truckPaint); updatePaintControls();
