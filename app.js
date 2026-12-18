'use strict';

/* ===== Modelos ===== */
const MODELS = [
  { id:'musica', name:'Caixa de Música — Valsa dos Noivos', badge:'Novo · Premium',
    desc:'Caixa de música antiga de madeira escura com filigranas douradas e manivela de latão, rosas, alianças e pérolas à luz de vela. Toque na manivela para dar corda: a tampa se levanta, notas douradas sobem e os noivos giram dançando valsa.',
    effect:'brilhos', theme:'theme-musica' },
  { id:'polaroid', name:'Polaroid Dourada — Foto que se Revela', badge:'Premium',
    desc:'Câmera instantânea vintage creme e dourada sobre mármore negro, rosas, alianças e pérolas à luz de vela. Toque no obturador: o flash dispara, a foto sai da câmera e se revela com as iniciais do casal.',
    effect:'brilhos', theme:'theme-polaroid' },
  { id:'estojo', name:'Estojo Esmeralda — Anel de Luz', badge:'Premium',
    desc:'Estojo de veludo esmeralda com fecho dourado, rosas brancas e luz de vela sobre mármore negro. Toque no fecho com as iniciais: o anel de luz aparece e a câmera entra no estojo.',
    effect:'brilhos', theme:'theme-emerald' },
  { id:'veludo', name:'Veludo Carmesim — Cortinas do Salão', badge:'Premium',
    desc:'Cortinas de veludo bordô com moldura barroca dourada, lustre de cristal e pétalas de rosa. Toque no medalhão e as cortinas se abrem com luz dourada, como a estreia de um espetáculo.',
    effect:'brilhos', theme:'theme-velvet' },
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
  { id:'jardim', name:'Jardim Encantado — Portões Dourados', badge:'Premium',
    desc:'Portões dourados de ferro forjado entre rosas e lanternas, num jardim esmeralda ao entardecer. Toque no medalhão e os portões se abrem com luz dourada e borboletas.',
    effect:'borboletas', theme:'theme-garden' },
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
const CODE_CHARS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
function genCode() {
  let code = '';
  const buf = new Uint32Array(6);
  (window.crypto || {}).getRandomValues ? crypto.getRandomValues(buf)
    : buf.forEach((_, i) => buf[i] = Math.random() * 4294967296);
  for (const n of buf) code += CODE_CHARS[n % CODE_CHARS.length];
  return 'ZR-' + code;
}
const normCode = c => String(c || '').trim().toUpperCase().replace(/\s+/g, '');
function defaultInvite(modelId) {
  return {
    id: uid(), model: modelId || 'envelope',
    bride: 'Zaya Souza', groom: 'Rubens',
    date: '', time: '', venue: '', city: '',
    message: 'Com a bênção de Deus e de nossas famílias, convidamos você para celebrar conosco o início da nossa história.',
    guest: '', effect: 'auto', effect2: 'nenhum', effectIntensity: 2,
    entryCode: genCode(), checkedInAt: '', guests: [],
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
  return { invites: [defaultInvite('envelope')], rsvps: [], entries: [], selectedId: null };
}
state.rsvps = state.rsvps || [];
state.entries = state.entries || [];
for (const inv of state.invites) {
  inv.effect2 = inv.effect2 || 'nenhum';
  inv.effectIntensity = inv.effectIntensity || 2;
  inv.entryCode = inv.entryCode || genCode();
  inv.guests = inv.guests || [];
  for (const g of inv.guests) g.code = g.code || genCode();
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

/* ===== Capas fiéis aos reels: tela cheia, sem botões genéricos ===== */
const bellSvg = `<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M32 6a4 4 0 0 1 4 4c8 2 13 9 13 19 0 9 3 14 6 17H9c3-3 6-8 6-17 0-10 5-17 13-19a4 4 0 0 1 4-4Z" fill="url(#bellGold)"/><circle cx="32" cy="53" r="5" fill="url(#bellGold)"/><defs><linearGradient id="bellGold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff3c4"/><stop offset=".5" stop-color="#c9a24b"/><stop offset="1" stop-color="#8a6d2f"/></linearGradient></defs></svg>`;
function coverHtml(inv, mini) {
  const img = model => `<div class="cover-img"><img src="${COVER_IMAGES[model]}" alt="" ${mini ? 'loading="lazy"' : ''}></div><div class="cover-shade"></div>`;
  const hint = mini ? '' : ' data-open';
  switch (inv.model) {
    case 'envelope': return `<section class="cover cover-envelope cover-photo-model" ${hint} role="button" aria-label="Toque no selo para abrir">
      ${img('envelope')}
      <div class="split split-l" style="background-image:url(${COVER_IMAGES.envelope})"></div>
      <div class="split split-r" style="background-image:url(${COVER_IMAGES.envelope})"></div>
      <button class="seal-photo" type="button" tabindex="-1" aria-hidden="true">${esc(initials(inv))}</button>
      <p class="tap-hint cover-hint">Toque no selo para abrir</p>
      <div class="shine"></div></section>`;
    case 'livro': return `<section class="cover cover-book cover-photo-model">
      ${img('livro')}
      <div class="mono gold-text reveal">${esc(initials(inv))}</div>
      <p class="invite-line reveal d1">Convidamos você para nosso casamento</p>
      <div class="names reveal d2">${esc(inv.bride)} <span class="amp">e</span> ${esc(inv.groom)}</div>
      <p class="date-line reveal d3">${esc(fmtDate(inv))}</p>
      <button class="page-curl-btn" type="button" ${hint} aria-label="Puxe aqui para abrir"><span>Puxe aqui</span></button>
      <div class="shine"></div></section>`;
    case 'luxo': return `<section class="cover cover-luxo cover-photo-model" ${hint} role="button" aria-label="Toque para abrir">
      ${img('luxo')}
      <div class="mono gold-text reveal">${esc(initials(inv))}</div>
      <div class="names reveal d2">${esc(inv.bride)} <span class="amp">e</span> ${esc(inv.groom)}</div>
      <p class="invite-line reveal d3">Convidamos você para nosso casamento</p>
      <p class="tap-hint cover-hint dark">Toque para abrir</p>
      <div class="shine"></div></section>`;
    case 'igreja': return `<section class="cover cover-igreja cover-photo-model" id="churchCover">
      ${img('igreja')}
      <div class="split split-l" style="background-image:url(${COVER_IMAGES.igreja})"></div>
      <div class="split split-r" style="background-image:url(${COVER_IMAGES.igreja})"></div>
      <div class="door-glow" aria-hidden="true"></div>
      <p class="invite-line reveal">Um convite especial para</p>
      <div class="guest-name reveal d1">${esc(inv.guest || 'Você')}</div>
      <button class="bell-btn" type="button" ${hint} aria-label="Toque no sino para abrir">${bellSvg}</button>
      <p class="tap-hint cover-hint dark">Toque no sino para abrir</p>
      <p class="sound-hint">♪ melhor com som</p>
      <div class="shine"></div></section>`;
    case 'musica': return `<section class="cover cover-musica cover-photo-model" ${hint} role="button" aria-label="Toque na manivela da caixa de música para dar corda e abrir">
      ${img('musica')}
      <div class="music-glow" aria-hidden="true"></div>
      <div class="music-notes" aria-hidden="true"><span>♪</span><span>♫</span><span>♪</span><span>♬</span><span>♪</span></div>
      <div class="waltz-couple" aria-hidden="true"><span class="waltz-silhouette">♡</span><span class="waltz-initials">${esc(initials(inv))}</span></div>
      <p class="invite-line reveal">Convidamos você para nosso casamento</p>
      <div class="names reveal d1">${esc(inv.bride)} <span class="amp">e</span> ${esc(inv.groom)}</div>
      <button class="gate-medallion crank-medallion" type="button" tabindex="-1" aria-hidden="true">${esc(initials(inv))}</button>
      <p class="date-line reveal d2">${esc(fmtDate(inv))}</p>
      <p class="tap-hint cover-hint">✦ Toque na manivela para dar corda ✦</p>
      <p class="sound-hint musica-sound">♪ melhor com som</p>
      <div class="shine"></div></section>`;
    case 'polaroid': return `<section class="cover cover-polaroid cover-photo-model" ${hint} role="button" aria-label="Toque no obturador para revelar a foto e abrir">
      ${img('polaroid')}
      <div class="flash-burst" aria-hidden="true"></div>
      <div class="instant-print" aria-hidden="true"><span class="instant-initials">${esc(initials(inv))}</span><span class="instant-heart">♥</span></div>
      <p class="invite-line reveal">Convidamos você para nosso casamento</p>
      <div class="names reveal d1">${esc(inv.bride)} <span class="amp">e</span> ${esc(inv.groom)}</div>
      <button class="gate-medallion shutter-medallion" type="button" tabindex="-1" aria-hidden="true">${esc(initials(inv))}</button>
      <p class="date-line reveal d2">${esc(fmtDate(inv))}</p>
      <p class="tap-hint cover-hint">✦ Toque no obturador para revelar ✦</p>
      <p class="sound-hint polaroid-sound">♪ melhor com som</p>
      <div class="shine"></div></section>`;
    case 'estojo': return `<section class="cover cover-estojo cover-photo-model" ${hint} role="button" aria-label="Toque no fecho do estojo para abrir">
      ${img('estojo')}
      <div class="emerald-glow" aria-hidden="true"></div>
      <div class="ring-reveal" aria-hidden="true"><span class="ring-diamond">◆</span></div>
      <p class="invite-line reveal">Convidamos você para nosso casamento</p>
      <div class="names reveal d1">${esc(inv.bride)} <span class="amp">e</span> ${esc(inv.groom)}</div>
      <button class="gate-medallion clasp-medallion" type="button" tabindex="-1" aria-hidden="true">${esc(initials(inv))}</button>
      <p class="date-line reveal d2">${esc(fmtDate(inv))}</p>
      <p class="tap-hint cover-hint">✦ Toque no fecho do estojo para abrir ✦</p>
      <p class="sound-hint emerald-sound">♪ melhor com som</p>
      <div class="shine"></div></section>`;
    case 'veludo': return `<section class="cover cover-veludo cover-photo-model" ${hint} role="button" aria-label="Toque nas cortinas de veludo para abrir">
      ${img('veludo')}
      <div class="split split-l" style="background-image:url(${COVER_IMAGES.veludo})"></div>
      <div class="split split-r" style="background-image:url(${COVER_IMAGES.veludo})"></div>
      <div class="velvet-glow" aria-hidden="true"></div>
      <p class="invite-line reveal">Convidamos você para nosso casamento</p>
      <div class="names reveal d1">${esc(inv.bride)} <span class="amp">e</span> ${esc(inv.groom)}</div>
      <button class="gate-medallion curtain-medallion" type="button" tabindex="-1" aria-hidden="true">${esc(initials(inv))}</button>
      <p class="date-line reveal d2">${esc(fmtDate(inv))}</p>
      <p class="tap-hint cover-hint">✦ Toque nas cortinas para abrir ✦</p>
      <p class="sound-hint velvet-sound">♪ melhor com som</p>
      <div class="shine"></div></section>`;
    case 'jardim': return `<section class="cover cover-jardim cover-photo-model" ${hint} role="button" aria-label="Toque nos portões dourados para abrir">
      ${img('jardim')}
      <div class="split split-l" style="background-image:url(${COVER_IMAGES.jardim})"></div>
      <div class="split split-r" style="background-image:url(${COVER_IMAGES.jardim})"></div>
      <div class="garden-glow" aria-hidden="true"></div>
      <p class="invite-line reveal">Convidamos você para nosso casamento</p>
      <div class="names reveal d1">${esc(inv.bride)} <span class="amp">e</span> ${esc(inv.groom)}</div>
      <button class="gate-medallion" type="button" tabindex="-1" aria-hidden="true">${esc(initials(inv))}</button>
      <p class="date-line reveal d2">${esc(fmtDate(inv))}</p>
      <p class="tap-hint cover-hint">✦ Toque nos portões para abrir ✦</p>
      <p class="sound-hint garden-sound">♪ melhor com som</p>
      <div class="shine"></div></section>`;
    default: return `<section class="cover cover-foto cover-photo-model" ${hint} role="button" aria-label="Toque para abrir">
      ${img('foto')}
      <div class="mono gold-text reveal">${esc(initials(inv))}</div>
      <div class="names reveal d1">${esc(inv.bride)}<br><span class="amp">e</span> ${esc(inv.groom)}</div>
      <p class="date-line reveal d2">${esc(fmtDate(inv))}</p>
      ${inv.date ? `<div class="cover-count reveal d3">${countdownHtml(inv)}</div>` : ''}
      <p class="tap-hint cover-hint">Toque para abrir</p>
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
  const mapUrl = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(place(inv));
  return `<section class="details">
    <div class="inner-hero reveal-scroll">
      <div class="mono gold-text">${esc(initials(inv))}</div>
      <p class="invite-line">Convidamos você para nosso casamento</p>
      <p class="script gold-text">${esc(inv.bride)} <span class="amp">e</span> ${esc(inv.groom)}</p>
      ${divider}
      <p class="date-line">${esc(fmtDate(inv))}</p>
    </div>
    <div class="detail-card reveal-scroll"><h3>Faltam</h3>${countdownHtml(inv)}</div>
    <p class="message reveal-scroll">${esc(inv.message)}</p>
    <div class="photo-strip reveal-scroll" aria-hidden="true">
      <img src="${COVER_IMAGES.musica}" alt="" loading="lazy"><img src="${COVER_IMAGES.polaroid}" alt="" loading="lazy"><img src="${COVER_IMAGES.estojo}" alt="" loading="lazy"><img src="${COVER_IMAGES.veludo}" alt="" loading="lazy"><img src="${COVER_IMAGES.jardim}" alt="" loading="lazy"><img src="${COVER_IMAGES.livro}" alt="" loading="lazy"><img src="${COVER_IMAGES.foto}" alt="" loading="lazy">
    </div>
    <div class="detail-card reveal-scroll"><div class="detail-icon">✦</div><h3>Cerimônia</h3>
      <p>${esc(fmtDate(inv))}</p><p>${esc(place(inv))}</p>
      <a class="btn btn-gold map-btn" href="${mapUrl}" target="_blank" rel="noopener">Como chegar</a>
      ${qrHtml(inv)}</div>
    <div class="detail-card reveal-scroll"><div class="detail-icon">✦</div><h3>Dress code</h3><p>${esc(inv.dress)}</p></div>
    <div class="detail-card reveal-scroll"><div class="detail-icon">✦</div><h3>Manual do convidado</h3><p>${esc(inv.manual)}</p></div>
    <div class="detail-card entry-card reveal-scroll"><div class="detail-icon">✦</div><h3>Código de entrada</h3>
      <p class="muted">Apresente este código na portaria${inv.guest ? ', ' + esc(inv.guest) : ''}.</p>
      <p class="entry-code">${esc(inv.entryCode || '')}</p>
      <div class="qr"><canvas width="220" height="220" data-qr="${esc(inv.entryCode || '')}"></canvas></div>
      <p class="muted">QR Code do seu código de entrada</p></div>
    <div class="detail-card reveal-scroll"><div class="detail-icon">♥</div><h3>Confirme sua presença</h3>
      <form class="rsvp-form" data-rsvp="${inv.id}">
        <label>Seu nome <input name="name" required autocomplete="name" placeholder="Nome completo"></label>
        <label>Você vai?
          <select name="going"><option value="sim">Sim, estarei lá!</option><option value="nao">Não poderei ir</option></select>
        </label>
        <label>Acompanhantes <input name="plus" type="number" min="0" max="10" value="0"></label>
        <button class="btn btn-gold" type="submit">Confirmar presença</button>
      </form>
    </div>
    ${divider}
    <p class="script" style="font-size:2.1rem">${esc(couple(inv))}</p>
    <p class="invite-line">Esperamos por você</p>
  </section>`;
}
function bookHtml(inv) {
  const pages = [
    `<div class="mono" style="text-align:center;font-size:1.4rem;color:#7c5f24">${esc(initials(inv))}</div>${divider}
     <p class="invite-line" style="text-align:center;color:#8a6d2f">Convidamos você para nosso casamento</p>
     <div class="names" style="text-align:center;color:#4a3a18;margin:.8rem 0">${namesHtml(inv)}</div>
     <p style="text-align:center">${esc(fmtDate(inv))}<br>${esc(place(inv))}</p>
     <p class="dropcap" style="margin-top:1rem">${esc(inv.message)}</p>`,
    `<h3>Manual do convidado</h3><p class="dropcap">${esc(inv.manual)}</p>
     <h3>Quando</h3><p>${esc(fmtDate(inv))}</p>${countdownHtml(inv)}`,
    `<h3>Dress code</h3><p>${esc(inv.dress)}</p>
     <h3>Local</h3><p>${esc(place(inv))}</p>${qrHtml(inv)}`,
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
        <button class="btn btn-ghost" type="button" data-send="${inv.id}">Enviar convite</button>
        <button class="btn btn-ghost" type="button" data-pdf="${inv.id}">Baixar em PDF</button>
        <button class="btn btn-ghost" type="button" data-edit="${inv.id}">Editar</button>
      </div>
    </div>`).join('');
  document.querySelectorAll('[data-view]').forEach(b => b.addEventListener('click', () => {
    const inv = state.invites.find(i => i.id === b.dataset.view); if (inv) openViewer(inv);
  }));
  document.querySelectorAll('[data-send]').forEach(b => b.addEventListener('click', () => {
    const inv = state.invites.find(i => i.id === b.dataset.send); if (inv) shareInvite(inv);
  }));
  document.querySelectorAll('[data-pdf]').forEach(b => b.addEventListener('click', () => {
    const inv = state.invites.find(i => i.id === b.dataset.pdf); if (inv) downloadPdf(inv);
  }));
  document.querySelectorAll('[data-edit]').forEach(b => b.addEventListener('click', () => {
    state.selectedId = b.dataset.edit; save(); openAdmin();
  }));
  $('statInvites').textContent = state.invites.length;
  $('statRsvps').textContent = state.rsvps.length;
}

/* ===== Efeitos ===== */
const FX = {
  petalas:    { chars:['🌸','🌷','❀','✿'], cls:'sway' },
  brilhos:    { chars:['✦','✧','✺','·'], cls:'twinkle' },
  coracoes:   { chars:['♥','♡','❤'], cls:'rise' },
  estrelas:   { chars:['★','✦','✧'], cls:'twinkle' },
  confete:    { chars:['🎉','✦','●','■','◆'], cls:'spin-fall' },
  borboletas: { chars:['🦋','🦋','✿'], cls:'flutter' },
  neve:       { chars:['❄','✦','·','❅'], cls:'sway gold-fx' },
  fogos:      { chars:['🎆','✨','✦','✺'], cls:'burst' },
  bolhas:     { chars:['○','◌','🫧'], cls:'rise bubble' },
  bokeh:      { chars:[''], cls:'bokeh-dot' },
  raios:      { chars:[''], cls:'light-ray' },
};
function fxHtml(effect, intensity) {
  const fx = FX[effect]; if (!fx) return '';
  const count = { 1: 14, 2: 30, 3: 56 }[intensity] || 30;
  let spans = '';
  for (let i = 0; i < count; i++) {
    const left = Math.random() * 100, delay = -Math.random() * 14,
      dur = 6.5 + Math.random() * 7, size = .75 + Math.random() * 1.15;
    const top = (Math.random() * 88).toFixed(1);
    spans += `<span class="${fx.cls}" style="left:${left.toFixed(1)}%;top:${top}%;animation-delay:${delay.toFixed(1)}s;animation-duration:${dur.toFixed(1)}s;font-size:${size.toFixed(2)}rem">${fx.chars[i % fx.chars.length]}</span>`;
  }
  return `<div class="fx" aria-hidden="true">${spans}</div>`;
}

/* ===== Música ambiente (gerada no navegador, sem arquivo) ===== */
let audioCtx = null, musicTimer = null, musicOn = false;
function playMusic() {
  if (musicOn) return;
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    const notes = [523.25, 659.25, 783.99, 1046.5, 783.99, 659.25, 587.33, 739.99, 880, 739.99];
    let i = 0;
    const pluck = () => {
      if (!musicOn) return;
      const t = audioCtx.currentTime;
      const osc = audioCtx.createOscillator(), gain = audioCtx.createGain();
      osc.type = 'sine'; osc.frequency.value = notes[i++ % notes.length];
      gain.gain.setValueAtTime(0, t);
      gain.gain.linearRampToValueAtTime(.12, t + .04);
      gain.gain.exponentialRampToValueAtTime(.0001, t + 1.9);
      osc.connect(gain).connect(audioCtx.destination);
      osc.start(t); osc.stop(t + 2);
      musicTimer = setTimeout(pluck, 620);
    };
    musicOn = true; pluck();
  } catch (e) { /* sem áudio */ }
  updateMusicBtn();
}
function stopMusic() { musicOn = false; clearTimeout(musicTimer); updateMusicBtn(); }
function updateMusicBtn() {
  const b = $('musicBtn'); if (!b) return;
  b.textContent = musicOn ? '♪' : '♪̸';
  b.classList.toggle('playing', musicOn);
  b.setAttribute('aria-label', musicOn ? 'Pausar música' : 'Tocar música');
}

/* ===== Visualizador em tela cheia, como nos reels ===== */
let countdownTimer = null;
let currentInvite = null;
function openViewer(inv, isPreview) {
  const model = modelById(inv.model);
  const effect = inv.effect === 'auto' ? model.effect : inv.effect;
  const stage = $('inviteStage');
  const body = inv.model === 'livro' ? bookHtml(inv) : detailsHtml(inv);
  currentInvite = inv;
  stage.innerHTML = `<div class="invite ${model.theme}">${fxHtml(effect, inv.effectIntensity)}${fxHtml(inv.effect2, inv.effectIntensity)}
    ${coverHtml(inv)}<div data-body hidden>${body}</div></div>`;
  $('viewer').hidden = false;
  document.body.style.overflow = 'hidden';
  stage.classList.remove('opened-stage');
  stage.scrollTop = 0;
  let opened = false;
  const open = () => {
    if (opened) return; opened = true;
    const cover = stage.querySelector('.cover');
    if (cover) cover.classList.add('opening', 'opened');
    playMusic();
    const wait = { envelope: 1500, igreja: 1600, livro: 1050, luxo: 950, jardim: 1650, veludo: 1750, estojo: 1850, polaroid: 1950, musica: 2150 }[inv.model] || 650;
    setTimeout(() => {
      const box = stage.querySelector('[data-body]');
      box.hidden = false;
      stage.classList.add('opened-stage');
      if (cover) cover.classList.add('cover-gone');
      stage.scrollTo({ top: 0, behavior: 'instant' });
      startCountdowns(stage); drawQrs(stage); bindRsvp(stage); bindReveal(stage);
    }, wait);
  };
  stage.querySelectorAll('[data-open]').forEach(el => el.addEventListener('click', open));
  /* livro: arrastar o canto também abre */
  const curl = stage.querySelector('.page-curl-btn');
  if (curl) {
    let startX = null;
    curl.addEventListener('pointerdown', e => { startX = e.clientX; });
    curl.addEventListener('pointermove', e => {
      if (startX !== null && startX - e.clientX > 42) { startX = null; open(); }
    });
  }
  let page = 0;
  const bookPages = stage.querySelectorAll('.book-page');
  stage.querySelectorAll('[data-page]').forEach(btn => btn.addEventListener('click', () => {
    page = Math.min(bookPages.length - 1, Math.max(0, page + Number(btn.dataset.page)));
    bookPages.forEach((p, i) => p.classList.toggle('active', i === page));
    const label = stage.querySelector('[data-page-label]');
    if (label) label.textContent = `Página ${page + 1} de ${bookPages.length}`;
    startCountdowns(stage); drawQrs(stage);
  }));
  startCountdowns(stage);
  if (isPreview) toast('Prévia do modelo — edite e salve no painel adm');
}
function bindReveal(root) {
  const io = new IntersectionObserver(entries => entries.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { root: $('inviteStage'), threshold: .12 });
  root.querySelectorAll('.reveal-scroll').forEach(el => io.observe(el));
}
function closeViewer() {
  stopMusic();
  $('viewer').hidden = true;
  document.body.style.overflow = '';
  clearInterval(countdownTimer);
}
$('viewerClose').addEventListener('click', closeViewer);
$('musicBtn').addEventListener('click', () => musicOn ? stopMusic() : playMusic());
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
function drawQrCanvas(cv, text) {
  const ctx = cv.getContext('2d');
  ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, cv.width, cv.height);
  try {
    if (typeof qrcode !== 'function') throw new Error('sem biblioteca QR');
    const qr = qrcode(0, 'M');
    qr.addData(String(text || ''));
    qr.make();
    const N = qr.getModuleCount(), quiet = 2, cell = cv.width / (N + quiet * 2);
    ctx.fillStyle = '#2a2110';
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++)
      if (qr.isDark(y, x)) ctx.fillRect((x + quiet) * cell, (y + quiet) * cell, Math.ceil(cell), Math.ceil(cell));
    return true;
  } catch (e) {
    const N = 25, cell = cv.width / N;
    let seed = 0; for (const ch of String(text || '')) seed = (seed * 31 + ch.charCodeAt(0)) >>> 0;
    const rnd = () => (seed = (seed * 1103515245 + 12345) >>> 0) / 4294967296;
    ctx.fillStyle = '#2a2110';
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++)
      if (rnd() > .52) ctx.fillRect(x * cell, y * cell, cell, cell);
    return false;
  }
}
function drawQrs(root) {
  root.querySelectorAll('canvas[data-qr]').forEach(cv => drawQrCanvas(cv, cv.dataset.qr));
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
  fEffect2:'effect2', fEffectIntensity:'effectIntensity', fEntryCode:'entryCode',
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
  $('intensityNote').textContent = { 1:'Leve', 2:'Normal', 3:'Intenso' }[inv.effectIntensity] || 'Normal';
  renderGuests();
  renderRsvps();
}
function renderGuests() {
  const inv = selected(), box = $('guestList'); if (!box) return;
  box.innerHTML = inv.guests.length ? inv.guests.map(g => `
    <div class="guest-row">
      <div><strong>${esc(g.name)}</strong>
      <span class="guest-code">${esc(g.code)}${g.checkedInAt ? ' · entrou ✓' : ''}</span></div>
      <div class="guest-actions">
        <button class="btn btn-ghost btn-sm" type="button" data-guest-send="${g.id}">Enviar</button>
        <button class="btn btn-ghost btn-sm" type="button" data-guest-regen="${g.id}" title="Gerar novo código">↻ Código</button>
        <button class="btn btn-danger btn-sm" type="button" data-guest-del="${g.id}">Excluir</button>
      </div>
    </div>`).join('')
    : '<p class="muted">Nenhum convidado com código ainda. Adicione acima para enviar um convite personalizado para cada um.</p>';
  box.querySelectorAll('[data-guest-send]').forEach(b => b.addEventListener('click', () => {
    const g = inv.guests.find(x => x.id === b.dataset.guestSend);
    if (g) shareInvite(inv, g, 'whatsapp');
  }));
  box.querySelectorAll('[data-guest-regen]').forEach(b => b.addEventListener('click', () => {
    const g = inv.guests.find(x => x.id === b.dataset.guestRegen);
    if (g) { g.code = genCode(); g.checkedInAt = ''; save(); renderGuests(); toast('Novo código gerado para ' + g.name); }
  }));
  box.querySelectorAll('[data-guest-del]').forEach(b => b.addEventListener('click', () => {
    inv.guests = inv.guests.filter(x => x.id !== b.dataset.guestDel);
    save(); renderGuests(); toast('Convidado removido.');
  }));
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
    selected()[key] = key === 'effectIntensity' ? Number($(id).value) : $(id).value;
    if (key === 'entryCode') selected().checkedInAt = '';
    save();
    if (key === 'effectIntensity') $('intensityNote').textContent = { 1:'Leve', 2:'Normal', 3:'Intenso' }[selected().effectIntensity];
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
  const copy = JSON.parse(JSON.stringify(selected()));
  copy.id = uid(); copy.entryCode = genCode(); copy.checkedInAt = '';
  copy.guests = (copy.guests || []).map(g => ({ ...g, id: uid(), code: genCode(), checkedInAt: '' }));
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


/* ===== Enviar o convite (WhatsApp, compartilhamento nativo e copiar link) ===== */
function inviteLink(inv, guest) {
  const payload = { ...inv, guest: guest ? guest.name : inv.guest,
    entryCode: guest ? guest.code : inv.entryCode, guests: [], checkedInAt: '' };
  const encoded = btoa(unescape(encodeURIComponent(JSON.stringify(payload))))
    .replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const base = location.origin === 'null' || location.protocol === 'file:'
    ? 'https://rubensdj.github.io/convites-digitais/'
    : location.origin + location.pathname;
  return `${base}?convite=${encodeURIComponent(inv.id)}&codigo=${encodeURIComponent(payload.entryCode)}` +
    (payload.guest ? `&convidado=${encodeURIComponent(payload.guest)}` : '') + `&c=${encoded}`;
}
function inviteMessage(inv, guest) {
  const name = guest ? guest.name : inv.guest;
  const code = guest ? guest.code : inv.entryCode;
  return `${name ? `Olá, ${name}! ` : 'Olá! '}Você foi convidado(a) para o casamento de ${couple(inv)}! 💌\n` +
    `📅 ${fmtDate(inv)}\n📍 ${place(inv)}\n` +
    `🎟️ Seu código de entrada: ${code}\n` +
    `Abra seu convite aqui: ${inviteLink(inv, guest)}`;
}
async function copyText(text, okMsg) {
  try { await navigator.clipboard.writeText(text); }
  catch (e) {
    const ta = document.createElement('textarea');
    ta.value = text; document.body.appendChild(ta); ta.select();
    document.execCommand('copy'); ta.remove();
  }
  toast(okMsg || 'Link copiado ✓');
}
async function shareInvite(inv, guest, via) {
  const text = inviteMessage(inv, guest);
  if (via === 'whatsapp') {
    window.open('https://wa.me/?text=' + encodeURIComponent(text), '_blank', 'noopener');
    return;
  }
  if (navigator.share) {
    try {
      await navigator.share({ title: `Convite — ${couple(inv)}`, text, url: inviteLink(inv, guest) });
      return;
    } catch (e) { if (e && e.name === 'AbortError') return; }
  }
  await copyText(text, 'Mensagem com o link copiada — cole onde quiser enviar ✓');
}

/* ===== Baixar em PDF (gerado no navegador, sem servidor) ===== */
function wrapText(ctx, text, x, y, maxWidth, lineHeight, maxLines) {
  const words = String(text || '').split(/\s+/); let line = '', lines = 0;
  for (const word of words) {
    const test = line ? line + ' ' + word : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, y); y += lineHeight; line = word;
      if (++lines >= (maxLines || 99)) return y;
    } else line = test;
  }
  if (line) { ctx.fillText(line, x, y); y += lineHeight; }
  return y;
}
function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image(); img.onload = () => resolve(img); img.onerror = reject; img.src = src;
  });
}
async function pdfPageImages(inv) {
  try { await document.fonts.ready; } catch (e) { /* fontes do sistema */ }
  const W = 1240, H = 1754;
  const cover = document.createElement('canvas'); cover.width = W; cover.height = H;
  const c = cover.getContext('2d');
  c.fillStyle = '#171310'; c.fillRect(0, 0, W, H);
  try {
    const img = await loadImage(COVER_IMAGES[inv.model] || COVER_IMAGES.envelope);
    const scale = Math.max(W / img.width, H / img.height);
    const w = img.width * scale, h = img.height * scale;
    c.drawImage(img, (W - w) / 2, (H - h) / 2, w, h);
  } catch (e) { /* capa sem foto */ }
  const grad = c.createLinearGradient(0, H * .45, 0, H);
  grad.addColorStop(0, 'rgba(10,8,5,0)'); grad.addColorStop(1, 'rgba(10,8,5,.88)');
  c.fillStyle = grad; c.fillRect(0, 0, W, H);
  c.strokeStyle = '#c9a24b'; c.lineWidth = 4; c.strokeRect(46, 46, W - 92, H - 92);
  c.textAlign = 'center'; c.fillStyle = '#e9cf8f';
  c.font = '600 44px Cinzel, serif';
  c.fillText(initials(inv), W / 2, H - 560);
  c.font = '34px Montserrat, sans-serif'; c.fillStyle = '#fff8e7';
  c.fillText('CONVIDAMOS VOCÊ PARA NOSSO CASAMENTO', W / 2, H - 492);
  c.font = '128px "Great Vibes", cursive'; c.fillStyle = '#f3d98b';
  wrapText(c, `${inv.bride} e ${inv.groom}`, W / 2, H - 356, W - 220, 138, 2);
  c.font = '500 40px Montserrat, sans-serif'; c.fillStyle = '#fff8e7';
  wrapText(c, fmtDate(inv), W / 2, H - 196, W - 220, 52, 2);
  wrapText(c, place(inv), W / 2, H - 122, W - 220, 52, 1);

  const det = document.createElement('canvas'); det.width = W; det.height = H;
  const d = det.getContext('2d');
  d.fillStyle = '#fffaf0'; d.fillRect(0, 0, W, H);
  d.strokeStyle = '#c9a24b'; d.lineWidth = 4; d.strokeRect(46, 46, W - 92, H - 92);
  d.textAlign = 'center';
  let y = 190;
  d.fillStyle = '#8a6d2f'; d.font = '600 40px Cinzel, serif';
  d.fillText(initials(inv), W / 2, y); y += 96;
  d.fillStyle = '#4a3a18'; d.font = '104px "Great Vibes", cursive';
  y = wrapText(d, `${inv.bride} e ${inv.groom}`, W / 2, y, W - 220, 112, 2) + 26;
  d.font = 'italic 500 44px "Cormorant Garamond", serif'; d.fillStyle = '#5a4517';
  y = wrapText(d, inv.message, W / 2, y, W - 260, 58, 5) + 44;
  const block = (title, body) => {
    d.fillStyle = '#8a6d2f'; d.font = '700 34px Cinzel, serif';
    d.fillText(title.toUpperCase(), W / 2, y); y += 58;
    d.fillStyle = '#33270f'; d.font = '500 42px "Cormorant Garamond", serif';
    y = wrapText(d, body, W / 2, y, W - 260, 54, 4) + 40;
  };
  block('Quando', fmtDate(inv));
  block('Onde', place(inv));
  block('Dress code', inv.dress);
  block('Manual do convidado', inv.manual);
  d.fillStyle = '#8a6d2f'; d.font = '700 34px Cinzel, serif';
  d.fillText('CÓDIGO DE ENTRADA', W / 2, y); y += 76;
  d.fillStyle = '#33270f'; d.font = '700 72px Montserrat, sans-serif';
  d.fillText(inv.entryCode || '', W / 2, y); y += 36;
  const qrCanvas = document.createElement('canvas'); qrCanvas.width = 440; qrCanvas.height = 440;
  drawQrCanvas(qrCanvas, inv.entryCode || '');
  d.drawImage(qrCanvas, (W - 360) / 2, y, 360, 360); y += 404;
  d.font = '32px Montserrat, sans-serif'; d.fillStyle = '#8a6d2f';
  d.fillText('Apresente este código na portaria', W / 2, y);
  return [cover, det].map(cv => cv.toDataURL('image/jpeg', .88));
}
function buildPdf(jpegDataUrls) {
  const enc = new TextEncoder();
  const chunks = []; let length = 0;
  const push = data => { const b = typeof data === 'string' ? enc.encode(data) : data; chunks.push(b); length += b.length; };
  const offsets = [];
  const images = jpegDataUrls.map(url => {
    const bin = atob(url.split(',')[1]);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return bytes;
  });
  const pageW = 595, pageH = 842;
  const objects = [];
  objects[1] = '<< /Type /Catalog /Pages 2 0 R >>';
  objects[2] = `<< /Type /Pages /Kids [${images.map((_, i) => `${3 + i * 3} 0 R`).join(' ')}] /Count ${images.length} >>`;
  images.forEach((bytes, i) => {
    const page = 3 + i * 3, content = page + 1, image = page + 2;
    objects[page] = `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageW} ${pageH}] /Resources << /XObject << /Im${i} ${image} 0 R >> >> /Contents ${content} 0 R >>`;
    const stream = `q ${pageW} 0 0 ${pageH} 0 0 cm /Im${i} Do Q`;
    objects[content] = `<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`;
    objects[image] = { dict: `<< /Type /XObject /Subtype /Image /Width 1240 /Height 1754 /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${bytes.length} >>`, bytes };
  });
  push('%PDF-1.4\n');
  for (let n = 1; n < objects.length; n++) {
    offsets[n] = length;
    const obj = objects[n];
    if (typeof obj === 'string') push(`${n} 0 obj\n${obj}\nendobj\n`);
    else { push(`${n} 0 obj\n${obj.dict}\nstream\n`); push(obj.bytes); push('\nendstream\nendobj\n'); }
  }
  const xref = length;
  push(`xref\n0 ${objects.length}\n0000000000 65535 f \n`);
  for (let n = 1; n < objects.length; n++) push(String(offsets[n]).padStart(10, '0') + ' 00000 n \n');
  push(`trailer\n<< /Size ${objects.length} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`);
  return new Blob(chunks, { type: 'application/pdf' });
}
async function downloadPdf(inv) {
  toast('Gerando o PDF do convite…');
  try {
    const blob = buildPdf(await pdfPageImages(inv));
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `convite-${(inv.bride + '-' + inv.groom).toLowerCase().replace(/[^a-z0-9]+/gi, '-')}.pdf`;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    toast('PDF baixado ✓');
  } catch (e) { toast('Não consegui gerar o PDF neste aparelho.'); }
}

