import * as db from '../store.js';
import { html, raw, card, vazio, br, $, $$, acoes, envio, toast, confirmar, confete, opcoes, foto } from '../ui.js';
import { boneca, OPCOES, NOMES, LOREGON, aleatorio } from '../rig.js';
import { CATALOGO } from '../data/habitos.js';
import { som } from '../sound.js';

const rerender = (fn, el) => () => { el.innerHTML = ''; fn(el); };

export function diario(el) {
  const itens = [['acervo', 'Acervo', 'Livros, filmes, jogos, séries', 'books'], ['habitos', 'Hábitos', 'Sugestões e histórico', 'calendar'], ['cartas', 'Cartas', 'Escreva para quem ama', 'letter'], ['avatar', 'Avatar', 'Monte o seu', 'brush'], ['agenda', 'Agenda', 'Calendário e eventos', 'cal2'], ['marcos', 'Marcos e álbum', 'Conquistas de verdade', 'trophy']];
  el.innerHTML = html`${itens.map(([r, t, d, i]) => html`<button class="atalho" data-go="${r}"><img src="assets/x-${i}.webp" alt=""><span><b>${t}</b><small>${d}</small></span></button>`)}`;
}

/* ---------- Acervo ---------- */
const TIPOS = ['Livro', 'Filme', 'Jogo', 'Série'], STATUS = ['Quero', 'Em andamento', 'Concluído'];
let filtro = 'Todos', editando = null;
export function acervo(el) {
  const volta = rerender(acervo, el), todos = db.list('acervo'), e = todos.find(o => o.id === editando) || {};
  const vistos = todos.filter(o => filtro === 'Todos' || o.tipo === filtro);
  el.innerHTML = html`
  ${card(e.id ? 'Editar' : 'Adicionar ao acervo', html`<form id="f">
    <input name="titulo" placeholder="Título" required value="${e.titulo || ''}" aria-label="Título">
    <div class="duas"><select name="tipo" aria-label="Tipo">${opcoes(TIPOS, e.tipo)}</select><select name="status" aria-label="Status">${opcoes(STATUS, e.status)}</select></div>
    <textarea name="notas" rows="2" placeholder="Notas" aria-label="Notas">${e.notas || ''}</textarea>
    <textarea name="frases" rows="3" placeholder="Trechos ou frases que marcaram (uma por linha)" aria-label="Frases">${e.frases || ''}</textarea>
    <button class="btn">${e.id ? 'Salvar alterações' : 'Guardar'}</button>${e.id ? html`<button type="button" class="btn leve" data-a="cancel">Cancelar</button>` : ''}</form>`)}
  <div class="chips">${['Todos', ...TIPOS].map(t => html`<button data-a="filtro" data-v="${t}" class="${filtro === t ? 'on' : ''}">${t}</button>`)}</div>
  ${vistos.length ? vistos.map(o => card('', html`<div class="linha"><b class="cresce">${o.titulo}</b><span class="tag">${o.tipo}</span></div><p class="mut">${o.status}</p>
      ${o.notas ? html`<p class="pre">${o.notas}</p>` : ''}${o.frases ? o.frases.split('\n').filter(Boolean).map(f => html`<blockquote>“${f}”</blockquote>`) : ''}
      <div class="chips"><button data-a="editar" data-v="${o.id}">Editar</button><button data-a="del" data-v="${o.id}">Excluir</button></div>`)) : vazio('Nada aqui ainda.')}`;
  envio(el, '#f', f => { editando ? db.update('acervo', editando, f) : db.add('acervo', f); editando = null; som('feliz'); toast('Salvo no acervo.'); volta(); });
  acoes(el, { filtro: t => { filtro = t; volta(); }, cancel: () => { editando = null; volta(); }, editar: id => { editando = id; volta(); scrollTo(0, 0); }, del: (id, b) => confirmar(b, () => { db.remove('acervo', id); volta(); }) });
}

