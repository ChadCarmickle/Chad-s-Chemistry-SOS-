/* ===========================================================================
 * tutorial.js - the "How to play" dialog (<dialog id="tut"> in index.html).
 * It opens by itself the first time the intro ends and any time the player
 * presses the help button.
 * ======================================================================== */

const tutDlg = $("tut");

/** Show the dialog (falls back to the plain "open" attribute on old browsers). */
function openTutorial() {
  if (typeof tutDlg.showModal === "function") {
    if (!tutDlg.open) tutDlg.showModal();
  } else tutDlg.setAttribute("open", "");
}

/** Hide the dialog. */
function closeTutorial() {
  if (typeof tutDlg.close === "function") tutDlg.close();
  else tutDlg.removeAttribute("open");
}

/** Called when the intro ends: open the tutorial only on the very first visit. */
function maybeTutorial() {
  let seen = false;
  try {
    seen = !!localStorage.getItem("pf-tutorial");
    localStorage.setItem("pf-tutorial", "1");
  } catch (e) {
    /* storage blocked: show it */
  }
  if (!seen) openTutorial();
}

$("help").onclick = openTutorial;
$("tutOk").onclick = closeTutorial;
