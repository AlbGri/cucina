// Guscio comune: tema, mappa del sito, briciole, riquadri della home. Si carica nella <head> senza defer,
// dopo dati.js ed elenco.js, cosi' il tema scelto vale prima che la pagina si disegni.

const GRUPPI = [
    ...SEZIONI.map(s => ({ nome: s.titolo, tipo: 'ricetta', pagine: s.voci })),
    { nome: 'Liste', tipo: 'lista', pagine: leggiElenco(LISTE) },
].filter(g => g.pagine.length);
const indirizzo = (tipo, file) => `${tipo}.html?nome=${file}`;

const TIPO = document.documentElement.dataset.pagina;
const NOME = new URLSearchParams(location.search).get('nome');
const GRUPPO = GRUPPI.find(g => g.tipo === TIPO && g.pagine.some(p => p.file === NOME));
const PAGINA = GRUPPO?.pagine.find(p => p.file === NOME);

const CHIAVE_TEMA = 'cucina/tema';

// Tema: segue il sistema finche' non si sceglie, poi la scelta resta salvata
let temaScelto = null;
try { temaScelto = localStorage.getItem(CHIAVE_TEMA); } catch (e) { /* archivio non disponibile */ }
if (temaScelto) document.documentElement.dataset.tema = temaScelto;
const scuro = () => (temaScelto || (matchMedia('(prefers-color-scheme: dark)').matches ? 'scuro' : 'chiaro')) === 'scuro';

// La barra del telefono prende il colore della barra del sito; con il tema scelto a mano vale quello
const BARRA = { chiaro: '#f4f6fa', scuro: '#232025' }; // stile:consentito: colori di --surface, servono come testo nei meta

function aggiornaTema() {
    if (temaScelto) for (const m of document.querySelectorAll('meta[name="theme-color"]')) m.content = BARRA[temaScelto];
    document.querySelector('#tema span').textContent = 'Passa al tema ' + (scuro() ? 'chiaro' : 'scuro');
}

function costruisciMappa() {
    const mappa = document.getElementById('mappa');
    mappa.innerHTML = '<h2>Mappa del sito</h2><ul><li><a href="./">Home</a></li>'
        + GRUPPI.map(g => `<li><details${g === GRUPPO ? ' open' : ''}><summary>${g.nome}</summary><ul>`
            + g.pagine.map(p => `<li><a href="${indirizzo(g.tipo, p.file)}">${p.titolo}</a></li>`).join('')
            + '</ul></details></li>').join('') + '</ul>';
    const qui = PAGINA ? indirizzo(TIPO, NOME) : TIPO === 'home' ? './' : null;
    mappa.querySelector(`[href="${qui}"]`)?.setAttribute('aria-current', 'page');
}

function costruisciHome() {
    document.getElementById('gruppi').innerHTML = GRUPPI.map(g => `<section class="fila"><h2>${g.nome}</h2><div class="riquadri larghi">`
        + g.pagine.map(p => `<a class="riquadro" href="${indirizzo(g.tipo, p.file)}"><span class="r-titolo">${p.titolo}</span>`
            + (p.nota ? `<span class="r-nota">${p.nota}</span>` : '') + '</a>').join('')
        + '</div></section>').join('');
}

// Messaggio breve in basso, che sparisce da solo
function avvisa(testo) {
    document.querySelector('.toast')?.remove();
    const messaggio = Object.assign(document.createElement('div'), { className: 'toast', textContent: testo });
    messaggio.setAttribute('role', 'status');
    document.body.append(messaggio);
    setTimeout(() => messaggio.remove(), 2500);
}
const copia = (testo, fatto) => navigator.clipboard.writeText(testo)
    .then(() => avvisa(fatto), () => avvisa('Copia non riuscita, il browser non la permette'));

// Da riempire e dare a Claude: lo stesso formato dei file in ricette/, con in cima cio' che va in dati.js
const BASE_RICETTA = `# Nome della ricetta
Sezione: Primi
Fonte: link, solo se viene da un sito

Per 3 persone.

## Ingredienti
- Ingrediente a pezzi: 3
- Ingrediente che si può dividere a metà: 1 (divisibile)
- Ingrediente a peso: 200 g
- Ingrediente a misura: 2 cucchiai
- Ingrediente a occhio: quanto basta

## Preparazione
1. Primo passo
2. Passo con il tempo e il fuoco, per esempio 20 minuti a fuoco basso

## Note
- Consigli, sostituzioni, dove comprare
`;

// "Mappa" sparisce mentre si scorre verso il basso, se no copre il testo, e torna risalendo o in fondo alla pagina
let primaY = scrollY;
addEventListener('scroll', () => {
    const y = scrollY, inFondo = y + innerHeight > document.documentElement.scrollHeight - 60;
    if (Math.abs(y - primaY) < 8 && !inFondo) return;
    document.body.classList.toggle('fab-via', y > primaY && y > 60 && !inFondo);
    primaY = y;
}, { passive: true });

document.addEventListener('DOMContentLoaded', () => {
    costruisciMappa();
    if (TIPO === 'home') costruisciHome();
    if (PAGINA) document.querySelector('.briciole').innerHTML = `<a href="./">Home</a> › ${GRUPPO.nome} › ${PAGINA.titolo}`;

    document.getElementById('apri-mappa').addEventListener('click', e => {
        e.target.textContent = document.body.classList.toggle('mappa-aperta') ? 'Chiudi' : 'Mappa';
    });
    // un clic fuori o su una voce chiude il menu
    document.addEventListener('click', e => {
        const menu = document.querySelector('.menu');
        if (!menu.contains(e.target) || e.target.closest('.menu-voci button')) menu.open = false;
    });
    document.getElementById('copia-base').addEventListener('click', () => copia(BASE_RICETTA, 'Base copiata'));
    document.getElementById('tema').addEventListener('click', () => {
        temaScelto = scuro() ? 'chiaro' : 'scuro';
        document.documentElement.dataset.tema = temaScelto;
        try { localStorage.setItem(CHIAVE_TEMA, temaScelto); } catch (e) { /* come sopra */ }
        aggiornaTema();
    });
    aggiornaTema();
});

// Copia del sito sul telefono per usarlo senza rete. updateViaCache: una ricetta nuova cambia solo dati.js,
// che sw.js importa, e senza questa opzione il browser potrebbe rileggerlo dalla sua copia vecchia
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).catch(() => undefined);
