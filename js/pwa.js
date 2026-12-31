import { toast } from './ui.js';
let evento = null;
const instalado = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone;
const ios = () => /iphone|ipad|ipod/i.test(navigator.userAgent);
export const guiaInstalacao = () => instalado() ? 'O app já está instalado.' : ios() ? 'iPhone/iPad: no Safari, toque em Compartilhar e depois em “Adicionar à Tela de Início”.' : 'Android/computador: toque em Instalar agora, ou use o menu do navegador → “Instalar app” / “Adicionar à tela inicial”.';
export async function instalar() {
  if (evento) { evento.prompt(); await evento.userChoice; evento = null; document.getElementById('faixa').hidden = true; }
  else toast(guiaInstalacao());
}
export function iniciarPWA() {
  const faixa = document.getElementById('faixa');
  const mostrar = () => { let visto; try { visto = localStorage.getItem('lg-faixa'); } catch {} if (!instalado() && !visto) faixa.hidden = false; };
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); evento = e; mostrar(); });
  if (ios()) mostrar();
  faixa.querySelector('[data-inst]').onclick = instalar;
  faixa.querySelector('[data-fechar]').onclick = () => { faixa.hidden = true; try { localStorage.setItem('lg-faixa', '1'); } catch {} };
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => {});
}
