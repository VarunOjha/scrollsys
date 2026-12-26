// scrollsys — static PWA: vertical snap-scroll feed over cards.json
'use strict';

const REPO = 'VarunOjha/scrollsys';
const FEEDBACK_TAGS = ['Too shallow', 'Too long', 'Wrong or outdated', 'Unclear', 'Go deeper on this', 'More like this', 'Not useful'];
const $ = (s) => document.querySelector(s);
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem('ss.' + k)) ?? d; } catch { return d; } },
  set(k, v) { localStorage.setItem('ss.' + k, JSON.stringify(v)); }
};

let DATA = { decks: [], cards: [] };
let deckById = {};
let seen = new Set(store.get('seen', []));
let saved = new Set(store.get('saved', []));
let view = store.get('view', { filter: 'mixed', deck: null }); // filter: mixed | unread | saved | deck
let list = [];
let current = null;

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// Mixed order: round-robin across decks, keeping each deck's own order (series stay in sequence).
function mixed(cards) {
  const byDeck = DATA.decks.map((d) => cards.filter((c) => c.deck === d.id));
  const out = [];
  for (let i = 0; byDeck.some((q) => i < q.length); i++) byDeck.forEach((q) => { if (q[i]) out.push(q[i]); });
  return out;
}

function buildList() {
  const all = mixed(DATA.cards);
  if (view.filter === 'deck') return DATA.cards.filter((c) => c.deck === view.deck);
  if (view.filter === 'saved') return all.filter((c) => saved.has(c.id));
  if (view.filter === 'unread') return all.filter((c) => !seen.has(c.id));
  // mixed: unread first, then already-read
  return [...all.filter((c) => !seen.has(c.id)), ...all.filter((c) => seen.has(c.id))];
}

function label() {
  if (view.filter === 'deck') return deckById[view.deck]?.name ?? 'Deck';
  return { mixed: 'Mixed', unread: 'Unread', saved: 'Saved' }[view.filter];
}

function cardHTML(c, i) {
  const d = deckById[c.deck] || { name: c.deck, color: '#ccc' };
  const src = c.sources?.[0];
  const srcText = src ? `${src.publisher}${src.date ? ' · ' + String(src.date).slice(0, 4) : ''}` : '';
  const series = c.series ? `<span class="series">${esc(c.series.name)} · ${c.series.part}</span>` : '';
  return `<section class="slot" data-i="${i}" data-id="${esc(c.id)}">
    <article class="card">
      <div class="hero">
        ${series}
        <span class="big">${esc(c.tag)}</span>
        <span class="chip" style="background:${d.color}">${esc(d.name)}</span>
        ${seen.has(c.id) ? '<span class="seen">read</span>' : ''}
        <span class="bar" style="background:${d.color}"></span>
      </div>
      <div class="content">
        <h1>${esc(c.title)}</h1>
        <p>${esc(c.body)}</p>
      </div>
      <div class="foot">
        <span class="src">${esc(srcText)}</span>
        <button data-act="more">Read more →</button>
      </div>
    </article>
    <div class="actions">
      <button class="pill${saved.has(c.id) ? ' on' : ''}" data-act="save" aria-pressed="${saved.has(c.id)}">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M6 3h12v18l-6-4-6 4z"/></svg>${saved.has(c.id) ? 'Saved' : 'Save'}</button>
      <button class="pill dark" data-act="feedback">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 4h16v12H8l-4 4z"/></svg>Feedback</button>
    </div>
  </section>`;
}

