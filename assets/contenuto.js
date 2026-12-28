// Disegna la ricetta o la lista chiesta con ?nome= nell'indirizzo; per una ricetta calcola le dosi e la esporta

const crea = (tag, testo = '') => Object.assign(document.createElement(tag), { textContent: testo });
const perPersone = n => `Per ${n} person${n === 1 ? 'a' : 'e'}`;

// ---- Lettura del testo ----

// "## " apre una sezione. "Per N persone" in cima da' le dosi di riferimento: se manca (i dolci, che dipendono
// dallo stampo) la ricetta resta a dose fissa
function leggiRicetta(testo) {
    const ricetta = { persone: null, apertura: [], sezioni: [] };
    for (const riga of testo.split('\n').map(r => r.trim()).filter(Boolean)) {
        const porzioni = /^Per (\d+) person[ae]\.?$/.exec(riga);
        if (porzioni && !ricetta.sezioni.length) ricetta.persone = Number(porzioni[1]);
        else if (riga.startsWith('## ')) ricetta.sezioni.push({ titolo: riga.slice(3), righe: [] });
        else (ricetta.sezioni.at(-1)?.righe ?? ricetta.apertura).push(riga);
    }
    return ricetta;
}

// ---- Dosi ----

const PLURALI = { cucchiaio: 'cucchiai', cucchiaino: 'cucchiaini', bicchiere: 'bicchieri', tazza: 'tazze', pezzo: 'pezzi',
    spicchio: 'spicchi', foglia: 'foglie', fetta: 'fette', costa: 'coste', rametto: 'rametti', bustina: 'bustine', scatola: 'scatole' };
const A_MEZZI = ['cucchiaio', 'cucchiaino', 'bicchiere', 'tazza'];
const A_PESO = ['g', 'ml', 'kg', 'l'];
const QUANTITA = /^(\d+(?:,\d+)?)(?: (.+))?$/;

// Quanto si puo' dividere: i pesi a cifre tonde, le misure e i "(divisibile)" a mezzi, il resto a pezzi interi
function passo(valore, unita, divisibile) {
    if (unita === 'kg' || unita === 'l') return 0.1;
    if (unita === 'g' || unita === 'ml') return valore < 10 ? 1 : valore < 100 ? 5 : 10;
    return divisibile || A_MEZZI.includes(unita) ? 0.5 : 1;
}

// "200 g" per un fattore; cio' che non comincia con un numero ("a piacere") resta com'e'
function quantita(testo, fattore) {
    const divisibile = testo.endsWith(' (divisibile)');
    const trovata = QUANTITA.exec(testo.replace(' (divisibile)', ''));
    if (!trovata) return testo;
    const [, numero, seguito = ''] = trovata;
    const [parola, ...altre] = seguito.split(' ');
    const unita = Object.keys(PLURALI).find(u => u === parola || PLURALI[u] === parola) ?? parola;
    let valore = Number(numero.replace(',', '.'));
    if (fattore !== 1) {
        valore *= fattore;
        const p = passo(valore, unita, divisibile);
        valore = Math.max(p, Math.round(valore / p) * p);
    }
    const cifre = valore % 1 === 0.5 && !A_PESO.includes(unita)
        ? (Math.floor(valore) || '') + '½' : String(Number(valore.toFixed(2))).replace('.', ',');
    return [cifre, valore > 1 ? PLURALI[unita] ?? unita : unita, ...altre].filter(Boolean).join(' ');
}

// Le righe "- Nome: quantita'" della sezione Ingredienti, come coppie
const ingredienti = (righe, fattore) => righe.map(riga => {
    const [nome, valore = ''] = riga.replace(/^- /, '').split(/: (.+)/);
    return [nome, quantita(valore, fattore)];
});

// ---- Disegno ----

function disegnaIngredienti(righe, fattore) {
    const elenco = crea('dl');
    elenco.className = 'numeri';
    for (const [nome, valore] of ingredienti(righe, fattore)) {
        const voce = crea('div');
        voce.append(crea('dt', nome), crea('dd', valore));
        elenco.append(voce);
    }
    return elenco;
}

// Le parti fra "**" vanno in grassetto
function creaRiga(tag, testo) {
    const elemento = crea(tag);
    elemento.append(...testo.split('**').map((parte, i) => i % 2 ? crea('b', parte) : parte));
    return elemento;
}

// "- " e' una voce, "1. " un passo, il resto un paragrafo
function disegnaRighe(righe) {
    const pezzi = [];
    for (const riga of righe) {
        const [, segno, contenuto] = /^(-|\d+\.) (.+)$/.exec(riga) || [null, '', riga];
        const tag = segno === '-' ? 'ul' : segno ? 'ol' : 'p';
        if (tag === 'p') { pezzi.push(creaRiga('p', contenuto)); continue; }
        if (pezzi.at(-1)?.localName !== tag) {
            pezzi.push(crea(tag));
            if (tag === 'ol') pezzi.at(-1).className = 'passi';
        }
        pezzi.at(-1).append(creaRiga('li', contenuto));
    }
    return pezzi;
}

function disegnaRicetta(ricetta, fattore) {
    const corpo = crea('div');
    corpo.className = 'ricetta';
    corpo.append(...ricetta.sezioni.map(({ titolo, righe }) => {
        const sezione = crea('section');
        sezione.append(crea('h2', titolo), ...(titolo === 'Ingredienti' ? [disegnaIngredienti(righe, fattore)] : disegnaRighe(righe)));
        return sezione;
    }));
    return corpo;
}

