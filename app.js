'use strict';

/* ===== Modelos ===== */
const MODELS = [
  { id:'envelope', name:'Envelope Azul Royal', badge:'Premium',
    desc:'Envelope azul em tela cheia, relevo floral e selo de cera que abre ao toque.',
    effect:'confete', theme:'theme-blue' },
  { id:'livro', name:'Modelo Livro', badge:'Premium',
    desc:'Capa elegante com foto ao ar livre, páginas que viram, manual do convidado e dress code.',
    effect:'petalas', theme:'theme-light' },
  { id:'luxo', name:'Luxo com Laço', badge:'Premium',
    desc:'Fundo branco, laço de cetim enorme, iniciais douradas, dress code e música.',
    effect:'brilhos', theme:'theme-light' },
  { id:'igreja', name:'Igreja em Relevo', badge:'Premium',
    desc:'Igreja branca esculpida, nome do convidado, sino que abre as portas, RSVP e QR Code.',
    effect:'brilhos', theme:'theme-light' },
  { id:'foto', name:'Elegante Tela Cheia', badge:'Premium',
    desc:'Foto ocupando a tela, nomes em caligrafia, data e contagem regressiva, sem exagero.',
    effect:'coracoes', theme:'theme-dark' },
];
const modelById = id => MODELS.find(m => m.id === id) || MODELS[0];

/* ===== Estado (salvo no navegador) ===== */
const KEY = 'convites-digitais-v1';
const uid = () => Math.random().toString(36).slice(2, 9);
function defaultInvite(modelId) {
  return {
    id: uid(), model: modelId || 'envelope',
    bride: 'Zaya Souza', groom: 'Rubens',
    date: '', time: '', venue: '', city: '',
    message: 'Com a bênção de Deus e de nossas famílias, convidamos você para celebrar conosco o início da nossa história.',
    guest: '', effect: 'auto',
    dress: 'Traje social completo. Evite branco, por favor.',
    manual: 'Chegue com 30 minutos de antecedência. Durante a cerimônia, guarde o celular e viva o momento com a gente. Confirme sua presença até a data indicada no convite.',
  };
}
let state = load();
function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) { const s = JSON.parse(raw); if (s.invites && s.invites.length) return s; }
  } catch (e) { /* estado novo */ }
  return { invites: [defaultInvite('envelope')], rsvps: [], selectedId: null };
}
if (!state.selectedId || !state.invites.some(i => i.id === state.selectedId)) {
  state.selectedId = state.invites[0].id;
}
function save() { localStorage.setItem(KEY, JSON.stringify(state)); }
const selected = () => state.invites.find(i => i.id === state.selectedId) || state.invites[0];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const initials = inv => `${(inv.bride || 'Z').trim()[0] || 'Z'} & ${(inv.groom || 'R').trim()[0] || 'R'}`;
const couple = inv => `${inv.bride} & ${inv.groom}`;

function fmtDate(inv) {
  if (!inv.date) return 'Data a definir';
  const d = new Date(inv.date + 'T12:00:00');
  const txt = d.toLocaleDateString('pt-BR', { weekday:'long', day:'numeric', month:'long', year:'numeric' });
  return inv.time ? `${txt} · às ${inv.time}` : txt;
}
const place = inv => [inv.venue, inv.city].filter(Boolean).join(' — ') || 'Local a definir';

