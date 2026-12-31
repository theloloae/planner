// A Lóregon são os desenhos originais, animados em canvas: flutua, respira, balança a cabeça e pisca.
const img = n => 'assets/e' + String(n).padStart(2, '0') + '.webp';
// olhos de cada desenho, em fração da imagem: [x1, y1, x2, y2, raioX, raioY]
const OLHOS = {
  1: [.451, .347, .651, .337, .046, .040], 2: [.381, .341, .604, .341, .058, .043], 7: [.329, .364, .557, .362, .046, .035],
  8: [.390, .328, .607, .347, .050, .038], 10: [.440, .352, .693, .349, .057, .038], 13: [.380, .345, .574, .333, .045, .038],
  14: [.394, .408, .522, .364, .034, .036], 15: [.375, .362, .566, .362, .043, .038], 23: [.413, .419, .606, .419, .036, .038]
};
const HUMOR = { feliz: 3, festa: 20, foco: 23, cansada: 22, calma: 12, triste: 10, surpresa: 6 };
const SENTADA = [14, 15, 23];
const cache = {};
const carrega = n => cache[n] || (cache[n] = new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(prepara(i, n)); i.onerror = no; i.src = img(n); }));

export function prepara(i, n) {
  const W = i.width, H = i.height, o = OLHOS[n];
  if (!o) return { aberta: i, fechada: null, W, H };
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const x = c.getContext('2d'); x.drawImage(i, 0, 0);
  let pele = 'rgb(251,215,193)';
  try { const p = x.getImageData((o[0] + o[2]) / 2 * W | 0, ((o[1] + o[3]) / 2 + o[5] * 1.35) * H | 0, 1, 1).data; if (p[0] > 200 && p[1] > 160) pele = `rgb(${p[0]},${p[1]},${p[2]})`; } catch {}
  for (const k of [0, 2]) {
    const cx = o[k] * W, cy = o[k + 1] * H, rx = o[4] * W, ry = o[5] * H;
    x.save(); x.filter = 'blur(0.7px)'; x.fillStyle = pele; x.beginPath(); x.ellipse(cx, cy, rx, ry, 0, 0, 7); x.fill(); x.restore();
    x.strokeStyle = '#3d2036'; x.lineWidth = Math.max(1.6, H * .009); x.lineCap = 'round';
    x.beginPath(); x.moveTo(cx - rx * .85, cy); x.quadraticCurveTo(cx, cy + ry * .75, cx + rx * .85, cy); x.stroke();
  }
  return { aberta: i, fechada: c, W, H };
}

export function mascote(el, humorInicial = 'idle', base = 1) {
  let humor = humorInicial, n = HUMOR[humor] || base, arte = null, gesto = null, t0 = 0, pisca = 0, proxima = 1.6, olharX = 0, alvoX = 0;
  const cv = document.createElement('canvas'), aura = document.createElement('span'), parado = matchMedia('(prefers-reduced-motion: reduce)').matches;
  cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', 'Lóregon, menina astronauta');
  aura.className = 'aura'; aura.setAttribute('aria-hidden', 'true');
  el.replaceChildren(cv, aura);
  const troca = async k => { n = k; const a = await carrega(k).catch(() => null); if (a && n === k) { arte = a; cv.width = a.W * 2.4; cv.height = a.H * 2.4; if (parado) desenha(0); } };
  const enfeite = h => { aura.innerHTML = ({ festa: '✦', feliz: '♥', cansada: 'z' }[h] || '') ? `<b>${{ festa: '✦', feliz: '♥', cansada: 'z' }[h]}</b>`.repeat(3) : ''; el.dataset.humor = h; };

  function desenha(t) {
    if (!arte) return;
    const x = cv.getContext('2d'), { W, H } = arte, k = 2, mx = W * .2 * k, my = H * .16 * k;
    const quadro = !parado && t < pisca && arte.fechada ? arte.fechada : arte.aberta;
    x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, cv.width, cv.height);
    let dy = 0, sx = 1, sy = 1, rot = 0;
    if (!parado) {
      dy = Math.sin(t * 1.35) * H * .022; rot = Math.sin(t * .7) * .014;
      if (gesto) {
        const p = Math.min(1, (t - t0) / .9), s = Math.sin(p * Math.PI);
        if (gesto === 'pula') { dy -= s * H * .11; sy = 1 + Math.sin(p * Math.PI * 2) * .06; sx = 2 - sy; }
        if (gesto === 'acena') rot += Math.sin(p * Math.PI * 6) * .11 * s;
        if (gesto === 'gira') sx = Math.cos(p * Math.PI * 2);
        if (p === 1) gesto = null;
      }
    }
    const pes = my + H * k * .95;
    x.translate(cv.width / 2, pes + dy * k); x.rotate(rot); x.scale(sx, sy); x.translate(-cv.width / 2, -pes);
    if (parado) return x.drawImage(quadro, mx, my, W * k, H * k);
    const sentada = SENTADA.includes(n), pescoco = sentada ? .58 : .52, folego = (Math.sin(t * 2.1) + 1) / 2;
    olharX += (alvoX - olharX) * .06;
    const balanco = Math.sin(t * .95) * W * (sentada ? .008 : .016) + olharX * W * .022;
    // deforma em faixas: cabeça inclina acima do pescoço, tronco enche ao respirar
    for (let y = 0; y < H; y += 1.5) {
      const v = y / H, alt = Math.min(1.5, H - y);
      const cab = v < pescoco ? Math.min(1, (pescoco - v) / .2) : 0;
      const tronco = Math.max(0, 1 - Math.abs(v - .66) / .18);
      const larg = W * (1 + tronco * folego * .022);
      const sobe = (v < .66 ? 1 : Math.max(0, (.9 - v) / .24)) * folego * H * .007;
      x.drawImage(quadro, 0, y, W, alt, mx + (balanco * cab - (larg - W) / 2) * k, my + (y - sobe) * k, larg * k, alt * k + 1);
    }
  }
  function quadroAnim(ms) {
    if (!el.isConnected) return removeEventListener('pointermove', olhar);
    const t = ms / 1000;
    if (t > proxima) { pisca = t + .15; proxima = t + 2 + Math.random() * 3.5; }
    desenha(t); requestAnimationFrame(quadroAnim);
  }
  const olhar = e => { const r = el.getBoundingClientRect(); alvoX = Math.max(-1, Math.min(1, (e.clientX - r.left - r.width / 2) / 200)); };
  troca(n); enfeite(humor);
  if (!parado) { addEventListener('pointermove', olhar, { passive: true }); requestAnimationFrame(quadroAnim); }
  return {
    humor(h, ms) { if (!ms) humor = h; troca(HUMOR[h] || base); enfeite(h); if (ms) setTimeout(() => { if (el.isConnected) { troca(HUMOR[humor] || base); enfeite(humor); } }, ms); },
    gesto(g) { gesto = g; t0 = performance.now() / 1000; }
  };
}

// Cabeçalho de cada seção, como antes: Lóregon + nome + balão
export function heroi(el, desenho, frase) {
  const d = document.createElement('div'); d.className = 'palco';
  d.innerHTML = '<button class="mascote" aria-label="Brincar com a Lóregon"></button><div class="fala"><h2>Lóregon</h2><div class="balao" aria-live="polite"></div></div>';
  d.querySelector('.balao').textContent = frase;
  el.prepend(d);
  const botao = d.firstChild, m = mascote(botao, 'idle', desenho); let n = 0;
  botao.onclick = () => { m.gesto(['acena', 'pula', 'gira'][n++ % 3]); };
  return m;
}
