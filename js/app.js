import * as db from './store.js';
import { $, $$, toast } from './ui.js';
import { som } from './sound.js';
import { iniciarPWA } from './pwa.js';
import * as hoje from './screens/hoje.js';
import * as vision from './screens/vision.js';
import * as orac from './screens/oraculos.js';
import * as diario from './screens/diario.js';
import * as estudo from './screens/estudar.js';
import * as perfil from './screens/perfil.js';
import * as ritual from './screens/ritual.js';
import { corpo } from './screens/corpo.js';

// rota: [título, aba, função que desenha]
const ROTAS = {
  hoje: ['Hoje', 'hoje', hoje.render], vision: ['Visão', 'vision', vision.render], estudar: ['Foco', 'estudar', estudo.estudar], corpo: ['Corpo', 'corpo', corpo], santuario: ['Santuário', 'santuario', ritual.santuario],
  foco: ['Timer 50/10', 'estudar', estudo.foco], simulados: ['Simulados', 'estudar', estudo.simulados], erros: ['Caderno de erros', 'estudar', estudo.erros], materias: ['Matérias e revisões', 'estudar', estudo.materias], materiais: ['Materiais', 'estudar', estudo.materiais],
  habitos: ['Hábitos', 'corpo', diario.habitos],
  mapa: ['Mapa da Vida', 'santuario', orac.mapaVida], tarot: ['Oráculo', 'santuario', orac.tarot], desabafo: ['Carta não enviada', 'santuario', ritual.desabafo], cartas: ['Cartas', 'santuario', diario.cartas], gratidao: ['Pote de luz', 'santuario', orac.gratidao], meditar: ['Meditação', 'santuario', ritual.meditar], rituais: ['Rituais', 'santuario', ritual.rituais],
  diario: ['Diário', 'hoje', diario.diario], acervo: ['Acervo', 'hoje', diario.acervo], avatar: ['Avatar', 'hoje', diario.avatar], agenda: ['Agenda', 'hoje', diario.agenda], marcos: ['Marcos e álbum', 'hoje', diario.albumTela],
  ajustes: ['Perfil e ajustes', '', perfil.ajustes]
};
const ABAS = [['hoje', 'Hoje', 'i-home'], ['vision', 'Visão', 'x-picture'], ['estudar', 'Foco', 'i-vest'], ['corpo', 'Corpo', 'i-bem'], ['santuario', 'Santuário', 'i-espiritualidade']];

function ir(r) { if (location.hash.slice(1) === r) desenhar(); else location.hash = r; }
function desenhar() {
  const r = ROTAS[location.hash.slice(1)] ? location.hash.slice(1) : 'hoje';
  const [titulo, aba, fn] = ROTAS[r];
  fechar();
  document.body.dataset.rota = r;
  const h = new Date().getHours();
  document.body.dataset.periodo = h >= 5 && h < 12 ? 'manha' : h >= 12 && h < 18 ? 'tarde' : 'noite';
  document.body.classList.toggle('noite', ['mapa', 'tarot', 'meditar', 'santuario'].includes(r));
  $('#titulo').textContent = titulo;
  $('#voltar').hidden = r === aba;
  const novo = document.createElement('main'); novo.id = 'tela';
  $('#tela').replaceWith(novo);
  const caixa = document.createElement('div'); novo.append(caixa);
  fn(caixa);
  $$('#abas button').forEach(b => b.toggleAttribute('aria-current', b.dataset.go === aba));
  scrollTo(0, 0);
}
function abrir() {
  const g = $('#gaveta');
  g.querySelector('nav').innerHTML = ABAS.map(([a, t]) => `<div class="grupo"><h3>${t}</h3><div class="chips">${Object.entries(ROTAS).filter(([, v]) => v[1] === a).map(([r, v]) => `<button data-go="${r}" class="${document.body.dataset.rota === r ? 'on' : ''}">${v[0]}</button>`).join('')}</div></div>`).join('') + '<button class="btn largo" data-go="ajustes">Perfil, sons, backup e instalação</button>';
  g.hidden = $('#veu').hidden = false; $('#fechar').focus();
}
function fechar() { $('#gaveta').hidden = $('#veu').hidden = true; }

await db.init();
$('#abas').innerHTML = ABAS.map(([a, t, i]) => `<button data-go="${a}"><img src="assets/${i}.webp" alt="">${t}</button>`).join('');
document.addEventListener('click', e => { const b = e.target.closest('[data-go]'); if (b) { som('toque'); ir(b.dataset.go); } });
$('#menu').onclick = abrir; $('#veu').onclick = $('#fechar').onclick = fechar;
$('#voltar').onclick = () => ir(ROTAS[location.hash.slice(1)]?.[1] || 'hoje');
addEventListener('keydown', e => { if (e.key === 'Escape') fechar(); });
addEventListener('hashchange', desenhar);
addEventListener('lg-semespaco', () => toast('Sem espaço para salvar. Faça um backup e apague algumas fotos.'));
iniciarPWA();
desenhar();
