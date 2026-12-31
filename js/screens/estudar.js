import * as db from '../store.js';
import { html, raw, card, vazio, br, num, $, $$, acoes, envio, toast, confirmar, confete, opcoes, foto } from '../ui.js';
import { mascote } from '../loregon.js';
import { som, ambiente, ambienteAtual, AMBIENTES } from '../sound.js';
import { respirar } from './ritual.js';
import { diaBem, setBem } from './hoje.js';

export const AREAS = ['Matemática', 'Português', 'Física', 'Química', 'Biologia', 'História', 'Geografia', 'Inglês', 'Interdisciplinar'];
// distribuição inicial de 80 questões; é só uma sugestão editável a cada simulado
const DIST = [13, 16, 9, 9, 9, 9, 8, 5, 2];
const TOPICOS = { 'Matemática': ['Funções', 'Logaritmos e exponenciais', 'Geometria plana', 'Geometria espacial', 'Geometria analítica', 'Trigonometria', 'Combinatória e probabilidade', 'Sequências', 'Matrizes e sistemas'], 'Português': ['Interpretação', 'Gramática', 'Literatura', 'Obras obrigatórias', 'Redação (2ª fase)'], 'Física': ['Cinemática', 'Dinâmica', 'Energia e momento', 'Gravitação', 'Termologia', 'Óptica', 'Ondas', 'Eletrostática', 'Eletrodinâmica', 'Magnetismo'], 'Química': ['Atomística', 'Ligações', 'Estequiometria', 'Soluções', 'Termoquímica', 'Cinética e equilíbrio', 'Eletroquímica', 'Orgânica'], 'Biologia': ['Citologia', 'Genética', 'Ecologia', 'Fisiologia', 'Evolução', 'Botânica'], 'História': ['Antiga e medieval', 'Moderna', 'Contemporânea', 'Brasil colônia', 'Brasil império', 'Brasil república'], 'Geografia': ['Cartografia', 'Clima e relevo', 'População e urbanização', 'Economia e geopolítica', 'Brasil'], 'Inglês': ['Interpretação', 'Vocabulário'] };
const MOTIVOS = ['Falta de base teórica', 'Atenção ou interpretação', 'Padrão da banca'];
const INTERVALOS = [1, 7, 15, 30, 60];
const sims = () => db.list('simulados').sort((a, b) => b.data.localeCompare(a.data));
const rerender = (fn, el) => () => { el.innerHTML = ''; fn(el); };
const soma = (a, k) => a.reduce((s, x) => s + x[k], 0);
export function porArea(lista) {
  return AREAS.map((a, i) => { let c = 0, t = 0; lista.forEach(s => { c += s.areas[i]?.[0] || 0; t += s.areas[i]?.[1] || 0; }); return { a, t, pct: t ? Math.round(c / t * 100) : null }; });
}
function linha(lista, lo, hi) {
  const s = lista.slice(0, 10).reverse(), x = i => s.length > 1 ? 24 + i * 272 / (s.length - 1) : 160, y = v => 110 - v / 80 * 100;
  return raw(`<svg viewBox="0 0 320 130" class="grafico" role="img" aria-label="Evolução dos acertos"><rect x="24" y="${y(hi)}" width="272" height="${y(lo) - y(hi)}" fill="#8a5a3c" opacity=".2"/>${[0, 40, 80].map(v => `<line x1="24" x2="296" y1="${y(v)}" y2="${y(v)}" stroke="currentColor" opacity=".15"/><text x="4" y="${y(v) + 3}">${v}</text>`).join('')}<polyline fill="none" stroke="#6a3ba6" stroke-width="3" points="${s.map((o, i) => x(i) + ',' + y(o.total)).join(' ')}"/>${s.map((o, i) => `<circle cx="${x(i)}" cy="${y(o.total)}" r="4" fill="#6a3ba6"/><text x="${x(i)}" y="${y(o.total) - 8}" text-anchor="middle">${o.total}</text><text x="${x(i)}" y="126" text-anchor="middle">${o.data.slice(8)}/${o.data.slice(5, 7)}</text>`).join('')}</svg>`);
}
function marcosMensais(p, lista) {
  const fim = new Date(p.prova + 'T12:00'), ini = new Date(), n = Math.max(1, (fim.getFullYear() - ini.getFullYear()) * 12 + fim.getMonth() - ini.getMonth());
  const base = lista.length ? lista.at(-1).total : 30;
  return Array.from({ length: n + 1 }, (_, i) => { const d = new Date(ini.getFullYear(), ini.getMonth() + i, 1); const k = db.hoje(d).slice(0, 7); const feito = Math.max(0, ...lista.filter(s => s.data.startsWith(k)).map(s => s.total)); return { nome: d.toLocaleDateString('pt-BR', { month: 'short', year: '2-digit' }), alvo: Math.round(base + (p.metaMin - base) * Math.min(1, i / n)), feito }; });
}

