/* FRASI di Avanti un Altro Drink!
   Modificale liberamente: ogni volta il gioco ne pesca una a caso dalla lista giusta.
   Regole semplici:
   - ogni frase sta tra virgolette "..." e finisce con una virgola
   - puoi aggiungerne o toglierne quante vuoi (almeno una per lista)
   - le frasi corte rendono meglio sul proiettore (massimo ~25 caratteri) */
window.FRASI = {

  // Scritta veloce quando dice la risposta falsa (cioè va avanti)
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

  // Scritta veloce appena sbaglia (prima della schermata BEVI)
  sbagliata: [
    "SBAGLIATA! SI RIPARTE DA 1",
    "NOOO! DA CAPO!",
    "ERRORE FATALE!",
    "BOCCIATA!",
    "TUTTO DA RIFARE!",
    "AHIA… DI NUOVO DA 1",
  ],

  // Scritta GRANDE sulla schermata con la foto quando sbaglia
  bevi: [
    "BEVI DIVA!",
    "BEVI!",
    "GIÙ TUTTO!",
    "CIN CIN!",
    "SORSO, DOTTORESSA!",
    "SALUTE!",
    "BEVI, REGINA!",
  ],

  // Sottotitolo sotto la scritta grande quando sbaglia
  beviSotto: [
    "Il tempo è fermo · si riparte dalla domanda 1",
    "Il tempo aspetta te · poi di nuovo dalla 1",
    "Tranquilla, il tempo è fermo · si ricomincia dalla 1",
  ],

  // Pausa automatica a metà domande: titolo grande e sottotitolo
  meta: [
    "FACCIAMO UNA PAUSA!",
    "SIAMO A METÀ!",
    "PAUSA DRINK!",
  ],
  metaSotto: [
    "Siamo a metà… brindisi di metà strada: BEVI! 🥂",
    "Metà fatta, metà da bere! 🍹",
    "Mezza laurea in tasca: un sorso per festeggiare! 🥂",
  ],

  // Fine partita
  vittoria: [
    "HAI VINTO!",
    "DOTTORESSA!",
    "LEGGENDA!",
  ],
  vittoriaSotto: [
    "Tutte di fila! Si brinda alla dottoressa! 🥂",
    "Imbattibile. Adesso bevono tutti gli altri! 🍾",
  ],
  tempoScaduto: [
    "TEMPO SCADUTO!",
    "DRIIIN! FINITO!",
  ],
  tempoScadutoSotto: [
    "Ultimo giro: bevi! 🍹",
    "Quasi! Consolati con un drink 🍹",
  ],
};
