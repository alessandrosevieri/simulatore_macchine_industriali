// VERIFICHE CON IL LINK: collegamento con il modulo comune «consegna» e memoria della prova. File identico nei due simulatori.
// Il modulo si importa sempre dal suo indirizzo: non va copiato qui.
import { MEMORIA } from './foglio.js';
const MODULO = 'https://alessandrosevieri.github.io/consegna.js';
let modulo = null, corsa = null, giro = 0, messo = false;
// alcuni browser ricordano un caricamento fallito: a ogni nuovo tentativo si aggiunge un numero in fondo
export const carica = () => corsa ||= Promise.race([import(giro ? `${MODULO}?giro=${giro}` : MODULO), new Promise((_, no) => setTimeout(() => no(new Error('tempo scaduto')), 12000))]).then(m => modulo = m).catch(e => { corsa = null; giro++; throw e; });

/* ---------- chi crea il link ---------- */
const MANCA = 'Il modulo dei risultati non si è caricato: controlla la rete e ricarica la pagina prima di creare il link.';
/** completa il link e lo passa subito a fatto(link), così il browser permette ancora la copia */
export function conDestinazione(link, fatto) { if (modulo) return fatto(modulo.completa(link)); carica().then(m => fatto(m.completa(link)), () => fatto(link)); }
export function avvisa(el) { const scrivi = () => { el.textContent = modulo.avviso(); }; carica().then(() => { scrivi(); addEventListener('focus', scrivi); addEventListener('storage', scrivi); }, () => { el.textContent = MANCA; }); }

/* ---------- chi fa la prova ---------- */
/** pannello «Consegna al docente», una volta sola: quello che si scrive e si preme lì dentro non muove il simulatore. Se il modulo non arriva il punteggio resta e si può riprovare. */
export async function consegna(el, risultato) {
  if (messo) return; messo = true; for (const e of ['click', 'keydown', 'keyup', 'input', 'change']) el.addEventListener(e, x => x.stopPropagation()); el.innerHTML = '<p role="status">Preparo la consegna al docente…</p>';
  const prova = async () => { try { const m = await carica(); el.innerHTML = ''; m.mostra(el, risultato); el.scrollIntoView({ block: 'nearest' }); } catch { el.innerHTML = '<p role="alert"><b>Il punteggio c\'è, ma la consegna al docente non si è caricata.</b> Controlla la rete e premi Riprova. Non chiudere questa pagina.</p><button type="button" class="main">Riprova</button>'; el.querySelector('button').onclick = e => { e.target.disabled = true; e.target.textContent = 'Riprovo…'; prova(); }; } };
  await prova();
}
/** Memoria di una prova. Nella scheda aperta: caso, orario e risultato, così ricaricando non si ricomincia.
 *  Sul dispositivo: solo quante volte è stata aperta e conclusa. */
export function memoria(codice) {
  const K = `${MEMORIA.split('_')[0]}_prova_${codice}`, leggi = (s, d) => { try { return JSON.parse(s.getItem(K)) || d; } catch { return d; } }, metti = (s, v) => { try { s.setItem(K, JSON.stringify(v)); } catch { /* il browser non conserva niente */ } };
  let qui, conto; try { qui = leggi(sessionStorage, {}); conto = leggi(localStorage, { aperte: 0, concluse: 0 }); } catch { qui = {}; conto = { aperte: 0, concluse: 0 }; }
  const prima = qui.prima ?? conto.concluse; if (!qui.fine) { conto.aperte++; try { metti(localStorage, conto); } catch { /* niente memoria */ } }
  const salva = o => { Object.assign(qui, o); try { metti(sessionStorage, qui); } catch { /* niente memoria */ } }; salva({ prima });
  return { qui, salva, aperture: conto.aperte, concludi(o) { conto.concluse++; try { metti(localStorage, conto); } catch { /* niente memoria */ } salva({ fine: o }); }, righe: prima ? [['Già conclusa prima su questo dispositivo', prima === 1 ? '1 volta' : `${prima} volte`]] : [] };
}
