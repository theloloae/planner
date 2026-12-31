import * as db from './store.js';
import { $, $$, toast } from './ui.js';
import { som } from './sound.js';
import { iniciarPWA } from './pwa.js';
import { heroi } from './loregon.js';
import { ceu } from './ceu.js';
import * as hubs from './screens/secoes.js';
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
  hoje: ['Jardim Lilás', 'hoje', hoje.render],
  espiritualidade: ['Espiritualidade', 'espiritualidade', hubs.espiritualidade],
  oraculos: ['Oráculos e Autoconhecimento', 'oraculos', hubs.oraculos],
  relacoes: ['Relações', 'relacoes', hubs.relacoes],
  bem: ['Bem-Estar', 'bem', hubs.bemEstar],
  vest: ['Vestibular', 'vest', estudo.estudar],
  vision: ['Vision Board', 'espiritualidade', vision.render], gratidao: ['Pote de luz', 'espiritualidade', orac.gratidao], meditar: ['Meditação', 'espiritualidade', ritual.meditar], rituais: ['Rituais', 'espiritualidade', ritual.rituais],
  mapa: ['Mapa da Vida', 'oraculos', orac.mapaVida], tarot: ['Tarô e Cigano', 'oraculos', orac.tarot],
  avatar: ['Retratos e Avatares', 'relacoes', diario.avatar], cartas: ['Cartas Afetivas', 'relacoes', diario.cartas], desabafo: ['Carta não enviada', 'relacoes', ritual.desabafo],
  habitos: ['Hábitos', 'bem', diario.habitos], acervo: ['Acervo', 'bem', diario.acervo],
  foco: ['Timer 50/10', 'vest', estudo.foco], simulados: ['Simulados', 'vest', estudo.simulados], erros: ['Caderno de erros', 'vest', estudo.erros], materias: ['Matérias e revisões', 'vest', estudo.materias], materiais: ['Materiais no Drive', 'vest', estudo.materiais],
  agenda: ['Agenda', 'hoje', diario.agenda], marcos: ['Marcos e álbum', 'hoje', diario.albumTela],
  ajustes: ['Perfil e ajustes', '', perfil.ajustes]
};
const ABAS = [['hoje', 'Home', 'i-home', 'x-tulip'], ['espiritualidade', 'Espiritualidade', 'i-espiritualidade', 'x-lotus'], ['oraculos', 'Oráculos', 'i-oraculos', 'x-moon'], ['relacoes', 'Relações', 'i-relacoes', 'x-letter'], ['bem', 'Bem-Estar', 'i-bem', 'x-leaf'], ['vest', 'Vestibular', 'i-vest', 'x-cap']];
// Lóregon no topo de cada seção: [desenho, fala]
const HEROI = { espiritualidade: [12, 'O que vamos cultivar hoje, NOME?'], oraculos: [14, 'O que o universo quer te mostrar hoje, NOME?'], relacoes: [15, 'Quem está no seu coração hoje, NOME?'], bem: [16, 'Como você está cuidando de você hoje, NOME?'], vest: [23, 'Foco total, NOME! Vamos conquistar essa vaga!'] };

function ir(r) { if (location.hash.slice(1) === r) desenhar(); else location.hash = r; }
function desenhar() {
  const r = ROTAS[location.hash.slice(1)] ? location.hash.slice(1) : 'hoje';
  const [titulo, aba, fn] = ROTAS[r];
  fechar();
  document.body.dataset.rota = r;
  const h = new Date().getHours();
  document.body.dataset.periodo = h >= 5 && h < 12 ? 'manha' : h >= 12 && h < 18 ? 'tarde' : 'noite';
  document.body.classList.toggle('noite', aba === 'oraculos');
  $('#titulo').textContent = titulo;
  const icone = ABAS.find(a => a[0] === r)?.[3];
  if (icone) $('#titulo').insertAdjacentHTML('beforeend', ` <img src="assets/${icone}.webp" alt="">`);
  $('#voltar').hidden = r === aba;
  const novo = document.createElement('main'); novo.id = 'tela';
  $('#tela').replaceWith(novo);
  const caixa = document.createElement('div'); novo.append(caixa);
  fn(caixa);
  if (HEROI[r]) heroi(caixa, HEROI[r][0], HEROI[r][1].replace('NOME', db.perfil().nome));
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
ceu($('#ceu'));
$('#abas').innerHTML = ABAS.map(([a, t, i]) => `<button data-go="${a}"><img src="assets/${i}.webp" alt="">${t}</button>`).join('');
document.addEventListener('click', e => { const b = e.target.closest('[data-go]'); if (b) { som('toque'); ir(b.dataset.go); } });
$('#menu').onclick = abrir; $('#veu').onclick = $('#fechar').onclick = fechar;
$('#voltar').onclick = () => ir(ROTAS[location.hash.slice(1)]?.[1] || 'hoje');
addEventListener('keydown', e => { if (e.key === 'Escape') fechar(); });
addEventListener('hashchange', desenhar);
addEventListener('lg-semespaco', () => toast('Sem espaço para salvar. Faça um backup e apague algumas fotos.'));
iniciarPWA();
desenhar();
