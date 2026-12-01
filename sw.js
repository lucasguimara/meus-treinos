/* Service worker: guarda uma cópia do app no aparelho para ele abrir sem internet.
   Ao publicar uma mudança em qualquer arquivo listado em ARQUIVOS, aumente VERSAO
   (v1 → v2…) para os aparelhos trocarem a cópia antiga. */
const VERSAO = 'v3';
const CACHE = 'meus-treinos-' + VERSAO;
const ARQUIVOS = [
  './',
  './index.html',
  './manifest.json',
  './icons/apple-touch-icon.png',
  './icons/icon-192.png',
  './icons/icon-512.png'
];

// Instalação: baixa e guarda os arquivos do app.
self.addEventListener('install', ev => {
  ev.waitUntil(caches.open(CACHE).then(c => c.addAll(ARQUIVOS)).then(() => self.skipWaiting()));
});

// Ativação: apaga cópias de versões antigas.
self.addEventListener('activate', ev => {
  ev.waitUntil(
    caches.keys()
      .then(nomes => Promise.all(nomes.filter(n => n.startsWith('meus-treinos-') && n !== CACHE).map(n => caches.delete(n))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', ev => {
  const req = ev.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  // A página: tenta a internet primeiro (para pegar atualizações) e usa a cópia
  // se estiver sem sinal ou se a internet demorar mais de 3 s (Wi-Fi ruim da academia).
  if (req.mode === 'navigate') {
    ev.respondWith(paginaComFallback(req));
    return;
  }

  // Fontes do Google: usa a cópia se houver; senão baixa e guarda para a próxima vez.
  if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') {
    ev.respondWith(daCopiaOuBaixa(req));
    return;
  }

  // Demais arquivos do próprio site (ícones, manifest): cópia primeiro.
  if (url.origin === self.location.origin) {
    ev.respondWith(daCopiaOuBaixa(req));
  }
});

async function paginaComFallback(req) {
  const cache = await caches.open(CACHE);
  const daRede = fetch(req).then(res => {
    if (res.ok) cache.put('./index.html', res.clone());
    return res;
  });
  const limite = new Promise(resolve => setTimeout(resolve, 3000));
  try {
    const res = await Promise.race([daRede, limite]);
    if (res) return res;
  } catch (e) { /* sem internet: segue para a cópia */ }
  const copia = await cache.match('./index.html');
  return copia || daRede;
}

async function daCopiaOuBaixa(req) {
  const cache = await caches.open(CACHE);
  const copia = await cache.match(req);
  if (copia) return copia;
  const res = await fetch(req);
  if (res.ok || res.type === 'opaque') cache.put(req, res.clone());
  return res;
}