/* ---------- Hábitos ---------- */
export const sequencia = feitos => { let n = 0, d = 0; if (!feitos.includes(db.hoje())) d = -1; while (feitos.includes(db.dias(d - n))) n++; return n; };
let edHab = null;
export function habitos(el) {
  const volta = rerender(habitos, el), meus = db.list('habitos'), h = db.hoje();
  const semana = Array.from({ length: 7 }, (_, i) => db.dias(i - 6));
  const sugest = CATALOGO.filter(c => !meus.some(m => m.nome === c.nome));
  el.innerHTML = html`
  ${card('Meus hábitos', meus.length ? meus.map(m => html`<div class="fase">
    ${edHab === m.id ? html`<form class="ed inline" data-id="${m.id}"><input name="nome" value="${m.nome}" required aria-label="Nome"><button class="btn">Salvar</button></form>` : html`<div class="linha"><div class="cresce"><b>${m.nome}</b><br><span class="mut">${sequencia(m.feitos)} dia(s) seguidos · ${m.feitos.length} no total</span></div><button class="x" data-a="editar" data-v="${m.id}">Editar</button><button class="x" data-a="del" data-v="${m.id}">✕</button></div>`}
    <div class="semana">${semana.map(d => html`<button data-a="marcar" data-v="${m.id}|${d}" class="${m.feitos.includes(d) ? 'on' : ''}" aria-pressed="${m.feitos.includes(d)}" aria-label="${br(d)}"><small>${'DSTQQSS'[new Date(d + 'T12:00').getDay()]}</small>${+d.slice(8)}</button>`)}</div>
    <div class="calor" aria-label="Últimas 8 semanas">${Array.from({ length: 56 }, (_, i) => html`<i class="${m.feitos.includes(db.dias(i - 55)) ? 'on' : ''}"></i>`)}</div></div>`) : vazio('Escolha um hábito abaixo para começar.'))}
  ${card('Sugestões guiadas', ['Estudo', 'Corpo', 'Mente', 'Afeto', 'Casa'].map(a => { const l = sugest.filter(s => s.area === a); return l.length ? html`<h3>${a}</h3>${l.map(s => html`<div class="linha"><div class="cresce"><b>${s.nome}</b><br><span class="mut">${s.porque}</span></div><button class="btn" data-a="adot" data-v="${s.nome}">+</button></div>`)}` : ''; }))}
  ${card('Criar o meu', html`<form id="novo" class="inline"><input name="nome" placeholder="Nome do hábito" required maxlength="60" aria-label="Nome do hábito"><button class="btn">Criar</button></form>`)}`;
  acoes(el, {
    adot: nome => { db.add('habitos', { nome, feitos: [] }); som('feliz'); toast('Hábito adicionado.'); volta(); },
    marcar: v => { const [id, d] = v.split('|'), m = db.list('habitos').find(x => x.id === id); const tem = m.feitos.includes(d); db.update('habitos', id, { feitos: tem ? m.feitos.filter(x => x !== d) : [...m.feitos, d] }); som(tem ? 'toque' : 'vitoria'); if (!tem && d === h) confete(); volta(); },
    editar: id => { edHab = edHab === id ? null : id; volta(); },
    del: (id, b) => confirmar(b, () => { db.remove('habitos', id); volta(); })
  });
  $$('form.ed', el).forEach(f => f.onsubmit = e => { e.preventDefault(); db.update('habitos', f.dataset.id, { nome: new FormData(f).get('nome') }); edHab = null; volta(); });
  envio(el, '#novo', f => { db.add('habitos', { nome: f.nome, feitos: [] }); volta(); });
}

