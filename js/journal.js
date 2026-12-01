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
