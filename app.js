'use strict';

/* ===== Modelos ===== */
const MODELS = [
  { id:'envelope', name:'Envelope Azul Royal', badge:'Premium',
    desc:'Envelope azul em tela cheia, damasco em relevo, ramos florais e selo de cera que abre ao toque.',
    effect:'confete', theme:'theme-blue' },
  { id:'livro', name:'Modelo Livro', badge:'Premium',
    desc:'Capa com foto em arco dourado, lombada, fita marcadora e páginas que viram: manual e dress code.',
    effect:'petalas', theme:'theme-light' },
  { id:'luxo', name:'Luxo com Laço', badge:'Premium',
    desc:'Cetim branco, laço enorme com pérola no centro, guirlanda com iniciais douradas e fios de pérolas.',
    effect:'brilhos', theme:'theme-light' },
  { id:'igreja', name:'Igreja em Relevo', badge:'Premium',
    desc:'Igreja branca esculpida com vitral colorido, nome do convidado, sino que abre as portas com luz, RSVP e QR Code.',
    effect:'brilhos', theme:'theme-light' },
  { id:'foto', name:'Elegante Tela Cheia', badge:'Premium',
    desc:'Foto cinematográfica ocupando a tela, brasão com alianças, nomes em caligrafia e contagem regressiva.',
    effect:'coracoes', theme:'theme-dark' },
];
const modelById = id => MODELS.find(m => m.id === id) || MODELS[0];
const PHOTOS = {
  capa: 'https://images.unsplash.com/photo-1519741497674-611481863552?q=80&w=1000&auto=format&fit=crop',
  arco: 'https://images.unsplash.com/photo-1583939003579-730e3918a45a?q=80&w=800&auto=format&fit=crop',
  tela: 'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?q=80&w=1000&auto=format&fit=crop',
  maos: 'https://images.unsplash.com/photo-1465495976277-4387d4b0b4c6?q=80&w=700&auto=format&fit=crop',
  aliancas: 'https://images.unsplash.com/photo-1606800052052-a08af7148866?q=80&w=700&auto=format&fit=crop',
  festa: 'https://images.unsplash.com/photo-1522673607200-164d1b6ce486?q=80&w=700&auto=format&fit=crop',
};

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
const namesHtml = inv => `${esc(inv.bride)}<br><span class="amp">&amp;</span> ${esc(inv.groom)}`;

function fmtDate(inv) {
  if (!inv.date) return 'Data a definir';
  const d = new Date(inv.date + 'T12:00:00');
  const txt = d.toLocaleDateString('pt-BR', { weekday:'long', day:'numeric', month:'long', year:'numeric' });
  return inv.time ? `${txt} · às ${inv.time}` : txt;
}
const place = inv => [inv.venue, inv.city].filter(Boolean).join(' — ') || 'Local a definir';
const $ = id => document.getElementById(id);
const divider = '<div class="divider" aria-hidden="true"><span>✦</span></div>';
const frame = '<div class="frame" aria-hidden="true"></div>' +
  '<span class="corner tl" aria-hidden="true">❦</span><span class="corner tr" aria-hidden="true">❦</span>' +
  '<span class="corner bl" aria-hidden="true">❦</span><span class="corner br" aria-hidden="true">❦</span>';