/* ===== Galeria e lista ===== */
const $ = id => document.getElementById(id);
function thumbScene(inv, model) {
  const names = `<div class="names">${esc(inv.bride)}<br>&amp; ${esc(inv.groom)}</div>`;
  switch (model.id) {
    case 'envelope': return `<div class="scene scene-envelope"><div class="mono">${esc(initials(inv))}</div><div class="seal">${esc(initials(inv))}</div><div class="hint">Toque no selo para abrir</div></div>`;
    case 'livro': return `<div class="scene scene-book"><div class="mono">${esc(initials(inv))}</div><p class="hint">Convidamos você para nosso casamento</p>${names}<div class="hint">Puxe aqui ›</div></div>`;
    case 'luxo': return `<div class="scene scene-luxo"><div class="mono">${esc(initials(inv))}</div><div class="bow"><i></i></div>${names}</div>`;
    case 'igreja': return `<div class="scene scene-igreja"><p class="hint">Um convite especial para</p><div class="names">${esc(inv.guest || 'Você')}</div>${churchSvg()}<div class="hint">Toque no sino para abrir</div></div>`;
    default: return `<div class="scene scene-foto"><div class="mono">${esc(initials(inv))}</div>${names}<div class="hint">${esc(fmtDate(inv))}</div></div>`;
  }
}
function churchSvg() {
  return `<svg class="church" viewBox="0 0 200 190" fill="none" stroke="#b39b63" stroke-width="2" aria-hidden="true">
    <path d="M100 8v22M88 19h24" stroke-linecap="round"/>
    <path d="M100 30 L128 78 H72 Z" fill="#fbf7ec"/>
    <rect x="58" y="78" width="84" height="96" fill="#fdfaf1"/>
    <circle cx="100" cy="102" r="15" fill="#f3e9cf"/>
    <circle cx="100" cy="102" r="7"/>
    <path d="M86 174v-34a14 14 0 0 1 28 0v34" fill="#f3e9cf"/>
    <path d="M66 150v-24a6 6 0 0 1 12 0v24M122 150v-24a6 6 0 0 1 12 0v24"/>
    <path d="M40 174h120M48 182h104" stroke-linecap="round"/>
    <path d="M30 174c8-26 4-44-4-62M170 174c-8-26-4-44 4-62" stroke="#cbb98d"/>
    <circle cx="26" cy="104" r="4" fill="#e8dcc0"/><circle cx="174" cy="104" r="4" fill="#e8dcc0"/>
    <circle cx="34" cy="132" r="3" fill="#e8dcc0"/><circle cx="166" cy="132" r="3" fill="#e8dcc0"/>
  </svg>`;
}
function renderGallery() {
  const base = selected();
  $('gallery').innerHTML = MODELS.map(m => `
    <button class="model-card" type="button" data-model="${m.id}">
      <span class="badge">${m.badge}</span>
      <div class="thumb">${thumbScene(base, m)}</div>
      <div class="meta"><h3>${m.name}</h3><p>${m.desc}</p><div class="use">Usar este modelo ›</div></div>
    </button>`).join('');
  document.querySelectorAll('[data-model]').forEach(el =>
    el.addEventListener('click', () => {
      const inv = defaultInvite(el.dataset.model);
      Object.assign(inv, { bride: base.bride, groom: base.groom, date: base.date, time: base.time,
        venue: base.venue, city: base.city, message: base.message, dress: base.dress, manual: base.manual, guest: base.guest });
      openViewer(inv, true);
    }));
}
function renderList() {
  $('inviteList').innerHTML = state.invites.map(inv => `
    <div class="invite-row">
      <div><h3>${esc(couple(inv))}</h3>
      <p>${modelById(inv.model).name} · ${esc(fmtDate(inv))} · ${esc(place(inv))}</p></div>
      <div class="actions">
        <button class="btn btn-gold" type="button" data-view="${inv.id}">Abrir convite</button>
        <button class="btn btn-ghost" type="button" data-edit="${inv.id}">Editar</button>
      </div>
    </div>`).join('');
  document.querySelectorAll('[data-view]').forEach(b => b.addEventListener('click', () => {
    const inv = state.invites.find(i => i.id === b.dataset.view); if (inv) openViewer(inv);
  }));
  document.querySelectorAll('[data-edit]').forEach(b => b.addEventListener('click', () => {
    state.selectedId = b.dataset.edit; save(); openAdmin();
  }));
  $('statInvites').textContent = state.invites.length;
  $('statRsvps').textContent = state.rsvps.length;
}

