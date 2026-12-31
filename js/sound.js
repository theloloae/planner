import { perfil } from './store.js';
let ac;
const ctx = () => { ac = ac || new AudioContext(); ac.resume(); return ac; };
const NOTAS = { toque: [[660, 0, .09]], feliz: [[660, 0, .1], [880, .08, .14]], vitoria: [[523, 0, .12], [659, .1, .12], [784, .2, .12], [1047, .3, .3]], erro: [[300, 0, .16], [220, .12, .22]], agua: [[900, 0, .06], [1300, .05, .08]], papel: [[240, 0, .05], [330, .04, .05]], magia: [[880, 0, .2], [1175, .12, .25], [1568, .24, .35]] };
export function som(nome = 'toque') {
  const p = perfil();
  if (!p.som) return;
  try {
    ctx();
    for (const [f, ini, dur] of NOTAS[nome]) {
      const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + ini;
      o.type = nome === 'erro' ? 'triangle' : 'sine'; o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.18 * p.volume + 0.001, t + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g).connect(ac.destination); o.start(t); o.stop(t + dur + .02);
    }
  } catch {}
}
// Sons de fundo gerados no aparelho (sem arquivos). O mute global também vale aqui.
export const AMBIENTES = [['chuva', 'Chuva'], ['marrom', 'Ruído marrom'], ['432', '432 Hz'], ['528', '528 Hz'], ['binaural', 'Binaural (fones)']];
let nos = [], atual = null;
export const ambienteAtual = () => atual;
export function ambiente(tipo) {
  nos.forEach(n => { try { n.stop?.(); n.disconnect(); } catch {} }); nos = []; atual = null;
  const p = perfil(); if (!tipo || !p.som) return;
  try {
    ctx(); const saida = ac.createGain(); saida.gain.value = p.volume; saida.connect(ac.destination); nos.push(saida);
    const ganho = v => { const g = ac.createGain(); g.gain.value = v; g.connect(saida); nos.push(g); return g; };
    const tom = (f, destino) => { const o = ac.createOscillator(); o.frequency.value = f; o.connect(destino); o.start(); nos.push(o); };
    if (tipo === 'chuva' || tipo === 'marrom') {
      const buf = ac.createBuffer(1, ac.sampleRate * 4, ac.sampleRate), d = buf.getChannelData(0); let u = 0;
      for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; u = (u + .02 * w) / 1.02; d[i] = tipo === 'marrom' ? u * 3.5 : u * 2 + w * .12; }
      const s = ac.createBufferSource(); s.buffer = buf; s.loop = true;
      const f = ac.createBiquadFilter(); f.frequency.value = tipo === 'marrom' ? 600 : 3000; s.connect(f).connect(ganho(.35)); s.start(); nos.push(s, f);
    } else if (tipo === 'binaural') {
      for (const [f, lado] of [[200, -1], [210, 1]]) { const pan = ac.createStereoPanner(); pan.pan.value = lado; pan.connect(ganho(.08)); tom(f, pan); nos.push(pan); }
    } else { tom(+tipo, ganho(.07)); tom(+tipo / 2, ganho(.04)); }
    atual = tipo;
  } catch {}
}