export function estudar(el) {
  const p = db.perfil(), l = sims(), areas = porArea(l.slice(0, 5)), fracas = areas.filter(a => a.pct !== null).sort((a, b) => a.pct - b.pct).slice(0, 3);
  const sess = db.list('sessoes'), semana = sess.filter(s => s.criado >= db.dias(-6)).reduce((a, s) => a + s.min, 0);
  const rev = db.list('erros').filter(e => e.proxima <= db.hoje()).length;
  const media = l.length ? l.slice(0, 3).reduce((a, s) => a + s.total, 0) / Math.min(3, l.length) : null;
  el.innerHTML = html`
  <div class="metricas">${card('', html`Média recente<b>${media === null ? '—' : num(media)}</b>meta ${p.metaMin}–${p.metaMax} de 80`)}${card('', html`Foco em 7 dias<b>${num(semana / 60)} h</b>${sess.length} sessões`)}${card('', html`Para revisar<b>${rev}</b>erros hoje`)}</div>
  <div class="grade">${[['simulados', 'Simulados', 'x-exam'], ['erros', 'Caderno de erros', 'x-pen'], ['foco', 'Foco', 'x-spark'], ['materias', 'Matérias', 'x-books'], ['materiais', 'Materiais', 'x-book']].map(([r, t, i]) => html`<button class="bloco" data-go="${r}"><img src="assets/${i}.webp" alt="">${t}</button>`)}</div>
  ${card('Evolução', l.length ? html`${linha(l, p.metaMin, p.metaMax)}<p class="mut">Faixa marrom: sua meta. ${media >= p.metaMin ? 'Você está na faixa.' : `Faltam ${num(p.metaMin - media)} acertos na média.`}</p>` : vazio('Registre um simulado para ver a curva.'))}
  ${card('Acertos por área (últimos 5 simulados)', areas.some(a => a.pct !== null) ? html`${areas.filter(a => a.pct !== null).map(a => html`<div class="area"><span>${a.a}</span><div class="bar"><i style="width:${a.pct}%"></i></div><b>${a.pct}%</b></div>`)}<p><b>Priorize:</b> ${fracas.map(a => a.a).join(', ')}.</p>` : vazio('Sem dados por área ainda.'))}
  ${card('Caminho até a prova', html`<div class="trilha">${marcosMensais(p, l).map(m => html`<div class="${m.feito >= m.alvo ? 'ok' : ''}"><small>${m.nome}</small><b>${m.alvo}</b><small>${m.feito ? 'fez ' + m.feito : 'alvo'}</small></div>`)}</div>`)}`;
}

let edSim = null;
export function simulados(el) {
  const volta = rerender(simulados, el), l = sims(), e = l.find(s => s.id === edSim);
  el.innerHTML = html`
  ${card(e ? 'Editar simulado' : 'Novo simulado', html`<form id="s"><input name="nome" placeholder="Nome (ex.: FUVEST 2025)" required value="${e?.nome || ''}" aria-label="Nome"><input type="date" name="data" value="${e?.data || db.hoje()}" required aria-label="Data">
    <table><tr><th>Área</th><th>Acertos</th><th>Questões</th></tr>${AREAS.map((a, i) => html`<tr><td>${a}</td><td><input type="number" name="c${i}" min="0" max="80" inputmode="numeric" value="${e?.areas[i][0] ?? ''}" aria-label="Acertos em ${a}"></td><td><input type="number" name="t${i}" min="0" max="80" inputmode="numeric" value="${e?.areas[i][1] ?? DIST[i]}" aria-label="Questões de ${a}"></td></tr>`)}</table>
    <button class="btn">${e ? 'Salvar' : 'Registrar'}</button></form>`)}
  ${card('Registrados', l.length ? l.map(s => html`<div class="linha"><div class="cresce"><b>${s.total}/80</b> · ${s.nome}<br><span class="mut">${br(s.data)}</span></div><button class="x" data-a="ed" data-v="${s.id}">Editar</button><button class="x" data-a="del" data-v="${s.id}">✕</button></div>`) : vazio('Nenhum ainda.'))}`;
  envio(el, '#s', f => {
    const areas = AREAS.map((_, i) => [+f['c' + i] || 0, +f['t' + i] || 0]);
    if (areas.some(([c, t]) => c > t)) return toast('Há área com mais acertos que questões.');
    const total = areas.reduce((a, x) => a + x[0], 0), questoes = areas.reduce((a, x) => a + x[1], 0);
    if (questoes !== 80) return toast(`A soma das questões está em ${questoes}; precisa ser 80.`);
    const obj = { nome: f.nome, data: f.data, areas, total };
    const recorde = l.every(s => s.total < total);
    edSim ? db.update('simulados', edSim, obj) : db.add('simulados', obj);
    edSim = null; som('vitoria'); if (recorde) { confete(); toast('Novo recorde!'); } volta(); scrollTo(0, 0);
  });
  acoes(el, { ed: id => { edSim = id; volta(); scrollTo(0, 0); }, del: (id, b) => confirmar(b, () => { db.remove('simulados', id); volta(); }) });
}