/* ===== Efeitos ===== */
const FX = {
  petalas:  { chars:['🌸','🌷','❀'], rise:false },
  brilhos:  { chars:['✦','✧','·'], rise:false },
  coracoes: { chars:['♥','♡'], rise:true },
  estrelas: { chars:['★','✦','✧'], rise:false },
  confete:  { chars:['🎉','✦','●','■'], rise:false },
};
function fxHtml(effect) {
  const fx = FX[effect]; if (!fx) return '';
  let spans = '';
  for (let i = 0; i < 26; i++) {
    const left = Math.random() * 100, delay = Math.random() * 9,
      dur = 6 + Math.random() * 7, size = .7 + Math.random() * 1.1;
    spans += `<span class="${fx.rise ? 'rise' : ''}" style="left:${left}%;animation-delay:${delay}s;animation-duration:${dur}s;font-size:${size}rem">${fx.chars[i % fx.chars.length]}</span>`;
  }
  return `<div class="fx" aria-hidden="true">${spans}</div>`;
}

/* ===== Conteúdo aberto do convite ===== */
function countdownHtml(inv) {
  if (!inv.date) return `<p>Contagem regressiva em breve — data a definir.</p>`;
  return `<div class="countdown" data-countdown="${inv.date}T${inv.time || '16:00'}:00">
    ${['Dias','Horas','Min','Seg'].map(u => `<div><strong>–</strong><span>${u}</span></div>`).join('')}
  </div>`;
}
function qrHtml(inv) {
  return `<div class="qr"><canvas width="220" height="220" data-qr="${esc(place(inv))}"></canvas></div>
          <p class="muted" style="color:inherit;opacity:.75">QR Code do local · ${esc(place(inv))}</p>`;
}
function detailsHtml(inv) {
  return `<section class="details">
    <p class="script">${esc(couple(inv))}</p>
    <p>${esc(inv.message)}</p>
    <h3>📅 Quando</h3><p>${esc(fmtDate(inv))}</p>${countdownHtml(inv)}
    <h3>📍 Onde</h3><p>${esc(place(inv))}</p>${qrHtml(inv)}
    <div class="card"><h3>👗 Dress code</h3><p>${esc(inv.dress)}</p></div>
    <div class="card"><h3>💌 Manual do convidado</h3><p>${esc(inv.manual)}</p></div>
    <div class="card"><h3>✅ Confirme sua presença</h3>
      <form class="rsvp-form" data-rsvp="${inv.id}">
        <label>Seu nome <input name="name" required autocomplete="name" placeholder="Nome completo"></label>
        <label>Você vai?
          <select name="going"><option value="sim">Sim, estarei lá! 🎉</option><option value="nao">Não poderei ir</option></select>
        </label>
        <label>Acompanhantes <input name="plus" type="number" min="0" max="10" value="0"></label>
        <button class="btn btn-gold" type="submit">Confirmar presença</button>
      </form>
    </div>
  </section>`;
}

