// Boneca vetorial modular: é a Lóregon e também o criador de avatar. Anima por CSS + piscadas/olhar em JS.
export const OPCOES = {
  pele: ['#ffe3cf', '#f6c9a6', '#e0a57c', '#bd7f55', '#8c5636', '#5e3823'],
  cabelo: ['curto', 'chanel', 'longo', 'ondulado', 'coque', 'marias', 'cacheado', 'raspado'],
  corCabelo: ['#3b2430', '#6b4327', '#a9754f', '#d9a441', '#1d1a22', '#8d4fb8', '#d9638f'],
  olhos: ['redondos', 'grandes', 'puxados', 'cilios'],
  corOlhos: ['#5b3a6e', '#4a2c1a', '#2f6b8f', '#3f7a4a', '#222'],
  expressao: ['sorriso', 'alegre', 'serena', 'surpresa', 'focada', 'triste'],
  roupa: ['astronauta', 'moletom', 'camiseta', 'vestido', 'jaqueta'],
  corRoupa: ['#efe9fb', '#b996ea', '#6a3ba6', '#8a5a3c', '#ff9fc4', '#8fc7e8', '#2e2a44'],
  capacete: ['sim', 'nao'],
  acessorio: ['laco', 'oculos', 'fones', 'flor', 'tiara', 'nenhum'],
  fundo: ['#e3d3f7', '#cdb0f0', '#f7dfe9', '#d8ecf7', '#e9dccd', '#3a2370']
};
export const NOMES = { pele: 'Pele', cabelo: 'Cabelo', corCabelo: 'Cor do cabelo', olhos: 'Olhos', corOlhos: 'Cor dos olhos', expressao: 'Expressão', roupa: 'Roupa', corRoupa: 'Cor da roupa', capacete: 'Capacete', acessorio: 'Acessório', fundo: 'Fundo' };
export const LOREGON = { pele: '#ffe3cf', cabelo: 'chanel', corCabelo: '#3b2430', olhos: 'grandes', corOlhos: '#5b3a6e', expressao: 'sorriso', roupa: 'astronauta', corRoupa: '#efe9fb', capacete: 'sim', acessorio: 'laco', fundo: '#e3d3f7' };
export const aleatorio = () => Object.fromEntries(Object.entries(OPCOES).map(([k, v]) => [k, v[Math.random() * v.length | 0]]));