/* ===== Portaria: códigos de entrada ===== */
function findByCode(code) {
  const wanted = normCode(code);
  if (!wanted) return null;
  for (const inv of state.invites) {
    if (normCode(inv.entryCode) === wanted)
      return { inv, guest: null, name: inv.guest || 'Convidado do convite', holder: inv };
    for (const g of inv.guests || [])
      if (normCode(g.code) === wanted) return { inv, guest: g, name: g.name, holder: g };
  }
  return null;
}
function renderEntries() {
  const box = $('entryList'); if (!box) return;
  box.innerHTML = state.entries.length
    ? '<ul>' + state.entries.slice().reverse().map(e =>
        `<li>✅ <strong>${esc(e.name)}</strong> · ${esc(e.code)} · ${new Date(e.at).toLocaleString('pt-BR')}</li>`).join('') + '</ul>'
    : '<p class="muted">Nenhuma entrada registrada ainda.</p>';
}
function checkEntry(raw) {
  const box = $('gateResult');
  let code = String(raw || '').trim();
  try {
    const url = new URL(code);
    code = url.searchParams.get('codigo') || code;
  } catch (e) { /* não é link */ }
  const match = code.match(/ZR-[A-Z0-9]{6}/i);
  if (match) code = match[0];
  const found = findByCode(code);
  if (!found) {
    box.innerHTML = `<div class="gate-bad">❌ Código não encontrado: <strong>${esc(normCode(code) || '—')}</strong><br>Confira o código e tente de novo.</div>`;
    return;
  }
  if (found.holder.checkedInAt) {
    box.innerHTML = `<div class="gate-warn">⚠️ <strong>${esc(found.name)}</strong> já entrou.<br>Entrada registrada em ${new Date(found.holder.checkedInAt).toLocaleString('pt-BR')} · código ${esc(normCode(code))}</div>`;
    return;
  }
  found.holder.checkedInAt = new Date().toISOString();
  state.entries.push({ id: uid(), inviteId: found.inv.id, name: found.name,
    code: normCode(code), at: found.holder.checkedInAt });
  save(); renderEntries(); renderGuests();
  box.innerHTML = `<div class="gate-ok">✅ Entrada liberada!<br><strong>${esc(found.name)}</strong> · ${esc(couple(found.inv))}<br>Código ${esc(normCode(code))} marcado como usado.</div>`;
}
let scanStream = null, scanTimer = null;
function stopScan() {
  clearInterval(scanTimer);
  if (scanStream) scanStream.getTracks().forEach(t => t.stop());
  scanStream = null;
  const v = $('gateVideo'); if (v) { v.hidden = true; v.srcObject = null; }
}
async function startScan() {
  const video = $('gateVideo');
  if (!('BarcodeDetector' in window) || !navigator.mediaDevices) {
    toast('Este aparelho não escaneia QR por aqui — digite o código.');
    $('gateCode').focus(); return;
  }
  try {
    scanStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
    video.srcObject = scanStream; video.hidden = false;
    await video.play();
    const detector = new BarcodeDetector({ formats: ['qr_code'] });
    scanTimer = setInterval(async () => {
      try {
        const codes = await detector.detect(video);
        if (codes.length) {
          stopScan();
          $('gateCode').value = codes[0].rawValue;
          checkEntry(codes[0].rawValue);
        }
      } catch (e) { /* continua tentando */ }
    }, 450);
  } catch (e) { toast('Não consegui abrir a câmera — digite o código.'); }
}
function openGate() { renderEntries(); $('gate').hidden = false; document.body.style.overflow = 'hidden'; $('gateCode').focus(); }
function closeGate() { stopScan(); $('gate').hidden = true; document.body.style.overflow = ''; }

