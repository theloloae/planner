import * as db from '../store.js';
import { html, raw, card, vazio, br, $, $$, acoes, envio, toast, confirmar } from '../ui.js';
import { ARCANOS, CIGANO, TARO, simbolo } from '../data/oraculos.js';
import { mapa, NUMEROS, vinculo } from '../data/numerologia.js';
import { som } from '../sound.js';

const ROM = ['0', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV', 'XV', 'XVI', 'XVII', 'XVIII', 'XIX', 'XX', 'XXI'];
const MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
const n = v => html`<b>${v}</b> · ${NUMEROS[v][0]}`;
const linhaNum = (t, v, extra) => html`<div class="num"><span class="bola">${v}</span><div><b>${t}</b><br>${NUMEROS[v][0]}. <span class="mut">Cuidado: ${NUMEROS[v][1]}.${extra ? ' ' + extra : ''}</span></div></div>`;
const blocoArcano = (rot, k, conta) => { const a = ARCANOS[k]; return html`<div class="arcano">${raw(`<div class="carta mini"><small>${ROM[k]}</small>${simbolo(a.simbolo)}<b>${a.nome}</b></div>`)}<div><h3>${rot}</h3><p class="mut">${a.astro}</p><p><b>Força:</b> ${a.luz}.<br><b>Atenção:</b> ${a.sombra}.<br><b>Conselho:</b> ${a.conselho}.</p><p class="mut">${conta}</p></div></div>`; };

// Árvore da Vida: 10 esferas e 22 caminhos (caminho 11 = O Louco … 32 = O Mundo, tradição hermética)
const SEF = [[150, 24, 'Kether'], [236, 74, 'Chokmah'], [64, 74, 'Binah'], [236, 164, 'Chesed'], [64, 164, 'Geburah'], [150, 204, 'Tiphereth'], [236, 270, 'Netzach'], [64, 270, 'Hod'], [150, 316, 'Yesod'], [150, 392, 'Malkuth']];
const CAM = [[1, 2], [1, 3], [1, 6], [2, 3], [2, 6], [2, 4], [3, 6], [3, 5], [4, 5], [4, 6], [4, 7], [5, 6], [5, 8], [6, 7], [6, 9], [6, 8], [7, 8], [7, 9], [7, 10], [8, 9], [8, 10], [9, 10]];
function arvore(marcados) {
  const seg = ([a, b], cor, w) => `<line x1="${SEF[a - 1][0]}" y1="${SEF[a - 1][1]}" x2="${SEF[b - 1][0]}" y2="${SEF[b - 1][1]}" stroke="${cor}" stroke-width="${w}"/>`;
  const rot = k => { const [a, b] = CAM[k]; return `<g><circle cx="${SEF[a - 1][0] * .58 + SEF[b - 1][0] * .42}" cy="${SEF[a - 1][1] * .58 + SEF[b - 1][1] * .42}" r="10" fill="#ffe3a1"/><text x="${SEF[a - 1][0] * .58 + SEF[b - 1][0] * .42}" y="${SEF[a - 1][1] * .58 + SEF[b - 1][1] * .42 + 3}" text-anchor="middle" fill="#2b1650">${ROM[k]}</text></g>`; };
  return raw(`<svg viewBox="0 0 300 420" class="arvore" role="img" aria-label="Árvore da Vida com os seus caminhos acesos">${CAM.map(c => seg(c, '#7c62b8', 1.5)).join('')}${marcados.map(k => seg(CAM[k], '#ffe3a1', 4)).join('')}${SEF.map(([x, y, n]) => `<circle cx="${x}" cy="${y}" r="17" fill="#3b2470" stroke="#d9b8ff" stroke-width="2"/><text x="${x}" y="${y + 29}" text-anchor="middle" fill="#e6d8ff">${n}</text>`).join('')}${marcados.map(rot).join('')}</svg>`);
}

let teste = null;
export function mapaVida(el) {
  const p = db.perfil(), nasc = teste || p.nascimento, r = mapa(nasc, p.nomeCompleto);
  const atual = r.fases.find(f => f.atual) || r.fases[0];
  const vinc = db.list('vinculos');
  el.innerHTML = html`
  ${card('Data do mapa', html`<form id="data" class="inline"><input type="date" name="d" value="${nasc}" required aria-label="Data de nascimento"><button class="btn">Calcular</button></form>
    <p class="mut">${teste ? `Testando outra data. O perfil continua em ${br(p.nascimento)}.` : `Data do perfil de ${p.nome}.`}</p>
    ${teste ? html`<div class="chips"><button data-a="perfil">Voltar ao perfil</button><button data-a="fixar">Salvar como minha data</button></div>` : ''}`)}
  ${card('Os dois arcanos', html`${blocoArcano('Arcano Pessoal · essência', r.arcanoPessoal, r.contaPessoal)}${blocoArcano('Arcano Anual · 2027', r.arcanoAnual, r.contaAnual)}
    <p>Em 2027, a força de <b>${ARCANOS[r.arcanoPessoal].nome}</b> (${ARCANOS[r.arcanoPessoal].luz}) encontra o momento de <b>${ARCANOS[r.arcanoAnual].nome}</b> (${ARCANOS[r.arcanoAnual].luz}). No estudo, isso pede: ${ARCANOS[r.arcanoAnual].conselho}.</p>`, 'noite')}
  ${card('Mapa Tarológico', html`${blocoArcano('Personalidade · como o mundo vê', r.personalidade, r.contas.personalidade)}${blocoArcano('Alma · o que move', r.alma, r.contas.alma)}${blocoArcano('Destino · como realiza', r.destino, r.contas.destino)}${blocoArcano('Sombra · desafio', r.sombra, r.contas.sombra)}`, 'noite')}
  ${card('Seus caminhos na Árvore da Vida', html`${arvore([...new Set([r.arcanoPessoal, r.personalidade, r.alma, r.destino, r.sombra, r.arcanoAnual])])}<p class="mut">Cada Arcano Maior é um dos 22 caminhos entre as 10 esferas.</p>`, 'noite')}
  ${card('Arcanos de cada mês de 2027', html`<div class="meses">${r.mensais.map((k, i) => html`<div><small>${MESES[i]}</small><b>${ROM[k]}</b><small>${ARCANOS[k].nome}</small></div>`)}</div>`)}
  ${card('Números base', html`${linhaNum('Caminho de vida', r.caminho, r.contaCaminho + '.')}${linhaNum('Expressão (nome completo)', r.expressao)}${linhaNum('Motivação (vogais)', r.alma)}${linhaNum('Impressão (consoantes)', r.personalidade)}${linhaNum('Dia de aniversário', r.aniversario)}${linhaNum('Atitude (dia + mês)', r.atitude)}`)}
  ${card('Ciclos de vida', r.ciclos.map(([t, v]) => linhaNum(t, v)))}
  ${card('Fases (pináculos e desafios)', html`${r.fases.map((f, i) => html`<div class="fase ${f.atual ? 'atual' : ''}"><b>Fase ${i + 1} · ${f.ate > 99 ? `a partir dos ${f.de}` : `${f.de} a ${f.ate} anos`}</b>${f.atual ? html` <span class="selo-atual">você está aqui</span>` : ''}<p>Oportunidade ${n(f.pinaculo)}.<br>Desafio ${n(f.desafio)}.</p></div>`)}
    <p>Aos ${r.idade} anos em 2027, o foco é ${NUMEROS[atual.pinaculo][0]}, com o desafio de ${NUMEROS[atual.desafio][1]}.</p>`)}
  ${card(`2027: ano pessoal ${r.anoPessoal}, mês a mês`, html`<p>${NUMEROS[r.anoPessoal][0]}.</p><div class="meses">${r.meses.map((m, i) => html`<div class="${new Date().getFullYear() === 2027 && new Date().getMonth() === i ? 'atual' : ''}"><small>${MESES[i]}</small><b>${m}</b><small>${NUMEROS[m][0].split(' e ')[0]}</small></div>`)}</div>`)}
  ${card('Vínculos', html`<p class="mut">Compare o caminho de vida com o de alguém querido.</p><form id="vinc" class="inline"><input name="nome" placeholder="Nome" required maxlength="24" aria-label="Nome"><input type="date" name="d" required aria-label="Nascimento"><button class="btn">Comparar</button></form>
    ${vinc.map(v => { const m = mapa(v.d, v.nome), [t, txt] = vinculo(r.caminho, m.caminho); return html`<div class="fase"><div class="linha"><b>${v.nome} · caminho ${m.caminho} · ${t}</b><button class="x" data-a="del" data-v="${v.id}" aria-label="Excluir">✕</button></div><p>${txt} Arcano de ${v.nome}: ${ARCANOS[m.arcanoPessoal].nome}.</p></div>`; })}`)}
  <p class="mut centro">Leitura simbólica para autoconhecimento; não prevê acontecimentos.</p>`;
  const volta = () => { el.innerHTML = ''; mapaVida(el); };
  envio(el, '#data', f => { teste = f.d === p.nascimento ? null : f.d; som('magia'); volta(); });
  envio(el, '#vinc', f => { db.add('vinculos', f); volta(); });
  acoes(el, { perfil: () => { teste = null; volta(); }, fixar: () => { db.salvarPerfil({ nascimento: teste }); teste = null; toast('Data salva no perfil.'); volta(); }, del: id => { db.remove('vinculos', id); volta(); } });
}

const TIRAGENS = { dia: ['Carta do dia', ['Mensagem']], tres: ['Três tempos', ['Passado', 'Presente', 'Futuro']], decisao: ['Decisão', ['Situação', 'Caminho', 'Conselho']] };
let baralho = 'taro';
const deck = b => b === 'taro' ? TARO : CIGANO;
const face = (b, c, pos, i) => { const a = deck(b)[c.k]; return html`<div class="virar" style="animation-delay:${i * .2}s"><small class="mut">${pos}</small><div class="carta ${c.inv ? 'inv' : ''}"><small>${b === 'taro' ? ROM[c.k] ?? a.astro : c.k + 1}</small>${raw(simbolo(a.simbolo))}<b>${a.nome}</b></div><p>${c.inv ? 'Invertida: ' + a.sombra : a.luz}${a.conselho ? html`<br><i>${a.conselho}</i>` : ''}</p></div>`; };
let ultima = null, aberta = null;
export function tarot(el) {
  const hist = db.list('tiragens');
  el.innerHTML = html`
  <div class="chips">${[['taro', 'Tarô · 78 cartas'], ['cigano', 'Cigano · 36']].map(([k, t]) => html`<button data-a="baralho" data-v="${k}" class="${baralho === k ? 'on' : ''}">${t}</button>`)}</div>
  ${card('Nova tiragem', html`<input id="perg" placeholder="Sua pergunta (opcional)" maxlength="140" aria-label="Pergunta">
    <div class="chips">${Object.entries(TIRAGENS).map(([k, [t]]) => html`<button data-a="tirar" data-v="${k}">${t}</button>`)}</div>
    <div class="mesa">${ultima && ultima.baralho === baralho ? ultima.cartas.map((c, i) => face(baralho, c, TIRAGENS[ultima.tipo][1][i], i)) : html`<div class="carta verso">${raw(simbolo('lua'))}</div>`}</div>`, 'noite')}
  ${card('Histórico e revisão', hist.length ? hist.map(t => html`<div class="fase"><button class="ir" data-a="abrir" data-v="${t.id}">${br(t.criado)} · ${TIRAGENS[t.tipo][0]}${t.pergunta ? ' · ' + t.pergunta : ''}</button>
      ${aberta === t.id ? html`<div class="mesa">${t.cartas.map((c, i) => face(t.baralho, c, TIRAGENS[t.tipo][1][i], i))}</div><form class="nota" data-id="${t.id}"><textarea name="nota" rows="3" placeholder="O que isso significou depois?" aria-label="Anotação">${t.nota || ''}</textarea><button class="btn">Salvar anotação</button> <button type="button" class="btn leve" data-a="del" data-v="${t.id}">Excluir</button></form>` : ''}</div>`) : vazio('Suas tiragens ficam guardadas aqui.'))}`;
  const volta = () => { el.innerHTML = ''; tarot(el); };
  acoes(el, {
    baralho: k => { baralho = k; volta(); },
    tirar: tipo => {
      const ix = [...deck(baralho).keys()];
      const cartas = TIRAGENS[tipo][1].map(() => ({ k: ix.splice(crypto.getRandomValues(new Uint32Array(1))[0] % ix.length, 1)[0], inv: baralho === 'taro' && Math.random() < .25 }));
      ultima = db.add('tiragens', { tipo, baralho, cartas, pergunta: $('#perg', el).value.trim() }); som('magia'); volta();
    },
    abrir: id => { aberta = aberta === id ? null : id; volta(); },
    del: (id, b) => confirmar(b, () => { db.remove('tiragens', id); if (ultima?.id === id) ultima = null; volta(); })
  });
  $$('form.nota', el).forEach(f => f.onsubmit = e => { e.preventDefault(); db.update('tiragens', f.dataset.id, { nota: new FormData(f).get('nota') }); toast('Anotação salva.'); });
}

export function pote(n) {
  const bolas = Array.from({ length: Math.min(n, 60) }, (_, i) => `<circle cx="${36 + (i % 6) * 17 + (Math.floor(i / 6) % 2) * 7}" cy="${150 - Math.floor(i / 6) * 13}" r="7" fill="url(#luz)"/>`).join('');
  return raw(`<svg viewBox="0 0 160 170" class="pote" role="img" aria-label="Pote com ${n} luzes"><defs><radialGradient id="luz"><stop offset="0" stop-color="#fff"/><stop offset=".5" stop-color="#ffe3a1"/><stop offset="1" stop-color="#e0a53c"/></radialGradient></defs><rect x="45" y="6" width="70" height="16" rx="5" fill="#8a5a3c"/><path d="M48 22h64q30 10 30 44v80q0 20-22 20H40q-22 0-22-20V66q0-34 30-44z" fill="#ffffff55" stroke="#6a3ba6" stroke-width="3"/>${bolas}</svg><p class="centro"><b>${n}</b> luz(es) acesas</p>`);
}
export function gratidao(el) {
  const volta = () => { el.innerHTML = ''; gratidao(el); };
  el.innerHTML = html`
  ${card('Hoje', html`<form id="g"><textarea name="texto" rows="3" required placeholder="Uma gratidão ou uma intenção" aria-label="Texto"></textarea><select name="tipo" aria-label="Tipo"><option>Gratidão</option><option>Boa ação</option><option>Intenção</option><option>Evidência</option></select><button class="btn">Guardar</button></form>`)}
  ${card('Seu pote de luz', html`${pote(db.list('gratidao').length)}`)}
  ${card('Registros', db.list('gratidao').length ? db.list('gratidao').map(g => html`<div class="linha"><div class="cresce"><span class="mut">${br(g.criado)} · ${g.tipo}</span><br>${g.texto}</div>${g.tipo === 'Intenção' ? html`<button class="btn leve" data-a="ok" data-v="${g.id}">${g.ok ? 'Realizada' : 'Marcar'}</button>` : ''}<button class="x" data-a="del" data-v="${g.id}">✕</button></div>`) : vazio('Ainda vazio.'))}`;
  envio(el, '#g', f => { db.add('gratidao', f); som('feliz'); volta(); });
  acoes(el, { ok: id => { db.update('gratidao', id, { ok: !db.list('gratidao').find(g => g.id === id).ok }); volta(); }, del: (id, b) => confirmar(b, () => { db.remove('gratidao', id); volta(); }) });
}
