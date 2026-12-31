import * as db from '../store.js';
import { html, raw, card, vazio, br, $, $$, acoes, envio, toast, confete } from '../ui.js';
import { mascote } from '../loregon.js';
import { som } from '../sound.js';
import { marcos } from './diario.js';
import { aneis, metaCopos } from './corpo.js';
import { daVez } from './estudar.js';
import { abrirGuia } from './ritual.js';
import { mapa } from '../data/numerologia.js';
import { ARCANOS, simbolo } from '../data/oraculos.js';

export const HUMORES = [['radiante', 'Radiante', 'festa'], ['bem', 'Bem', 'feliz'], ['calma', 'Calma', 'calma'], ['cansada', 'Cansada', 'cansada'], ['ansiosa', 'Ansiosa', 'calma'], ['triste', 'Triste', 'triste']];
const bem = () => db.get('bem', {});
export const diaBem = (d = db.hoje()) => ({ agua: 0, humor: '', foco: 0, ...bem()[d] });
export const setBem = patch => db.set('bem', { ...bem(), [db.hoje()]: { ...diaBem(), ...patch } });

function pendencias() {
  const h = db.hoje(), out = [];
  const erros = db.list('erros').filter(e => e.proxima <= h).length;
  if (erros) out.push({ t: `Revisar ${erros} ${erros > 1 ? 'erros' : 'erro'} do caderno`, ir: 'erros' });
  const habs = db.list('habitos').filter(x => !x.feitos.includes(h));
  if (habs.length) out.push({ t: `${habs.length} hábito(s) de hoje: ${habs.slice(0, 2).map(x => x.nome).join(', ')}`, ir: 'habitos' });
  db.list('eventos').filter(e => e.data === h).forEach(e => out.push({ t: 'Hoje na agenda: ' + e.titulo, ir: 'agenda' }));
  db.list('cartas').filter(c => !c.rascunho && !c.lida && c.abre <= h && c.abre > c.criado).forEach(c => out.push({ t: 'Uma carta já pode ser aberta', ir: 'cartas' }));
  if (!db.list('simulados').length) out.push({ t: 'Registrar o primeiro simulado', ir: 'simulados' });
  return out;
}
function frases() {
  return db.list('acervo').flatMap(o => (o.frases || '').split('\n').map(s => s.trim()).filter(Boolean).map(f => ({ f, t: o.titulo, tipo: o.tipo })));
}
let iFrase = new Date().getDate(), virada = false;
function bussola(p) {
  const r = mapa(p.nascimento, p.nomeCompleto), n = new Date(), k = r.doDia(n.getMonth() + 1, n.getDate()), a = ARCANOS[k];
  return card('Bússola do dia', html`<button class="bussola ${virada ? 'aberta' : ''}" data-a="virar" aria-expanded="${virada}">${raw(`<span class="carta mini ${virada ? '' : 'verso'}">${simbolo(virada ? a.simbolo : 'lua')}${virada ? `<b>${a.nome}</b>` : ''}</span>`)}<span>${virada ? html`<b>${a.nome}</b>: ${a.luz}. Hoje: ${a.conselho}.` : html`Ano de <b>${ARCANOS[r.arcanoAnual].nome}</b>. Toque para virar a carta de hoje.`}</span></button>`, 'noite');
}
function pilula() {
  const l = db.get('vision', { itens: [] }).itens.filter(i => i.tipo !== 'figura');
  if (!l.length) return '';
  const i = l[new Date().getDate() % l.length], frase = i.script || i.porque || i.texto || 'Qual pequeno passo honra essa visão hoje?';
  return card('Do seu mural', html`<button class="pilula" data-go="vision">${i.src ? html`<img src="${i.src}" alt="">` : ''}<span>${frase}</span></button>`);
}