let io;
function render(keepId) {
  list = buildList();
  $('#feed-label').textContent = label();
  const feed = $('#feed');
  if (!list.length) {
    const msg = view.filter === 'saved' ? 'Nothing saved yet. Tap Save on a card.' : 'You have read everything here.';
    feed.innerHTML = `<div class="end"><h2>All caught up</h2><p>${msg}</p><button class="pill dark" id="go-mixed">Back to mixed feed</button></div>`;
    $('#go-mixed').onclick = () => setView({ filter: 'mixed', deck: null });
    $('#pos').textContent = '';
    return;
  }
  feed.innerHTML = list.map(cardHTML).join('') +
    `<div class="end"><h2>That's all for now</h2><p>${DATA.cards.length} cards so far. New ones arrive with each update.</p>
     <button class="pill" id="to-top">Back to top</button></div>`;
  $('#to-top').onclick = () => feed.scrollTo({ top: 0 });
  io?.disconnect();
  io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      const i = +e.target.dataset.i;
      current = list[i];
      $('#pos').textContent = `${i + 1} / ${list.length}`;
      store.set('last', current.id);
      // mark as read after it has been on screen ~1.5 s
      clearTimeout(io._t);
      io._t = setTimeout(() => { if (current && !seen.has(current.id)) { seen.add(current.id); store.set('seen', [...seen]); } }, 1500);
    }
  }, { root: feed, threshold: 0.6 });
  feed.querySelectorAll('.slot').forEach((s) => io.observe(s));
  const idx = keepId ? list.findIndex((c) => c.id === keepId) : 0;
  feed.scrollTo({ top: Math.max(0, idx) * feed.clientHeight, behavior: 'instant' });
}

function setView(v) { view = v; store.set('view', v); closeSheets(); render(); }

// ---------- sheets ----------
function openSheet(id) {
  closeSheets();
  $('#scrim').hidden = false;
  const s = $(id); s.hidden = false;
  s.tabIndex = -1; s.focus({ preventScroll: true });
}
function closeSheets() {
  document.querySelectorAll('.sheet').forEach((s) => (s.hidden = true));
  $('#scrim').hidden = true;
}
$('#scrim').onclick = closeSheets;
document.querySelectorAll('[data-close]').forEach((b) => (b.onclick = closeSheets));
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeSheets(); });

function openMore(c) {
  const d = deckById[c.deck];
  $('#more-kicker').textContent = `${d?.name ?? c.deck} · ${c.id}`;
  $('#more-title').textContent = c.title;
  $('#more-points').innerHTML = (c.points || []).map((p) => `<li>${esc(p)}</li>`).join('');
  $('#more-angle').textContent = c.angle || '';
  $('#more-sources').innerHTML = (c.sources || []).map((s) =>
    `<li><a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.title)}</a> · ${esc(s.publisher)}${s.date ? ' · ' + esc(s.date) : ''}</li>`).join('');
  $('#more-checked').textContent = c.checked ? `Facts checked against sources on ${c.checked}.` : '';
  openSheet('#sheet-more');
}

let fbOn = new Set();
function openFeedback(c) {
  fbOn = new Set();
  $('#fb-card').textContent = `${c.title} · ${c.id}`;
  $('#fb-note').value = '';
  $('#fb-tags').innerHTML = FEEDBACK_TAGS.map((t) => `<button class="tag" aria-pressed="false">${esc(t)}</button>`).join('');
  $('#fb-tags').querySelectorAll('.tag').forEach((b) => (b.onclick = () => {
    const t = b.textContent; fbOn.has(t) ? fbOn.delete(t) : fbOn.add(t);
    b.setAttribute('aria-pressed', fbOn.has(t));
  }));
  $('#fb-send').onclick = () => {
    const tags = [...fbOn];
    const title = `[${c.id}] ${tags.length ? tags.join(', ') : 'Feedback'}: ${c.title}`;
    const body = `**Card:** ${c.id} — ${c.title}\n**Deck:** ${c.deck}\n**Tags:** ${tags.join(', ') || '—'}\n\n**Note:**\n${$('#fb-note').value || '—'}\n`;
    openIssue(title, body, 'feedback');
    closeSheets();
  };
  openSheet('#sheet-feedback');
}

function openIssue(title, body, labels) {
  const u = `https://github.com/${REPO}/issues/new?` + new URLSearchParams({ title, body, labels });
  window.open(u, '_blank', 'noopener');
}

