'use strict';
const $ = id => document.getElementById(id);
let chapters = [], cover = null, coverElement = null, active = null, page = 0;
let panels = {}, panel = 0, readerMode = 'planche';
const pageWidth = 210, pageHeight = 297;
const safePath = path => typeof path === 'string' && /^chapitres\/[a-z0-9_-]+\/[a-z0-9_-]+\.(png|jpe?g|webp)$/i.test(path);
function validPanel(rect) {
  if (!Array.isArray(rect) || rect.length !== 4 || !rect.every(Number.isFinite)) return false;
  const [x, y, width, height] = rect;
  return x >= 0 && y >= 0 && width > 0 && height > 0 && x + width <= pageWidth && y + height <= pageHeight;
}
async function loadPanels() {
  try {
    const response = await fetch('cases.json', {cache:'no-cache'});
    if (!response.ok) return {};
    const data = await response.json();
    return Object.fromEntries(Object.entries(data).filter(([path, rects]) =>
      safePath(path) && Array.isArray(rects) && rects.length && rects.every(validPanel)));
  } catch {
    return {};
  }
}
function validate(data) {
  if (!data || typeof data.titre !== 'string' || !Array.isArray(data.chapitres)) throw Error('Catalogue invalide.');
  if (data.couverture && (typeof data.couverture !== 'object' || typeof data.couverture.image !== 'string' || !safePath(data.couverture.image))) throw Error('Couverture invalide.');
  const ids = new Set();
  for (const c of data.chapitres) {
    if (!c || typeof c.id !== 'string' || !/^[a-z0-9_-]+$/.test(c.id) || ids.has(c.id) || typeof c.titre !== 'string' || !Array.isArray(c.planches) || !c.planches.length || !c.planches.every(safePath) || new Set(c.planches).size !== c.planches.length) throw Error('Chapitre invalide.');
    ids.add(c.id);
  }
  return data;
}
function showCatalogue(update = true) {
  active = null; $('lecteur').hidden = true; $('catalogue').hidden = false;
  if (coverElement) coverElement.hidden = false;
  $('message').textContent = chapters.length ? 'Choisis un chapitre.' : 'Aucun chapitre publié pour le moment.';
  if (update) history.pushState(null, '', location.pathname);
}
function updateModeButtons() {
  for (const button of document.querySelectorAll('[data-mode]')) {
    button.setAttribute('aria-pressed', String(button.dataset.mode === readerMode));
  }
}
function pageCounter(chapter, pageIndex, panelIndex) {
  const rects = panels[chapter.planches[pageIndex]];
  return rects && readerMode !== 'planche'
    ? `Planche ${pageIndex+1}/${chapter.planches.length} · Case ${panelIndex+1}/${rects.length}`
    : `${pageIndex+1} / ${chapter.planches.length}`;
}
function updateNavigationControls() {
  const chapterIndex = chapters.indexOf(active);
  const rects = readerMode === 'cases' ? panels[active.planches[page]] : null;
  const atChapterStart = page === 0 && (readerMode !== 'cases' || panel === 0);
  const atChapterEnd = page === active.planches.length - 1 &&
    (readerMode !== 'cases' || !rects || panel === rects.length - 1);
  const previousChapter = chapters[chapterIndex - 1];
  const nextChapter = chapters[chapterIndex + 1];
  for (const id of ['precedent','precedent-bas']) {
    const button = $(id);
    button.disabled = atChapterStart && !previousChapter;
    button.textContent = atChapterStart && previousChapter ? '← Chapitre précédent' : '← Précédente';
  }
<<<<<<< HEAD
  const atChapterEnd = page === c.planches.length - 1 && (!rects || panel === rects.length - 1);
  const nextChapter = chapters[chapterIndex + 1];
=======
>>>>>>> main
  for (const id of ['suivant','suivant-bas']) {
    const button = $(id);
    button.disabled = atChapterEnd && !nextChapter;
    button.textContent = atChapterEnd && nextChapter ? 'Chapitre suivant →' : 'Suivante →';
  }
<<<<<<< HEAD
  if (update) {
    const mode = panelMode ? `&mode=cases&case=${panel+1}` : '';
    history.pushState(null, '', `?chapitre=${encodeURIComponent(c.id)}&page=${page+1}${mode}`);
=======
}
function updatePanelFrame(rect, frame = $('cadre-planche')) {
  const zone = $('zone-lecture');
  if (frame.id === 'cadre-planche') zone.classList.toggle('mode-cases', Boolean(rect));
  if (!rect) return;
  const [x, y, width, height] = rect;
  frame.style.setProperty('--case-ratio', width / height);
  frame.style.setProperty('--case-max-width', `${64 * width / height}svh`);
  frame.style.setProperty('--source-width', `${100 * pageWidth / width}%`);
  frame.style.setProperty('--source-height', `${100 * pageHeight / height}%`);
  frame.style.setProperty('--source-left', `${-100 * x / width}%`);
  frame.style.setProperty('--source-top', `${-100 * y / height}%`);
}
function openChapter(c, p = 0, update = true, scrollToTop = true, requestedPanel = 0) {
  active = c; page = Math.max(0, Math.min(c.planches.length - 1, p));
  const source = c.planches[page];
  const rects = readerMode === 'planche' ? null : panels[source];
  panel = rects ? Math.max(0, Math.min(rects.length - 1, requestedPanel)) : 0;
  $('catalogue').hidden = true; $('lecteur').hidden = false;
  if (coverElement) coverElement.hidden = true;
  $('chapitre').textContent = c.titre; $('message').textContent = '';
  updateModeButtons();
  $('compteur').textContent = pageCounter(c, page, panel);
  const image = $('planche');
  image.alt = `${c.titre} — planche ${page+1}${readerMode === 'cases' && rects ? `, case ${panel+1}` : ''}`;
  if (image.getAttribute('src') !== source) image.src = source;
  updatePanelFrame(rects?.[panel]);
  const frame = $('cadre-planche');
  const verticalPages = $('planches-verticales');
  frame.hidden = readerMode === 'vertical';
  verticalPages.hidden = readerMode !== 'vertical';
  if (readerMode === 'vertical') {
    $('zone-lecture').classList.remove('mode-cases');
    const readingItems = [];
    c.planches.forEach((path, pageIndex) => {
      const pageRects = panels[path] || [null];
      pageRects.forEach((rect, panelIndex) => {
        const item = document.createElement('div');
        item.className = rect ? 'vertical-case' : 'vertical-page';
        item.dataset.page = String(pageIndex);
        item.dataset.panel = String(panelIndex);
        const pageImage = document.createElement('img');
        pageImage.src = path;
        pageImage.alt = rect
          ? `${c.titre} — planche ${pageIndex + 1}, case ${panelIndex + 1}`
          : `${c.titre} — planche ${pageIndex + 1}`;
        pageImage.loading = pageIndex === page && panelIndex === panel ? 'eager' : 'lazy';
        pageImage.decoding = 'async';
        pageImage.addEventListener('error', () => {
          if (active === c) $('message').textContent = 'Une planche n’a pas pu être chargée.';
        });
        if (rect) updatePanelFrame(rect, item);
        item.append(pageImage);
        readingItems.push(item);
      });
    });
    verticalPages.replaceChildren(...readingItems);
  }
  updateNavigationControls();
  if (update) {
    const mode = readerMode === 'planche' ? '' : `&mode=${readerMode}`;
    const caseNumber = rects ? `&case=${panel+1}` : '';
    history.pushState(null, '', `?chapitre=${encodeURIComponent(c.id)}&page=${page+1}${mode}${caseNumber}`);
>>>>>>> main
  }
  if (scrollToTop) window.scrollTo(0, 0);
  else if (readerMode === 'vertical') {
    verticalPages.querySelector(`[data-page="${page}"][data-panel="${panel}"]`)?.scrollIntoView({block:'start'});
  }
}
function fromUrl() {
  const params = new URLSearchParams(location.search);
  const c = chapters.find(ch => ch.id === params.get('chapitre'));
  const n = Number(params.get('page'));
  const k = Number(params.get('case'));
  if (c) {
<<<<<<< HEAD
    panelMode = params.get('mode') === 'cases' && Object.keys(panels).length > 0;
    openChapter(c, Number.isSafeInteger(n) && n > 0 ? n-1 : 0, false, true,
=======
    readerMode = ['cases', 'vertical'].includes(params.get('mode')) ? params.get('mode') : 'planche';
    if (readerMode === 'cases' && !Object.keys(panels).length) readerMode = 'planche';
    openChapter(c, Number.isSafeInteger(n) && n > 0 ? n-1 : 0, false, readerMode !== 'vertical',
>>>>>>> main
      Number.isSafeInteger(k) && k > 0 ? k-1 : 0);
  } else showCatalogue(false);
}
function move(delta) {
  if (!active) return;
<<<<<<< HEAD
  const rects = panelMode ? panels[active.planches[page]] : null;
=======
  const rects = readerMode === 'cases' ? panels[active.planches[page]] : null;
>>>>>>> main
  const nextPanel = panel + delta;
  if (rects && nextPanel >= 0 && nextPanel < rects.length) {
    openChapter(active, page, true, false, nextPanel);
    return;
  }
  const nextPage = page + delta;
  const entryPanel = delta < 0 ? Infinity : 0;
  if (nextPage >= 0 && nextPage < active.planches.length) {
    openChapter(active, nextPage, true, false, entryPanel);
    return;
  }
  const adjacentChapter = chapters[chapters.indexOf(active) + delta];
  if (adjacentChapter) {
<<<<<<< HEAD
    openChapter(adjacentChapter, delta < 0 ? adjacentChapter.planches.length - 1 : 0, true, true, entryPanel);
=======
    openChapter(adjacentChapter, delta < 0 ? adjacentChapter.planches.length - 1 : 0, true, false, entryPanel);
>>>>>>> main
  }
}
let swipeStart = null;
const swipeZone = $('zone-lecture');
swipeZone.addEventListener('touchstart', event => {
  const touch = event.touches[0];
<<<<<<< HEAD
  swipeStart = panelMode && event.touches.length === 1 && (window.visualViewport?.scale ?? 1) <= 1.01
=======
  swipeStart = readerMode === 'cases' && event.touches.length === 1 && (window.visualViewport?.scale ?? 1) <= 1.01
>>>>>>> main
    ? {x: touch.clientX, y: touch.clientY}
    : null;
}, {passive: true});
swipeZone.addEventListener('touchcancel', () => { swipeStart = null; }, {passive: true});
swipeZone.addEventListener('touchend', event => {
  const start = swipeStart;
  swipeStart = null;
  if (!start || event.touches.length || (window.visualViewport?.scale ?? 1) > 1.01) return;
  const touch = event.changedTouches[0];
  const dx = touch.clientX - start.x, dy = touch.clientY - start.y;
  if (Math.abs(dx) >= 45 && Math.abs(dx) >= 1.5 * Math.abs(dy)) move(dx < 0 ? 1 : -1);
}, {passive: true});
<<<<<<< HEAD
$('mode-cases').addEventListener('click', () => {
  if (!active) return;
  panelMode = !panelMode;
  openChapter(active, page, true, false);
=======
for (const button of document.querySelectorAll('[data-mode]')) button.addEventListener('click', () => {
  if (!active) return;
  const previousMode = readerMode;
  readerMode = button.dataset.mode;
  openChapter(active, page, true, previousMode === 'vertical' && readerMode !== 'vertical', panel);
>>>>>>> main
});
for (const id of ['precedent','precedent-bas']) $(id).addEventListener('click', () => move(-1));
for (const id of ['suivant','suivant-bas']) $(id).addEventListener('click', () => move(1));
$('retour').addEventListener('click', () => showCatalogue());
$('planche').addEventListener('error', () => { if (active) $('message').textContent = 'Cette planche n’a pas pu être chargée.'; });
window.addEventListener('scroll', () => {
  if (!active || readerMode !== 'vertical') return;
  const pageItems = [...$('planches-verticales').querySelectorAll('[data-page]')];
  const focusLine = window.innerHeight / 2;
  const visible = pageItems.find(item => {
    const bounds = item.getBoundingClientRect();
    return bounds.top <= focusLine && bounds.bottom > focusLine;
  }) || pageItems.find(item => item.getBoundingClientRect().bottom > 0);
  if (!visible) return;
  const visiblePage = Number(visible.dataset.page);
  const visiblePanel = Number(visible.dataset.panel);
  if (visiblePage === page && visiblePanel === panel) return;
  page = visiblePage;
  panel = visiblePanel;
  $('compteur').textContent = pageCounter(active, page, panel);
  updateNavigationControls();
  const params = new URLSearchParams(location.search);
  params.set('page', String(page + 1));
  if (panels[active.planches[page]]) params.set('case', String(panel + 1));
  else params.delete('case');
  history.replaceState(null, '', `?${params}`);
}, {passive:true});
window.addEventListener('popstate', fromUrl);
window.addEventListener('keydown', e => { if (active && !e.altKey && !e.ctrlKey && !e.metaKey && !e.shiftKey && e.target.tagName !== 'BUTTON') { if (e.key === 'ArrowLeft') move(-1); if (e.key === 'ArrowRight') move(1); } });
(async () => {
  try {
    const [response, panelData] = await Promise.all([
      fetch('chapitres.json', {cache:'no-cache'}),
      loadPanels()
    ]);
    if (!response.ok) throw Error('Catalogue inaccessible.');
    const data = validate(await response.json()); chapters = data.chapitres; cover = data.couverture || null;
    panels = panelData;
<<<<<<< HEAD
    $('mode-cases').hidden = !Object.keys(panels).length;
=======
    document.querySelector('[data-mode="cases"]').hidden = !Object.keys(panels).length;
>>>>>>> main
    $('titre').textContent = data.titre; document.title = data.titre;
    if (cover) {
      coverElement = document.createElement('section');
      coverElement.className = 'cover-hero';
      coverElement.setAttribute('aria-label', 'Couverture');
      const coverImg = document.createElement('img');
      coverImg.src = cover.image;
      coverImg.alt = cover.titre;
      coverImg.loading = 'lazy';
      coverElement.append(coverImg);
      $('catalogue').parentNode.insertBefore(coverElement, $('catalogue'));
    }
    for (const c of chapters) {
      const b = document.createElement('button');
      if (c.couverture) {const img = document.createElement('img'); img.src=c.couverture; img.alt=''; img.loading='lazy'; b.append(img);}
      const title = document.createElement('strong'); title.textContent = c.titre;
      const info = document.createElement('span'); info.textContent = `${c.planches.length} planche(s)`;
      b.append(title,info); b.addEventListener('click', () => openChapter(c)); $('catalogue').append(b);
    }
    fromUrl();
  } catch (error) { $('message').textContent = 'Impossible de charger le catalogue. Réessaie plus tard.'; console.error(error); }
})();