/* ===== Ornamentos em SVG ===== */
function branchSvg(cls, tone) {
  const leaf = tone === 'gold' ? '#d9b968' : '#9db9ff';
  const deep = tone === 'gold' ? '#a8842f' : '#5f83e8';
  const rose = tone === 'gold' ? '#e9cf8f' : '#c7d7ff';
  let leaves = '', roses = '';
  const pts = [[26,120,-38],[44,96,-30],[64,74,-24],[86,54,-16],[110,38,-8],[134,26,0]];
  for (const [x,y,r] of pts) {
    leaves += `<ellipse cx="${x}" cy="${y}" rx="17" ry="7" fill="${leaf}" opacity=".85" transform="rotate(${r} ${x} ${y})"/>
               <ellipse cx="${x+9}" cy="${y+13}" rx="13" ry="5.5" fill="${deep}" opacity=".8" transform="rotate(${r+52} ${x+9} ${y+13})"/>`;
  }
  for (const [x,y,s] of [[30,132,13],[72,84,10],[118,44,8],[150,24,6]]) {
    roses += `<g transform="translate(${x} ${y})">
      <circle r="${s}" fill="${rose}" opacity=".95"/><circle r="${s*.68}" fill="none" stroke="${deep}" stroke-width="1.6" opacity=".8"/>
      <path d="M${-s*.45} 0a${s*.45} ${s*.45} 0 1 1 ${s*.45} ${s*.45}a${s*.3} ${s*.3} 0 1 0 ${-s*.3} ${-s*.3}" fill="none" stroke="${deep}" stroke-width="1.5"/></g>`;
  }
  return `<svg class="branch ${cls}" viewBox="0 0 175 160" aria-hidden="true">
    <path d="M8 152 C40 104 84 52 166 12" fill="none" stroke="${deep}" stroke-width="3" stroke-linecap="round"/>
    <path d="M34 116 C58 116 76 104 88 86M76 72 C98 74 114 64 124 48" fill="none" stroke="${deep}" stroke-width="2.2" stroke-linecap="round"/>
    ${leaves}${roses}</svg>`;
}
function bowSvg() {
  return `<svg class="bow-svg" viewBox="0 0 360 300" aria-hidden="true">
    <defs>
      <linearGradient id="satinL" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#ffffff"/><stop offset=".38" stop-color="#f3ead9"/>
        <stop offset=".62" stop-color="#d9cbae"/><stop offset=".82" stop-color="#fffdf6"/><stop offset="1" stop-color="#cbbd97"/>
      </linearGradient>
      <linearGradient id="satinR" x1="1" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#ffffff"/><stop offset=".38" stop-color="#f3ead9"/>
        <stop offset=".62" stop-color="#d9cbae"/><stop offset=".82" stop-color="#fffdf6"/><stop offset="1" stop-color="#cbbd97"/>
      </linearGradient>
      <radialGradient id="pearl" cx=".34" cy=".28" r=".9">
        <stop offset="0" stop-color="#ffffff"/><stop offset=".45" stop-color="#f6ecd8"/>
        <stop offset=".78" stop-color="#d8c49a"/><stop offset="1" stop-color="#b39b63"/>
      </radialGradient>
    </defs>
    <path d="M168 150 C120 196 96 244 88 292 L132 268 L158 296 C166 244 172 196 176 158 Z" fill="url(#satinL)" stroke="#c9b98f"/>
    <path d="M192 150 C240 196 264 244 272 292 L228 268 L202 296 C194 244 188 196 184 158 Z" fill="url(#satinR)" stroke="#c9b98f"/>
    <path d="M176 138 C118 62 52 34 22 58 C-4 80 14 140 62 158 C104 174 150 162 178 150 Z" fill="url(#satinL)" stroke="#c9b98f"/>
    <path d="M184 138 C242 62 308 34 338 58 C364 80 346 140 298 158 C256 174 210 162 182 150 Z" fill="url(#satinR)" stroke="#c9b98f"/>
    <path d="M170 140 C128 92 84 66 48 72 C78 96 118 122 168 148 Z" fill="#fff" opacity=".55"/>
    <path d="M190 140 C232 92 276 66 312 72 C282 96 242 122 192 148 Z" fill="#fff" opacity=".55"/>
    <path d="M62 150 C104 132 142 134 172 146 M298 150 C256 132 218 134 188 146" fill="none" stroke="#c9b98f" stroke-width="2" opacity=".7"/>
    <rect x="160" y="124" width="40" height="46" rx="15" fill="url(#satinL)" stroke="#c9b98f"/>
    <path d="M168 128v38M180 126v42M192 128v38" stroke="#d9cbae" stroke-width="3" opacity=".8"/>
    <circle cx="180" cy="147" r="17" fill="url(#pearl)" stroke="#b39b63"/>
    <circle cx="173" cy="140" r="5" fill="#fff" opacity=".95"/>
  </svg>`;
}
function wreathSvg() {
  let leaves = '';
  for (let i = 0; i < 15; i++) {
    const a = (i / 14) * Math.PI * 1.62 + Math.PI * .69;
    const x = 80 + Math.cos(a) * 66, y = 80 + Math.sin(a) * 66;
    const deg = a * 180 / Math.PI + 90;
    leaves += `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="13" ry="5" fill="${i % 2 ? '#c9a24b' : '#a8842f'}" transform="rotate(${deg.toFixed(0)} ${x.toFixed(1)} ${y.toFixed(1)})"/>`;
    const a2 = Math.PI - a, x2 = 80 + Math.cos(a2) * 66, y2 = 80 + Math.sin(a2) * 66;
    leaves += `<ellipse cx="${x2.toFixed(1)}" cy="${y2.toFixed(1)}" rx="13" ry="5" fill="${i % 2 ? '#a8842f' : '#c9a24b'}" transform="rotate(${(-deg).toFixed(0)} ${x2.toFixed(1)} ${y2.toFixed(1)})"/>`;
  }
  return `<svg viewBox="0 0 160 160" aria-hidden="true">
    <circle cx="80" cy="80" r="58" fill="none" stroke="#c9a24b" stroke-width="1.4" opacity=".75"/>
    ${leaves}<circle cx="80" cy="146" r="4" fill="#c9a24b"/></svg>`;
}
function pearlStrand(cls) {
  let pearls = '';
  for (let i = 0; i < 11; i++) {
    const t = i / 10, x = 8 + t * 112, y = 8 + Math.sin(t * Math.PI) * 62 + t * 26;
    pearls += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(6.5 - Math.abs(t - .5) * 3).toFixed(1)}" fill="url(#pearlS)" stroke="#c9b98f" stroke-width=".6"/>`;
  }
  return `<svg class="pearl-strand ${cls}" viewBox="0 0 130 110" aria-hidden="true">
    <defs><radialGradient id="pearlS" cx=".34" cy=".28" r=".9">
      <stop offset="0" stop-color="#fff"/><stop offset=".55" stop-color="#f6ecd8"/><stop offset="1" stop-color="#c9b98f"/>
    </radialGradient></defs>
    <path d="M8 8 Q64 92 120 34" fill="none" stroke="#c9b98f" stroke-width="1.4"/>${pearls}</svg>`;
}
function doveSvg(cls) {
  return `<svg class="dove ${cls}" viewBox="0 0 64 48" aria-hidden="true">
    <path d="M6 34 C18 30 26 22 30 12 C34 4 44 2 50 8 L58 6 L52 13 C54 24 46 36 32 40 C22 43 12 40 6 34 Z" fill="#fffdf6" stroke="#d9cbae"/>
    <path d="M28 20 C20 8 10 4 2 8 C10 16 18 22 28 24 Z" fill="#f6ecd8" stroke="#d9cbae"/>
    <circle cx="47" cy="10" r="1.8" fill="#5a4517"/>
    <path d="M14 38 L4 46 M20 40 L12 47" stroke="#d9cbae" stroke-width="2.4" stroke-linecap="round"/></svg>`;
}
function ringsSvg() {
  return `<svg viewBox="0 0 120 120" aria-hidden="true">
    <defs><linearGradient id="ringGold" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#fff3c4"/><stop offset=".5" stop-color="#c9a24b"/><stop offset="1" stop-color="#8a6d2f"/>
    </linearGradient></defs>
    <circle cx="60" cy="60" r="54" fill="rgba(10,8,5,.38)" stroke="url(#ringGold)" stroke-width="1.6"/>
    <circle cx="60" cy="60" r="47" fill="none" stroke="url(#ringGold)" stroke-width=".8" opacity=".8"/>
    <circle cx="47" cy="34" r="13" fill="none" stroke="url(#ringGold)" stroke-width="4"/>
    <circle cx="73" cy="34" r="13" fill="none" stroke="url(#ringGold)" stroke-width="4"/>
    <path d="M47 14 l5 7 -5 6 -5 -6 Z" fill="#fff8dd" stroke="#c9a24b"/>
  </svg>`;
}

