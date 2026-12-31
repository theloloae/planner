import * as db from '../store.js';
import { html, card, $, acoes, envio, toast } from '../ui.js';
import { som } from '../sound.js';
import { instalar, guiaInstalacao } from '../pwa.js';

export function ajustes(el) {
  const p = db.perfil(), volta = () => { el.innerHTML = ''; ajustes(el); };
  el.innerHTML = html`
  ${card('Perfil', html`<form id="p">
    <label>Nome<input name="nome" value="${p.nome}" required></label>
    <label>Nome completo (numerologia)<input name="nomeCompleto" value="${p.nomeCompleto}" required></label>
    <label>Data de nascimento<input type="date" name="nascimento" value="${p.nascimento}" required></label>
    <label>Data da 1ª fase (estimada, confira no edital)<input type="date" name="prova" value="${p.prova}" required></label>
    <div class="duas"><label>Meta mínima<input type="number" name="metaMin" min="1" max="80" value="${p.metaMin}" required></label><label>Meta ideal<input type="number" name="metaMax" min="1" max="80" value="${p.metaMax}" required></label></div>
    <button class="btn">Salvar perfil</button></form>`)}
  ${card('Sons', html`<div class="linha"><span>Efeitos sonoros</span><button class="btn ${p.som ? '' : 'leve'}" data-a="som" aria-pressed="${p.som}">${p.som ? 'Ligados' : 'Mudo'}</button></div><label>Volume<input type="range" id="vol" min="0" max="1" step="0.05" value="${p.volume}"></label>`)}
  ${card('Instalar o app', html`<p class="mut">${guiaInstalacao()}</p><button class="btn" data-a="instalar">Instalar agora</button>`)}
  ${card('Análise de erros com IA', html`<label>Senha do app (a mesma de APP_TOKEN na Vercel)<input type="password" id="tok" value="${p.token}" autocomplete="off"></label>`)}
  ${card('Backup', html`<p class="mut">Os dados ficam só neste aparelho. Baixe um backup de vez em quando.</p><div class="chips"><button data-a="baixar">Baixar arquivo</button><button data-a="copiar">Copiar texto</button><label class="btn">Restaurar arquivo<input type="file" accept=".json,application/json" id="arq" hidden></label></div><textarea id="bk" rows="3" placeholder="Ou cole o texto do backup aqui" aria-label="Backup"></textarea><button class="btn leve" data-a="colar">Restaurar texto</button>`)}`;
  const restaurar = t => { try { db.importar(t); toast('Backup restaurado.'); volta(); } catch { toast('Esse arquivo não é um backup do Lóregon.'); } };
  envio(el, '#p', f => { if (+f.metaMin > +f.metaMax) return toast('A meta mínima passou da ideal.'); db.salvarPerfil({ ...f, metaMin: +f.metaMin, metaMax: +f.metaMax }); som('feliz'); toast('Perfil salvo.'); });
  $('#vol', el).onchange = e => { db.salvarPerfil({ volume: +e.target.value }); som('feliz'); };
  $('#tok', el).onchange = e => { db.salvarPerfil({ token: e.target.value.trim() }); toast('Senha salva neste aparelho.'); };
  $('#arq', el).onchange = async e => { if (e.target.files[0]) restaurar(await e.target.files[0].text()); };
  acoes(el, {
    som: () => { db.salvarPerfil({ som: !p.som }); som(); volta(); },
    instalar: () => instalar(),
    baixar: () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([db.exportar()], { type: 'application/json' })); a.download = `loregon-backup-${db.hoje()}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); },
    copiar: () => { const t = $('#bk', el); t.value = db.exportar(); t.select(); navigator.clipboard?.writeText(t.value).then(() => toast('Backup copiado.'), () => toast('Selecione e copie o texto.')); },
    colar: () => restaurar($('#bk', el).value)
  });
}