/* ===== Botões novos e link recebido ===== */
function bindNewFeatures() {
  const cur = () => currentInvite || selected();
  $('shareWhats').addEventListener('click', () => shareInvite(cur(), null, 'whatsapp'));
  $('shareNative').addEventListener('click', () => shareInvite(cur()));
  $('copyLink').addEventListener('click', () => copyText(inviteLink(cur())));
  $('downloadPdf').addEventListener('click', () => downloadPdf(cur()));
  $('adminWhats').addEventListener('click', () => shareInvite(selected(), null, 'whatsapp'));
  $('adminShare').addEventListener('click', () => shareInvite(selected()));
  $('adminCopy').addEventListener('click', () => copyText(inviteLink(selected())));
  $('adminPdf').addEventListener('click', () => downloadPdf(selected()));
  $('regenCode').addEventListener('click', () => {
    const inv = selected();
    inv.entryCode = genCode(); inv.checkedInAt = ''; save(); fillAdmin();
    toast('Novo código de entrada: ' + inv.entryCode);
  });
  $('addGuest').addEventListener('click', () => {
    const name = $('newGuestName').value.trim();
    if (!name) { toast('Escreva o nome do convidado.'); return; }
    selected().guests.push({ id: uid(), name, code: genCode(), checkedInAt: '' });
    $('newGuestName').value = ''; save(); renderGuests();
    toast('Código criado para ' + name + ' 🎟️');
  });
  $('newGuestName').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); $('addGuest').click(); } });
  $('openGateTop').addEventListener('click', openGate);
  $('openGateAdmin').addEventListener('click', () => { closeAdmin(); openGate(); });
  $('gateClose').addEventListener('click', closeGate);
  $('gate').addEventListener('click', e => { if (e.target === $('gate')) closeGate(); });
  $('gateForm').addEventListener('submit', e => { e.preventDefault(); checkEntry($('gateCode').value); $('gateCode').select(); });
  $('gateScan').addEventListener('click', startScan);
}
function openFromLink() {
  const params = new URLSearchParams(location.search);
  const encoded = params.get('c');
  if (encoded) {
    try {
      const json = decodeURIComponent(escape(atob(encoded.replace(/-/g, '+').replace(/_/g, '/'))));
      const inv = { ...defaultInvite('envelope'), ...JSON.parse(json) };
      openViewer(inv);
      return;
    } catch (e) { /* link inválido: abre a página normal */ }
  }
  const code = params.get('codigo');
  if (code) {
    const found = findByCode(code);
    if (found) {
      const inv = { ...found.inv, guest: params.get('convidado') || found.name, entryCode: normCode(code) };
      openViewer(inv);
    }
  }
}

/* ===== Toast e início ===== */
let toastTimer = null;
function toast(msg) {
  const t = $('toast'); t.textContent = msg; t.hidden = false;
  clearTimeout(toastTimer); toastTimer = setTimeout(() => t.hidden = true, 3400);
}
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') { closeViewer(); if (!$('admin').hidden) closeAdmin(); if (!$('gate').hidden) closeGate(); }
});
save(); renderGallery(); renderList(); bindNewFeatures(); openFromLink();