function churchSvg() {
  let petals = '';
  for (let i = 0; i < 12; i++) {
    const a = i * Math.PI / 6;
    const x = 150 + Math.cos(a) * 21, y = 158 + Math.sin(a) * 21;
    const colors = ['#7aa2ff','#ffb3c8','#ffe08a','#9fe3c0'];
    petals += `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="9" ry="5" fill="${colors[i % 4]}" opacity=".9" transform="rotate(${(a * 180 / Math.PI).toFixed(0)} ${x.toFixed(1)} ${y.toFixed(1)})"/>`;
  }
  let flowers = '';
  for (const [x,y] of [[38,238],[52,206],[34,176],[262,238],[248,206],[266,176],[70,262],[230,262]]) {
    flowers += `<g transform="translate(${x} ${y})"><circle r="7" fill="#fff" stroke="#d9cbae"/>
      <circle cx="-6" cy="3" r="5" fill="#fbe9f0"/><circle cx="6" cy="3" r="5" fill="#fbe9f0"/>
      <circle r="2.6" fill="#e9cf8f"/></g>`;
  }
  return `<svg class="church-svg" viewBox="0 0 300 300" aria-hidden="true">
    <defs>
      <linearGradient id="stone" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#fffdf6"/><stop offset=".6" stop-color="#f4ead2"/><stop offset="1" stop-color="#e2d2ac"/>
      </linearGradient>
      <linearGradient id="doorWood" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stop-color="#8a5a33"/><stop offset=".5" stop-color="#b07a45"/><stop offset="1" stop-color="#7c4f2a"/>
      </linearGradient>
      <radialGradient id="glass" cx=".5" cy=".42" r=".75">
        <stop offset="0" stop-color="#fff6d8"/><stop offset=".55" stop-color="#cfe0ff"/><stop offset="1" stop-color="#8fb0f0"/>
      </radialGradient>
    </defs>
    <path d="M26 282 C34 220 30 168 14 118 C34 160 44 214 44 282 Z" fill="#7d9b6a"/>
    <path d="M274 282 C266 220 270 168 286 118 C266 160 256 214 256 282 Z" fill="#7d9b6a"/>
    <path d="M150 6v30M136 20h28" stroke="#b08d3e" stroke-width="5" stroke-linecap="round"/>
    <path d="M150 34 L188 104 H112 Z" fill="url(#stone)" stroke="#c9b98f" stroke-width="2"/>
    <path d="M150 52 a13 17 0 0 1 13 17v18h-26V69a13 17 0 0 1 13-17Z" fill="#3a2c14"/>
    <path d="M143 66a7 9 0 0 1 14 0l2 12h-18Z" fill="#e9cf8f"/>
    <rect x="86" y="104" width="128" height="164" fill="url(#stone)" stroke="#c9b98f" stroke-width="2"/>
    <path d="M78 104 L150 66 L222 104" fill="none" stroke="#b08d3e" stroke-width="4" stroke-linejoin="round"/>
    <rect x="58" y="150" width="34" height="118" fill="url(#stone)" stroke="#c9b98f" stroke-width="2"/>
    <rect x="208" y="150" width="34" height="118" fill="url(#stone)" stroke="#c9b98f" stroke-width="2"/>
    <path d="M75 122 L96 152 H54 Z M225 122 L246 152 H204 Z" fill="url(#stone)" stroke="#c9b98f" stroke-width="2"/>
    <path d="M75 104v18M67 112h16M225 104v18M217 112h16" stroke="#b08d3e" stroke-width="3.4" stroke-linecap="round"/>
    <circle cx="150" cy="158" r="34" fill="url(#glass)" stroke="#b08d3e" stroke-width="3"/>
    ${petals}<circle cx="150" cy="158" r="11" fill="#fff3c4" stroke="#b08d3e" stroke-width="2"/>
    <path d="M96 240v-44a11 15 0 0 1 22 0v44Z M182 240v-44a11 15 0 0 1 22 0v44Z" fill="url(#glass)" stroke="#b08d3e" stroke-width="2"/>
    <path d="M107 182v58M96 210h22M193 182v58M182 210h22" stroke="#b08d3e" stroke-width="1.6"/>
    <path d="M122 268v-52a28 34 0 0 1 56 0v52Z" fill="url(#doorWood)" stroke="#6d4525" stroke-width="2.4"/>
    <path d="M150 184v84M130 214h40M130 240h40" stroke="#5f3c20" stroke-width="2"/>
    <circle cx="141" cy="232" r="4" fill="#e9cf8f"/><circle cx="159" cy="232" r="4" fill="#e9cf8f"/>
    <path d="M104 268h92M92 280h116M78 292h144" stroke="#c9b98f" stroke-width="5" stroke-linecap="round"/>
    ${flowers}
  </svg>`;
}
function sparkles(n) {
  let s = '';
  for (let i = 0; i < n; i++) {
    const size = 5 + Math.random() * 9;
    s += `<span class="sparkle-dot" style="left:${(Math.random() * 94).toFixed(1)}%;top:${(Math.random() * 92).toFixed(1)}%;width:${size.toFixed(0)}px;height:${size.toFixed(0)}px;animation-delay:${(Math.random() * 2.8).toFixed(1)}s"></span>`;
  }
  return s;
}

