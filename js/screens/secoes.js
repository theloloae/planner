// Telas de entrada de cada aba (mesma divisão do primeiro protótipo).
import * as db from '../store.js';
import { html, card } from '../ui.js';
import { mapa } from '../data/numerologia.js';
import { ARCANOS } from '../data/oraculos.js';
import { corpo } from './corpo.js';

const atalhos = l => l.map(([r, t, d, i]) => html`<button class="atalho" data-go="${r}"><img src="assets/x-${i}.webp" alt=""><span><b>${t}</b><small>${d}</small></span></button>`);

export function espiritualidade(el) {
  el.innerHTML = html`${atalhos([['gratidao', 'Gratidão & Afirmações', 'Seu pote de luz', 'book'], ['vision', 'Vision Board', 'Mural livre dos seus sonhos', 'picture'], ['meditar', 'Meditação', 'Guiada, por momento', 'lotus'], ['rituais', 'Rituais', 'Manhã e noite', 'moon']])}`;
}
export function oraculos(el) {
  const p = db.perfil(), r = mapa(p.nascimento, p.nomeCompleto);
  el.innerHTML = html`${card('Seu Panorama Cósmico · 2027', html`<div class="panorama"><img src="assets/x-star.webp" alt=""><div>Arcano Anual: <b>${ARCANOS[r.arcanoAnual].nome}</b><br>Ano Pessoal: <b>${r.anoPessoal}</b></div></div><p>Um ano de ${ARCANOS[r.arcanoAnual].luz}.</p>`, 'noite')}
  ${atalhos([['mapa', 'Mapa da Vida', 'Numerologia, tarô e Árvore da Vida', 'crystal'], ['tarot', 'Tarô e Baralho Cigano', 'Tiragens com histórico', 'cards']])}`;
}
export function relacoes(el) {
  el.innerHTML = html`${card('', html`<p class="centro"><b>${db.list('cartas').filter(c => !c.rascunho).length}</b> carta(s) · <b>${db.list('pessoas').length}</b> pessoa(s) querida(s)</p>`)}
  ${atalhos([['avatar', 'Retratos & Avatares', 'Monte você e quem ama', 'brush'], ['cartas', 'Cartas Afetivas', 'Para abrir no futuro', 'letter'], ['desabafo', 'Carta não enviada', 'Escreva e deixe ir', 'heart']])}`;
}
export function bemEstar(el) {
  const c = document.createElement('div'); c.className = 'pilha'; el.replaceChildren(c);
  corpo(c);
  el.insertAdjacentHTML('beforeend', String(html`${atalhos([['acervo', 'Acervo', 'Livros, filmes, jogos e séries', 'books']])}`));
}
