# Diario

App web personale per pasti e calorie. Funziona anche senza internet dopo la prima apertura.

- I dati inseriti restano sul telefono: in questa cartella c'è solo il codice.
- Valori degli alimenti: CREA, Centro di ricerca Alimenti e Nutrizione, Tabelle di Composizione degli Alimenti ([alimentinutrizione.it](https://www.alimentinutrizione.it)).
- Prodotti confezionati: [Open Food Facts](https://world.openfoodfacts.org) (licenza ODbL). Viene inviato solo il numero del codice a barre.
- Lettura dei codici a barre: `barcode-detector` e `zxing-wasm`, licenze MIT in `lib/`.

A ogni pubblicazione va cambiata `VERSIONE` in `sw.js` e in `app.js`.