/* ---------- Avatar ---------- */
const COR = /^#/;
export const pessoas = () => db.list('pessoas');
let alvo = 'eu', parte = 'cabelo';
export function avatar(el) {
  const volta = rerender(avatar, el), eu = { nome: db.perfil().nome, ...LOREGON, capacete: 'nao', acessorio: 'nenhum', ...db.get('avatar', {}) };
  const p = alvo === 'eu' ? null : pessoas().find(x => x.id === alvo);
  if (alvo !== 'eu' && !p) alvo = 'eu';
  const cfg = p ? p.avatar : eu;
  const grava = c => p ? db.update('pessoas', p.id, { avatar: c }) : db.set('avatar', c);
  el.innerHTML = html`
  <div class="chips"><button data-a="alvo" data-v="eu" class="${alvo === 'eu' ? 'on' : ''}">Eu</button>${pessoas().map(x => html`<button data-a="alvo" data-v="${x.id}" class="${alvo === x.id ? 'on' : ''}">${x.nome}</button>`)}</div>
  <div class="vitrine mascote" style="background:${cfg.fundo}">${raw(boneca(cfg, { rotulo: p?.nome || 'Meu avatar' }))}</div>
  <div class="chips abas">${Object.keys(OPCOES).map(k => html`<button data-a="parte" data-v="${k}" class="${parte === k ? 'on' : ''}">${NOMES[k]}</button>`)}</div>
  <div class="escolhas">${OPCOES[parte].map(v => COR.test(v) ? html`<button class="cor ${cfg[parte] === v ? 'on' : ''}" style="background:${v}" data-a="set" data-v="${v}" aria-label="${NOMES[parte]} ${v}"></button>` : html`<button class="op ${cfg[parte] === v ? 'on' : ''}" data-a="set" data-v="${v}">${raw(boneca({ ...cfg, [parte]: v }, { corpo: parte === 'roupa', rotulo: v }))}<small>${v}</small></button>`)}</div>
  <div class="chips"><button data-a="sortear">Sortear</button>${p ? html`<button data-a="del">Remover ${p.nome}</button>` : ''}</div>
  ${card('Nova pessoa querida', html`<form id="np" class="inline"><input name="nome" placeholder="Nome" required maxlength="24" aria-label="Nome"><button class="btn">Criar avatar</button></form>`)}`;
  acoes(el, {
    alvo: v => { alvo = v; volta(); }, parte: v => { parte = v; volta(); },
    set: v => { grava({ ...cfg, [parte]: v }); som('toque'); const y = scrollY; volta(); scrollTo(0, y); },
    sortear: () => { grava(aleatorio()); som('magia'); volta(); },
    del: (_, b) => confirmar(b, () => { db.remove('pessoas', alvo); alvo = 'eu'; volta(); })
  });
  envio(el, '#np', f => { alvo = db.add('pessoas', { nome: f.nome, avatar: aleatorio() }).id; volta(); scrollTo(0, 0); });
}
const meuAvatar = () => ({ ...LOREGON, capacete: 'nao', acessorio: 'nenhum', ...db.get('avatar', {}) });
const rosto = (cfg, nome) => raw(`<span class="rosto" style="background:${cfg.fundo}">${boneca(cfg, { corpo: false, rotulo: nome })}</span>`);