/* ===== Capas por modelo ===== */
function coverHtml(inv) {
  const names = `<div class="names">${esc(inv.bride)}<br>&amp; ${esc(inv.groom)}</div>`;
  switch (inv.model) {
    case 'envelope': return `<section class="cover cover-envelope">
      <span class="floral" style="top:8%;left:8%">🌿</span><span class="floral" style="bottom:10%;right:8%">🌿</span>
      <p class="invite-line">Você foi convidado</p>
      <button class="seal" type="button" data-open aria-label="Abrir o envelope">${esc(initials(inv))}</button>
      <p class="invite-line">Toque no selo para abrir</p>${names}</section>`;
    case 'luxo': return `<section class="cover cover-luxo">
      <div class="mono" style="font-size:1.6rem;color:#b08d3e">${esc(initials(inv))}</div>
      <div class="bow"><i></i></div>
      <p class="invite-line">Convidamos você para nosso casamento</p>${names}
      <button class="btn btn-gold open-btn" type="button" data-open>Desatar o laço 🎀</button></section>`;
    case 'igreja': return `<section class="cover cover-igreja" id="churchCover">
      <p class="invite-line">Um convite especial para</p>
      <div class="names" style="font-size:2.4rem">${esc(inv.guest || 'Você')}</div>
      ${churchSvg()}
      <div class="doors"><div class="door left"></div><div class="door right"></div><div class="door-light"></div></div>
      <button class="bell-btn" type="button" data-open aria-label="Tocar o sino para abrir">🔔</button>
      <p class="invite-line">Toque no sino para abrir · melhor com som</p></section>`;
    case 'foto': return `<section class="cover cover-foto">
      <div class="mono">${esc(initials(inv))}</div>
      <p class="invite-line">Convidamos você para nosso casamento</p>${names}
      <p>${esc(fmtDate(inv))}</p>${countdownHtml(inv)}
      <button class="btn btn-gold open-btn" type="button" data-open>Abrir convite</button></section>`;
    default: return '';
  }
}
function bookHtml(inv) {
  const pages = [
    `<div class="mono">${esc(initials(inv))}</div>
     <p class="invite-line">Convidamos você para nosso casamento</p>
     <div class="names" style="font-family:'Great Vibes',cursive;font-size:2.8rem">${esc(inv.bride)}<br>&amp; ${esc(inv.groom)}</div>
     <p>${esc(fmtDate(inv))}</p><p>${esc(place(inv))}</p>`,
    `<h3>💌 Manual do convidado</h3><p>${esc(inv.manual)}</p>`,
    `<h3>👗 Dress code</h3><p>${esc(inv.dress)}</p><h3>📍 Local</h3><p>${esc(place(inv))}</p>${qrHtml(inv)}`,
  ];
  return `<div class="book-pages">
    ${pages.map((p, i) => `<section class="book-page${i === 0 ? ' active' : ''}">${p}</section>`).join('')}
    <div class="book-nav">
      <button class="btn btn-ghost" type="button" data-page="-1" style="color:#4a3a18;border-color:rgba(138,109,47,.5)">‹ Voltar</button>
      <span data-page-label>Página 1 de ${pages.length}</span>
      <button class="btn btn-gold" type="button" data-page="1">Virar página ›</button>
    </div>
    ${detailsHtml(inv)}
  </div>`;
}

/* ===== Visualizador ===== */
let countdownTimer = null;
function openViewer(inv, isPreview) {
  const model = modelById(inv.model);
  const effect = inv.effect === 'auto' ? model.effect : inv.effect;
  const stage = $('inviteStage');
  if (inv.model === 'livro') {
    stage.innerHTML = `<div class="invite ${model.theme}">${fxHtml(effect)}
      <section class="cover cover-book">
        <div class="mono">${esc(initials(inv))}</div>
        <p class="invite-line">Convidamos você para nosso casamento</p>
        <div class="names">${esc(inv.bride)}<br>&amp; ${esc(inv.groom)}</div>
        <button class="btn btn-gold open-btn" type="button" data-open>Abrir o livro 📖</button>
        <div class="page-curl"></div>
      </section>
      <div data-body hidden>${bookHtml(inv)}</div></div>`;
  } else {
    stage.innerHTML = `<div class="invite ${model.theme}">${fxHtml(effect)}
      ${coverHtml(inv)}<div data-body hidden>${detailsHtml(inv)}</div></div>`;
  }
  $('viewer').hidden = false;
  document.body.style.overflow = 'hidden';
  stage.scrollTop = 0;

  const openBtn = stage.querySelector('[data-open]');
  if (openBtn) openBtn.addEventListener('click', () => {
    const church = stage.querySelector('#churchCover');
    if (church) church.classList.add('opened');
    const body = stage.querySelector('[data-body]');
    setTimeout(() => {
      body.hidden = false;
      body.scrollIntoView({ behavior:'smooth' });
      startCountdowns(stage); drawQrs(stage); bindRsvp(stage);
    }, church ? 900 : 250);
  });
  // Livro: virar páginas
  let page = 0;
  const bookPages = stage.querySelectorAll('.book-page');
  stage.querySelectorAll('[data-page]').forEach(btn => btn.addEventListener('click', () => {
    page = Math.min(bookPages.length - 1, Math.max(0, page + Number(btn.dataset.page)));
    bookPages.forEach((p, i) => p.classList.toggle('active', i === page));
    const label = stage.querySelector('[data-page-label]');
    if (label) label.textContent = `Página ${page + 1} de ${bookPages.length}`;
  }));
  startCountdowns(stage); drawQrs(stage); bindRsvp(stage);
  if (isPreview) toast('Prévia do modelo — edite e salve no painel adm 💌');
}
function closeViewer() {
  $('viewer').hidden = true;
  document.body.style.overflow = '';
  clearInterval(countdownTimer);
}
$('viewerClose').addEventListener('click', closeViewer);
$('viewer').addEventListener('click', e => { if (e.target === $('viewer')) closeViewer(); });