/* ---------- Caderno de erros ---------- */
let rascunho = null, filtroMat = 'Todas';
export function erros(el) {
  const volta = rerender(erros, el), todos = db.list('erros'), h = db.hoje();
  const fila = todos.filter(e => e.proxima <= h), vistos = todos.filter(e => filtroMat === 'Todas' || e.materia === filtroMat);
  const r = rascunho || {};
  el.innerHTML = html`
  ${card(r.id ? 'Editar erro' : 'Novo erro', html`<div class="chips"><label class="btn">Tirar ou escolher foto<input type="file" accept="image/*" id="ef" hidden></label>${r.foto ? html`<button data-a="ia" class="on">Analisar com IA</button><button data-a="semfoto">Remover foto</button>` : ''}</div>
    ${r.foto ? html`<img class="fotoerro" src="${r.foto}" alt="Foto da questão">` : ''}<p class="mut" id="st"></p>
    <form id="e"><textarea name="enunciado" rows="3" placeholder="Questão ou o que ela pedia" aria-label="Enunciado">${r.enunciado || ''}</textarea>
    <div class="duas"><select name="materia" aria-label="Matéria">${opcoes(AREAS, r.materia)}</select><select name="motivo" aria-label="Motivo do erro">${opcoes(MOTIVOS, r.motivo)}</select></div>
    <input name="topico" placeholder="Tópico" value="${r.topico || ''}" aria-label="Tópico">
    <textarea name="correcao" rows="4" placeholder="Como acertar da próxima vez" aria-label="Correção">${r.correcao || ''}</textarea>
    <button class="btn">${r.id ? 'Salvar' : 'Guardar no caderno'}</button></form>`)}
  ${card(`Fila de revisão (${fila.length})`, fila.length ? fila.map(e => html`<div class="fase"><span class="tag">${e.materia}</span> <span class="mut">${e.motivo}</span>${e.foto ? html`<img class="fotoerro" src="${e.foto}" alt="">` : ''}<p class="pre">${e.enunciado}</p><details><summary>Ver correção</summary><p class="pre">${e.correcao}</p></details><div class="chips"><button data-a="certo" data-v="${e.id}">Acertei</button><button data-a="errou" data-v="${e.id}">Errei de novo</button></div></div>`) : vazio('Nada para revisar hoje.'))}
  ${card('Todos', html`<select id="fm" aria-label="Filtrar">${opcoes(['Todas', ...AREAS], filtroMat)}</select>${vistos.map(e => html`<div class="linha"><div class="cresce"><b>${e.materia}</b> · ${e.topico || e.enunciado.slice(0, 40)}<br><span class="mut">${e.motivo} · volta em ${br(e.proxima)}</span></div><button class="x" data-a="ed" data-v="${e.id}">Editar</button><button class="x" data-a="del" data-v="${e.id}">✕</button></div>`)}`)}`;
  const lerForm = () => Object.assign(rascunho || (rascunho = {}), Object.fromEntries(new FormData($('#e', el))));
  const revisar = (id, ok) => { const e = todos.find(x => x.id === id), nivel = ok ? Math.min(5, e.nivel + 1) : 0; db.update('erros', id, { nivel, proxima: db.dias(INTERVALOS[Math.min(4, nivel)]) }); som(ok ? 'vitoria' : 'erro'); toast(ok ? `Boa! Volta em ${INTERVALOS[Math.min(4, nivel)]} dias.` : 'Volta amanhã.'); volta(); };
  $('#fm', el).onchange = ev => { lerForm(); filtroMat = ev.target.value; volta(); };
  $('#ef', el).onchange = async ev => { try { const f = await foto(ev.target.files[0], 1400); if (!f) return; lerForm().foto = f; volta(); } catch { toast('Não consegui abrir essa imagem.'); } };
  acoes(el, {
    semfoto: () => { lerForm().foto = ''; volta(); },
    ia: async (_, b) => {
      const alvo = lerForm(), st = $('#st', el); b.disabled = true; st.textContent = 'Analisando a foto…';
      try {
        const res = await fetch('api/analisar-erro', { method: 'POST', headers: { 'content-type': 'application/json', 'x-app-token': db.perfil().token }, body: JSON.stringify({ imagem: alvo.foto }) });
        const j = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(j.erro || 'A análise só funciona no app publicado com a chave de IA. Preencha à mão.');
        if (!el.isConnected || rascunho !== alvo) return;
        for (const k of ['enunciado', 'topico', 'correcao']) if (j[k]) alvo[k] = String(j[k]);
        if (AREAS.includes(j.materia)) alvo.materia = j.materia;
        if (MOTIVOS.includes(j.motivo)) alvo.motivo = j.motivo;
        volta(); toast('Análise pronta. Confira antes de guardar.');
      } catch (e) { if (el.isConnected) { st.textContent = e.message; b.disabled = false; } }
    },
    certo: id => revisar(id, true), errou: id => revisar(id, false),
    ed: id => { rascunho = { ...todos.find(x => x.id === id) }; volta(); scrollTo(0, 0); },
    del: (id, b) => confirmar(b, () => { db.remove('erros', id); if (rascunho?.id === id) rascunho = null; volta(); })
  });
  envio(el, '#e', f => {
    const obj = { ...rascunho, ...f };
    if (!obj.foto && !obj.enunciado.trim()) return toast('Coloque uma foto ou o enunciado.');
    obj.id ? db.update('erros', obj.id, obj) : db.add('erros', { ...obj, nivel: 0, proxima: h });
    rascunho = null; som('feliz'); toast('Guardado no caderno.'); volta(); scrollTo(0, 0);
  });
}

