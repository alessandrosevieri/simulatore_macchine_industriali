// LEZIONI: come il percorso guidato parla con le macchine. Per ogni comando: istruzione, controllo, motivo, elemento che lampeggia.
import { COND, valore } from './lezioni-prove.js';
const low = t => t[0].toLowerCase() + t.slice(1);
export function comandi(c) {
  const $ = c.el, sim = () => c.sim();
  const CMD = {
    pronti: { t: () => 'Prima di avviare una macchina ci si prepara. Nel riquadro <b>«Prima di avviare»</b> scegli solo le azioni giuste, poi premi <b>Controlla</b>.', poi: () => 'Controlli prima di avviare', ok: () => c.prontezza(), fatto: () => 'Controlli prima di avviare: fatti.', hai: () => 'hai fatto i controlli prima di avviare', perche: () => 'Occhiali, maniche strette e pezzo bloccato evitano gli infortuni più comuni. Si fa ogni volta.', fa: () => c.faiProntezza() },
    loto: { t: x => x ? 'Blocca la macchina: nel riquadro <b>«Prima di mettere le mani dentro»</b> premi i passaggi <b>nell\'ordine giusto</b>.' : 'Lascia la macchina <b>in servizio</b>, senza lucchetto.', poi: x => x ? 'Blocca la macchina con lucchetto e cartello' : 'Togli il blocco', ok: x => c.bloccata() === !!x, fatto: x => x ? 'Macchina bloccata con lucchetto e cartello.' : 'Macchina in servizio, senza lucchetto.', hai: x => x ? 'hai bloccato la macchina con lucchetto e cartello' : 'hai lasciato la macchina ferma ma senza blocco', perche: x => x ? 'Così nessuno può riavviarla mentre qualcuno ci lavora.' : 'Serve a vedere che cosa può succedere a una macchina solo ferma.', fa: x => x ? c.blocca() : c.libera() },
    sp: { t: x => `${c.nomeVel()}: scegli <b>${c.vel(x)}</b> dal menu.${c.velFerma() && sim().run ? ' Prima premi <b>Arresto</b>: qui la velocità si cambia solo a macchina ferma.' : ''}`, poi: (x, m) => `${c.nomeVel(m)}: ${low(c.vel(x, m))}`, ok: x => +sim().speed === x, fatto: (x, m) => `${c.nomeVel(m)}: ${low(c.vel(x, m))}.`, hai: (x, m) => `hai scelto «${c.vel(x, m)}»`, perche: () => c.velFerma() ? 'Si cambia a macchina ferma, altrimenti si rovinano cinghie e ingranaggi e si rischiano le mani.' : 'È la regolazione di cui guardiamo l\'effetto.', fa: x => c.mettiVel(x) },
    run: { t: x => x ? sim().run ? 'Aspetta: la macchina sta prendendo velocità. Non devi premere niente.' : 'Premi <b>Marcia</b>, il pulsante verde. Basta un clic.' : sim().run ? 'Premi <b>Arresto</b>, il pulsante rosso.' : 'Aspetta che si fermi del tutto. Non devi premere niente.', poi: x => x ? 'Avvia la macchina' : 'Ferma la macchina', ok: x => x ? sim().run && c.aRegime() : !sim().run && c.fermo(), fatto: x => x ? 'Macchina in moto, a regime.' : 'Macchina ferma.', hai: x => x ? 'hai avviato la macchina e aspettato che fosse a regime' : 'hai aspettato che fosse ferma', perche: x => x ? 'I valori si leggono solo quando la velocità è stabile.' : 'La prova comincia da ferma.', fa: x => x ? c.marcia() : c.arresto() }
  };
  const sicura = () => !$('t-safe').hidden;
  return {
    nome: 'Officina macchine', pre: 'macchine-lezione-', cosa: 'la macchina', AUTO: ['m', 'f'], CMD, ordine: ['loto', 'sp', 'pronti', 'run'], minimi: ['run'],
    eCond: (L, k) => !!COND[k], salta: () => false, serveProntezza: s => !!s.run, vista() {}, titolo: t => c.titolo(t), mano: c.mano, applicaCond() {}, campiona() {}, dopo() {},
    // i riquadri di sicurezza stanno in un'altra scheda: se è chiusa lampeggia la linguetta, se è aperta il riquadro
    elemento: (k, x) => k === 'pronti' || k === 'loto' ? sicura() ? $(k === 'loto' ? 'loto' : 'ready') : document.querySelector('.tabs [data-t=safe]') : k === 'sp' ? $(c.velFerma() && sim().run ? 'halt' : 'speed') : x ? $(sim().run ? 'dials' : 'go') : $('halt'),
    portami(k) { if (k === 'pronti' || k === 'loto') c.apriTab('safe'); },
    racconta(s, p) { const T = []; if (s.sp !== undefined && (!p || p.sp !== s.sp || p.m !== s.m)) T.push(`${low(c.nomeVel(s.m))}: ${low(c.vel(s.sp, s.m))}`); if (s.run && (!p || !p.run)) T.push('macchina in marcia'); if (s.loto !== undefined && (!p || p.loto !== s.loto)) T.push(s.loto ? 'bloccata con lucchetto e cartello' : 'senza lucchetto'); return T; },
    vivo: () => [`${low(c.nomeVel())}: ${low(c.vel(+sim().speed))}`], valore: (q, k) => String(valore(q, sim(), k.a, k.p.m))
  };
}
