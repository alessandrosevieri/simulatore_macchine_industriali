// Blocco della macchina prima della manutenzione: passaggi, ordine e spiegazioni.
export const LOTO = [
  { id: 'tell', name: 'Avvisa chi usa la macchina', no: '', ok: 'Tutti sanno che la macchina si ferma e chi ci lavora.' },
  { id: 'stop', name: 'Arresta la macchina dai comandi', no: 'Prima avvisa chi la sta usando: una fermata improvvisa può sorprendere qualcuno.', ok: 'Tutto è fermo. Ma basta premere il verde per farla ripartire.' },
  { id: 'main', name: 'Porta su 0 l\'interruttore generale', no: 'Prima arresta la macchina dai suoi comandi e aspetta che si fermi.', ok: 'La corrente non arriva più. Però chiunque può riaccenderla.' },
  { id: 'lock', name: 'Metti il tuo lucchetto e tieni la chiave', no: 'Prima porta l\'interruttore generale su 0: il lucchetto serve a tenerlo lì.', ok: 'Nessuno può ridare corrente. La chiave la tieni solo tu.' },
  { id: 'tag', name: 'Appendi il cartello', no: 'Il cartello va sull\'interruttore già chiuso con il lucchetto.', ok: 'Il cartello dice chi sta lavorando e perché.' },
  { id: 'rest', name: 'Scarica le energie rimaste', no: 'Prima isola la macchina: interruttore su 0, lucchetto e cartello.', ok: 'Molle, pesi e parti ancora in movimento sono in posizione sicura.' },
  { id: 'try', name: 'Prova ad avviare: non deve partire', no: 'Questa prova è l\'ultima: serve a dimostrare che tutto il resto funziona.', ok: 'La macchina non parte. Adesso puoi lavorarci.' }
];
export const BEFORE = { tell: [], stop: ['tell'], main: ['stop'], lock: ['main'], tag: ['lock'], rest: ['lock', 'tag'], try: ['lock', 'tag', 'rest'] };
export const URG = ['Può lavorare: programma l\'intervento', 'Può finire il lavoro, poi va riparata', 'Va fermata subito'];
export const URGWHY = ['Il difetto rovina i pezzi o la macchina a lungo andare, ma non crea un pericolo.', 'La macchina lavora male e il danno peggiora in fretta.', 'C\'è un pericolo per le persone o un danno grave in arrivo.'];
