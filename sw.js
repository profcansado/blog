/* Professor Cansado — PWA: cache do núcleo + runtime das páginas visitadas */
const CACHE = "professor-cansado-2c99976f11";
const NUCLEO = ["./", "index.html", "assets/style.css", "assets/app.js", "ferramentas.html", "leitura.html", "dinamica.html", "kit.html", "quiz.html", "dinamicas-e-jogos.html", "planejamentos-e-bncc.html", "noticias-da-educacao.html", "dicas-de-aula.html", "escola-publica-e-cansaco.html", "favoritos.html", "quem-sou-eu.html", "assets/foto-perfil.jpg", "manifest.webmanifest", "icon.svg"];
self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(NUCLEO)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(
    ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  const url = new URL(e.request.url);
  if (url.origin !== location.origin) return;
  e.respondWith(
    fetch(e.request).then(resp => {
      const copia = resp.clone();
      caches.open(CACHE).then(c => c.put(e.request, copia));
      return resp;
    }).catch(() => caches.match(e.request, {ignoreSearch: true})
      .then(r => r || caches.match("index.html")))
  );
});
