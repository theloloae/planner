// Respiração guiada, meditações, carta não enviada (queimar, dissolver, entregar) e rituais do dia.
import * as db from '../store.js';
import { html, raw, card, $, $$, acoes, toast } from '../ui.js';
import { som, ambiente, ambienteAtual } from '../sound.js';

export function respirar(el, frases = ['Inspire…', 'Segure…', 'Solte devagar…']) {
  el.innerHTML = '<div class="breath"><span></span></div><p class="centro" aria-live="polite"></p>';
  const p = el.querySelector('p'); let i = 0;
  const passo = () => { if (!p.isConnected) return; const k = i++ % 3; p.textContent = frases[k]; setTimeout(passo, [4000, 2000, 6000][k]); };
  passo();
}

const GUIAS = {
  acalmar: ['Acalmar antes de estudar', ['Sente com a coluna ereta e solte os ombros.', 'Note o ar entrando e saindo pelo nariz.', 'Se vier um pensamento, diga “pensando” e volte.', 'Escolha só uma coisa para fazer agora.']],
  fonte: ['Conexão com a Fonte', ['Respire fundo e agradeça por estar aqui.', 'Imagine uma luz morna descendo pela cabeça.', 'Deixe o que pesa ir embora a cada expiração.', 'Pergunte: como posso fazer o bem hoje?']],
  dormir: ['Antes de dormir', ['Deite e solte o peso do corpo.', 'Imagine uma cena curta em que já deu certo.', 'Sinta como se fosse uma lembrança boa.', 'Agradeça três momentos do dia.']],
  chao: ['Ansiedade: voltar ao chão', ['Olhe em volta e nomeie 5 coisas que você vê.', 'Toque 4 coisas e sinta a textura.', 'Ouça 3 sons ao redor.', 'Solte o ar bem devagar, três vezes.']]
};
let guia = null;
export const abrirGuia = k => { guia = k; };
export function meditar(el) {
  const volta = () => { el.innerHTML = ''; meditar(el); };
  if (!guia) {
    el.innerHTML = html`${Object.entries(GUIAS).map(([k, [t]]) => html`<button class="atalho" data-a="g" data-v="${k}"><img src="assets/x-lotus.webp" alt=""><span><b>${t}</b><small>cerca de 3 minutos</small></span></button>`)}`;
    return acoes(el, { g: k => { guia = k; ambiente('432'); volta(); } });
  }
  const [titulo, passos] = GUIAS[guia]; let i = 0;
  el.innerHTML = html`${card(titulo, html`<p class="passo" id="passo">${passos[0]}</p><div id="resp"></div><button class="btn leve largo" data-a="fim">Encerrar</button>`, 'noite')}`;
  respirar($('#resp', el));
  const t = setInterval(() => { const p = $('#passo', el); if (!p?.isConnected) { clearInterval(t); if (ambienteAtual() === '432') ambiente(null); return; } if (++i < passos.length) p.textContent = passos[i]; else { p.textContent = 'Pronto. Leve essa calma com você.'; clearInterval(t); som('magia'); } }, 40000);
  acoes(el, { fim: () => { clearInterval(t); guia = null; ambiente(null); volta(); } });
}