/* ---------- Timer de foco (continua rodando ao trocar de tela) ---------- */
let T = null, avisa = () => {};
const resta = () => T ? Math.max(0, Math.round((T.pausa ?? (T.fim - Date.now())) / 1000)) : 0;
const rel = s => String(s / 60 | 0).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
// fila rotativa: parou, amanhã continua de onde parou
export const FILA = ['Matemática', 'Física', 'Português', 'Química', 'História', 'Matemática', 'Biologia', 'Física', 'Geografia', 'Inglês'];
export const daVez = () => FILA[db.get('fila', 0) % FILA.length];
const comecar = (materia, min, pausa = false) => { T = { materia, min, descanso: pausa, fim: Date.now() + min * 60000, pausa: null }; };
function concluir() {
  const t = T; T = null;
  if (t.descanso) { som('magia'); toast('Pausa encerrada. Vamos ao próximo bloco?'); }
  else {
    db.add('sessoes', { materia: t.materia, min: t.min }); setBem({ foco: diaBem().foco + t.min });
    if (t.materia === daVez()) db.set('fila', db.get('fila', 0) + 1);
    som('vitoria'); confete(); navigator.vibrate?.([200, 80, 200]); toast(`Bloco de ${t.min} min concluído.`);
    comecar(t.materia, t.min >= 45 ? 10 : 5, true);
  }
  ambiente(null); avisa();
}
setInterval(() => { if (!T || T.pausa != null) return; const s = resta(); const c = document.getElementById('relogio'); if (c) c.textContent = rel(s); if (!s) concluir(); }, 250);
let durar = 50;
export function foco(el) {
  const volta = rerender(foco, el); avisa = () => { if (el.isConnected) volta(); };
  const sess = db.list('sessoes'), porMat = AREAS.map(a => [a, sess.filter(s => s.materia === a).reduce((x, s) => x + s.min, 0)]).filter(x => x[1]);
  const max = Math.max(1, ...porMat.map(x => x[1])), prox = daVez();
  if (T?.descanso) {
    el.innerHTML = html`${card('Pausa de verdade', html`<div class="relogio" id="relogio">${rel(resta())}</div><p class="centro">Sem tela agora: olhe longe, alongue o pescoço, beba água ou feche os olhos. É quando o cérebro guarda o que você estudou.</p><div id="resp"></div><button class="btn leve largo" data-a="pular">Encerrar pausa</button>`, 'noite')}`;
    respirar($('#resp', el)); acoes(el, { pular: () => { T = null; volta(); } }); return;
  }
  el.innerHTML = html`
  <div class="palco"><div class="mascote" id="lf"></div><div class="balao">${T ? (T.pausa != null ? 'Pausado. Quando quiser, a gente volta.' : `${T.materia}. Estou aqui com você.`) : `Na fila agora: ${prox}.`}</div></div>
  ${card('', html`<div class="relogio" id="relogio">${rel(T ? resta() : durar * 60)}</div>
    <select id="fmat" ${T ? 'disabled' : ''} aria-label="Matéria">${opcoes(AREAS, T?.materia || prox)}</select>
    <div class="chips centro">${[[2, '2 min'], [25, '25 · 5'], [50, '50 · 10']].map(([m, t]) => html`<button data-a="dur" data-v="${m}" class="${durar === m ? 'on' : ''}" ${T ? 'disabled' : ''}>${t}</button>`)}</div>
    <div class="duas">${!T ? html`<button class="btn" data-a="ir">Continuar de onde parei</button>` : html`<button class="btn" data-a="pausa">${T.pausa != null ? 'Continuar' : 'Pausar'}</button>`}<button class="btn leve" data-a="zerar">Cancelar</button></div>
    <h3>Som de fundo</h3><div class="chips">${AMBIENTES.map(([k, t]) => html`<button data-a="amb" data-v="${k}" class="${ambienteAtual() === k ? 'on' : ''}">${t}</button>`)}</div>
    <button class="btn leve largo" data-go="erros">Anotar um erro agora</button>`)}
  ${card('Como render mais', html`<p>Feche o material e escreva o que lembra. Depois, faça questões misturando assuntos. Teoria em 30% do bloco, prática em 70%.</p>`, 'papel')}
  ${card('Tempo por matéria', porMat.length ? porMat.map(([a, m]) => html`<div class="area"><span>${a}</span><div class="bar"><i style="width:${m / max * 100}%"></i></div><b>${m}m</b></div>`) : vazio('Seu primeiro bloco aparece aqui.'))}`;
  mascote($('#lf', el), T && T.pausa == null ? 'foco' : 'idle', 7);
  acoes(el, {
    dur: m => { durar = +m; volta(); },
    ir: () => { comecar($('#fmat', el).value, durar); som('magia'); volta(); },
    pausa: () => { if (T.pausa != null) { T.fim = Date.now() + T.pausa; T.pausa = null; } else T.pausa = T.fim - Date.now(); volta(); },
    zerar: () => { T = null; ambiente(null); volta(); },
    amb: k => { ambiente(ambienteAtual() === k ? null : k); const y = scrollY; volta(); scrollTo(0, y); }
  });
}

