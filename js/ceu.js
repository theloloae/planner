// Céu dos Oráculos: nebulosas, estrelas, constelações, mandala, luas, cristal e cartas.
export function ceu(el) {
  let h = '<img class="roda" src="assets/x-spiral.webp" alt="">';
  for (let i = 0; i < 90; i++) { const z = i % 9 ? 2 : 4; h += `<i style="left:${(i * 61.8) % 100}%;top:${(i * 37.7 + i * i * .53) % 100}%;width:${z}px;height:${z}px;animation-delay:${i % 7 * .4}s"></i>`; }
  const linha = (x, y, pts) => `<svg style="left:${x};top:${y}" width="120" height="90" viewBox="0 0 120 90"><polyline points="${pts}" fill="none" stroke="#d9c2ff" opacity=".7"/>${pts.split(' ').map(q => `<circle cx="${q.split(',')[0]}" cy="${q.split(',')[1]}" r="3" fill="#ffe9b8"/>`).join('')}</svg>`;
  h += linha('62%', '11%', '6,60 34,38 58,48 86,16 112,30') + linha('2%', '47%', '8,14 30,34 62,30 74,62 104,76 62,30') + linha('58%', '68%', '10,70 40,20 78,38 110,8');
  for (const [n, l, t, w] of [['d-moon2', '74%', '23%', 84], ['d-moon', '-3%', '31%', 76], ['d-nstar', '84%', '52%', 62], ['d-sparks', '1%', '70%', 58], ['x-crystal', '80%', '76%', 80], ['x-cards', '-2%', '86%', 70]]) h += `<img class="voa" src="assets/${n}.webp" alt="" style="left:${l};top:${t};width:${w}px">`;
  el.innerHTML = h;
}
