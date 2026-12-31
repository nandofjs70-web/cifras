// Guarda a pagina no aparelho: com internet pega a mais nova, sem internet abre a guardada.
const CAIXA = 'cifras-0fe4e19084', ARQ = ["./", "manifest.webmanifest", "icone-192.png", "icone-180.png"];
self.addEventListener('install', e => e.waitUntil(caches.open(CAIXA).then(c => c.addAll(ARQ)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys()
  .then(k => Promise.all(k.filter(x => x.startsWith('cifras-') && x !== CAIXA).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || !r.url.startsWith(self.registration.scope)) return;
  e.respondWith((async () => {
    const c = await caches.open(CAIXA), chave = r.mode === 'navigate' ? './' : r;
    const rede = fetch(r.mode === 'navigate' ? new Request(r.url, { cache: 'no-cache' }) : r).then(x => { if (x.ok) c.put(chave, x.clone()); return x; });
    rede.catch(() => {});
    // internet fraca na igreja: depois de 3 segundos usa a guardada
    const espera = new Promise(ok => setTimeout(async () => ok(await c.match(chave)), 3000));
    try { return (await Promise.race([rede, espera])) || await rede; }
    catch (x) { return (await c.match(chave)) || Response.error(); }
  })());
});
