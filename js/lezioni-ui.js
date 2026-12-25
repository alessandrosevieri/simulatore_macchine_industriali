// LEZIONI, parte che si vede: elenco, passi, domande, conclusione, scheda da stampare. Stesso schema del Banco diagnosi officina.
import { LEZIONI, ARGOMENTI } from './lezioni.js';
import { GR, COND, PROVE, valore } from './lezioni-prove.js';
const LIV = ['', 'facile', 'media', 'difficile'], MIN = 15, esc = t => String(t ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])), low = t => t[0].toLowerCase() + t.slice(1);
export const perNumero = n => LEZIONI.find(L => L.n === +n);
const AUTO = ['m', 'f'], eCond = (L, k) => !!COND[k];
export function creaLezioni(c) {
  const $ = c.el, box = $('t-lez'), side = c.side, chiave = n => 'macchine-lezione-' + n; let z = null, liv = 0;
  const leggiS = n => { try { return JSON.parse(sessionStorage.getItem(chiave(n))); } catch { return null; } }, salva = () => { try { sessionStorage.setItem(chiave(z.L.n), JSON.stringify({ k: z.k, runs: z.runs, risposte: z.risposte, vista: z.vista })); } catch { /* memoria non disponibile */ } };
  const stato = (L, k) => ({ ...L.base, ...L.passi[k] }), finita = () => z.k >= z.L.passi.length, S = () => stato(z.L, z.k);
  const auto = s => Object.fromEntries(AUTO.map(k => [k, s[k]])), id = s => JSON.stringify(auto(s)), nomeAuto = s => c.nomeAuto(auto(s));
  // comandi della macchina: come si legge, come si imposta, dove si trova
  const CMD = {
    loto: { q: 'loto', t: x => x ? 'Apri <b>Sicurezza</b> e <b>blocca la macchina</b>, passaggio per passaggio.' : 'Lascia la macchina <b>in servizio</b>, senza lucchetto.', ok: x => c.bloccata() === !!x, fa: x => x ? c.blocca() : c.libera() },
    sp: { q: 'speed', t: x => `${c.nomeVel()}: scegli <b>${c.vel(x)}</b>${c.velFerma() ? ', a macchina ferma' : ''}.`, ok: x => +c.sim().speed === x, fa: x => c.mettiVel(x) },
    run: { q: 'go', t: x => x ? 'Premi <b>Marcia</b> e aspetta che arrivi a regime.' : 'Tieni la macchina <b>ferma</b>.', ok: x => x ? c.sim().run && c.aRegime() : !c.sim().run && c.fermo(), fa: x => x ? c.marcia() : c.arresto() }
  };
  const inOfficina = () => z.auto === id(S());
  /** istruzioni del passo: [{t, ok, dove}] */
  function istr() {
    const s = S(), p = z.k ? stato(z.L, z.k - 1) : null, I = [], qui = inOfficina(); if (!p || id(p) !== id(s)) I.push({ t: `Porta in officina: <b>${nomeAuto(s)}</b>.`, ok: qui, b: 'porta', l: 'Porta dentro' }); else if (!qui) I.push({ t: `Riporta in officina: <b>${nomeAuto(s)}</b>.`, ok: false, b: 'porta', l: 'Porta dentro' });
    for (const k in COND) if (eCond(z.L, k) && s[k] !== undefined) { const v = z.cond[k]; I.push({ t: `Condizione: <b>${COND[k][0]}</b>, scegli <b>${COND[k][1](s[k])}</b>.`, ok: v === s[k], q: 'cond-' + k }); }
    for (const k in CMD) if (s[k] !== undefined) I.push({ t: qui ? CMD[k].t(s[k]) : '', ok: qui && CMD[k].ok(s[k]), q: CMD[k].q, hid: !qui });
    for (const m of z.L.mis || []) I.push({ t: qui ? `Misura: <b>${c.nomeMisura(m)}</b>${c.strumento(m) ? ', con ' + low(c.strumento(m)) : ''}.` : '', ok: qui && !!c.letture()[m], mis: m, hid: !qui }); return I.filter(i => !i.hid);
  }
  const pronto = () => istr().every(i => i.ok);
  const lista = () => { const I = istr(), j0 = I.findIndex(i => !i.ok); return `<ul class="ist">${I.map((i, j) => `<li class="${i.ok ? 'si' : j === j0 ? 'ora' : ''}"><span>${i.ok ? '✓' : '○'}</span><p>${i.t}</p>${i.ok ? '' : `<button data-i="${j}">${i.l || 'Dov\'è?'}</button>`}</li>`).join('')}</ul>${I.some(i => i.b && !i.ok) ? '<p class="empty">Quando la macchina è in officina compaiono qui gli altri passaggi.</p>' : ''}`; };
  const campi = () => { const s = z.L; const ks = [...new Set([s.base, ...s.passi].flatMap(p => Object.keys(p)))].filter(k => eCond(s, k)); return ks.length && !finita() ? `<div class="cond"><b>Condizioni della prova</b>${ks.map(k => { const v = [...new Set([s.base, ...s.passi].map(p => p[k]).filter(x => x !== undefined))].sort((a, b) => a - b); return `<label class="col">${COND[k][0]}<select id="cond-${k}" data-cond="${k}"><option value="">Scegli…</option>${v.map(x => `<option value="${x}"${z.cond[k] === x ? ' selected' : ''}>${COND[k][1](x)}</option>`).join('')}</select></label>`; }).join('')}</div>` : ''; };
  const nome = k => (z.L.leggi || []).includes(k) ? GR[k][0] : c.nomeMisura(k), righe = L => [...(L.leggi || []), ...(L.mis || [])];
  const tab = () => z.runs.length ? `<table class="ris"><thead><tr><th></th>${z.runs.map((_, i) => `<th>Prova ${i + 1}</th>`).join('')}</tr></thead><tbody>${righe(z.L).map(k => `<tr><td>${nome(k)}</td>${z.runs.map(r => `<td>${esc(r[k])}</td>`).join('')}</tr>`).join('')}</tbody></table>` : '';
  const cond = k => { if (z.runs[k]?._c) return esc(z.runs[k]._c); const s = stato(z.L, k), p = k ? stato(z.L, k - 1) : null, T = []; if (!p || id(p) !== id(s)) T.push(nomeAuto(s)); for (const q in COND) if (eCond(z.L, q) && s[q] !== undefined && (!p || p[q] !== s[q])) T.push(`${low(COND[q][0])}: ${COND[q][1](s[q])}`); if (s.sp !== undefined && (!p || p.sp !== s.sp || p.m !== s.m)) T.push(`${low(c.nomeVel(s.m))}: ${low(c.vel(s.sp, s.m))}`); if (s.run && (!p || !p.run)) T.push('macchina in marcia'); if (s.loto !== undefined && (!p || p.loto !== s.loto)) T.push(s.loto ? 'bloccata con lucchetto e cartello' : 'senza lucchetto'); return T.join('; ') || 'come prima'; };
  const area = (i, t, v) => `<label class="col">${t}<textarea id="${i}" rows="3"${z.vista ? ' readonly' : ''}>${esc(v)}</textarea></label>`;
  function elenco() {
    return `<p>Apri una lezione, prepara la macchina, prova e rispondi. Poi cambia una cosa sola e riprova.</p><div class="due"><label>Difficoltà<select id="livLez">${['Tutte', 'Facile', 'Media', 'Difficile'].map((t, i) => `<option value="${i}"${i === liv ? ' selected' : ''}>${t}</option>`).join('')}</select></label><label>Numero<input id="numLez" inputmode="numeric" maxlength="3" autocomplete="off" placeholder="da 1 a ${LEZIONI.length}"></label></div><button data-a="vai" class="main largo">Apri</button>${ARGOMENTI.map((a, i) => { const X = LEZIONI.filter(L => L.arg === i && (!liv || L.liv === liv)); return X.length ? `<details class="arg"${z0 === i ? ' open' : ''}><summary>${a} <span>${X.length}</span></summary>${X.map(L => `<button class="lz" data-lez="${L.n}"><b>${L.n}. ${L.titolo}</b><small>${LIV[L.liv]}, ${L.passi.length} prove${leggiS(L.n)?.k ? ', iniziata' : ''}</small></button>`).join('')}</details>` : ''; }).join('')}`;
  }
  let z0 = -1;
  function blocco() {
    const L = z.L, f = finita(), P = PROVE[L.prova];
    return `<h2>${L.n}. ${L.titolo}</h2><p class="empty">${ARGOMENTI[L.arg]}. Lezione ${LIV[L.liv]}.</p><p>${L.oss}</p>${z.runs.map((_, i) => `<div class="passo fatto"><h3>Prova ${i + 1}</h3><p class="empty">${cond(i)}</p>${area('ris' + i, i ? 'Che cosa è cambiato?' : 'Che cosa vedi?', z.risposte[i])}</div>`).join('')}
    ${f ? '' : `<div class="passo" id="oraLez"><h3>Prova ${z.k + 1} di ${L.passi.length}${z.k ? ': ora cambia' : ''}</h3>${campi()}<div id="ist">${lista()}</div>${z.k ? '<p class="empty">Prima di continuare fermati: che cosa ti aspetti?</p>' : ''}<button class="main largo" data-a="esegui" id="esegui">${P ? 'Esegui la prova' : 'Registra i valori'}</button><button class="largo" data-a="perme">Prepara tutto al posto mio</button></div>`}
    ${z.runs.length > 1 || f ? `<div class="passo"><h3>I risultati insieme</h3>${tab()}</div>` : z.runs.length ? tab() : ''}
    ${f ? `<div class="passo" id="chiusa">${area('cambia', L.cambia, z.risposte.cambia)}${area('fine', L.fine, z.risposte.fine)}${z.vista ? `<div class="concl"><b>Conclusione</b><p>${L.concl}</p></div><p class="empty">La tua risposta è bloccata: confrontala con questa.</p>` : '<button class="main largo" data-a="controlla">Controlla la conclusione</button>'}<div class="due"><button data-a="stampa">Stampa la scheda</button><button data-a="copia">Copia il testo</button></div></div>` : ''}
    <div class="due">${f && L.n < LEZIONI.length ? '<button data-a="prossima">Lezione successiva</button>' : ''}<button data-a="dacapo">Ricomincia</button><button data-a="chiudi">Tutte le lezioni</button>${c.docente() ? '<button data-a="link">Copia il link per gli studenti</button>' : ''}</div>${f ? '<p class="empty">Le risposte restano solo finché questa scheda del browser è aperta. Prima di chiuderla stampa o copia il testo.</p>' : ''}`;
  }
  function disegna(su) { const y = side.scrollTop; box.innerHTML = z ? blocco() : `<h2>Lezioni</h2>${elenco()}`; side.scrollTop = su ? 0 : y; ult = ''; }
  const vaiA = q => requestAnimationFrame(() => box.querySelector(q)?.scrollIntoView({ block: 'start' }));
  const applicaCond = () => {};
  function porta(s = S()) { c.porta(auto(s), `Lezione ${z.L.n}: ${z.L.titolo}`); z.auto = id(s); z.corsa = null; applicaCond(); c.apriTab('lez'); }
  function apri(n, ricordo = true) {
    const L = perNumero(n); if (!L) return false; const m = ricordo && leggiS(L.n) || { k: 0, runs: [], risposte: {}, vista: false }; z = { L, k: m.k, runs: m.runs || [], risposte: m.risposte || {}, vista: m.vista, cond: {}, auto: '', corsa: null }; z0 = L.arg; const s = stato(L, Math.min(z.k, L.passi.length - 1)); if (z.k) for (const q in COND) if (eCond(L, q) && s[q] !== undefined) z.cond[q] = s[q]; porta(s); if (!z.k) z.auto = ''; disegna(true); c.apriTab('lez'); return true;
  }
  /** mette macchina, condizioni e comandi come chiede il passo */
  function perme() { const s = S(); if (!inOfficina()) porta(s); for (const q in COND) if (eCond(z.L, q) && s[q] !== undefined) z.cond[q] = s[q]; for (const k of ['loto', 'sp', 'run']) if (s[k] !== undefined) CMD[k].fa(s[k]); for (const m of z.L.mis || []) c.leggiSubito(m); disegna(); }
  function esegui() {
    if (z.corsa) return; if (!pronto()) { const I = istr(), j = I.findIndex(i => !i.ok); c.hint('Manca ancora qualcosa: guarda la prima riga senza spunta.'); return dove(I[j]); } applicaCond(); const P = PROVE[z.L.prova], a = {}; z.corsa = { P, a, t: 0, S: [], fin: z.L.att ?? 3, p: { ...S(), ...z.cond } }; P?.avvio(c.sim(), a, z.corsa.p, c.mano); stat();
  }
  function dove(i) { if (!i) return; if (i.b === 'porta') return porta(), disegna(); if (i.mis) return c.prendi(i.mis); c.lampeggia(i.q); }
  function stat() { const b = $('esegui'); if (!b) return; b.disabled = !!z.corsa; b.textContent = z.corsa ? (z.corsa.P ? z.corsa.P.nome + '…' : `Leggo i valori… ${Math.max(1, Math.ceil(z.corsa.fin - z.corsa.t))}`) : PROVE[z.L.prova] ? 'Esegui la prova' : 'Registra i valori'; }
  function chiudiCorsa() {
    const k = z.corsa, s = c.sim(), r = { _c: cond(z.k) }; for (const q of z.L.leggi || []) r[q] = valore(q, s, k.a, k.p.m); for (const m of z.L.mis || []) r[m] = c.letture()[m]?.value ?? '-'; k.P?.fine?.(c.mano); z.corsa = null; z.runs.push(r); z.k++; if (!finita()) { const s0 = stato(z.L, z.k - 1), s1 = S(); if (z.L.mis && id(s0) === id(s1)) c.pulisci(); } salva(); disegna(); vaiA('.passo.fatto:last-of-type'); requestAnimationFrame(() => { const t = $('ris' + (z.k - 1)); t?.closest('.passo').scrollIntoView({ block: 'start' }); });
  }
  let ult = '', tt = 0;
  function tick(dt) {
    if (!z || finita()) return; const k = z.corsa; if (k) { const s = c.sim(); k.t += dt; let end; if (k.P) end = k.P.passo(s, dt, k.a, k.p, c.mano); else end = k.t >= k.fin; if (end) return chiudiCorsa(); if ((tt += dt) > .3) { tt = 0; stat(); } return; }
    if ((tt += dt) < .2) return; tt = 0; const e = $('ist'); if (!e) return; const h = lista(); if (h !== ult) { ult = h; e.innerHTML = h; }
  }
  const testo = () => { const L = z.L, R = z.risposte, v = x => (x || '').trim() || '(nessuna risposta)', nudo = t => t.replace(/<[^>]+>/g, ''); return [`Officina macchine, lezione ${L.n}: ${L.titolo}`, '', ...z.runs.flatMap((_, i) => [`Prova ${i + 1}. ${nudo(cond(i))}`, `${i ? 'Che cosa è cambiato' : 'Che cosa vedi'}: ${v(R[i])}`, '']), ...righe(L).map(k => `${nome(k)}: ${z.runs.map(r => r[k]).join(' | ')}`), '', L.cambia, v(R.cambia), '', L.fine, v(R.fine), ...(z.vista ? ['', `Conclusione letta dopo aver risposto: ${L.concl}`] : [])].join('\n'); };
  function stampa() { const L = z.L, R = z.risposte, v = x => (x || '').trim() ? `<p class="risp">${esc(x)}</p>` : '<p class="vuota"></p><p class="vuota"></p>', d = document.createElement('div'); d.id = 'schedaLez'; d.innerHTML = `<p>Nome ______________________________ &nbsp; Classe __________ &nbsp; Data __________</p><h2>Lezione ${L.n}. ${L.titolo}</h2><p>${L.oss}</p>${z.runs.map((_, i) => `<h3>Prova ${i + 1}</h3><p>${cond(i)}</p><p><b>${i ? 'Che cosa è cambiato?' : 'Che cosa vedi?'}</b></p>${v(R[i])}`).join('')}${tab()}<p><b>${L.cambia}</b></p>${v(R.cambia)}<p><b>${L.fine}</b></p>${v(R.fine)}${z.vista ? `<p><b>Conclusione, letta dopo aver risposto.</b> ${L.concl}</p>` : ''}`; document.body.append(d); document.body.classList.add('stampaLez'); const via = () => { d.remove(); document.body.classList.remove('stampaLez'); removeEventListener('afterprint', via); }; addEventListener('afterprint', via); print(); }
  let tR = 0; const A = {
    vai() { if (!apri($('numLez').value.trim())) c.hint(`Scrivi un numero da 1 a ${LEZIONI.length}.`); }, esegui, perme, stampa, copia: b => c.copia(testo(), b), prossima: () => apri(z.L.n + 1), chiudi() { z = null; disegna(true); }, link: b => c.copia(c.link(z.L.n), b),
    controlla() { const t = ['cambia', 'fine'].find(k => (z.risposte[k] || '').trim().length < MIN); if (t) { c.hint('Prima scrivi la tua risposta nel riquadro. Bastano poche parole.'); $(t).focus(); return; } z.vista = true; salva(); disegna(); vaiA('.concl'); },
    dacapo() { if ((z.k || Object.keys(z.risposte).length) && Date.now() - tR > 7000) { tR = Date.now(); return c.hint('Così cancelli prove e risposte di questa lezione. Premi di nuovo per confermare.'); } tR = 0; try { sessionStorage.removeItem(chiave(z.L.n)); } catch { /* niente */ } apri(z.L.n, false); }
  };
  box.addEventListener('click', e => { const l = e.target.closest('[data-lez]'), a = e.target.closest('[data-a]'), i = e.target.closest('[data-i]'); if (l) apri(l.dataset.lez); else if (a) A[a.dataset.a](a); else if (i) dove(istr()[+i.dataset.i]); });
  box.addEventListener('change', e => { if (e.target.id === 'livLez') { liv = +e.target.value; disegna(); } const k = e.target.dataset.cond; if (k) { z.cond[k] = e.target.value === '' ? undefined : +e.target.value; applicaCond(); } });
  box.addEventListener('input', e => { if (e.target.tagName !== 'TEXTAREA') return; const k = e.target.id.startsWith('ris') ? +e.target.id.slice(3) : e.target.id; z.risposte[k] = e.target.value; salva(); }); box.addEventListener('keydown', e => { if (e.target.id === 'numLez' && e.key === 'Enter') A.vai(); });
  return { apri, disegna, tick, chiudi() { z = null; }, aperta: () => z, perme, esegui };
}