/* ---------- Cartas ---------- */
const PAPEIS = [['creme', 'Creme'], ['lilas', 'Lilás'], ['kraft', 'Kraft'], ['pautado', 'Pautado'], ['ceu', 'Céu noturno']];
const SELOS = ['#8a3b55', '#6a3ba6', '#8a5a3c', '#2f6b5a', '#c28a1e'];
let carta = null, lendo = null;
export function cartas(el) {
  const volta = rerender(cartas, el), l = db.list('cartas'), h = db.hoje(), ps = pessoas();
  const quem = id => id === 'eu' ? { nome: 'Eu do futuro', avatar: meuAvatar() } : ps.find(x => x.id === id) || { nome: 'Alguém querido', avatar: LOREGON };
  const c = carta && { papel: 'creme', selo: SELOS[0], para: 'eu', texto: '', abre: h, ...carta };
  const aberta = l.find(x => x.id === lendo);
  el.innerHTML = html`
  ${c ? html`<section class="folha p-${c.papel}">
      <div class="linha">${rosto(quem(c.para).avatar, quem(c.para).nome)}<label class="cresce">Para<select id="c-para" aria-label="Destinatário">${opcoes([['eu', 'Eu do futuro'], ...ps.map(p => [p.id, p.nome])], c.para)}</select></label><span class="selo" style="--selo:${c.selo}"></span></div>
      <p class="data">${new Date().toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
      <textarea id="c-texto" rows="11" placeholder="Querida…" aria-label="Texto da carta">${c.texto}</textarea>
      <p class="assina">Com carinho, ${db.perfil().nome}</p></section>
    ${card('', html`<div class="chips">${PAPEIS.map(([k, t]) => html`<button data-a="papel" data-v="${k}" class="${c.papel === k ? 'on' : ''}">${t}</button>`)}</div>
      <div class="cores">${SELOS.map(s => html`<button style="background:${s}" data-a="selo" data-v="${s}" aria-label="Cor do selo"></button>`)}</div>
      <label>Só pode abrir a partir de<input type="date" id="c-abre" value="${c.abre}" min="${h}"></label>
      <p class="mut" id="c-status">Rascunho salvo automaticamente.</p>
      <div class="chips"><button data-a="selar" class="on">Selar e guardar</button><button data-a="fechar">Fechar rascunho</button></div>`)}`
    : html`<button class="btn largo" data-a="nova">Escrever uma carta</button><button class="btn leve largo" data-go="avatar">Criar pessoa e avatar</button>`}
  ${aberta ? html`<section class="folha p-${aberta.papel} abrindo"><p class="data">${br(aberta.criado)}</p><p>Para ${quem(aberta.para).nome}</p><p class="pre">${aberta.texto}</p><p class="assina">Com carinho, ${db.perfil().nome}</p></section>` : ''}
  ${card('Gaveta de cartas', l.length ? l.map(x => { const trancada = !x.rascunho && x.abre > h; return html`<div class="linha envelope">${rosto(quem(x.para).avatar, quem(x.para).nome)}<button class="ir cresce" data-a="${x.rascunho ? 'continuar' : trancada ? 'trancada' : 'ler'}" data-v="${x.id}">Para ${quem(x.para).nome}<br><span class="mut">${x.rascunho ? 'Rascunho' : trancada ? 'Lacrada até ' + br(x.abre) : 'Aberta · ' + br(x.criado)}</span></button><span class="selo p" style="--selo:${x.selo}"></span><button class="x" data-a="del" data-v="${x.id}">✕</button></div>`; }) : vazio('Nenhuma carta ainda.'))}`;
  const guardar = patch => {
    Object.assign(carta, patch);
    if (!carta.id) carta = db.add('cartas', { papel: 'creme', selo: SELOS[0], para: 'eu', texto: '', abre: h, rascunho: true, ...carta });
    else db.update('cartas', carta.id, carta);
  };
  if (c) {
    $('#c-texto', el).oninput = e => { guardar({ texto: e.target.value }); $('#c-status', el).textContent = 'Rascunho salvo.'; };
    $('#c-para', el).onchange = e => { guardar({ para: e.target.value }); volta(); };
    $('#c-abre', el).onchange = e => guardar({ abre: e.target.value || h });
  }
  acoes(el, {
    nova: () => { carta = {}; lendo = null; volta(); }, fechar: () => { carta = null; volta(); },
    papel: v => { guardar({ papel: v }); som('papel'); volta(); }, selo: v => { guardar({ selo: v }); som('papel'); volta(); },
    selar: () => { if (!carta.texto?.trim()) return toast('Escreva algo antes de selar.'); guardar({ rascunho: false }); carta = null; som('vitoria'); confete(); volta(); },
    continuar: id => { carta = db.list('cartas').find(x => x.id === id); lendo = null; volta(); scrollTo(0, 0); },
    trancada: () => { som('erro'); toast('Essa carta ainda está lacrada.'); },
    ler: id => { lendo = lendo === id ? null : id; db.update('cartas', id, { lida: true }); som('papel'); volta(); },
    del: (id, b) => confirmar(b, () => { db.remove('cartas', id); if (carta?.id === id) carta = null; volta(); })
  });
}

/* ---------- Agenda ---------- */
let mes = new Date(new Date().getFullYear(), new Date().getMonth(), 1), dia = db.hoje();
export function agenda(el) {
  const volta = rerender(agenda, el), ev = db.list('eventos'), p = db.perfil(), y = mes.getFullYear(), m = mes.getMonth();
  const habs = db.list('habitos'), sims = db.list('simulados');
  const celulas = Array.from({ length: new Date(y, m + 1, 0).getDate() }, (_, i) => db.hoje(new Date(y, m, i + 1)));
  const doDia = ev.filter(e => e.data === dia);
  const feitos = habs.filter(h => h.feitos.includes(dia)).map(h => h.nome), sim = sims.filter(s => s.data === dia), bem = db.get('bem', {})[dia];
  el.innerHTML = html`
  ${card('', html`<div class="linha"><button class="btn leve" data-a="mes" data-v="-1" aria-label="Mês anterior">‹</button><b>${mes.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })}</b><button class="btn leve" data-a="mes" data-v="1" aria-label="Próximo mês">›</button></div>
    <div class="cal">${[...'DSTQQSS'].map(l => html`<small>${l}</small>`)}${raw('<span></span>'.repeat(mes.getDay()))}${celulas.map(d => html`<button data-a="dia" data-v="${d}" class="${d === dia ? 'on' : ''} ${d === db.hoje() ? 'hj' : ''} ${d === p.prova ? 'prova' : ''}">${+d.slice(8)}<span>${ev.some(e => e.data === d) ? raw('<i class="ev"></i>') : ''}${habs.some(h => h.feitos.includes(d)) ? raw('<i class="hb"></i>') : ''}${sims.some(s => s.data === d) ? raw('<i class="sm"></i>') : ''}</span></button>`)}</div>
    <p class="mut legenda"><i class="ev"></i> evento <i class="hb"></i> hábito <i class="sm"></i> simulado</p>`)}
  ${card(br(dia), html`${dia === p.prova ? html`<p><b>1ª fase da FUVEST (data do perfil)</b></p>` : ''}
    ${doDia.map(e => html`<div class="linha"><span class="cresce">${e.titulo}</span><button class="x" data-a="del" data-v="${e.id}">✕</button></div>`)}
    ${feitos.length ? html`<p class="mut">Hábitos feitos: ${feitos.join(', ')}</p>` : ''}${sim.map(s => html`<p class="mut">Simulado ${s.nome}: ${s.total}/80</p>`)}${bem ? html`<p class="mut">Humor: ${bem.humor || '—'} · foco: ${bem.foco || 0} min</p>` : ''}
    <form id="ev" class="inline"><input name="titulo" placeholder="Novo evento" required aria-label="Evento"><button class="btn">Marcar</button></form>`)}`;
  acoes(el, { mes: v => { mes = new Date(y, m + +v, 1); volta(); }, dia: v => { dia = v; volta(); }, del: id => { db.remove('eventos', id); volta(); } });
  envio(el, '#ev', f => { db.add('eventos', { titulo: f.titulo, data: dia }); som('feliz'); volta(); });
}