const PERGUNTAS = ['O que aconteceu e o que te feriu?', 'O que você está sentindo, sem filtro?', 'O que queria que tivesse sido diferente?', 'O que precisa perdoar, no outro ou em você?'];
function particulas(cv, modo) {
  const x = cv.getContext('2d'), W = cv.width = cv.offsetWidth, H = cv.height = cv.offsetHeight;
  const cores = { fogo: ['#ffdd7a', '#ff8a3c', '#e0432b', '#6b4a3a'], agua: ['#bfe6ff', '#6fb4ee', '#3d7cc4'], luz: ['#fff', '#ffe3a1', '#d9b8ff'] }[modo];
  const ps = []; let n = 0;
  const q = () => {
    if (!cv.isConnected) return; x.clearRect(0, 0, W, H); n++;
    if (n < 110) for (let i = 0; i < 7; i++) ps.push({ x: Math.random() * W, y: modo === 'agua' ? H * (n / 130) : H - H * (n / 120), vx: (Math.random() - .5) * 1.6, vy: modo === 'agua' ? Math.random() * 1.5 : -1 - Math.random() * 2.4, r: 2 + Math.random() * (modo === 'fogo' ? 9 : 4), a: 1, c: cores[Math.random() * cores.length | 0] });
    for (const p of ps) { p.x += p.vx + (modo === 'agua' ? Math.sin((n + p.y) / 12) : 0); p.y += p.vy; p.a -= .014; if (p.a <= 0) continue; x.globalAlpha = p.a; x.fillStyle = p.c; x.beginPath(); x.arc(p.x, p.y, p.r, 0, 7); x.fill(); }
    if (n < 190) requestAnimationFrame(q);
  };
  q();
}
export function desabafo(el) {
  el.innerHTML = html`
  <p class="mut">Esta carta <b>não é salva</b>. Escreva tudo e depois escolha como deixar ir.</p>
  <div class="rito"><section class="folha p-pautado" id="papel"><textarea id="txt" rows="12" placeholder="Querida pessoa… (ou medo, fase, eu de antes)" aria-label="Carta que não será salva"></textarea></section><canvas id="cv" aria-hidden="true"></canvas></div>
  <div class="chips">${PERGUNTAS.map(p => html`<button data-a="dica" data-v="${p}">${p}</button>`)}</div>
  <p class="passo" id="dica" hidden></p>
  <div class="tres"><button class="btn" data-a="fim" data-v="fogo">Queimar</button><button class="btn" data-a="fim" data-v="agua">Dissolver</button><button class="btn" data-a="fim" data-v="luz">Entregar à luz</button></div>
  <p class="mut">Se o que você está sentindo pesar demais ou vier vontade de se machucar, fale com alguém agora. O CVV atende de graça pelo telefone 188.</p>`;
  acoes(el, {
    dica: p => { const d = $('#dica', el); d.hidden = false; d.textContent = p; $('#txt', el).focus(); },
    fim: modo => {
      const t = $('#txt', el); if (!t.value.trim()) return toast('Escreva primeiro.');
      t.readOnly = true; const papel = $('#papel', el); papel.classList.add('some-' + modo); particulas($('#cv', el), modo); som(modo === 'agua' ? 'agua' : 'magia');
      setTimeout(() => { if (!el.isConnected) return; t.value = ''; t.readOnly = false; papel.classList.remove('some-' + modo); toast('Foi. Respire: esse peso não precisa ficar com você.'); }, 3400);
    }
  });
}

const RITUAIS = { manha: ['Ao acordar', ['Beber um copo grande de água', 'Luz natural por alguns minutos', 'Respirar ou meditar 5 minutos', 'Anotar 3 gratidões', 'Perguntar: como posso fazer o bem hoje?']], noite: ['Antes de dormir', ['Desligar telas 30 minutos antes', 'Deixar mesa e garrafa prontas', 'Lembrar 3 momentos bons', 'Visualizar uma cena já realizada']] };
export function rituais(el) {
  const h = db.hoje(), tudo = db.get('rituais', {}), feitos = tudo[h] || [];
  el.innerHTML = html`${Object.entries(RITUAIS).map(([k, [t, l]]) => card(t, l.map((x, i) => html`<label class="linha tarefa"><input type="checkbox" data-r="${k}${i}" ${feitos.includes(k + i) ? 'checked' : ''}><span>${x}</span></label>`)))}
  ${card('Consagrar água ou refeição', html`<p>Cinco segundos: respire, agradeça à terra e a quem preparou, e deseje saúde.</p><button class="btn" data-a="cons">Consagrar</button><div id="cons"></div>`)}`;
  $$('[data-r]', el).forEach(c => c.onchange = () => { tudo[h] = $$('[data-r]:checked', el).map(x => x.dataset.r); db.set('rituais', tudo); som(c.checked ? 'feliz' : 'toque'); });
  acoes(el, { cons: () => { const c = $('#cons', el); respirar(c, ['Obrigada por este alimento…', 'Que traga saúde…', 'E luz para o meu corpo.']); som('magia'); setTimeout(() => { c.innerHTML = ''; }, 12500); } });
}
export function santuario(el) {
  const itens = [['mapa', 'Mapa da Vida', 'Numerologia, tarô e Árvore da Vida', 'crystal'], ['tarot', 'Oráculo', 'Tarô e Cigano', 'cards'], ['desabafo', 'Carta não enviada', 'Escreva e deixe ir', 'letter'], ['cartas', 'Cartas guardadas', 'Para abrir no futuro', 'brush'], ['gratidao', 'Pote de luz', 'Gratidão e boas ações', 'heart'], ['meditar', 'Meditação', 'Guiada, por momento', 'lotus'], ['rituais', 'Rituais', 'Manhã e noite', 'moon']];
  el.innerHTML = html`${itens.map(([r, t, d, i]) => html`<button class="atalho" data-go="${r}"><img src="assets/x-${i}.webp" alt=""><span><b>${t}</b><small>${d}</small></span></button>`)}`;
}
