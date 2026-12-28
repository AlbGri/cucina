# cucina

Le ricette che mi hanno consigliato, scritte passo per passo per chi cucina poco. Le consulto dal telefono, anche senza rete. Le dosi si ricalcolano per il numero di persone, e ogni ricetta si manda come link o come testo.

Il sito: https://cucina.albgri.com

## Cosa c'è

- `ricette/`: un file di testo per ricetta, con ingredienti, preparazione e note
- `assets/dati.js`: l'elenco delle ricette per sezione e le liste di piatti, dove ogni piatto porta alla sua ricetta quando c'è
- `ricetta.html` e `lista.html`: i modelli che mostrano i testi. `assets/contenuto.js` legge la ricetta e calcola le dosi
- `sw.js` e `manifest.webmanifest`: la copia per usarlo senza rete e l'installazione sulla schermata Home

Il sito non ha una fase di costruzione e non chiede nulla a servizi esterni.

Anteprima locale: `python -m http.server 8777` nella cartella del repository, poi http://127.0.0.1:8777/.

## Come è scritta una ricetta

```
Per 3 persone.

## Ingredienti
- Carote: 3
- Cipolla: 1 (divisibile)
- Farina: 200 g
- Sale: quanto basta

## Preparazione
1. Sbuccia le carote.
2. Cuoci **a fuoco basso per 20 minuti**.
```

Le quantità che cominciano con un numero si ricalcolano. I pezzi restano interi, quelli segnati `(divisibile)` e le misure come i cucchiai arrivano al mezzo, i pesi si arrotondano. Il resto non cambia. Senza la riga "Per 3 persone" la ricetta ha una dose sola, come serve per i dolci che dipendono dallo stampo.

Nei passi, le parti fra doppi asterischi vanno in grassetto.

## Licenza

- Il codice (i file HTML, CSS e JavaScript) è sotto [AGPL-3.0](LICENSE)
- Le ricette, i testi delle pagine e questo README sono sotto [CC BY-SA 4.0](LICENSE-docs): puoi riusarli e modificarli citando la fonte e mantenendo la stessa licenza
- `assets/caratteri/` ha la sua licenza, nei file accanto (Alegreya e Atkinson Hyperlegible Next, SIL Open Font License)
