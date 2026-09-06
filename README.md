# Calcolo Svapo

Calcolatore per preparare liquido da svapo partendo sempre dalla quantità finale che vuoi ottenere.
Tutti i valori sono selezionabili da menu o scrivibili a mano, e si aggiornano fra loro in proporzione.

## Cosa calcola

- Quanto PG e quanto VG aggiungere per arrivare al rapporto scelto (50/50, 60/40, 80/20 o a mano).
- Quanti ml di aroma, indicabili in ml o in percentuale sul totale.
- Quanti booster di nicotina servono per i mg/ml voluti, oppure che mg/ml ottieni con i booster che hai.
- Peso in grammi di ogni componente (PG 1,036 g/ml — VG 1,261 g/ml) e, a richiesta, il conteggio in gocce (20 gocce = 1 ml).

Tiene conto della base dell'aroma e della base del booster: se portano già PG o VG, il calcolo li scala dal totale.
Se il rapporto scelto non è raggiungibile con quegli ingredienti, l'app dice fra quali valori puoi restare.

## Funzioni

- **Arrotonda** — porta volume e aroma a valori tondi, i booster a mezzo booster e il PG a mezzo ml, lasciando che sia il VG ad assorbire il resto, così il totale resta esatto. Ti mostra il rapporto reale che ne esce.
- **Gocce** — affianca il conteggio in gocce a ogni componente.
- **Copia riepilogo** — mette negli appunti la ricetta pronta da incollare.
- **Ricette salvate** — restano nella memoria del browser, anche chiudendo l'app.
- **Tema chiaro e scuro**.

## File

```
index.html    pagina e scena grafica (box SBS, atomizzatore MTL, boccetta da 60 ml)
style.css     stile e temi
script.js     calcoli, ricette, preferenze
```

Nessuna libreria esterna, nessun dato inviato fuori dal telefono.

## Pubblicare su GitHub Pages

1. Crea un repository nuovo, ad esempio `calcolo-svapo`.
2. Carica i quattro file nella cartella principale.
3. Settings → Pages → Source: `Deploy from a branch`, Branch: `main`, cartella `/ (root)`.
4. Dopo un minuto l'app è su `https://TUONOME.github.io/calcolo-svapo/`.

Da telefono puoi aggiungerla alla schermata home dal menu del browser.

## Avvertenza

La nicotina è tossica: usa guanti e occhiali, tieni tutto lontano da bambini e animali.
I calcoli sono volumetrici, controlla sempre quello che versi.
