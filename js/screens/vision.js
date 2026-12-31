import * as db from '../store.js';
import { html, raw, $, $$, foto, toast, acoes, envio, confete } from '../ui.js';
import { som, ambiente } from '../sound.js';

const W = 1000, H = 1400;
const AREAS_VIDA = ['Estudos', 'Saúde', 'Espiritualidade', 'Relações', 'Abundância', 'Experiências', 'Autoconhecimento'];
const CORES = ['#ffffff', '#efe4ff', '#c9a6f5', '#6a3ba6', '#f7c9dc', '#8a5a3c', '#f1e2cf', '#24103f'];
const FRAMES = [['nenhuma', 'Sem moldura'], ['polaroid', 'Polaroid'], ['fita', 'Fita'], ['arco', 'Arco'], ['circulo', 'Círculo'], ['ouro', 'Dourada']];
const FIGURAS = ['d-but1', 'd-but2', 'd-but3', 'd-moon', 'd-nstar', 'd-sparks', 'd-bouquet', 'd-lav', 'd-ivy', 'x-cap', 'x-atom', 'x-heart', 'x-star', 'x-book', 'x-trophy', 'x-lotus'];

export function render(el) {
  const estado = db.get('vision', { fundo: '#efe4ff', itens: [] });
  let gravador = null, aberto = false;
  let sel = null, snap = db.get('vision-snap', true);
  const historico = [];
  const salvar = () => db.set('vision', estado);
  const lembrar = () => { historico.push(JSON.stringify(estado)); if (historico.length > 30) historico.shift(); };

  el.innerHTML = html`
  <div class="barra-vb">
    <label class="btn">Foto<input type="file" accept="image/*" id="vf" hidden></label>
    <button class="btn" data-a="texto">Frase</button><button class="btn" data-a="nota">Cartão</button><button class="btn" data-a="figs">Figuras</button>
    <button class="btn leve" data-a="desfazer">Desfazer</button><button class="btn leve" data-a="snap" id="snap">Snap: ${snap ? 'sim' : 'não'}</button>
  </div>
  <div class="barra-vb"><button class="btn" data-a="sats">Modo imersão</button><button class="btn leve" data-a="papel" data-v="9:16">Papel de parede celular</button><button class="btn leve" data-a="papel" data-v="16:9">Computador</button></div>
  <div id="figs" class="figs" hidden>${FIGURAS.map(f => html`<button data-a="fig" data-v="${f}" aria-label="Adicionar figura"><img src="assets/${f}.webp" alt=""></button>`)}</div>
  <div class="quadro" id="quadro"></div>
  <div class="editor" id="editor"></div>
  <div class="linha"><span>Fundo do mural</span><span class="cores">${CORES.map(c => html`<button style="background:${c}" data-a="fundo" data-v="${c}" aria-label="Fundo ${c}"></button>`)}</span></div>
  <p class="mut">Arraste com o dedo. Com dois dedos, aumente e gire. No computador use a alça do canto ou a roda do mouse (Shift gira).</p>`;
  const quadro = $('#quadro', el);
  const escala = () => quadro.clientWidth / W;
  const item = id => estado.itens.find(i => i.id === id);

  function estilo(n, i) {
    const k = escala();
    n.style.cssText = `left:${i.x * k}px;top:${i.y * k}px;width:${i.w * k}px;transform:translate(-50%,-50%) rotate(${i.r}deg) scale(${i.s});z-index:${estado.itens.indexOf(i) + 1};--cor:${i.cor || '#fff'};font-size:${58 * k}px`;
  }
  function pintar() {
    quadro.style.background = estado.fundo;
    quadro.replaceChildren(...estado.itens.map(i => {
      const n = document.createElement('div');
      n.className = `vb vb-${i.tipo} m-${i.moldura || 'nenhuma'}${i.id === sel ? ' sel' : ''}${i.ok ? ' feito' : ''}`; n.dataset.id = i.id; n.tabIndex = 0;
      if (i.src) { const im = document.createElement('img'); im.src = i.src; im.alt = ''; im.draggable = false; n.append(im); }
      else { const s = document.createElement('span'); s.textContent = i.texto; n.append(s); }
      if (i.id === sel) { const a = document.createElement('i'); a.className = 'alca'; a.setAttribute('aria-hidden', 'true'); n.append(a); }
      estilo(n, i); return n;
    }));
    if (!estado.itens.length) quadro.innerHTML = '<p class="vazio">Seu mural está em branco. Adicione uma foto, uma frase ou uma figura.</p>';
  }
  function editor() {
    const i = item(sel), e = $('#editor', el);
    e.innerHTML = !i ? '' : html`
      ${i.tipo === 'texto' || i.tipo === 'nota' ? html`<input id="etx" value="${i.texto}" aria-label="Texto do item">` : ''}
      <div class="chips">${FRAMES.map(([v, t]) => html`<button data-a="moldura" data-v="${v}" class="${(i.moldura || 'nenhuma') === v ? 'on' : ''}">${t}</button>`)}</div>
      <div class="cores">${CORES.map(c => html`<button style="background:${c}" data-a="cor" data-v="${c}" aria-label="Cor ${c}"></button>`)}</div>
      <details class="card verso-meta" ${aberto ? 'open' : ''}><summary>Verso da meta${i.ok ? ' · Manifestado' : ''}</summary>
        <label>Área<select data-meta="area">${['', ...AREAS_VIDA].map(a => html`<option ${i.area === a ? 'selected' : ''}>${a}</option>`)}</select></label>
        <label>O porquê (como é viver isso)<textarea data-meta="porque" rows="2">${i.porque || ''}</textarea></label>
        <label>Cena já realizada<textarea data-meta="script" rows="3" placeholder="Eu sinto paz ao ver meu nome na lista…">${i.script || ''}</textarea></label>
        <label>Até 3 micro-ações (uma por linha)<textarea data-meta="acoes" rows="3">${i.acoes || ''}</textarea></label>
        <div class="chips"><button data-a="habitos">Transformar em hábitos</button><button data-a="gravar">${gravador ? 'Parar gravação' : 'Gravar na minha voz'}</button><button data-a="ok">${i.ok ? 'Desmarcar' : 'Marcar como manifestado'}</button></div>
        ${i.audio ? html`<audio controls src="${i.audio}"></audio>` : ''}</details>
      <div class="chips"><button data-a="frente">Trazer à frente</button><button data-a="tras">Enviar para trás</button><button data-a="menor">Menor</button><button data-a="maior">Maior</button><button data-a="girar">Girar 15°</button><button data-a="dup">Duplicar</button><button data-a="apagar">Excluir</button></div>`.toString();
    $$('[data-meta]', e).forEach(c => c.onchange = () => { const x = item(sel); if (!x) return; lembrar(); x[c.dataset.meta] = c.value; salvar(); });
    const det = $('details', e); if (det) det.ontoggle = () => aberto = det.open;
    const tx = $('#etx', el);
    if (tx) tx.onchange = () => muda(x => x.texto = tx.value);
  }
  const redesenha = () => { pintar(); editor(); };
  const muda = fn => { const i = item(sel); if (!i) return; lembrar(); fn(i); salvar(); redesenha(); };
  const novo = o => { lembrar(); const n = estado.itens.length; const i = { id: db.uid(), x: 500 + (n % 5 - 2) * 40, y: 600 + (n % 7 - 3) * 40, s: 1, r: 0, ...o }; estado.itens.push(i); sel = i.id; salvar(); redesenha(); som('magia'); };
  const prende = i => {
    if (!snap) return;
    i.x = Math.abs(i.x - W / 2) < 25 ? W / 2 : Math.round(i.x / 20) * 20;
    i.y = Math.abs(i.y - H / 2) < 25 ? H / 2 : Math.round(i.y / 20) * 20;
    const a = Math.round(i.r / 15) * 15; if (Math.abs(a - i.r) < 5) i.r = a;
  };

  // gestos: 1 dedo arrasta, 2 dedos escalam e giram, alça faz o mesmo com o mouse
  const dedos = new Map(); let base = null;
  const medir = () => { const [a, b] = [...dedos.values()]; return b ? { cx: (a.x + b.x) / 2, cy: (a.y + b.y) / 2, d: Math.hypot(b.x - a.x, b.y - a.y), g: Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI } : { cx: a.x, cy: a.y }; };
  const iniciar = alca => { const i = item(sel); if (i && dedos.size) base = { ...medir(), alca, item: { ...i } }; };
  quadro.addEventListener('pointerdown', e => {
    const n = e.target.closest('.vb');
    if (!n && !dedos.size) { sel = null; redesenha(); return; }
    if (!dedos.size) { if (sel !== n.dataset.id) { sel = n.dataset.id; redesenha(); } lembrar(); }
    dedos.set(e.pointerId, { x: e.clientX, y: e.clientY }); quadro.setPointerCapture(e.pointerId);
    iniciar(e.target.classList.contains('alca'));
  });
  quadro.addEventListener('pointermove', e => {
    if (!dedos.has(e.pointerId) || !base) return;
    dedos.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const i = item(sel), m = medir(), k = escala(); if (!i) return;
    if (base.alca) {
      const r = quadro.getBoundingClientRect(), cx = r.left + base.item.x * k, cy = r.top + base.item.y * k;
      const v0 = [base.cx - cx, base.cy - cy], v1 = [m.cx - cx, m.cy - cy];
      i.s = Math.min(5, Math.max(.25, base.item.s * Math.hypot(...v1) / (Math.hypot(...v0) || 1)));
      i.r = base.item.r + (Math.atan2(v1[1], v1[0]) - Math.atan2(v0[1], v0[0])) * 180 / Math.PI;
    } else {
      i.x = Math.min(W, Math.max(0, base.item.x + (m.cx - base.cx) / k));
      i.y = Math.min(H, Math.max(0, base.item.y + (m.cy - base.cy) / k));
      if (base.d && m.d) { i.s = Math.min(5, Math.max(.25, base.item.s * m.d / base.d)); i.r = base.item.r + m.g - base.g; }
    }
    const n = quadro.querySelector(`[data-id="${i.id}"]`); if (n) estilo(n, i);
  });
  const soltar = e => {
    if (!dedos.delete(e.pointerId)) return;
    if (dedos.size) return iniciar(false);
    const i = item(sel); if (i) { prende(i); salvar(); redesenha(); }
    if (historico.length && historico.at(-1) === JSON.stringify(estado)) historico.pop();
    base = null;
  };
  quadro.addEventListener('pointerup', soltar); quadro.addEventListener('pointercancel', soltar);
  quadro.addEventListener('wheel', e => { if (!e.target.closest('.sel')) return; e.preventDefault(); muda(i => e.shiftKey ? i.r += Math.sign(e.deltaY || e.deltaX) * 5 : i.s = Math.min(5, Math.max(.25, i.s * (e.deltaY < 0 ? 1.07 : .93)))); }, { passive: false });
  quadro.addEventListener('keydown', e => {
    const id = e.target.dataset?.id; if (!id) return;
    const d = { ArrowLeft: [-20, 0], ArrowRight: [20, 0], ArrowUp: [0, -20], ArrowDown: [0, 20] }[e.key];
    if (!d && e.key !== 'Enter') return; e.preventDefault(); sel = id;
    if (d) muda(i => { i.x += d[0]; i.y += d[1]; }); else redesenha();
    quadro.querySelector(`[data-id="${id}"]`)?.focus();
  });

  // imersão: passa as metas devagar, com frase e som suave
  function imersao() {
    const l = estado.itens.filter(i => i.tipo !== 'figura'); if (!l.length) return toast('Coloque uma foto ou frase no mural primeiro.');
    const d = document.createElement('div'); d.className = 'sats'; d.setAttribute('role', 'dialog'); d.innerHTML = '<div></div><button class="btn leve">Sair</button>';
    let k = 0, t; const corpo = d.firstChild;
    const mostra = () => { if (!d.isConnected) return fim(); const i = l[k++ % l.length]; corpo.replaceChildren(); if (i.src) { const im = document.createElement('img'); im.src = i.src; im.alt = ''; corpo.append(im); } const p = document.createElement('p'); p.textContent = i.script || i.porque || i.texto || 'Eu já vivo isso.'; corpo.append(p); if (i.audio && db.perfil().som) new Audio(i.audio).play().catch(() => {}); };
    const fim = () => { clearInterval(t); ambiente(null); d.remove(); removeEventListener('hashchange', fim); };
    document.body.append(d); d.querySelector('button').onclick = fim; addEventListener('hashchange', fim); ambiente('528'); mostra(); t = setInterval(mostra, 8000);
  }
  async function papelDeParede(formato) {
    const [w, h] = formato === '9:16' ? [1080, 1920] : [1920, 1080], c = document.createElement('canvas'); c.width = w; c.height = h;
    const x = c.getContext('2d'); x.fillStyle = estado.fundo; x.fillRect(0, 0, w, h);
    const k = Math.min(w / W, h / H); x.translate((w - W * k) / 2, (h - H * k) / 2); x.scale(k, k);
    for (const i of estado.itens) {
      x.save(); x.translate(i.x, i.y); x.rotate(i.r * Math.PI / 180); x.scale(i.s, i.s);
      if (i.src) {
        const im = new Image(); im.src = i.src; await im.decode().catch(() => {}); if (!im.width) { x.restore(); continue; }
        const lw = i.w, lh = i.moldura === 'circulo' ? lw : lw * im.height / im.width;
        if (i.moldura === 'polaroid') { x.fillStyle = i.cor || '#fff'; x.fillRect(-lw / 2 - 18, -lh / 2 - 18, lw + 36, lh + 80); }
        if (i.moldura === 'circulo') { x.beginPath(); x.arc(0, 0, lw / 2, 0, 7); x.clip(); const m = Math.min(im.width, im.height); x.drawImage(im, (im.width - m) / 2, (im.height - m) / 2, m, m, -lw / 2, -lw / 2, lw, lw); }
        else x.drawImage(im, -lw / 2, -lh / 2, lw, lh);
      } else {
        x.font = `700 ${i.tipo === 'texto' ? 92 : 58}px Caveat, cursive`; x.textAlign = 'center'; x.textBaseline = 'middle';
        const linhas = []; let atual = ''; for (const p of i.texto.split(' ')) { const t = (atual + ' ' + p).trim(); if (x.measureText(t).width > i.w - 40 && atual) { linhas.push(atual); atual = p; } else atual = t; } linhas.push(atual);
        const passo = i.tipo === 'texto' ? 96 : 68;
        if (i.tipo === 'nota') { x.fillStyle = i.cor || '#f1e2cf'; x.fillRect(-i.w / 2, -linhas.length * passo / 2 - 40, i.w, linhas.length * passo + 80); }
        x.fillStyle = i.tipo === 'texto' ? i.cor || '#6a3ba6' : '#2b1840'; linhas.forEach((t, n) => x.fillText(t, 0, (n - (linhas.length - 1) / 2) * passo));
      }
      x.restore();
    }
    const a = document.createElement('a'); a.href = c.toDataURL('image/png'); a.download = `loregon-mural-${formato.replace(':', 'x')}.png`; a.click(); toast('Imagem gerada.');
  }
  async function gravar() {
    if (gravador) return gravador.stop();
    const alvo = sel;
    try {
      const fluxo = await navigator.mediaDevices.getUserMedia({ audio: true }), partes = [];
      gravador = new MediaRecorder(fluxo); const limite = setTimeout(() => gravador?.stop(), 30000);
      gravador.ondataavailable = e => partes.push(e.data);
      gravador.onstop = () => { clearTimeout(limite); fluxo.getTracks().forEach(t => t.stop()); const tipo = gravador.mimeType; gravador = null; const fr = new FileReader(); fr.onload = () => { const i = item(alvo); if (i) { lembrar(); i.audio = fr.result; salvar(); } if (el.isConnected) editor(); }; fr.readAsDataURL(new Blob(partes, { type: tipo })); };
      gravador.start(); addEventListener('hashchange', () => gravador?.stop(), { once: true }); editor(); toast('Gravando (até 30 s).');
    } catch { toast('Não consegui usar o microfone.'); }
  }

  acoes(el, {
    sats: imersao, papel: papelDeParede, gravar,
    ok: () => { muda(i => i.ok = !i.ok); if (item(sel)?.ok) { som('vitoria'); confete(); } },
    habitos: () => { const l = ($('[data-meta=acoes]', el).value || '').split('\n').map(s => s.trim()).filter(Boolean).slice(0, 3); if (!l.length) return toast('Escreva as micro-ações primeiro.'); l.filter(n => !db.list('habitos').some(h => h.nome === n)).forEach(nome => db.add('habitos', { nome, feitos: [] })); toast('Adicionado aos seus hábitos.'); },
    texto: () => novo({ tipo: 'texto', texto: 'Eu vou passar!', w: 560, cor: '#6a3ba6' }),
    nota: () => novo({ tipo: 'nota', texto: 'Meu sonho', w: 420, cor: '#f1e2cf', moldura: 'fita' }),
    figs: () => $('#figs', el).hidden = !$('#figs', el).hidden,
    fig: f => novo({ tipo: 'figura', src: `assets/${f}.webp`, w: 260 }),
    desfazer: () => { if (!historico.length) return toast('Nada para desfazer.'); Object.assign(estado, JSON.parse(historico.pop())); salvar(); redesenha(); },
    snap: () => { snap = !snap; db.set('vision-snap', snap); $('#snap', el).textContent = 'Snap: ' + (snap ? 'sim' : 'não'); },
    fundo: c => { lembrar(); estado.fundo = c; salvar(); pintar(); },
    moldura: v => muda(i => i.moldura = v),
    cor: c => muda(i => i.cor = c),
    frente: () => muda(i => estado.itens.push(...estado.itens.splice(estado.itens.indexOf(i), 1))),
    tras: () => muda(i => estado.itens.unshift(...estado.itens.splice(estado.itens.indexOf(i), 1))),
    menor: () => muda(i => i.s = Math.max(.25, i.s * .85)),
    maior: () => muda(i => i.s = Math.min(5, i.s * 1.18)),
    girar: () => muda(i => i.r += 15),
    dup: () => { const i = item(sel); if (i) novo({ ...i, id: db.uid(), x: i.x + 60, y: i.y + 60 }); },
    apagar: () => { lembrar(); estado.itens = estado.itens.filter(i => i.id !== sel); sel = null; salvar(); redesenha(); }
  });
  $('#vf', el).onchange = async e => { try { const src = await foto(e.target.files[0]); if (src) novo({ tipo: 'foto', src, w: 460, moldura: 'polaroid' }); } catch { toast('Não consegui abrir essa imagem.'); } e.target.value = ''; };
  new ResizeObserver(pintar).observe(quadro);
  redesenha();
}
