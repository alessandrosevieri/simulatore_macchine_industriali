# Officina macchine utensili

Simulatore didattico 3D di manutenzione industriale. Si legge la segnalazione dell'operatore, si prova la macchina, la si blocca con lucchetto e cartello, si smonta, si misura e si decide che cosa riparare. Funziona nel browser, su qualsiasi sistema operativo.

Macchine disponibili: trapano a colonna (10 guasti), tornio parallelo con testa a ingranaggi (12), fresatrice verticale a mensola (11), rettificatrice per piani con tavola idraulica (11), impianto pneumatico con compressore e schema a simboli (12), pressa oleodinamica con centralina e schema a simboli (13).

## Comandi

W leva del trapano, S freno a pedale del tornio, A marcia o arresto. Trascina per girare intorno alla macchina, rotellina per avvicinarti.

## Prove

Gli studenti aprono la prova con un link. Punteggio su 100: diagnosi 40, metodo 20, sicurezza 20, decisione sulla macchina 10, tempo 10. Il voto è indicativo. Non vengono raccolti dati degli studenti: i progressi restano nel browser.

## Lezioni

In Modalità si sceglie "Lezioni": 79 esperienze guidate in 8 argomenti e tre livelli, su sicurezza, le sei macchine e i confronti tra macchine. Aggiungendo `?lezione=12` all'indirizzo si apre subito quella lezione, sempre nella vista studente.

Ogni lezione segue cinque fasi sempre visibili: Capisci, Prepara, Osserva, Cambia, Concludi. Comincia con una spiegazione (che cosa si ha davanti, che cosa si vuole capire, che cosa fare, a che cosa serve) e finisce con che cosa è successo, che cosa si è fatto e perché, i pericoli reali e l'errore da evitare. In ogni momento lampeggia un solo comando; "Fallo per me" lo esegue. Le misure vengono preparate passo per passo e raccontate, senza tasti da tenere premuti. Le prove si possono fermare e rifare e, nelle lezioni con una prova o una lettura, alla fine c'è la prova libera.

La scheda dello studente si compila da sola: previsioni, prove, valori, prove rifatte, aiuti, risposte e diario delle scelte. Resta nel browser finché la scheda è aperta; si stampa, si copia o si salva come file. I file salvati si possono confrontare tra loro senza inviarli da nessuna parte.

File: `js/lezioni.js` testi e prove; `js/lezioni-guida.js` spiegazioni, pericoli ed errori da evitare (una riga per lezione); `js/lezioni-prove.js` grandezze e prove automatiche; `js/lezioni-comandi.js` collegamento con il simulatore; `js/lezioni-ui.js` e `js/lezioni-scheda.js` percorso e scheda, identici nei due simulatori: una modifica va copiata nell'altro.

## Consegna dei risultati

Quando una prova aperta con un link finisce, sotto il punteggio compare "Consegna al docente". Il programma è il modulo comune `https://alessandrosevieri.github.io/consegna.js`, importato da quell'indirizzo: non va copiato qui.

- `js/verifica.js` (identico nei due simulatori) lo carica, completa i link delle prove e, se il modulo non arriva, lascia il punteggio e un pulsante per riprovare. Lezioni, allenamento non lo usano.
- Il parametro `consegna` dell'indirizzo non va tolto. Se manca, il pannello chiede l'email del docente.
- Ricaricando la pagina si ritrovano lo stesso caso, lo stesso orario di inizio e, a prova finita, la scheda già fatta. Aprendo di nuovo il link in un'altra scheda si può ricominciare: il risultato dice quante volte la prova è stata aperta e se era già stata conclusa su quel dispositivo.
- Le segnalazioni non contengono mai l'email del docente o il parametro `consegna`.

## Segnalazioni

Il pulsante "Segnala un problema" è sempre visibile, anche durante una prova: non toglie punti e non interrompe il lavoro. Ogni segnalazione parte da sola verso il foglio Google di chi cura il simulatore, scheda Lezioni oppure Verifiche.

- "Segnalazione arrivata" compare solo quando il foglio ha confermato. Senza rete la segnalazione resta sul dispositivo e riparte dopo.
- Insieme al testo partono: codice del caso, punto del programma, parametri, valori, ultime scelte, versione e misura dello schermo. Si leggono prima dell'invio in "Che cosa parte insieme al testo". Nessun nome e nessun dato personale.
- Nelle prove il guasto non viene mai scritto: il codice del caso contiene una sigla che non lo rivela.
- L'indirizzo del foglio è in `js/foglio.js` e serve solo ad aggiungere righe: da fuori il foglio non si può leggere. Su `localhost` si usa un indirizzo finto. A ogni pubblicazione va cambiata la `VERSIONE` nello stesso file.
- `js/segnalazioni.js` è identico nei due simulatori: una modifica va copiata nell'altro.

## Attenzione

È una simulazione: non sostituisce la formazione, la procedura della scuola e il manuale del costruttore. Valori di riferimento, tempi e prezzi sono indicativi e vanno controllati sulla macchina reale. I lavori elettrici spettano solo a personale qualificato.

## File

- `js/drill.js`, `js/lathe.js`, `js/mill.js`, `js/grinder.js`, `js/pneu.js`, `js/hydr.js`: guasti, misure, valori e comportamento delle macchine
- `js/drill3d.js`, `js/lathe3d.js`, `js/mill3d.js`, `js/grinder3d.js`, `js/pneu3d.js`, `js/hydr3d.js`: modelli 3D
- `js/pneuschema.js`, `js/hydrschema.js`: schemi animati
- `js/safety.js`: blocco della macchina e decisioni
- `js/kit3d.js`, `js/materials.js`, `js/scene3d.js`: ingranaggi, cinghie, trucioli, materiali e officina
- `js/sound.js`, `js/sound-worklet.js`: suoni sintetizzati
- `js/app.js`: interfaccia e punteggio
- `js/vendor/`: Three.js r170, licenza MIT

Tutto è generato da codice: nessuna immagine, marchio o modello reale.
