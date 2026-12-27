// Copia del sito sul telefono, per usarlo senza rete. Risponde sempre con la copia salvata, se c'e', e intanto
// la aggiorna dalla rete: una modifica pubblicata si vede dalla visita successiva.
// Le ricette da salvare vengono da dati.js. VERSIONE si aumenta solo quando un file qui sotto viene tolto o rinominato.
importScripts('assets/dati.js', 'assets/elenco.js');

const VERSIONE = 'cucina-1';
const FILE = [
    './', 'index.html', 'ricetta.html', 'lista.html', 'manifest.webmanifest', 'assets/stile-comune.css', 'assets/cucina.css',
    'assets/dati.js', 'assets/elenco.js', 'assets/sito.js', 'assets/contenuto.js', 'assets/icona-192.png', 'assets/icona-512.png',
    'assets/caratteri/caratteri.css', 'assets/caratteri/alegreya-latin.woff2', 'assets/caratteri/alegreya-latin-ext.woff2',
    'assets/caratteri/atkinson-next-latin.woff2', 'assets/caratteri/atkinson-next-latin-ext.woff2',
    ...FILE_RICETTE.map(file => `ricette/${file}.txt`),
];

self.addEventListener('install', evento => {
    evento.waitUntil(caches.open(VERSIONE).then(cache => cache.addAll(FILE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', evento => {
    evento.waitUntil(caches.keys()
        .then(nomi => Promise.all(nomi.filter(nome => nome !== VERSIONE).map(nome => caches.delete(nome))))
        .then(() => self.clients.claim()));
});

self.addEventListener('fetch', evento => {
    const richiesta = evento.request;
    const url = new URL(richiesta.url);
    if (richiesta.method !== 'GET' || url.origin !== location.origin) return;
    // senza "?nome=...": ricetta.html e' un file solo per tutte le ricette, e salvato con il nome non si aggiornerebbe mai
    const chiave = url.origin + url.pathname;
    evento.respondWith(caches.open(VERSIONE).then(async cache => {
        const salvata = await cache.match(chiave);
        const dallaRete = fetch(richiesta).then(risposta => {
            if (risposta.ok) cache.put(chiave, risposta.clone());
            return risposta;
        });
        if (salvata) {
            evento.waitUntil(dallaRete.catch(() => undefined));
            return salvata;
        }
        return dallaRete;
    }));
});
