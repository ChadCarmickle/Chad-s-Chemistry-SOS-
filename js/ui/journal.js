/* Journal discoveries belong to the Freight save, not the temporary quiz state.
 * Store the exact sentence shown by showFact(), preserving discoveries after sabotage.
 * Old saves know which elements were restored, but never stored their original facts.
 */
const journalDialog = $('journalDialog');
function journalState() { return Q ? MAIN : S; }
function journalEntries() {
  const state = journalState();
  if (!state.journal || typeof state.journal !== 'object' || Array.isArray(state.journal)) {
    state.journal = {};
    for (let z = 1; z <= 118; z++) if (state.done[z]) state.journal[z] = [];
    if (!Q) save();
  }
  return state.journal;
}
function journalCount(entries) {
  return SY.slice(1).reduce((n, _, i) => n + Number(Array.isArray(entries[i + 1])), 0);
}
function updateJournalBadge() {
  const count = journalCount(journalEntries());
  $('journalBadge').textContent = `${count} / 118 discovered`;
  $('journalOpen').setAttribute('aria-label', `Open Element Journal, ${count} of 118 discovered`);
}
function recordJournalFact(z, fact) {
  if (Q) return;
  const entries = journalEntries();
  if (!Array.isArray(entries[z])) entries[z] = [];
  if (!entries[z].includes(fact)) entries[z].push(fact);
  // credit() saves the entry and delivery state together immediately afterwards.
  updateJournalBadge();
}
function journalNode(tag, className, content) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (content !== undefined) node.textContent = content;
  return node;
}
function renderJournal() {
  const entries = journalEntries(), count = journalCount(entries);
  $('journalProgressText').textContent = `${count} of 118 discovered`;
  $('journalProgress').value = count;
  const pages = $('journalPages'), fragment = document.createDocumentFragment();
  const only = $('journalDiscoveredOnly').checked;
  for (let z = 1; z <= 118; z++) {
    const facts = entries[z], found = Array.isArray(facts);
    if (only && !found) continue;
    const card = journalNode('article', 'journal-entry' + (found ? ' discovered' : ' locked'));
    card.setAttribute('aria-label', found ? `${z}. ${NAMES[z]}` : `Element ${z}, undiscovered`);
    const tile = journalNode('div', 'journal-tile');
    if (found) tile.style.setProperty('--element-color', CL[CAT[z]]);
    tile.append(journalNode('small', '', String(z).padStart(3, '0')), journalNode('strong', '', found ? SY[z] : '???'));
    const copy = journalNode('div', 'journal-entry-copy');
    copy.append(journalNode('h3', '', found ? NAMES[z] : '???'));
    if (found) {
      copy.append(journalNode('p', 'journal-meta', `${NM[CAT[z]]} · ${WT[z]} u`));
      if (!facts.length) copy.append(journalNode('p', 'journal-legacy', `Previously restored. The original fun fact was not saved in the older version. ${NAMES[z]} has atomic number ${z}.`));
      else for (const fact of facts) copy.append(journalNode('p', 'journal-fact', fact));
    } else copy.append(journalNode('p', 'journal-locked-text', '??? · Complete a delivery to reveal.'));
    card.append(tile, copy); fragment.append(card);
  }
  if (!fragment.childNodes.length) fragment.append(journalNode('p', 'journal-empty', 'No discoveries yet. Complete your first delivery to start your journal!'));
  pages.replaceChildren(fragment);
}
$('journalOpen').onclick = () => {
  if (INTRO || journalDialog.open) return;
  Object.keys(K).forEach(k => K[k] = 0); T.v = 0;
  renderJournal(); journalDialog.showModal();
  $('journalPages').scrollTop = 0; $('journalPages').focus({preventScroll:true});
};
$('journalClose').onclick = () => journalDialog.close();
$('journalDiscoveredOnly').onchange = () => { renderJournal(); $('journalPages').scrollTop = 0; };
journalDialog.addEventListener('close', () => { Object.keys(K).forEach(k => K[k] = 0); });

// The native button remains the hit target; its matching canvas artwork is
// drawn before vehicles so trucks and their trailers can pass over the book.
function journalBoardRect() {
    return {x: W*.67, y:(H+BOARD_HEADROOM)*.0832-BOARD_HEADROOM,
        w:W*.263, h:(H+BOARD_HEADROOM)*.0701};
}
const journalBookPaths = [
    new Path2D('M22 8C15 3 8 4 3 7v29c7-3 13-2 19 2 6-4 12-5 19-2V7c-5-3-12-4-19 1Z'),
    new Path2D('M22 8C16 5 10 5 6 8v24c6-2 11-1 16 3 5-4 10-5 16-3V8c-4-3-10-3-16 0Z'),
    new Path2D('M22 9v26M10 13l8 1M10 18l8 1M10 23l8 1M26 14l8-1M26 19l8-1M26 24l8-1'),
    new Path2D('M30 7v14l3-3 3 2V6')
];
function drawJournalBoard() {
    const button = $('journalOpen');
    if (button.hidden) return;
    const {x,y,w,h} = journalBoardRect();
    g.save();g.translate(x,y);
    const hover=button.matches(':hover'), focus=button.matches(':focus-visible');
    const bg=g.createLinearGradient(0,0,0,h);bg.addColorStop(0,hover?'#4c3723':'#352b21');bg.addColorStop(1,'#211d1a');
    g.fillStyle=bg;g.strokeStyle=focus||hover?'#ffd080':'#ac854b';g.lineWidth=focus?2:1;
    g.beginPath();g.roundRect(.5,.5,w-1,h-1,7);g.fill();g.stroke();
    g.save();g.translate(16,3);g.scale(.91,.91);
    g.fillStyle='#82522d';g.strokeStyle='#e4b66f';g.lineWidth=2;g.fill(journalBookPaths[0]);g.stroke(journalBookPaths[0]);
    g.fillStyle='#f8e7bb';g.fill(journalBookPaths[1]);g.strokeStyle='#a7814c';g.lineWidth=1.5;g.lineCap='round';g.stroke(journalBookPaths[2]);g.fillStyle='#a34435';g.fill(journalBookPaths[3]);g.restore();
    g.textAlign='left';g.textBaseline='middle';g.fillStyle='#f6e2b5';g.font='700 15px system-ui,sans-serif';g.fillText('Element Journal',66,h*.35);
    g.font='11px system-ui,sans-serif';g.fillStyle='#c6ac84';g.fillText($('journalBadge').textContent,66,h*.69);
    g.restore();
}
