# 🍸🎓 Avanti un Altro Drink!

Gioco da festa di laurea ispirato al gioco finale dei quiz TV: domande a raffica con due risposte, una vera e una falsa.
**La concorrente deve dire quella FALSA** per andare avanti. Se dice quella vera: si azzera tutto, si riparte dalla domanda 1, il tempo si ferma, compare una sua foto e… **BEVI!**

🌐 **Sito:** https://nicocacc.github.io/avanti-un-altro-drink/ · 📦 **Repository:** https://github.com/nicocacc/avanti-un-altro-drink

Funziona nel browser, senza installare niente. Due schermi:

| Schermo | Chi lo usa | Cosa mostra |
|---|---|---|
| **Conduttore** (`conduttore.html`) | chi legge le domande | domanda, le due risposte (con quale è vera/falsa), tasti giusto/sbagliato, tempo |
| **Concorrente** (`concorrente.html`) | proiettore | tempo, caselle col maltese che avanza, luci, animazioni, foto e BEVI!. **Le domande non compaiono mai** |

La pagina d'ingresso (`index.html`) fa scegliere tra i due.

---

## 1. Come si gioca

- **Spazio**: avvia il tempo (3:00 di base).
- Il conduttore legge la domanda e le due risposte (la pagina suggerisce l'ordine in cui leggerle).
- Bea risponde:
  - dice la **falsa** → premi **→** (freccia destra): casella verde, prossima domanda;
  - dice la **vera** → premi **←** (freccia sinistra): animazione “SBAGLIATA!”, le caselle si spengono, **il tempo si ferma**, compare la foto legata a quella domanda con la scritta **BEVI!**
- Quando ha bevuto premi **Spazio** (o →): il tempo riparte, dalla domanda 1 con una nuova domanda.
- **A metà** (15 su 30, o la metà di qualunque numero scegli) il gioco si ferma da solo: “Facciamo una pausa, siamo a metà… BEVI!”. Poi **Spazio** per ripartire. Di base succede una volta a partita; in ⚙ Impostazioni puoi scegliere “ogni volta” o “mai”.
- Sulle caselle cammina un **maltese bianco col fiocco rosa**: sta sulla domanda a cui è arrivata, con il numero di risposte giuste sul cartellino. Quando sbaglia torna di corsa alla casella 1.
- Vince se arriva a **30 di fila** prima che finisca il tempo. Nell'**ultimo minuto** partono luci laterali, fari rossi e battito; negli ultimi 10 secondi tutto lampeggia.

### Tasti

| Tasto | Cosa fa |
|---|---|
| **→** o **PagGiù** | ha detto la falsa: giusto, avanti |
| **←** o **PagSu** | ha detto la vera: sbagliato, BEVI! |
| **Spazio** / **Invio** | avvia · pausa · riparti dopo il drink |
| **Z** / **Backspace** | annulla l'ultimo tasto (se hai premuto quello sbagliato) |
| **S** | cambia domanda senza contarla (domanda letta male, ecc.) |
| **L** | cambia layout del proiettore: *nuovo* (tempo sopra, caselle sotto) ↔ *classico* (tempo a sinistra, caselle a destra) |
| **M** | musica on/off |
| **N** (o il pulsante) | nuova partita |
| **F** | schermo intero (sulla finestra del proiettore) |

I tasti funzionano su **entrambe** le finestre, quindi non importa quale è “attiva”.
Un **puntatore per presentazioni** (clicker USB, ~15 €) manda proprio PagSu/PagGiù: il conduttore può giocare in piedi col clicker in mano.

---

## 2. Preparare il contenuto

### Domande → `domande.js`
Ci sono 35 domande **[ESEMPIO]** da sostituire. Formato:

```js
/*  1 */ { domanda: "Qual è il cocktail preferito di Bea?", vera: "Spritz", falsa: "Mojito" },
```

- `vera` = la risposta giusta (se la dice, beve). `falsa` = quella che deve dire.
- Ne puoi mettere quante vuoi: ogni partita le **pesca a caso**. Meglio averne almeno 40–50, così dopo un errore non ricapitano subito le stesse.
- In alternativa le incolli da **Conduttore → ⚙ Impostazioni**, una per riga: `Domanda | vera | falsa`. Restano salvate solo in quel browser.

### Foto → cartella `foto/`
Una foto per domanda, chiamata col **numero della domanda**: `1.jpg`, `2.jpg`, `3.png`… (vanno bene jpg, jpeg, png, webp).
Se Bea sbaglia la domanda 12, compare `foto/12.jpg`. Se una foto manca, compare solo BEVI!.
Nel pannello del conduttore c'è un'anteprima della foto della domanda in corso, così controlli che ci sia.

> 🔒 **Privacy**: se il repository GitHub è pubblico, chiunque vede foto e domande (Bea compresa!). Vedi la sezione 5.

### Musica → cartella `musica/`
Metti il tuo file in **`musica/sottofondo.mp3`** (va bene anche `.m4a`, `.ogg`, `.wav` con lo stesso nome).
Parte in loop appena entri nello schermo del Concorrente e continua per tutta la partita. **M** la spegne e riaccende; volume e on/off in ⚙ Impostazioni.
Se il file manca, in basso a sinistra sul proiettore compare un avviso.

### Frasi → `frasi.js`
**Tutte le scritte del proiettore** stanno in **`frasi.js`**, divise per momento:
- quando sbaglia: la scritta veloce, la scritta grande sulla foto (“BEVI DIVA!”, “GIÙ TUTTO!”…), la frase sotto, la didascalia della foto e l'emoji;
- quando risponde bene;
- la pausa di metà;
- vittoria e tempo scaduto (con la riga dei numeri);
- le scritte di servizio (VIA!, TEMPO FERMO, ANNULLATO…) e le etichette del tabellone.

Aggiungi, togli o cambia le frasi tra virgolette: dove ce n'è più di una, il gioco ne pesca una a caso.
Non devi preoccuparti della lunghezza: **le scritte si rimpiccioliscono da sole** per stare sempre dentro lo schermo, su qualsiasi proiettore (le frasi corte però escono più grandi).
Le parole tra graffe come `{n}`, `{giuste}`, `{totale}`, `{bevute}`, `{tempo}` diventano i numeri veri: lasciale scritte così.
Se sbagli la sintassi (es. una virgoletta in meno) il gioco non si blocca: usa le scritte di base.

### Altre impostazioni
Durata, numero di risposte di fila per vincere, da quanti secondi partono le luci di suspense, layout, musica e volume, pausa di metà, effetti sonori. Cambiare durata o numero domande fa ripartire la partita.

### Chiudere e riaprire
Ogni volta che apri la pagina del Conduttore parte una **partita nuova** (tempo pieno, tutto azzerato).
Se avevi chiuso a partita iniziata, compare un riquadro con due pulsanti: **↻ Nuova partita** oppure **▶ Riprendi partita** (riparte in pausa da dove eri rimasto, premi Spazio).

---

## 3. Alla festa: configurazione consigliata (un computer + proiettore)

1. Collega il proiettore come **secondo schermo esteso** (Windows: `Win+P` → *Estendi*; Mac: Impostazioni → Monitor → non duplicare).
2. Apri il sito (o `index.html`) → **Conduttore**.
3. Premi **📺 Apri schermo concorrente**: si apre una finestra. Trascinala sul proiettore, cliccala per entrare (animazione d'ingresso) e premi **F** per lo schermo intero.
4. Torna sulla finestra del conduttore e gioca con le frecce.

Le due finestre devono stare nello **stesso browser** (Chrome/Edge/Firefox). Dopo il primo caricamento funziona anche con internet ballerino (serve solo per i caratteri del titolo).

---

## 4. Variante: conduttore dal telefono (facoltativa)

Serve se vuoi il telefono come telecomando invece della tastiera. Su GitHub Pages non si può (due dispositivi diversi non si parlano senza un server), quindi si usa il piccolo server incluso, **sul computer della festa**:

1. Installa Python 3 da python.org (su Windows spunta *Add to PATH*).
2. Doppio clic su `AVVIA_SU_WINDOWS.bat` (Mac: `AVVIA_SU_MAC.command`). Lascia aperta la finestra nera.
3. Sul computer col proiettore apri `http://localhost:8765/` → Concorrente.
4. Sul telefono (stesso Wi-Fi) apri l'indirizzo che la finestra nera mostra come *Conduttore dal telefono*.

---

## 5. GitHub e sito online (GitHub Pages)

Il repository è **https://github.com/nicocacc/avanti-un-altro-drink** e il sito sarà **https://nicocacc.github.io/avanti-un-altro-drink/**.

### A. Aggiornare i file
Per cambiare domande, frasi, foto o musica:
- **dal sito di GitHub**: apri il file (es. `domande.js` o `frasi.js`) → icona ✏️ → modifica → *Commit changes*. Per foto e mp3: entra nella cartella `foto/` o `musica/` → *Add file → Upload files*.
- oppure ricarica i file come la prima volta.

Il sito si aggiorna da solo in 1–2 minuti (se non vedi le modifiche, ricarica la pagina con Ctrl+F5).

Se un giorno dovessi rifare il repository da zero:
   - **Senza terminale**: nella pagina del repo → *Add file → Upload files* → trascina **il contenuto** di questa cartella (non la cartella stessa) → *Commit changes*.
   - **Con git**:
     ```bash
     cd avanti-un-altro-drink
     git init && git add . && git commit -m "Avanti un Altro Drink! v1"
     git branch -M main
     git remote add origin https://github.com/nicocacc/avanti-un-altro-drink.git
     git push -u origin main
     ```

### B. Accendi il sito
Repository → **Settings → Pages** → *Source: Deploy from a branch* → Branch **main**, cartella **/ (root)** → **Save**.
Dopo 1–2 minuti il sito è su `https://nicocacc.github.io/avanti-un-altro-drink/`.
Ogni volta che carichi modifiche, il sito si aggiorna da solo.

### C. Privacy (importante prima del 19 dicembre)
Con un repo **pubblico** il sito e i file sono visibili a tutti. Opzioni:
- Carica su GitHub solo il gioco con le domande d'esempio, e alla festa **incolla le domande vere** in ⚙ Impostazioni e **carica le foto** con *Scegli cartella foto*: restano solo nel browser del computer della festa.
- Oppure tieni tutto in locale fino alla festa e pubblica dopo.
- GitHub Pages su repo **privato** richiede un piano a pagamento (GitHub Pro).

---

## 6. Checklist prima della festa
- [ ] Domande vere in `domande.js` (o nell'editor), almeno 40.
- [ ] Foto `1.jpg`, `2.jpg`… numerate come le domande.
- [ ] `musica/sottofondo.mp3` al suo posto e provato sul computer della festa.
- [ ] Frasi personalizzate in `frasi.js`.
- [ ] Prova volume e proiettore, e il clicker se lo usi.
- [ ] Una partita di prova completa: errore → foto → BEVI! → ripartenza; pausa di metà; ultimo minuto; vittoria.
- [ ] Dopo la prova: **↻ Nuova partita**.

---

## File

```
index.html          ingresso: scelta Conduttore / Concorrente
conduttore.html     regia (logica della partita)
concorrente.html    schermo da proiettare
domande.js          le domande
frasi.js            le scritte che cambiano (giusta, BEVI DIVA!, metà, vittoria…)
foto/               1.jpg, 2.jpg… (vedi foto/LEGGIMI.txt)
musica/             sottofondo.mp3 (musica in loop)
css/comune.css      colori e stile condivisi
js/comune.js        collegamento tra schermi, suoni, foto, impostazioni
server.py           server locale facoltativo (telefono come telecomando)
AVVIA_SU_WINDOWS.bat / AVVIA_SU_MAC.command   avviano server.py
```

Colori e testi si cambiano in `css/comune.css` (variabili in cima) e direttamente nei file HTML.

---

# ✈️ Bonus: Passport · Quiz Edition (quiz regalo)

Un secondo gioco, separato, nella cartella `quiz-regalo/`: Bea risponde alle domande per ricevere il regalo.
Ogni risposta giusta è un **punto corretto** (timbro "Approvato"), ogni sbagliata un **punto errore** (timbro "Respinto").
Dopo ogni risposta il mappamondo gira fino al posto della domanda. Alla fine compare la carta d'imbarco con i punti e il regalo.
Colori e font sono quelli del biglietto passaporto.

- Si apre da `https://nicocacc.github.io/avanti-un-altro-drink/quiz-regalo/` (o `quiz-regalo/index.html` in locale).
- Si gioca col dito sul telefono, col mouse o con la tastiera (1 2 3 per rispondere, Invio per andare avanti).
- 10 domande a caso per partita: 3 Latinoamérica, 2 Puglia, 2 Modena, 3 Serie TV. L'ingranaggio in alto a destra cambia il numero (5, 10, 15, 20 o tutte) e le categorie.
- Domande, risposte giuste, spiegazioni, posti sul mappamondo e testo del regalo sono in `quiz-regalo/domande.js`.
- Funziona senza internet: font e mappa sono inclusi nella cartella.
