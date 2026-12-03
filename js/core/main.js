/* ===========================================================================
 * main.js - boot sequence. Loaded last, so every function already exists.
 * ======================================================================== */

ui(); // fill in the cash counter and button labels
startIntro(); // opening cutscene (deliberate hold-to-skip available)
maybePatchNotes();
requestAnimationFrame(loop);

// Buttons give up keyboard focus after a click, otherwise Space (our unload key)
// would "press" the last button the player clicked.
document.addEventListener("click", (e) => {
  const b = e.target.closest && e.target.closest("button");
  if (b && b.id !== "introSkip") b.blur();
});
