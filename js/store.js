// Dados em IndexedDB (com cópia em memória). Se o navegador negar, usa localStorage.
const mem = new Map();
let idb = null;
const req = r => new Promise((ok, no) => { r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });

export async function init() {
  try {
    const open = indexedDB.open('loregon', 1);
    open.onupgradeneeded = () => open.result.createObjectStore('kv');
    idb = await req(open);
    const st = idb.transaction('kv').objectStore('kv');
    const [keys, vals] = await Promise.all([req(st.getAllKeys()), req(st.getAll())]);
    keys.forEach((k, i) => mem.set(k, vals[i]));
    navigator.storage?.persist?.();
  } catch {
    idb = null;
    try { for (const k of Object.keys(localStorage)) if (k.startsWith('lg2:')) mem.set(k.slice(4), JSON.parse(localStorage.getItem(k))); } catch {}
  }
}
export const get = (k, d) => (mem.has(k) ? structuredClone(mem.get(k)) : d);
export function set(k, v) {
  mem.set(k, structuredClone(v));
  const fail = () => dispatchEvent(new CustomEvent('lg-semespaco'));
  if (idb) { const t = idb.transaction('kv', 'readwrite'); t.objectStore('kv').put(v, k); t.onerror = t.onabort = fail; t.commit?.(); }
  else { try { localStorage.setItem('lg2:' + k, JSON.stringify(v)); } catch { fail(); } }
}
export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
export const list = k => get(k, []);
export const add = (k, o) => { const item = { id: uid(), criado: hoje(), ...o }; set(k, [item, ...list(k)]); return item; };
export const update = (k, id, patch) => set(k, list(k).map(o => (o.id === id ? { ...o, ...patch } : o)));
export const remove = (k, id) => set(k, list(k).filter(o => o.id !== id));
export const hoje = (d = new Date()) => d.toLocaleDateString('sv');
export const dias = n => { const d = new Date(); d.setDate(d.getDate() + n); return hoje(d); };

export const PADRAO = { nome: 'Eloá', nomeCompleto: 'Eloá Araújo Mulareks', nascimento: '2008-07-19', meta: 'Engenharia / Ciência da Computação · USP', metaMin: 55, metaMax: 60, prova: '2027-11-07', som: true, volume: 0.6, token: '' };
export const perfil = () => ({ ...PADRAO, ...get('perfil', {}) });
export const salvarPerfil = p => set('perfil', { ...perfil(), ...p });

export const exportar = () => JSON.stringify({ app: 'loregon', versao: 2, dados: Object.fromEntries([...mem].filter(([k]) => k !== 'perfil').concat([['perfil', { ...perfil(), token: '' }]])) });
export function importar(texto) {
  const o = JSON.parse(texto);
  if (o?.app !== 'loregon' || !o.dados) throw new Error('backup inválido');
  for (const [k, v] of Object.entries(o.dados)) set(k, v);
}