function startCountdowns(root) {
  clearInterval(countdownTimer);
  const tick = () => root.querySelectorAll('[data-countdown]').forEach(el => {
    let diff = Math.max(0, new Date(el.dataset.countdown) - Date.now());
    const d = Math.floor(diff / 864e5), h = Math.floor(diff / 36e5) % 24,
          m = Math.floor(diff / 6e4) % 60, s = Math.floor(diff / 1e3) % 60;
    el.querySelectorAll('strong').forEach((n, i) => n.textContent = [d, h, m, s][i]);
  });
  tick(); countdownTimer = setInterval(tick, 1000);
}
/* QR decorativo determinístico a partir do texto do local */
function drawQrs(root) {
  root.querySelectorAll('canvas[data-qr]').forEach(cv => {
    const ctx = cv.getContext('2d'), N = 25, cell = cv.width / N;
    let seed = 0; for (const ch of cv.dataset.qr) seed = (seed * 31 + ch.charCodeAt(0)) >>> 0;
    const rnd = () => (seed = (seed * 1103515245 + 12345) >>> 0) / 4294967296;
    ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, cv.width, cv.height);
    ctx.fillStyle = '#2a2110';
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++)
      if (rnd() > .52) ctx.fillRect(x * cell, y * cell, cell, cell);
    const eye = (x, y) => { ctx.fillStyle = '#2a2110'; ctx.fillRect(x*cell, y*cell, cell*7, cell*7);
      ctx.fillStyle = '#fff'; ctx.fillRect((x+1)*cell, (y+1)*cell, cell*5, cell*5);
      ctx.fillStyle = '#2a2110'; ctx.fillRect((x+2)*cell, (y+2)*cell, cell*3, cell*3); };
    eye(0, 0); eye(N - 7, 0); eye(0, N - 7);
  });
}
function bindRsvp(root) {
  root.querySelectorAll('[data-rsvp]').forEach(form => {
    if (form.dataset.bound) return; form.dataset.bound = '1';
    form.addEventListener('submit', e => {
      e.preventDefault();
      const fd = new FormData(form);
      state.rsvps.push({ id: uid(), inviteId: form.dataset.rsvp,
        name: fd.get('name'), going: fd.get('going'), plus: Number(fd.get('plus') || 0),
        at: new Date().toISOString() });
      save(); renderList(); renderRsvps();
      toast(fd.get('going') === 'sim' ? 'Presença confirmada! ♥' : 'Resposta registrada. Obrigado!');
      form.reset();
    });
  });
}

/* ===== Painel adm ===== */
const FIELDS = { fModel:'model', fBride:'bride', fGroom:'groom', fDate:'date', fTime:'time',
  fVenue:'venue', fCity:'city', fMessage:'message', fGuest:'guest', fEffect:'effect',
  fDress:'dress', fManual:'manual' };
