// Template com escape automático, avisos, fotos e confetes.
class Raw { constructor(s) { this.s = s; } toString() { return this.s; } }
export const raw = s => new Raw(s);
const esc = v => String(v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const val = v => v instanceof Raw ? v.s : Array.isArray(v) ? v.map(val).join('') : v === null || v === undefined || v === false ? '' : esc(v);
export const html = (s, ...v) => new Raw(s.reduce((a, p, i) => a + p + (i < v.length ? val(v[i]) : ''), ''));

export const $ = (s, el = document) => el.querySelector(s);
export const $$ = (s, el = document) => [...el.querySelectorAll(s)];
export const br = d => d ? d.split('-').reverse().join('/') : '';
export const num = n => n.toLocaleString('pt-BR', { maximumFractionDigits: 1 });
export const card = (titulo, corpo, cls = '') => html`<section class="card ${cls}">${titulo ? html`<h2>${titulo}</h2>` : ''}${corpo}</section>`;
export const vazio = t => html`<p class="vazio">${t}</p>`;
export const opcoes = (arr, atual) => arr.map(o => { const [v, t] = Array.isArray(o) ? o : [o, o]; return html`<option value="${v}" ${String(v) === String(atual) ? 'selected' : ''}>${t}</option>`; });

export function toast(t) {
  const d = document.createElement('div');
  d.className = 'toast'; d.setAttribute('role', 'status'); d.textContent = t;
  document.body.append(d); setTimeout(() => d.remove(), 2800);
}
export function confete() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  for (let i = 0; i < 34; i++) {
    const s = document.createElement('i'), a = i / 34 * 6.283, r = 80 + Math.random() * 170;
    s.className = 'pt';
    s.style.cssText = `--x:${Math.cos(a) * r}px;--y:${Math.sin(a) * r}px;background:${['#ffe3a1', '#d9b8ff', '#fff', '#ff9fd0', '#a9754f'][i % 5]}`;
    document.body.append(s); setTimeout(() => s.remove(), 1000);
  }
}
// Delegação: elementos com data-a chamam ações[nome](valor, elemento)
export function acoes(el, mapa) {
  el.onclick = e => { const b = e.target.closest('[data-a]'); if (b && el.contains(b)) mapa[b.dataset.a]?.(b.dataset.v, b); };
}
export function envio(el, sel, fn) {
  $(sel, el)?.addEventListener('submit', e => { e.preventDefault(); fn(Object.fromEntries(new FormData(e.target)), e.target); });
}
// Dois toques para apagar (diálogos confirm() não funcionam em todo lugar)
export function confirmar(botao, fn) {
  if (botao.dataset.certeza) return fn();
  botao.dataset.certeza = '1'; const t = botao.textContent; botao.textContent = 'Apagar?';
  setTimeout(() => { delete botao.dataset.certeza; botao.textContent = t; }, 2500);
}
export function foto(arquivo, lado = 900) {
  return new Promise((ok, no) => {
    if (!arquivo || !arquivo.size) return ok('');
    const img = new Image(), url = URL.createObjectURL(arquivo);
    img.onload = () => {
      const k = Math.min(1, lado / Math.max(img.width, img.height)), c = document.createElement('canvas');
      c.width = img.width * k; c.height = img.height * k;
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url); ok(c.toDataURL('image/jpeg', 0.8));
    };
    img.onerror = () => { URL.revokeObjectURL(url); no(new Error('imagem')); };
    img.src = url;
  });
}