function disegnaLista(piatti) {
    const elenco = crea('ul');
    elenco.className = 'piatti';
    for (const { titolo, file } of piatti) {
        const voce = crea('li');
        voce.append(FILE_RICETTE.includes(file) ? Object.assign(crea('a', titolo), { href: indirizzo('ricetta', file) }) : titolo);
        elenco.append(voce);
    }
    return elenco;
}

// ---- Pagina di una ricetta: schermo acceso, persone, link, testo ----

const MASSIMO_PERSONE = 20;

// Ai fornelli lo schermo non deve spegnersi. Il browser lo lascia andare quando la pagina non si vede piu', quindi al
// ritorno si chiede di nuovo; se rifiuta (batteria scarica) lo schermo si spegne come sempre
function tieniAcceso() {
    if (document.visibilityState === 'visible') navigator.wakeLock?.request('screen').catch(() => undefined);
}

// Per chat e messaggi: ingredienti e passi, senza titoletti ne' note, che si leggono dal link in fondo. I segni del
// grassetto si tolgono, perche' molte app mostrerebbero gli asterischi
function comeTesto(ricetta, persone, link) {
    const fattore = persone ? persone / ricetta.persone : 1;
    const blocchi = ricetta.sezioni.filter(s => s.titolo !== 'Note').map(({ titolo, righe }) => titolo === 'Ingredienti'
        ? ingredienti(righe, fattore).map(([nome, valore]) => valore ? `- ${nome}: ${valore}` : `- ${nome}`) : righe);
    const testa = [PAGINA.titolo + (persone ? `, ${perPersone(persone).toLowerCase()}` : ''), ...ricetta.apertura];
    return [testa, ...blocchi, [link]].map(b => b.join('\n')).join('\n\n').replaceAll('**', '');
}

function mostraRicetta(ricetta, contenuto) {
    const base = ricetta.persone;
    const chieste = Number(new URLSearchParams(location.search).get('persone'));
    let persone = base && Number.isInteger(chieste) && chieste >= 1 && chieste <= MASSIMO_PERSONE ? chieste : base;
    const link = () => new URL(indirizzo('ricetta', NOME) + (persone === base ? '' : `&persone=${persone}`), location.href).href;

    contenuto.innerHTML = `<div class="strumenti">
        <div class="porzioni" role="group" aria-label="Numero di persone"${base ? '' : ' hidden'}>
            <button type="button" class="btn icona" aria-label="Una persona in meno"><svg viewBox="0 0 16 16"><path d="M3 8h10"/></svg></button>
            <output></output>
            <button type="button" class="btn icona" aria-label="Una persona in più"><svg viewBox="0 0 16 16"><path d="M3 8h10M8 3v10"/></svg></button>
        </div>
        <div class="esporta">
            <button type="button" class="btn" id="manda-link"></button>
            <button type="button" class="btn" id="copia-testo">Copia testo</button>
        </div>
    </div><p class="tenue" id="avvertenza"></p>`;
    contenuto.append(...disegnaRighe(ricetta.apertura), crea('div'));

    const [meno, piu] = contenuto.querySelectorAll('.porzioni .btn');
    function aggiorna() {
        contenuto.querySelector('output').textContent = perPersone(persone);
        meno.disabled = persone === 1;
        piu.disabled = persone === MASSIMO_PERSONE;
        const avvertenza = document.getElementById('avvertenza');
        avvertenza.hidden = persone === base;
        avvertenza.textContent = `Dosi calcolate dalla ricetta ${perPersone(base).toLowerCase()} e arrotondate. I tempi restano uguali, la pentola deve bastare.`;
        contenuto.lastElementChild.replaceWith(disegnaRicetta(ricetta, base ? persone / base : 1));
    }
    const cambia = di => {
        persone += di;
        history.replaceState(null, '', link());
        aggiorna();
    };
    meno.addEventListener('click', () => cambia(-1));
    piu.addEventListener('click', () => cambia(1));

    // Sul telefono il link apre il menu di condivisione del sistema, sul computer si copia
    const manda = document.getElementById('manda-link');
    const colDito = navigator.share && matchMedia('(pointer: coarse)').matches;
    manda.textContent = colDito ? 'Condividi' : 'Copia link';
    manda.addEventListener('click', () => colDito
        ? navigator.share({ title: PAGINA.titolo, url: link() }).catch(() => undefined) : copia(link(), 'Link copiato'));
    document.getElementById('copia-testo').addEventListener('click', () => copia(comeTesto(ricetta, persone, link()), 'Ricetta copiata'));
    aggiorna();
}

async function mostra() {
    const contenuto = document.getElementById('contenuto');
    const titolo = PAGINA ? PAGINA.titolo : 'Pagina non trovata';
    document.querySelector('h1').textContent = titolo;
    document.title = titolo + ' · Cucina';
    if (!PAGINA) {
        contenuto.append(crea('p', 'L\'indirizzo non corrisponde a nessuna ricetta o lista. L\'elenco completo è nella Home.'));
    } else if (TIPO === 'lista') {
        contenuto.append(disegnaLista(PAGINA.voci));
    } else {
        let testo;
        try {
            const risposta = await fetch(`ricette/${PAGINA.file}.txt`);
            if (!risposta.ok) throw new Error(risposta.status);
            testo = await risposta.text();
        } catch (e) {
            contenuto.append(crea('p', 'La ricetta non si è caricata. Controlla la connessione e ricarica la pagina.'));
            return;
        }
        mostraRicetta(leggiRicetta(testo), contenuto);
        tieniAcceso();
        document.addEventListener('visibilitychange', tieniAcceso);
    }
}

mostra();