/* ---------- Marcos e álbum ---------- */
export function marcos() {
  const s = db.list('simulados'), er = db.list('erros'), h = db.list('habitos'), bem = Object.values(db.get('bem', {})), foco = db.list('sessoes').reduce((a, x) => a + x.min, 0), meta = db.perfil().metaMin;
  const best = Math.max(0, ...s.map(x => x.total));
  return [
    ['primeiro-foco', 'Primeiro bloco de foco', foco > 0, 23], ['dez-horas', '10 horas de foco', foco >= 600, 7], ['primeiro-simulado', 'Primeiro simulado', s.length > 0, 8], ['cinco-simulados', '5 simulados', s.length >= 5, 17],
    ['acertos-40', '40 acertos', best >= 40, 11], ['acertos-meta', `Meta de ${meta} acertos`, best >= meta, 20], ['erros-10', '10 erros no caderno', er.length >= 10, 15], ['revisoes', 'Um erro dominado', er.some(e => e.nivel >= 3), 2],
    ['habito-7', '7 dias de um hábito', h.some(x => sequencia(x.feitos) >= 7), 3], ['agua', '2 L de água num dia', bem.some(b => b.agua >= 8), 16], ['acervo-5', '5 itens no acervo', db.list('acervo').length >= 5, 7], ['carta', 'Primeira carta selada', db.list('cartas').some(c => !c.rascunho), 19],
    ['mural', 'Mural com 5 itens', db.get('vision', { itens: [] }).itens.length >= 5, 14], ['gratidao', '10 registros no pote', db.list('gratidao').length >= 10, 18]
  ].map(([id, nome, ok, fig]) => ({ id, nome, ok, fig: 'e' + String(fig).padStart(2, '0') }));
}
export function albumTela(el) {
  const datas = db.get('marcos', {}), l = marcos();
  l.filter(m => m.ok && !datas[m.id]).forEach(m => datas[m.id] = db.hoje());
  db.set('marcos', datas);
  el.innerHTML = html`<p class="mut">Cada figurinha marca uma conquista real. ${l.filter(m => m.ok).length} de ${l.length}.</p>
  <div class="album">${l.map(m => html`<figure class="${m.ok ? '' : 'lock'}"><img src="assets/${m.fig}.webp" alt=""><figcaption><b>${m.nome}</b><br><small>${m.ok ? br(datas[m.id]) : 'ainda não'}</small></figcaption></figure>`)}</div>`;
}