/* ---------- Matérias ---------- */
const ESTADOS = ['não vi', 'estudando', 'domino'];
let aberta = 'Matemática';
export function materias(el) {
  const volta = rerender(materias, el), t = db.get('topicos', {}), areas = porArea(sims().slice(0, 5)), revs = db.list('revisoes');
  const devidas = revs.filter(r => r.datas[0] <= db.hoje());
  const est = (a, x) => t[a + '|' + x] || 0;
  el.innerHTML = html`${card('Revisar hoje (3 a 5 questões)', devidas.length ? devidas.map(r => html`<div class="linha"><span class="cresce"><b>${r.topico}</b><br><span class="mut">${r.materia}</span></span><button class="btn" data-a="feito" data-v="${r.id}">Revisei</button></div>`) : vazio('Ao marcar um tópico, as revisões de 1, 7, 15 e 30 dias são agendadas.'))}
  <p class="mut">Toque num tópico para alternar: não vi → estudando → domino. Em Engenharia e Computação, Matemática e Física voltam na 2ª fase.</p>
  ${Object.entries(TOPICOS).map(([a, l]) => { const pct = Math.round(l.reduce((s, x) => s + est(a, x), 0) / (l.length * 2) * 100), d = areas.find(z => z.a === a); return card('', html`<button class="cab" data-a="abre" data-v="${a}" aria-expanded="${aberta === a}"><b>${a}</b><span>${pct}% do conteúdo${d?.pct != null ? ` · ${d.pct}% nos simulados` : ''}</span></button><div class="bar"><i style="width:${pct}%"></i></div>
    ${aberta === a ? html`<div class="chips">${l.map(x => html`<button data-a="top" data-v="${a}|${x}" class="e${est(a, x)}">${x} · ${ESTADOS[est(a, x)]}</button>`)}</div>` : ''}`); })}`;
  acoes(el, { feito: id => { const r = revs.find(x => x.id === id), datas = r.datas.slice(1); datas.length ? db.update('revisoes', id, { datas }) : db.remove('revisoes', id); som('vitoria'); volta(); },
    abre: a => { aberta = aberta === a ? '' : a; volta(); }, top: k => { t[k] = ((t[k] || 0) + 1) % 3; db.set('topicos', t); const [materia, topico] = k.split('|'); if (t[k] === 1 && !revs.some(r => r.materia === materia && r.topico === topico)) db.add('revisoes', { materia, topico, datas: [1, 7, 15, 30].map(db.dias) }); som(t[k] === 2 ? 'feliz' : 'toque'); const y = scrollY; volta(); scrollTo(0, y); } });
}

