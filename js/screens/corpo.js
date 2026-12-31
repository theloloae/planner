import * as db from '../store.js';
import { html, raw, card, vazio, br, $, $$, acoes, envio, toast, confete } from '../ui.js';
import { som } from '../sound.js';
import { diaBem, setBem } from './hoje.js';

export const metaCopos = () => { const kg = db.perfil().peso; return kg ? Math.ceil(kg * 35 / 250) : 8; };
export const REFEICOES = ['Café da manhã', 'Almoço', 'Lanche', 'Jantar'];
export const aneis = () => {
  const d = diaBem(), v = [[d.agua / metaCopos(), '#4f8fd6', 'Água'], [(d.refeicoes?.length || 0) / 3, '#4e9a6b', 'Refeições'], [d.movimento ? 1 : 0, '#d9a441', 'Movimento']];
  return raw(`<div class="aneis"><svg viewBox="0 0 120 120" role="img" aria-label="${v.map(([p, , n]) => `${n}: ${Math.round(Math.min(1, p) * 100)}%`).join(', ')}">${v.map(([p, c], i) => { const r = 52 - i * 13, C = 2 * Math.PI * r; return `<circle cx="60" cy="60" r="${r}" fill="none" stroke="${c}" stroke-opacity=".22" stroke-width="10"/><circle cx="60" cy="60" r="${r}" fill="none" stroke="${c}" stroke-width="10" stroke-linecap="round" stroke-dasharray="${C * Math.min(1, p)} ${C}" transform="rotate(-90 60 60)" opacity="${p ? 1 : 0}"/>`; }).join('')}</svg><ul>${v.map(([p, c, n]) => `<li><i style="background:${c}"></i>${n} ${Math.round(Math.min(1, p) * 100)}%</li>`).join('')}</ul></div>`);
};
const PRATO = raw('<svg viewBox="0 0 100 100" class="prato" role="img" aria-label="Metade vegetais, um quarto proteína, um quarto carboidrato e gordura boa"><circle cx="50" cy="50" r="46" fill="#fff" stroke="#7a5036" stroke-width="3"/><path d="M50 8a42 42 0 0 0 0 84z" fill="#8fc48a"/><path d="M50 8a42 42 0 0 1 42 42H50z" fill="#e59a86"/><path d="M92 50a42 42 0 0 1-42 42V50z" fill="#e7c77d"/></svg>');
const MINI = ['Beber um copo de água', 'Alongar por 2 minutos', 'Fazer 5 agachamentos', 'Resolver 1 questão', 'Respirar fundo 3 vezes'];

export function corpo(el) {
  const d = diaBem(), p = db.perfil(), volta = () => { const y = scrollY; el.innerHTML = ''; corpo(el); scrollTo(0, y); };
  const sono = Object.entries(db.get('bem', {})).filter(([, x]) => x.sono).sort().slice(-7);
  el.innerHTML = html`
  ${card('Seu dia', aneis())}
  ${card('Água', html`<p><b>${(d.agua * .25).toLocaleString('pt-BR')} L</b> de ${(metaCopos() * .25).toLocaleString('pt-BR')} L</p><div class="duas"><button class="btn" data-a="agua" data-v="1">+ 250 ml</button><button class="btn leve" data-a="agua" data-v="-1">− 250 ml</button></div>
    <form id="peso" class="inline"><input type="number" name="kg" min="30" max="200" step="0.1" value="${p.peso || ''}" placeholder="Peso em kg (opcional)" aria-label="Peso em kg"><button class="btn leve">Ajustar meta</button></form><p class="mut">Com o peso, a meta usa 35 ml por kg. Sem ele, 2 L. Ajuste com um profissional se tiver orientação diferente.</p>`)}
  ${card('Prato nutritivo', html`${PRATO}<p class="mut">Metade vegetais, um quarto proteína, um quarto carboidrato integral e gordura boa. Sem contar calorias.</p><div class="chips">${REFEICOES.map(r => html`<button data-a="ref" data-v="${r}" class="${d.refeicoes?.includes(r) ? 'on' : ''}">${r}</button>`)}</div>`)}
  ${card('Movimento', html`<div class="chips">${['Caminhada', 'Força', 'Alongamento', 'Dança', 'Esporte'].map(t => html`<button data-a="mov" data-v="${t}" class="${d.movimento === t ? 'on' : ''}">${t}</button>`)}</div>`)}
  ${card('Dia difícil? Regra dos 2 minutos', html`<p>Vale a versão mínima. O importante é não quebrar o fio.</p>${MINI.map((m, i) => html`<label class="linha tarefa"><input type="checkbox" data-m="${i}" ${d.mini?.includes(i) ? 'checked' : ''}><span>${m}</span></label>`)}`, 'papel')}
  ${card('Sono', html`<form id="sono" class="inline"><input type="number" name="h" min="0" max="16" step="0.5" value="${d.sono || ''}" placeholder="Horas desta noite" required aria-label="Horas de sono"><button class="btn">Registrar</button></form>${sono.length ? html`<div class="trilha">${sono.map(([dt, x]) => html`<div class="${x.sono >= 7 ? 'ok' : ''}"><small>${br(dt).slice(0, 5)}</small><b>${x.sono}</b><small>h</small></div>`)}</div>` : ''}<p class="mut">De 7 a 9 horas ajudam a memória.</p>`)}
  <button class="atalho" data-go="habitos"><img src="assets/x-calendar.webp" alt=""><span><b>Hábitos</b><small>Sugestões guiadas e histórico</small></span></button>`;
  acoes(el, {
    agua: v => { const n = Math.max(0, diaBem().agua + +v); setBem({ agua: n }); som('agua'); if (+v > 0 && n === metaCopos()) confete(); volta(); },
    ref: r => { const l = diaBem().refeicoes || []; setBem({ refeicoes: l.includes(r) ? l.filter(x => x !== r) : [...l, r] }); som('feliz'); volta(); },
    mov: t => { setBem({ movimento: diaBem().movimento === t ? '' : t }); som('vitoria'); volta(); }
  });
  $$('[data-m]', el).forEach(c => c.onchange = () => { setBem({ mini: $$('[data-m]:checked', el).map(x => +x.dataset.m) }); if (c.checked) som('feliz'); });
  envio(el, '#peso', f => { db.salvarPerfil({ peso: +f.kg || 0 }); volta(); });
  envio(el, '#sono', f => { setBem({ sono: +f.h }); som('feliz'); volta(); });
}