export function render(el) {
  const p = db.perfil(), h = new Date().getHours(), d = diaBem(), fr = frases(), tarefas = db.list('tarefas').filter(t => !t.feita || t.feitaEm === db.hoje());
  const faltam = Math.max(0, Math.ceil((new Date(p.prova + 'T00:00') - new Date()) / 864e5));
  const q = fr.length ? fr[iFrase % fr.length] : null;
  const pend = pendencias();
  const humor = HUMORES.find(x => x[0] === d.humor)?.[2] || 'idle';
  const energia = d.energia ?? 60;
  el.innerHTML = html`
  <div class="palco"><button class="mascote" id="lore" aria-label="Brincar com a Lóregon"></button>
    <div class="fala"><h2>Lóregon</h2><div class="balao" id="balao" aria-live="polite">${h < 5 ? 'Ainda acordada' : h < 12 ? 'Bom dia' : h < 18 ? 'Boa tarde' : 'Boa noite'}, ${p.nome}. ${pend.length ? `Temos ${pend.length} coisa(s) para cuidar hoje.` : 'Tudo em dia por aqui.'}</div></div></div>
  <p class="contagem"><b>${faltam}</b> dias até a 1ª fase (${br(p.prova)})</p>
  ${bussola(p)}
  ${card('Como está sua energia?', html`<input type="range" id="energia" min="0" max="100" step="5" value="${energia}" aria-label="Energia"><p class="mut">${energia < 35 ? 'Energia baixa: hoje vale a regra dos 2 minutos e pausas maiores. Sem culpa.' : energia > 70 ? 'Energia alta: bom momento para as questões difíceis de exatas.' : 'Energia média: um bloco de cada vez.'}</p>${energia < 35 ? html`<button class="btn" data-go="bem">Ver versão mínima</button>` : ''}`)}
  ${card('A única coisa de hoje', html`<p class="passo">${d.unica || `Um bloco de ${daVez()}`}</p><button class="btn largo" data-go="foco">Começar agora</button><form id="unica" class="inline"><input name="t" placeholder="Trocar por outra" maxlength="80" required aria-label="A única coisa"><button class="btn leve">Definir</button></form>`)}
  ${card('Seu corpo hoje', html`${aneis()}<div class="duas"><button class="btn" data-a="agua" data-v="1">+ 250 ml</button><button class="btn leve" data-go="bem">Abrir Corpo</button></div>`)}
  ${pilula()}
  ${card('Prioridades de hoje', html`
    ${tarefas.map(t => html`<div class="linha"><label class="tarefa"><input type="checkbox" data-t="${t.id}" ${t.feita ? 'checked' : ''}><span>${t.texto}</span></label><button class="x" data-a="del" data-v="${t.id}" aria-label="Excluir">✕</button></div>`)}
    ${pend.map(x => html`<button class="ir" data-go="${x.ir}">${x.t}</button>`)}
    <form id="nova" class="inline"><input name="texto" placeholder="Adicionar prioridade" required maxlength="80" aria-label="Nova prioridade"><button class="btn">+</button></form>`)}
  ${card('Check-in', html`
    <div class="chips">${HUMORES.map(([k, n]) => html`<button data-a="humor" data-v="${k}" class="${d.humor === k ? 'on' : ''}" aria-pressed="${d.humor === k}">${n}</button>`)}</div>
    <div class="linha"><span>Foco hoje: <b>${d.foco} min</b></span><button class="btn leve" data-go="rituais">Rituais</button></div>`)}
  <button class="atalho" data-go="desabafo"><img src="assets/x-letter.webp" alt=""><span><b>Preciso desabafar</b><small>Carta que não fica salva</small></span></button>
  <button class="atalho" data-go="gratidao"><img src="assets/x-heart.webp" alt=""><span><b>Pote de luz</b><small>${db.list('gratidao').length} luz(es) acesas</small></span></button>
  ${card('Do seu acervo', q ? html`<blockquote>“${q.f}”</blockquote><p class="mut">${q.t} · ${q.tipo}</p><button class="btn leve" data-a="frase">Outra frase</button>` : html`${vazio('Cadastre um livro, filme, jogo ou série com trechos que você ama. Eles aparecem aqui.')}<button class="btn" data-go="acervo">Abrir o Acervo</button>`, 'papel')}`;

  const m = mascote($('#lore', el), humor), balao = $('#balao', el);
  let toques = 0;
  $('#lore', el).onclick = () => {
    const g = ['acena', 'pula', 'gira'][toques % 3]; m.gesto(g); m.humor('feliz', 1400); som(toques % 3 === 2 ? 'magia' : 'toque');
    const b = diaBem(), acertos = db.list('simulados')[0]?.total;
    const falas = [b.agua < 6 ? `Você tomou ${b.agua} copo(s) de água. Mais um?` : 'Hidratação em dia!', b.foco ? `Já foram ${b.foco} min de foco hoje.` : 'Um bloco de 25 minutos já muda o dia.', acertos != null ? `No último simulado: ${acertos} de 80.` : 'Que tal registrar um simulado?', `${marcos().filter(x => x.ok).length} marcos conquistados até agora.`];
    balao.textContent = falas[toques++ % falas.length];
  };
  const volta = () => { const y = scrollY; el.innerHTML = ''; render(el); scrollTo(0, y); };
  acoes(el, {
    humor: v => { setBem({ humor: v }); som(v === 'triste' ? 'toque' : 'feliz'); volta(); if (v === 'triste') toast('Tudo bem não estar bem. Chame alguém de confiança.'); if (v === 'ansiosa') { abrirGuia('chao'); location.hash = 'meditar'; } },
    agua: v => { const n = Math.max(0, diaBem().agua + +v); setBem({ agua: n }); som('agua'); if (+v > 0 && n === metaCopos()) confete(); volta(); },
    virar: () => { virada = !virada; som('magia'); volta(); },
    frase: () => { iFrase++; volta(); },
    del: id => { db.remove('tarefas', id); volta(); }
  });
  $$('[data-t]', el).forEach(c => c.onchange = () => { db.update('tarefas', c.dataset.t, { feita: c.checked, feitaEm: db.hoje() }); if (c.checked) { som('vitoria'); confete(); } volta(); });
  $('#energia', el).onchange = e => { setBem({ energia: +e.target.value }); volta(); };
  envio(el, '#unica', f => { setBem({ unica: f.t }); volta(); });
  envio(el, '#nova', f => { db.add('tarefas', { texto: f.texto, feita: false }); volta(); });
}
