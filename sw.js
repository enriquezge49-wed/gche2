/* GECHIEN: funcionamiento sin internet y actualizaciones */
const VERSION = 'gche2-1.26.1';
const SHELL = ['./', './index.html', './manifest.webmanifest', './gechien.css', './gechien.js', './gechien18.css', './gechien18.js', './inicio.css', './inicio.js', './personaliza.js', './cielo.js', './cielo-datos.js', './img/inicio/consultas.webp', './img/inicio/ekg.webp', './img/inicio/estudio.webp', './img/inicio/herramientas.webp', './img/inicio/medicamentos.webp', './img/inicio/wcloud.webp', './img/inicio/wmoon.webp', './img/inicio/wpar.webp', './img/inicio/wparn.webp', './img/inicio/wrain.webp', './img/inicio/wsun.webp', './img/inicio/wtor.webp', './gechien-instructivo.js', './consultas.css', './consultas.js', './consultas-esquema.js', './consultas-hcdoc.js', './consultas-padecimientos.js', './respaldo-drive.js', './nube.js', './firebase-config.js', './herramientas-datos.js', './herramientas-ilus.js', './herramientas-info.js', './vacunas.js', './panel.js', './herramientas.js', './medicamentos-datos.js', './medicamentos-fichas.js', './medicamentos-fichas2.js', './medicamentos-fichas19.js', './medicamentos-fichas19b.js', './medicamentos-ficha19.js', './medicamentos.js', './estudio.js', './estudio-horario.js', './estudio-semestre.js', './estudio-materias.js', './estudio-guias.js', './estudio-catalogo.js', './estudio-temas.js', './estudio-pres.js', './estudio-libros.js', './pres/diabetes-tipo-2.html', './estudio-ilustrado.js', './estudio-lectura.js', './practica.js', './buscador.js', './img/estudio/absceso-periamigdalino.jpg', './img/estudio/acantosis-nigricans.jpg', './img/estudio/faringitis-estreptococica.jpg', './img/estudio/otitis-media-abombada.jpg', './lib/pdf.min.js', './lib/pdf.worker.min.js', './icons/icon-192.png', './icons/icon-512.png', './icons/maskable-512.png', './icons/apple-touch-icon.png', './icons/favicon-48.png'];
const FONTS = 'gche2-fuentes';
const LIBS = 'gche2-librerias';

/* Cloudflare redirige index.html a / y las páginas .html a su dirección sin extensión; Chrome no acepta
   una respuesta redirigida al abrir una página desde la copia guardada, así que se guarda limpia */
const limpia = async r => r.redirected ? new Response(await r.blob(), { status: r.status, statusText: r.statusText, headers: r.headers }) : r;
/* si la copia anterior quedó con ese problema, la versión nueva entra sin esperar */
const copiaRota = async () => {
  for (const k of await caches.keys()) {
    if (k === VERSION || !k.startsWith('gche2-')) continue;
    const h = await (await caches.open(k)).match('./index.html');
    if (h && h.redirected) return true;
  }
  return false;
};

self.addEventListener('install', e => {
  /* cache: 'reload' evita que se guarde una copia vieja del navegador junto con archivos nuevos */
  e.waitUntil(caches.open(VERSION).then(c => Promise.all(SHELL.map(async u => {
    const r = await fetch(new Request(u, { cache: 'reload' }));
    if (!r.ok) throw new Error(u);
    await c.put(u, await limpia(r));
  }))).then(async () => { if (await copiaRota()) self.skipWaiting(); }));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSION && k !== FONTS && k !== LIBS).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

/* al tocar el aviso de una cita, abrir la app en la agenda */
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const destino = (e.notification.data && e.notification.data.url) || '#consultas-0';
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(cs => {
    const c = cs.find(x => x.url.startsWith(self.registration.scope));
    if (c) { c.focus(); return c.navigate ? c.navigate(self.registration.scope + destino) : null; }
    return self.clients.openWindow(self.registration.scope + destino);
  }));
});

self.addEventListener('message', e => {
  if (e.data === 'actualizar') self.skipWaiting();
});

const cacheFirst = (name, req) => caches.open(name).then(async c => {
  const hit = await c.match(req);
  if (hit) return hit;
  const r = await fetch(req);
  if (r.ok) c.put(req, r.clone());
  return r;
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') {
    e.respondWith(caches.open(FONTS).then(async c => {
      const hit = await c.match(req);
      const net = fetch(req).then(r => { c.put(req, r.clone()); return r; }).catch(() => hit);
      return hit || net;
    }));
    return;
  }
  /* librerías de Firebase: la dirección lleva la versión, así que se guardan una vez */
  if (url.hostname === 'www.gstatic.com' && url.pathname.startsWith('/firebasejs/')) {
    e.respondWith(cacheFirst(LIBS, req));
    return;
  }
  if (url.origin !== location.origin) return;
  /* archivos de la app: primero la copia guardada de esta misma versión (abre al instante, aun con mala señal);
     cada versión trae su propia copia completa, así que nunca se mezclan archivos de versiones distintas */
  /* las presentaciones de Estudio (pres/) se abren dentro de un iframe: esa navegación debe recibir su propia página, no la app */
  const key = req.mode === 'navigate' && !url.pathname.includes('/pres/') ? './index.html' : req;
  e.respondWith(caches.open(VERSION).then(async c => {
    const hit = await c.match(key, { ignoreSearch: true });
    if (hit) return hit;
    try {
      const r = req.mode === 'navigate' ? await fetch(req) : await limpia(await fetch(req));
      if (r.ok && r.type === 'basic') c.put(key, r.clone());
      return r;
    } catch (err) {
      return (await caches.match(key, { ignoreSearch: true })) || caches.match('./index.html');
    }
  }));
});