function fillAdmin() {
  const inv = selected();
  $('fModel').innerHTML = MODELS.map(m => `<option value="${m.id}">${m.name}</option>`).join('');
  for (const [id, key] of Object.entries(FIELDS)) $(id).value = inv[key] ?? '';
  $('adminList').innerHTML = state.invites.map(i => `
    <button class="admin-item${i.id === inv.id ? ' active' : ''}" type="button" data-admin="${i.id}">
      <strong>${esc(couple(i))}</strong><span>${modelById(i.model).name} · ${esc(fmtDate(i))}</span>
    </button>`).join('');
  document.querySelectorAll('[data-admin]').forEach(b => b.addEventListener('click', () => {
    state.selectedId = b.dataset.admin; save(); fillAdmin();
  }));
  renderRsvps();
}
function renderRsvps() {
  const box = $('rsvpList'); if (!box) return;
  box.innerHTML = state.rsvps.length
    ? '<ul>' + state.rsvps.slice().reverse().map(r =>
        `<li>${r.going === 'sim' ? '✅' : '❌'} <strong>${esc(r.name)}</strong>${r.plus ? ` +${r.plus}` : ''}</li>`).join('') + '</ul>'
    : '<p class="muted">Nenhuma confirmação ainda.</p>';
}
function openAdmin() { fillAdmin(); $('admin').hidden = false; document.body.style.overflow = 'hidden'; }
function closeAdmin() { $('admin').hidden = true; document.body.style.overflow = ''; renderGallery(); renderList(); }
$('openAdminTop').addEventListener('click', openAdmin);
$('openAdminHero').addEventListener('click', openAdmin);
$('adminClose').addEventListener('click', closeAdmin);
$('admin').addEventListener('click', e => { if (e.target === $('admin')) closeAdmin(); });

for (const [id, key] of Object.entries(FIELDS)) {
  $(id).addEventListener('input', () => {
    selected()[key] = $(id).value; save();
    $('savedNote').textContent = 'Salvo ✓ ' + new Date().toLocaleTimeString('pt-BR');
    renderList();
    if (key === 'model' || key === 'bride' || key === 'groom') fillAdminKeepFocus(id);
  });
}
function fillAdminKeepFocus(id) {
  const el = $(id), pos = el.selectionStart;
  fillAdmin();
  const again = $(id); again.focus();
  try { again.setSelectionRange(pos, pos); } catch (e) { /* select */ }
}
$('addInvite').addEventListener('click', () => {
  const inv = defaultInvite('envelope');
  state.invites.push(inv); state.selectedId = inv.id; save();
  fillAdmin(); renderList(); toast('Novo convite criado 💌');
});
$('duplicateInvite').addEventListener('click', () => {
  const copy = { ...selected(), id: uid() };
  state.invites.push(copy); state.selectedId = copy.id; save();
  fillAdmin(); renderList(); toast('Convite duplicado ✓');
});
$('deleteInvite').addEventListener('click', () => {
  if (state.invites.length === 1) { toast('Você precisa de pelo menos um convite.'); return; }
  if (!confirm('Excluir este convite?')) return;
  state.invites = state.invites.filter(i => i.id !== state.selectedId);
  state.selectedId = state.invites[0].id; save();
  fillAdmin(); renderList(); toast('Convite excluído.');
});
$('previewInvite').addEventListener('click', () => { closeAdmin(); openViewer(selected()); });

/* ===== Toast e início ===== */
let toastTimer = null;
function toast(msg) {
  const t = $('toast'); t.textContent = msg; t.hidden = false;
  clearTimeout(toastTimer); toastTimer = setTimeout(() => t.hidden = true, 3400);
}
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') { closeViewer(); if (!$('admin').hidden) closeAdmin(); }
});
save(); renderGallery(); renderList();
