// Legge i testi di dati.js, per le pagine e per sw.js

// "Brodo di pollo" diventa "brodo-di-pollo": il nome del file e quello nell'indirizzo
const nomeFile = titolo => titolo.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '')
    .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

// "## " apre un gruppo, ogni altra riga e' una voce, anche se manca il trattino
function leggiElenco(testo) {
    const gruppi = [];
    for (const riga of testo.split('\n').map(r => r.trim()).filter(Boolean)) {
        const titolo = riga.replace(/^(##|-)\s*/, '');
        if (riga.startsWith('##')) gruppi.push({ titolo, file: nomeFile(titolo), voci: [] });
        else gruppi.at(-1).voci.push({ titolo, file: nomeFile(titolo) });
    }
    return gruppi;
}

const SEZIONI = leggiElenco(RICETTE);
const FILE_RICETTE = SEZIONI.flatMap(s => s.voci.map(v => v.file));