/* ---------- Materiais do Drive (pasta a2027) ---------- */
let fMat = 'Todas', edMat = null;
export function materiais(el) {
  const volta = rerender(materiais, el), l = db.list('materiais'), pasta = db.get('pasta-a2027', ''), e = l.find(x => x.id === edMat);
  const vistos = l.filter(x => fMat === 'Todas' || x.materia === fMat);
  const seguro = u => /^https:\/\//i.test(u);
  el.innerHTML = html`
  ${card('Pasta a2027', pasta ? html`<a class="btn largo" href="${pasta}" target="_blank" rel="noopener">Abrir a pasta no Drive</a><button class="btn leve" data-a="trocar">Trocar link</button>` : html`<p class="mut">No Drive, abra a pasta a2027, copie o link e cole aqui.</p><form id="pa" class="inline"><input type="url" name="u" required placeholder="https://drive.google.com/…" aria-label="Link da pasta"><button class="btn">Salvar</button></form>`)}
  ${card(e ? 'Editar material' : 'Novo material', html`<form id="m"><input name="nome" required placeholder="Nome" value="${e?.nome || ''}" aria-label="Nome"><input type="url" name="url" required placeholder="Link do arquivo" value="${e?.url || ''}" aria-label="Link"><select name="materia" aria-label="Matéria">${opcoes(AREAS, e?.materia)}</select><button class="btn">${e ? 'Salvar' : 'Adicionar'}</button></form>`)}
  <div class="chips">${['Todas', ...AREAS.filter(a => l.some(x => x.materia === a))].map(a => html`<button data-a="f" data-v="${a}" class="${fMat === a ? 'on' : ''}">${a}</button>`)}</div>
  ${card('', vistos.length ? vistos.map(x => html`<div class="linha">${seguro(x.url) ? html`<a class="ir cresce" href="${x.url}" target="_blank" rel="noopener">${x.nome}<br><span class="mut">${x.materia}</span></a>` : html`<span class="cresce">${x.nome}</span>`}<button class="x" data-a="ed" data-v="${x.id}">Editar</button><button class="x" data-a="del" data-v="${x.id}">✕</button></div>`) : vazio('Nenhum material.'))}`;
  envio(el, '#pa', f => { if (!seguro(f.u)) return toast('Use um link https.'); db.set('pasta-a2027', f.u); volta(); });
  envio(el, '#m', f => { if (!seguro(f.url)) return toast('Use um link https.'); edMat ? db.update('materiais', edMat, f) : db.add('materiais', f); edMat = null; som('feliz'); volta(); });
  acoes(el, { trocar: () => { db.set('pasta-a2027', ''); volta(); }, f: a => { fMat = a; volta(); }, ed: id => { edMat = id; volta(); scrollTo(0, 0); }, del: (id, b) => confirmar(b, () => { db.remove('materiais', id); volta(); }) });
}