/* ===== Capas por modelo ===== */
function coverHtml(inv, mini) {
  const open = mini ? '' : ' data-open';
  switch (inv.model) {
    case 'envelope': return `<section class="cover cover-envelope">
      <div class="flap top"></div><div class="flap bottom"></div><div class="flap left"></div><div class="flap right"></div>
      <div class="flap-edge"></div>
      ${branchSvg('tl')}${branchSvg('tr')}${branchSvg('bl')}${branchSvg('br')}
      <div class="letter">${esc(initials(inv))}</div>
      <p class="invite-line reveal">✦ Você foi convidado ✦</p>
      <div class="seal-wrap reveal d1"><div class="seal-glow"></div>
        <button class="seal" type="button"${open} aria-label="Abrir o envelope">${esc(initials(inv))}</button></div>
      <p class="tap-hint reveal d2">Toque no selo para abrir</p>
      <div class="names gold-text reveal d3">${namesHtml(inv)}</div>
      <div class="shine"></div></section>`;
    case 'livro': return `<section class="cover cover-book">
      <div class="spine"></div><div class="ribbon"></div>
      <div class="mono gold-text reveal">${esc(initials(inv))}</div>
      ${divider}
      <p class="invite-line reveal d1">Convidamos você para<br>nosso casamento</p>
      <div class="arch-photo reveal d2"><img src="${PHOTOS.arco}" alt="" loading="lazy"></div>
      <div class="names reveal d3">${namesHtml(inv)}</div>
      ${mini ? '<p class="tap-hint">Puxe aqui para abrir ›</p>'
             : `<button class="btn btn-gold open-btn" type="button" data-open>Abrir o livro 📖</button>`}
      <div class="page-curl"></div><div class="shine"></div></section>`;
    case 'luxo': return `<section class="cover cover-luxo">
      ${frame}${pearlStrand('l')}${pearlStrand('r')}${sparkles(16)}
      <div class="wreath reveal">${wreathSvg()}<div class="mono gold-text">${esc(initials(inv))}</div></div>
      ${bowSvg()}
      <p class="invite-line reveal d2">Convidamos você para nosso casamento</p>
      <div class="names reveal d3">${namesHtml(inv)}</div>
      ${mini ? '' : '<button class="btn btn-gold open-btn" type="button" data-open>Desatar o laço 🎀</button>'}
      <div class="shine"></div></section>`;
    case 'igreja': return `<section class="cover cover-igreja" id="churchCover">
      ${frame}${doveSvg('d1')}${doveSvg('d2')}${sparkles(12)}
      <p class="invite-line reveal">Um convite especial para</p>
      <div class="guest-name reveal d1">${esc(inv.guest || 'Você')}</div>
      <div class="church-wrap reveal d2"><div class="rays"></div>${churchSvg()}<div class="door-light"></div></div>
      ${mini ? '<p class="tap-hint">Toque no sino para abrir</p>' :
        `<button class="bell-btn" type="button" data-open aria-label="Tocar o sino para abrir">🔔</button>
         <p class="tap-hint">Toque no sino para abrir · melhor com som</p>`}
      <div class="shine"></div></section>`;
    default: return `<section class="cover cover-foto">
      <div class="photo-bg"><img src="${PHOTOS.tela}" alt="" loading="lazy"></div>
      ${frame}
      <div class="crest-rings reveal">${ringsSvg()}<div class="mono gold-text">${esc(initials(inv))}</div></div>
      <p class="invite-line reveal d1">Convidamos você para nosso casamento</p>
      <div class="names reveal d2">${namesHtml(inv)}</div>
      ${divider}
      <p class="date-line reveal d3">${esc(fmtDate(inv))}</p>
      ${mini ? '' : '<button class="btn btn-gold open-btn" type="button" data-open>Abrir convite</button>'}
      <div class="shine"></div></section>`;
  }
}

