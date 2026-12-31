// Offline: tudo do app é guardado na instalação. Mude a versão a cada publicação.
const V = 'loregon-v2';
const ARQUIVOS = ["./", "index.html", "css/app.css", "manifest.webmanifest", "icons/icon-192.png", "icons/icon-512.png", "js/app.js", "js/data/habitos.js", "js/data/numerologia.js", "js/data/oraculos.js", "js/pwa.js", "js/rig.js", "js/screens/corpo.js", "js/screens/diario.js", "js/screens/estudar.js", "js/screens/hoje.js", "js/screens/oraculos.js", "js/screens/perfil.js", "js/screens/ritual.js", "js/screens/vision.js", "js/sound.js", "js/store.js", "js/ui.js", "assets/c-top.webp", "assets/d-bouquet.webp", "assets/d-but1.webp", "assets/d-but2.webp", "assets/d-but3.webp", "assets/d-ivy.webp", "assets/d-lav.webp", "assets/d-moon.webp", "assets/d-nstar.webp", "assets/d-sparks.webp", "assets/e01.webp", "assets/e02.webp", "assets/e03.webp", "assets/e04.webp", "assets/e05.webp", "assets/e06.webp", "assets/e07.webp", "assets/e08.webp", "assets/e09.webp", "assets/e10.webp", "assets/e11.webp", "assets/e12.webp", "assets/e13.webp", "assets/e14.webp", "assets/e15.webp", "assets/e16.webp", "assets/e17.webp", "assets/e18.webp", "assets/e19.webp", "assets/e20.webp", "assets/e21.webp", "assets/e22.webp", "assets/e23.webp", "assets/e24.webp", "assets/i-bem.webp", "assets/i-espiritualidade.webp", "assets/i-home.webp", "assets/i-relacoes.webp", "assets/i-vest.webp", "assets/x-atom.webp", "assets/x-book.webp", "assets/x-books.webp", "assets/x-brush.webp", "assets/x-cal2.webp", "assets/x-calendar.webp", "assets/x-cap.webp", "assets/x-cards.webp", "assets/x-crystal.webp", "assets/x-exam.webp", "assets/x-heart.webp", "assets/x-letter.webp", "assets/x-lotus.webp", "assets/x-moon.webp", "assets/x-pen.webp", "assets/x-picture.webp", "assets/x-spark.webp", "assets/x-star.webp", "assets/x-trophy.webp"];
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(ARQUIVOS)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n !== V).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.pathname.includes('/api/')) return;
  const fontes = url.hostname.startsWith('fonts.');
  if (url.origin !== location.origin && !fontes) return;
  // rede primeiro para o código (atualiza rápido); cache primeiro para imagens e fontes
  const guarda = r => { if (r.ok || r.type === 'opaque') { const copia = r.clone(); caches.open(V).then(c => c.put(e.request, copia)); } return r; };
  if (fontes || /\.(webp|png)$/.test(url.pathname)) e.respondWith(caches.match(e.request).then(c => c || fetch(e.request).then(guarda)));
  else e.respondWith(fetch(e.request).then(guarda).catch(() => caches.match(e.request, { ignoreSearch: true }).then(c => c || caches.match('index.html'))));
});