const L = '#4a2d63';
function cabeloAtras(t, c) {
  const s = `fill="${c}" stroke="${L}" stroke-width="2"`;
  return {
    curto: `<path ${s} d="M52 92q-6-54 48-56t48 56l-6 14H58z"/>`,
    chanel: `<path ${s} d="M50 90q-4-54 50-56t50 56v34q-10 10-24 4H74q-14 6-24-4z"/>`,
    longo: `<path ${s} d="M50 90q-4-54 50-56t50 56l6 76q-24 14-34-6H78q-10 20-34 6z"/>`,
    ondulado: `<path ${s} d="M50 90q-4-54 50-56t50 56q10 14 0 26t4 28q-12 16-30 4H76q-18 12-30-4 14-16 4-28t0-26z"/>`,
    coque: `<circle ${s} cx="100" cy="30" r="19"/><path ${s} d="M54 92q-6-52 46-54t46 54l-8 20H62z"/>`,
    marias: `<circle ${s} cx="44" cy="104" r="20"/><circle ${s} cx="156" cy="104" r="20"/><path ${s} d="M54 92q-6-52 46-54t46 54l-8 16H62z"/>`,
    cacheado: [[60, 62], [84, 42], [116, 42], [140, 62], [150, 90], [146, 118], [54, 118], [50, 90]].map(([x, y]) => `<circle ${s} cx="${x}" cy="${y}" r="20"/>`).join(''),
    raspado: ''
  }[t];
}
function franja(t, c) {
  const s = `fill="${c}" stroke="${L}" stroke-width="2" stroke-linejoin="round"`;
  if (t === 'raspado') return `<path fill="${c}" opacity=".55" d="M58 84q2-38 42-38t42 38q-18-18-42-18t-42 18z"/>`;
  if (t === 'cacheado') return [[70, 58], [88, 50], [108, 50], [128, 58]].map(([x, y]) => `<circle ${s} cx="${x}" cy="${y}" r="13"/>`).join('');
  if (t === 'coque' || t === 'marias') return `<path ${s} d="M56 90q0-46 44-46t44 46q-22-4-40-28-16 24-48 28z"/>`;
  return `<path ${s} d="M55 94q-4-50 45-50t45 50q-14-4-22-26-6 14-20 16 4-8 2-14-18 22-50 24z"/>`;
}
function olho(x, t, cor) {
  const r = t === 'grandes' ? [9.5, 11] : t === 'puxados' ? [9, 6.5] : [8, 9];
  return `<g class="olho" style="transform-origin:${x}px 98px"><ellipse cx="${x}" cy="98" rx="${r[0]}" ry="${r[1]}" fill="#fff" stroke="${L}" stroke-width="1.6"/><g class="iris"><ellipse cx="${x}" cy="99" rx="${r[0] * .68}" ry="${r[1] * .72}" fill="${cor}"/><circle cx="${x + 2.2}" cy="95.5" r="2.4" fill="#fff"/><circle cx="${x - 2}" cy="102" r="1.1" fill="#fff"/></g>${t === 'cilios' ? `<path d="M${x - 10} 91q10-9 20 0M${x + (x < 100 ? -9 : 9)} 91l${x < 100 ? -5 : 5}-4" fill="none" stroke="${L}" stroke-width="2.4" stroke-linecap="round"/>` : ''}</g>`;
}
const BOCAS = {
  sorriso: 'M90 116q10 9 20 0', alegre: 'M87 114q13 20 26 0z', serena: 'M92 118q8 4 16 0', surpresa: 'M100 112a6 7 0 1 0 .1 0z', focada: 'M92 118h16', triste: 'M90 122q10-9 20 0'
};
const SOBR = { triste: 'M70 84l18-5M130 84l-18-5', focada: 'M70 80l18 4M130 80l-18 4', surpresa: 'M71 77q9-7 18 0M111 77q9-7 18 0' };
function roupa(t, c) {
  const s = `fill="${c}" stroke="${L}" stroke-width="2" stroke-linejoin="round"`;
  const tronco = t === 'vestido' ? `<path ${s} d="M82 136h36l20 60q-38 12-76 0z"/>` : `<path ${s} d="M76 138q24-10 48 0l6 50q-30 12-60 0z"/>`;
  const extra = {
    astronauta: `<rect x="86" y="152" width="28" height="20" rx="5" fill="#d5c3f2" stroke="${L}" stroke-width="1.5"/><circle class="luz" cx="93" cy="162" r="3" fill="#ff8fc0"/><circle cx="101" cy="162" r="3" fill="#8fe0c2"/><circle cx="109" cy="162" r="3" fill="#ffd77a"/>`,
    moletom: `<path d="M84 138q16 22 32 0M93 150v14M107 150v14" fill="none" stroke="${L}" stroke-width="2"/>`,
    camiseta: `<path d="M100 172c-20-13-8-26 0-16 8-10 20 3 0 16z" fill="#fff" opacity=".85"/>`,
    vestido: `<path d="M80 160q20 8 40 0" fill="none" stroke="#fff" stroke-width="3"/>`,
    jaqueta: `<path d="M100 138v52M88 138l12 18 12-18" fill="none" stroke="#fff" stroke-width="3"/>`
  }[t];
  return tronco + extra;
}
function braco(lado, t, pele, c) {
  const e = lado === 'e', x = e ? 78 : 122, fx = e ? 52 : 148, manga = t === 'camiseta' || t === 'vestido' ? pele : c;
  return `<g class="braco braco-${lado}" style="transform-origin:${x}px 144px"><path d="M${x} 146Q${(x + fx) / 2} 152 ${fx} 176" fill="none" stroke="${L}" stroke-width="19" stroke-linecap="round"/><path d="M${x} 146Q${(x + fx) / 2} 152 ${fx} 176" fill="none" stroke="${manga}" stroke-width="15" stroke-linecap="round"/><circle cx="${fx}" cy="178" r="9" fill="${t === 'astronauta' ? '#b996ea' : pele}" stroke="${L}" stroke-width="2"/></g>`;
}
function acess(t, atras) {
  if (atras) return t === 'fones' ? `<path d="M52 96q0-62 48-62t48 62" fill="none" stroke="#7d55b5" stroke-width="7"/>` : '';
  return {
    laco: `<g stroke="${L}" stroke-width="1.8" fill="#b996ea"><path d="M128 58l-17-11q-6 12 0 22z"/><path d="M128 58l17-11q6 12 0 22z"/><circle cx="128" cy="58" r="5.5"/></g>`,
    oculos: `<g fill="none" stroke="#7a5036" stroke-width="3"><circle cx="80" cy="99" r="15"/><circle cx="120" cy="99" r="15"/><path d="M95 97q5-4 10 0"/></g>`,
    fones: `<g fill="#b996ea" stroke="${L}" stroke-width="2"><rect x="42" y="86" width="17" height="30" rx="8"/><rect x="141" y="86" width="17" height="30" rx="8"/></g>`,
    flor: `<g transform="translate(66 62)" fill="#ff9fc4" stroke="${L}" stroke-width="1.4">${[0, 72, 144, 216, 288].map(a => `<ellipse rx="6" ry="10" cy="-9" transform="rotate(${a})"/>`).join('')}<circle r="5" fill="#ffd77a"/></g>`,
    tiara: `<path d="M64 62l10-16 12 10 14-20 14 20 12-10 10 16q-36-14-72 0z" fill="#ffd77a" stroke="${L}" stroke-width="1.8"/>`,
    nenhum: ''
  }[t];
}