/* ===== Interior, galeria e lista ===== */
function countdownHtml(inv) {
  if (!inv.date) return '<p>Contagem regressiva em breve — data a definir.</p>';
  return `<div class="countdown" data-countdown="${inv.date}T${inv.time || '16:00'}:00">
    ${['Dias','Horas','Min','Seg'].map(u => `<div><strong>–</strong><span>${u}</span></div>`).join('')}</div>`;
}
function qrHtml(inv) {
  return `<div class="qr"><canvas width="220" height="220" data-qr="${esc(place(inv))}"></canvas></div>
          <p class="muted">QR Code do local · ${esc(place(inv))}</p>`;
}
function detailsHtml(inv) {
  return `<section class="details">
    <p class="invite-line">Com alegria, convidamos você</p>
    <p class="script gold-text">${esc(couple(inv))}</p>
    ${divider}
    <p class="message">${esc(inv.message)}</p>
    <div class="photo-strip" aria-hidden="true">
      <img src="${PHOTOS.maos}" alt="" loading="lazy"><img src="${PHOTOS.aliancas}" alt="" loading="lazy"><img src="${PHOTOS.festa}" alt="" loading="lazy">
    </div>
    <div class="detail-card"><div class="detail-icon">📅</div><h3>Quando</h3>
      <p>${esc(fmtDate(inv))}</p>${countdownHtml(inv)}</div>
    <div class="detail-card"><div class="detail-icon">📍</div><h3>Onde</h3>
      <p>${esc(place(inv))}</p>${qrHtml(inv)}</div>
    <div class="detail-card"><div class="detail-icon">👗</div><h3>Dress code</h3><p>${esc(inv.dress)}</p></div>
    <div class="detail-card"><div class="detail-icon">💌</div><h3>Manual do convidado</h3><p>${esc(inv.manual)}</p></div>
    <div class="detail-card"><div class="detail-icon">✅</div><h3>Confirme sua presença</h3>
      <form class="rsvp-form" data-rsvp="${inv.id}">
        <label>Seu nome <input name="name" required autocomplete="name" placeholder="Nome completo"></label>
        <label>Você vai?
          <select name="going"><option value="sim">Sim, estarei lá! 🎉</option><option value="nao">Não poderei ir</option></select>
        </label>
        <label>Acompanhantes <input name="plus" type="number" min="0" max="10" value="0"></label>
        <button class="btn btn-gold" type="submit">Confirmar presença</button>
      </form>
    </div>
    ${divider}
    <p class="script" style="font-size:2.1rem">${esc(couple(inv))}</p>
  </section>`;
}
function bookHtml(inv) {
  const pages = [
    `<div class="mono" style="text-align:center;font-size:1.4rem;color:#7c5f24">${esc(initials(inv))}</div>${divider}
     <p class="invite-line" style="text-align:center;color:#8a6d2f">Convidamos você para nosso casamento</p>
     <div class="names" style="text-align:center;color:#4a3a18;margin:.8rem 0">${namesHtml(inv)}</div>
     <p style="text-align:center">${esc(fmtDate(inv))}<br>${esc(place(inv))}</p>
     <p class="dropcap" style="margin-top:1rem">${esc(inv.message)}</p>`,
    `<h3>💌 Manual do convidado</h3><p class="dropcap">${esc(inv.manual)}</p>
     <h3>📅 Quando</h3><p>${esc(fmtDate(inv))}</p>${countdownHtml(inv)}`,
    `<h3>👗 Dress code</h3><p>${esc(inv.dress)}</p>
     <h3>📍 Local</h3><p>${esc(place(inv))}</p>${qrHtml(inv)}`,
  ];
  return `<div class="book-pages">
    ${pages.map((p, i) => `<section class="book-page${i === 0 ? ' active' : ''}">${p}</section>`).join('')}
    <div class="book-nav">
      <button class="btn btn-ghost" type="button" data-page="-1">‹ Voltar</button>
      <span data-page-label>Página 1 de ${pages.length}</span>
      <button class="btn btn-gold" type="button" data-page="1">Virar página ›</button>
    </div>
    ${detailsHtml(inv)}
  </div>`;
}
function renderGallery() {
  const base = selected();
  $('gallery').innerHTML = MODELS.map(m => {
    const inv = { ...base, model: m.id };
    return `<button class="model-card" type="button" data-model="${m.id}">
      <span class="badge">${m.badge}</span>
      <div class="thumb">${coverHtml(inv, true)}</div>
      <div class="meta"><h3>${m.name}</h3><p>${m.desc}</p><div class="use">Usar este modelo ›</div></div>
    </button>`;
  }).join('');
  document.querySelectorAll('[data-model]').forEach(el =>
    el.addEventListener('click', () => {
      const inv = defaultInvite(el.dataset.model);
      Object.assign(inv, { bride: base.bride, groom: base.groom, date: base.date, time: base.time,
        venue: base.venue, city: base.city, message: base.message, dress: base.dress,
        manual: base.manual, guest: base.guest });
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
  petalas:  { chars:['🌸','🌷','❀','✿'], rise:false },
  brilhos:  { chars:['✦','✧','✺','·'], rise:false },
  coracoes: { chars:['♥','♡','❤'], rise:true },
  estrelas: { chars:['★','✦','✧'], rise:false },
  confete:  { chars:['🎉','✦','●','■','◆'], rise:false },
};
function fxHtml(effect) {
  const fx = FX[effect]; if (!fx) return '';
  let spans = '';
  for (let i = 0; i < 30; i++) {
    const left = Math.random() * 100, delay = -Math.random() * 12,
      dur = 6.5 + Math.random() * 7, size = .75 + Math.random() * 1.15;
    spans += `<span class="${fx.rise ? 'rise' : ''}" style="left:${left.toFixed(1)}%;animation-delay:${delay.toFixed(1)}s;animation-duration:${dur.toFixed(1)}s;font-size:${size.toFixed(2)}rem">${fx.chars[i % fx.chars.length]}</span>`;
  }
  return `<div class="fx" aria-hidden="true">${spans}</div>`;
}

/* ===== Visualizador ===== */
let countdownTimer = null;
function openViewer(inv, isPreview) {
  const model = modelById(inv.model);
  const effect = inv.effect === 'auto' ? model.effect : inv.effect;
  const stage = $('inviteStage');
  const body = inv.model === 'livro' ? bookHtml(inv) : detailsHtml(inv);
  stage.innerHTML = `<div class="invite ${model.theme}">${fxHtml(effect)}
    ${coverHtml(inv)}<div data-body hidden>${body}</div></div>`;
  $('viewer').hidden = false;
  document.body.style.overflow = 'hidden';
  stage.scrollTop = 0;
  const openBtn = stage.querySelector('[data-open]');
  if (openBtn) openBtn.addEventListener('click', () => {
    const cover = stage.querySelector('.cover');
    if (cover) cover.classList.add('opening', 'opened');
    const box = stage.querySelector('[data-body]');
    const wait = inv.model === 'envelope' ? 1250 : inv.model === 'igreja' ? 950 : 350;
    setTimeout(() => {
      box.hidden = false;
      box.scrollIntoView({ behavior:'smooth' });
      startCountdowns(stage); drawQrs(stage); bindRsvp(stage);
    }, wait);
  });
  let page = 0;
  const bookPages = stage.querySelectorAll('.book-page');
  stage.querySelectorAll('[data-page]').forEach(btn => btn.addEventListener('click', () => {
    page = Math.min(bookPages.length - 1, Math.max(0, page + Number(btn.dataset.page)));
    bookPages.forEach((p, i) => p.classList.toggle('active', i === page));
    const label = stage.querySelector('[data-page-label]');
    if (label) label.textContent = `Página ${page + 1} de ${bookPages.length}`;
    startCountdowns(stage); drawQrs(stage);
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
    const diff = Math.max(0, new Date(el.dataset.countdown) - Date.now());
    const d = Math.floor(diff / 864e5), h = Math.floor(diff / 36e5) % 24,
          m = Math.floor(diff / 6e4) % 60, s = Math.floor(diff / 1e3) % 60;
    el.querySelectorAll('strong').forEach((n, i) => n.textContent = [d, h, m, s][i]);
  });
  tick(); countdownTimer = setInterval(tick, 1000);
}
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