function openDecks() {
  const total = (id) => DATA.cards.filter((c) => !id || c.deck === id);
  const filters = [['mixed', 'Mixed feed'], ['unread', 'Unread'], ['saved', `Saved (${saved.size})`]];
  $('#filters').innerHTML = filters.map(([f, n]) =>
    `<button class="pill${view.filter === f ? ' on' : ''}" data-f="${f}" aria-pressed="${view.filter === f}">${esc(n)}</button>`).join('');
  $('#filters').querySelectorAll('[data-f]').forEach((b) => (b.onclick = () => setView({ filter: b.dataset.f, deck: null })));
  $('#deck-grid').innerHTML = DATA.decks.map((d) => {
    const cs = total(d.id), read = cs.filter((c) => seen.has(c.id)).length;
    const pct = cs.length ? Math.round((read / cs.length) * 100) : 0;
    const on = view.filter === 'deck' && view.deck === d.id;
    return `<button class="deck" data-d="${esc(d.id)}" aria-pressed="${on}">
      <span class="sw" style="background:${d.color}"></span>
      <span class="n">${esc(d.name)}</span>
      <span class="s">${esc(d.sub)} · ${read}/${cs.length}</span>
      <span class="prog"><i style="width:${pct}%"></i></span></button>`;
  }).join('');
  $('#deck-grid').querySelectorAll('[data-d]').forEach((b) => (b.onclick = () => setView({ filter: 'deck', deck: b.dataset.d })));
  openSheet('#sheet-decks');
}
$('#open-decks').onclick = openDecks;
$('#request-topic').onclick = () => openIssue('Topic request: ', 'What topic or question should scrollsys cover?\n\n', 'topic-request');
$('#reset-progress').onclick = () => {
  if (!confirm('Mark every card as unread?')) return;
  seen = new Set(); store.set('seen', []); closeSheets(); render();
};

// card buttons (event delegation)
$('#feed').addEventListener('click', (e) => {
  const b = e.target.closest('[data-act]'); if (!b) return;
  const c = list[+b.closest('.slot').dataset.i];
  if (b.dataset.act === 'more') openMore(c);
  if (b.dataset.act === 'feedback') openFeedback(c);
  if (b.dataset.act === 'save') {
    saved.has(c.id) ? saved.delete(c.id) : saved.add(c.id);
    store.set('saved', [...saved]);
    const on = saved.has(c.id);
    b.classList.toggle('on', on); b.setAttribute('aria-pressed', on);
    b.lastChild.textContent = on ? 'Saved' : 'Save';
  }
});

// keyboard on desktop: j/k or arrows
document.addEventListener('keydown', (e) => {
  if (!$('#scrim').hidden || e.target.matches('textarea')) return;
  const f = $('#feed');
  if (['ArrowDown', 'j'].includes(e.key)) { e.preventDefault(); f.scrollBy({ top: f.clientHeight, behavior: 'smooth' }); }
  if (['ArrowUp', 'k'].includes(e.key)) { e.preventDefault(); f.scrollBy({ top: -f.clientHeight, behavior: 'smooth' }); }
});

// iOS Safari, not installed yet: show the install sheet once
function maybeInstallHint() {
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
  const standalone = navigator.standalone || matchMedia('(display-mode: standalone)').matches;
  if (ios && !standalone && !store.get('installHintShown', false)) {
    store.set('installHintShown', true);
    openSheet('#sheet-install');
  }
}

async function boot() {
  const res = await fetch('cards.json', { cache: 'no-cache' }).catch(() => null);
  DATA = res && res.ok ? await res.json() : await (await caches.match('cards.json'))?.json() ?? DATA;
  deckById = Object.fromEntries(DATA.decks.map((d) => [d.id, d]));
  if (view.filter === 'deck' && !deckById[view.deck]) view = { filter: 'mixed', deck: null };
  render(store.get('last', null));
  maybeInstallHint();
}
boot();

if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js');