export function boneca(cfg = LOREGON, { rotulo = 'Avatar', corpo = true } = {}) {
  const a = { ...LOREGON, ...cfg }, espacial = a.capacete === 'sim';
  return `<svg class="rig" viewBox="${corpo ? '0 0 200 240' : '34 16 132 132'}" role="img" aria-label="${String(rotulo).replace(/[<>"&]/g, '')}">
<ellipse class="sombra" cx="100" cy="230" rx="44" ry="7" fill="#3a1d63" opacity=".18"/>
<g class="flutua">
 <g class="pernas" fill="${a.roupa === 'astronauta' ? a.corRoupa : '#4b3a6b'}" stroke="${L}" stroke-width="2"><path class="perna-e" d="M82 182h17v30q-9 8-19 2z"/><path class="perna-d" d="M101 182h17l2 32q-10 6-19-2z"/><g fill="#8a5a3c"><ellipse cx="88" cy="215" rx="13" ry="8"/><ellipse cx="112" cy="215" rx="13" ry="8"/></g></g>
 <g class="respira">${braco('e', a.roupa, a.pele, a.corRoupa)}${roupa(a.roupa, a.corRoupa)}${braco('d', a.roupa, a.pele, a.corRoupa)}</g>
 <g class="cabeca">
  ${espacial ? `<circle cx="100" cy="88" r="66" fill="#f4eeff" opacity=".35"/>` : ''}
  ${acess(a.acessorio, true)}${cabeloAtras(a.cabelo, a.corCabelo)}
  <ellipse cx="100" cy="96" rx="43" ry="41" fill="${a.pele}" stroke="${L}" stroke-width="2"/>
  ${olho(80, a.olhos, a.corOlhos)}${olho(120, a.olhos, a.corOlhos)}
  <g fill="#ff8fb0" opacity=".45"><ellipse cx="68" cy="112" rx="8" ry="5"/><ellipse cx="132" cy="112" rx="8" ry="5"/></g>
  <path class="sobr" d="${SOBR[a.expressao] || 'M72 82q8-4 16 0M112 82q8-4 16 0'}" fill="none" stroke="${L}" stroke-width="2.4" stroke-linecap="round"/>
  <path class="boca" d="${BOCAS[a.expressao]}" fill="${/alegre|surpresa/.test(a.expressao) ? '#a33d62' : 'none'}" stroke="${L}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
  ${franja(a.cabelo, a.corCabelo)}${acess(a.acessorio)}
  ${espacial ? `<circle cx="100" cy="88" r="66" fill="none" stroke="#fff" stroke-width="7"/><circle cx="100" cy="88" r="69.5" fill="none" stroke="${L}" stroke-width="2"/><path class="brilho" d="M50 70q10-30 40-42" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".8"/><g fill="#b996ea" stroke="${L}" stroke-width="2"><rect x="24" y="80" width="14" height="28" rx="7"/><rect x="162" y="80" width="14" height="28" rx="7"/></g>` : ''}
 </g>
</g></svg>`;
}

const EXPR = { feliz: 'alegre', festa: 'alegre', foco: 'focada', triste: 'triste', cansada: 'serena', calma: 'serena', surpresa: 'surpresa', erro: 'triste', idle: 'sorriso' };
const EXTRA = { festa: '✦', feliz: '♥', cansada: 'z', foco: '✎', triste: '•', erro: '!' };
// Monta a Lóregon viva dentro de um elemento. Devolve {humor(), gesto()}.
export function mascote(el, humorInicial = 'idle', cfg = LOREGON) {
  let humor = humorInicial, timer;
  const desenha = h => {
    el.innerHTML = boneca({ ...cfg, expressao: EXPR[h] || 'sorriso', ...(h === 'foco' ? { acessorio: 'oculos' } : {}) }, { rotulo: 'Lóregon' }) +
      (EXTRA[h] ? `<span class="aura" aria-hidden="true">${`<b>${EXTRA[h]}</b>`.repeat(3)}</span>` : '');
    el.dataset.humor = h;
  };
  desenha(humor);
  const piscar = () => {
    if (!el.isConnected) return removeEventListener('pointermove', olhar);
    el.classList.add('pisca'); setTimeout(() => el.classList.remove('pisca'), 140);
    timer = setTimeout(piscar, 1800 + Math.random() * 3200);
  };
  const olhar = e => {
    const r = el.getBoundingClientRect();
    const x = Math.max(-1, Math.min(1, (e.clientX - r.left - r.width / 2) / 160)), y = Math.max(-1, Math.min(1, (e.clientY - r.top - r.height * .4) / 200));
    el.style.setProperty('--olhox', x * 2.6 + 'px'); el.style.setProperty('--olhoy', y * 2 + 'px');
  };
  timer = setTimeout(piscar, 1500); addEventListener('pointermove', olhar, { passive: true });
  return {
    humor(h, ms) { humor = ms ? humor : h; desenha(h); if (ms) setTimeout(() => el.isConnected && desenha(humor), ms); },
    gesto(g) { el.classList.remove('acena', 'pula', 'gira', 'nega'); void el.offsetWidth; el.classList.add(g); }
  };
}
