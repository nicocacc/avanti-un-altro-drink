/* ============================================================
   FRASI di Avanti un Altro Drink!  (tutte le scritte del proiettore)
   ============================================================
   Come si modifica:
   - ogni frase sta tra virgolette "..." e finisce con una virgola
   - dove ce ne sono più di una, il gioco ne pesca una A CASO ogni volta
   - puoi aggiungerne o toglierne quante vuoi (lasciane almeno una)
   - non serve stare attenti alla lunghezza: il gioco rimpicciolisce
     da solo le scritte per farle stare nello schermo
     (però corte = più grandi e più d'effetto)
   - le parole tra graffe, tipo {n} o {giuste}, vengono sostituite
     dal numero giusto: lasciale scritte così
   - se sbagli qualcosa (es. manca una virgoletta) il gioco non si rompe:
     usa le scritte di base. Controlla aprendo lo schermo concorrente.
   ============================================================ */
window.FRASI = {

  /* ---------- QUANDO SBAGLIA (dice la risposta vera) ---------- */

  // 1) scritta veloce appena sbaglia, sopra il tabellone
  sbagliata: [
    "SBAGLIATA! SI RIPARTE DA 1",
    "NOOO! DA CAPO!",
    "ERRORE FATALE!",
    "BOCCIATA!",
    "TUTTO DA RIFARE!",
  ],

  // 2) scritta GRANDE nella schermata con la foto
  bevi: [
    "BEVI DIVA!",
    "BEVI!",
    "GIÙ TUTTO!",
    "CIN CIN!",
    "SORSO, DOTTORESSA!",
    "SALUTE!",
    "BEVI, REGINA!",
  ],

  // 3) frase piccola sotto la scritta grande
  beviSotto: [
    "Il tempo è fermo · si riparte dalla domanda 1",
    "Il tempo ti aspetta · poi di nuovo dalla 1",
    "Con calma, il tempo è fermo",
  ],

  // 4) scritta sotto la foto ({n} = numero della domanda sbagliata). Metti "" per non scrivere niente
  didascaliaFoto: [
    "Domanda {n}",
  ],

  // 5) emoji sopra la scritta grande
  beviEmoji: [
    "🍹", "🥂", "🍸", "🍾",
  ],


  /* ---------- QUANDO RISPONDE BENE (dice la risposta falsa) ---------- */

  giusta: [
    "GIUSTA!",
    "BRAVA DOTTORESSA!",
    "VAI COSÌ!",
    "110 E LODE!",
    "IMPECCABILE!",
    "CHE CERVELLO!",
    "AVANTI UN'ALTRA!",
    "SEI UNA BOMBA!",
  ],


  /* ---------- PAUSA A METÀ ---------- */

  // scritta grande
  meta: [
    "FACCIAMO UNA PAUSA!",
    "SIAMO A METÀ!",
    "PAUSA DRINK!",
  ],
  // frase piccola sotto
  metaSotto: [
    "Siamo a metà… brindisi di metà strada: BEVI! 🥂",
    "Metà fatta, metà da bere! 🍹",
    "Mezza laurea in tasca: un sorso per festeggiare! 🥂",
  ],
  // etichetta in alto ({giuste} e {totale} = numeri)
  metaContatore: [
    "{giuste} di {totale}",
  ],


  /* ---------- FINE PARTITA ---------- */

  vittoria: [
    "HAI VINTO!",
    "DOTTORESSA!",
    "LEGGENDA!",
  ],
  vittoriaSotto: [
    "Tutte di fila! Si brinda alla dottoressa! 🥂",
    "Imbattibile. Adesso bevono tutti gli altri! 🍾",
  ],
  // riga piccola con i numeri ({totale} {tempo} {bevute})
  vittoriaNumeri: [
    "{totale} risposte di fila · {tempo} ancora sul tempo",
  ],

  tempoScaduto: [
    "TEMPO SCADUTO!",
    "DRIIIN! FINITO!",
  ],
  tempoScadutoSotto: [
    "Ultimo giro: bevi! 🍹",
    "Quasi! Consolati con un drink 🍹",
  ],
  // riga piccola con i numeri ({giuste} {totale} {bevute})
  tempoScadutoNumeri: [
    "Si è fermata a {giuste} su {totale} · bevute: {bevute}",
  ],


  /* ---------- SCRITTE VELOCI DI SERVIZIO ---------- */

  via: ["VIA!"],                       // quando parte o riparte il tempo
  tempoFermo: ["TEMPO FERMO"],         // pausa manuale (Spazio)
  nuovaPartita: ["NUOVA PARTITA"],
  partitaRipresa: ["PARTITA RIPRESA"],
  annullato: ["ANNULLATO"],            // tasto Z
  cambioDomanda: ["CAMBIO DOMANDA"],   // tasto S


  /* ---------- ETICHETTE DEL TABELLONE ---------- */

  etichettaTempo: ["La sfida finale · tempo rimanente"],
  etichettaDomanda: ["Domanda"],
  etichettaDiFila: ["Risposte di fila"],
  etichettaBevute: ["🍹 Bevute"],
  etichettaTentativo: ["Tentativo {n}"],
  statoPronto: ["Pronto a giocare"],
  statoInCorso: ["Tempo in corso"],
  statoFermo: ["Tempo fermo"],
  statoBevi: ["Bevi!"],
  statoMeta: ["Pausa drink"],
  statoVinto: ["Ha vinto!"],
  statoScaduto: ["Tempo scaduto"],
  schermataIngresso: ["Premi un tasto o clicca per entrare"],
};
