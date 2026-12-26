// Dove arrivano le segnalazioni di QUESTO simulatore. Ogni simulatore ha il suo foglio e il suo indirizzo.
// L'indirizzo serve solo ad aggiungere righe: da qui il foglio non si può leggere. Sul computer di chi sviluppa si usa un indirizzo finto.
const PROVA = ['localhost', '127.0.0.1'].includes(location.hostname);
export const APP = 'Officina macchine utensili';       // deve essere uguale al nome scritto nel programma del foglio
export const VERSIONE = '2026-12-26 b';                 // da cambiare a ogni pubblicazione
export const MEMORIA = 'officina_da_mandare';
export const FOGLIO = PROVA ? '/foglio-prova' : 'https://script.google.com/macros/s/AKfycbx8yplFGJg9mI7Z0HTR2HzzrT5XhQhgZ-oahOCT15h-wvKrPHuwaJAwLZdrpHfcIF8_/exec';
// Prima parte del codice del caso: argomento della lezione, oppure macchina della simulazione.
export const LEZ = ['SICUREZZA', 'TRAPANO', 'TORNIO', 'FRESATRICE', 'RETTIFICA', 'PNEUMATICA', 'PRESSA', 'CONFRONTI'];
export const SIM = { drill: 'TRAPANO', lathe: 'TORNIO', mill: 'FRESATRICE', grinder: 'RETTIFICA', pneu: 'PNEUMATICA', hydr: 'PRESSA' };
