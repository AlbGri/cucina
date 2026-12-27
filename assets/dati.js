// I contenuti del sito: da qui vengono la home, la mappa, le briciole e i file che sw.js salva per l'uso senza rete.
// Ricetta nuova: il testo in ricette/<file>.txt e una riga nella sua sezione.
const SEZIONI = [
    { nome: 'Primi', ricette: [
        { file: 'brodo-di-pollo', titolo: 'Brodo di pollo', nota: 'Con carote, cipolla e sedano.' },
    ] },
];

// Lista di piatti: { file: 'lista-1', titolo: 'Lista 1', nota: '...', piatti: [...] }, mai con nomi di persone.
// Ogni piatto e' ['Nome del piatto'] oppure, se la ricetta c'e', ['Nome del piatto', 'file-della-ricetta'].
const LISTE = [
    { file: 'lista-1', titolo: 'Lista 1', nota: 'Piatti tra cui scegliere quando chiedono cosa cucinare.', piatti: [
        ['Brodo di pollo', 'brodo-di-pollo'],
    ] },
];
