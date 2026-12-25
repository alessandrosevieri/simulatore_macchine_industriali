// LEZIONI: grandezze da leggere (GR), condizioni da scegliere (COND) e prove che il simulatore esegue da solo (PROVE).
const it = (v, d) => v.toFixed(d).replace('.', ','), DIAM = { drill: 12, lathe: 60, mill: 80 }, U = (v, d, u) => v === undefined || Number.isNaN(v) ? '-' : it(v, d) + ' ' + u;
// GR: chiave: [nome, funzione (macchina, dati della prova, id macchina) che scrive il valore]
export const GR = {
  rpm: ['Giri del mandrino', (s, a) => U(Math.round((a.v0 ?? s.rpm) / 5) * 5, 0, 'giri/min')], dia: ['Diametro che taglia o che gira', (s, a, m) => U(DIAM[m], 0, 'mm')],
  vt: ['Velocità di taglio', (s, a, m) => U(Math.PI * DIAM[m] * (a.v0 ?? s.rpm) / 1000, 0, 'm/min')], T: ['Temperatura', s => U(s.T, 0, '°C')],
  ampV: ['Corrente a vuoto', (s, a) => U(a.i0, 1, 'A')], ampL: ['Corrente mentre lavora', (s, a) => U(a.i1, 1, 'A')], calo: ['Calo di giri mentre lavora', (s, a) => U((1 - a.min / a.v0) * 100, 0, '%')],
  tempo: ['Tempo della lavorazione', (s, a) => a.fine ? U(a.t, 0, 'secondi') : 'non finisce'], fumo: ['Fumo e trucioli blu', (s, a) => a.fumo ? 'Sì' : 'No'], esito: ['Che cosa succede', (s, a) => a.esito || '-'], tstop: ['Tempo per fermarsi', (s, a) => U(a.t, 1, 'secondi')],
  vand: ['Tavola all\'andata', (s, a) => U(a.and, 0, 'm/min')], vrit: ['Tavola al ritorno', (s, a) => U(a.rit, 0, 'm/min')], barra: ['Pressione dell\'olio', (s, a) => a.bmax - a.bmin < 1 ? U(a.bmax, 0, 'bar, stabile') : `da ${it(a.bmin, 0)} a ${it(a.bmax, 0)} bar`],
  linea: ['Pressione prima del filtro', (s, a) => U(a.pl, 1, 'bar')], dopo: ['Pressione ai cilindri, in movimento', (s, a) => U(a.pd, 1, 'bar')], tA: ['Uscita del cilindro A', (s, a) => U(a.A, 1, 's')], rA: ['Rientro del cilindro A', (s, a) => U(a.Ar, 1, 's')], tB: ['Uscita del cilindro B', (s, a) => a.B === undefined ? 'non parte' : U(a.B, 1, 's')], rB: ['Rientro del cilindro B', (s, a) => a.Br === undefined ? 'non parte' : U(a.Br, 1, 's')],
  persi: ['Pressione persa dal serbatoio', (s, a) => U(Math.max(0, a.p0 - a.p1), 1, 'bar')], plin: ['Pressione nella linea', (s, a) => U(a.pl, 1, 'bar')],
  pgiu: ['Pressione mentre scende', (s, a) => U(a.pgiu, 0, 'bar')], pspi: ['Pressione mentre pianta', (s, a) => a.pspi === undefined ? 'non lo pianta' : U(a.pspi, 0, 'bar')], pmax: ['Pressione massima', (s, a) => U(a.pmax, 0, 'bar')], fmax: ['Forza massima', (s, a) => U(a.fmax, 0, 'tonnellate')], tgiu: ['Tempo per arrivare al pezzo', (s, a) => U(a.tgiu, 1, 's')], piant: ['Cuscinetto', (s, a) => a.piant ? 'Piantato' : 'Non piantato'],
  pompa: ['Pompa dopo il comando', (s, a) => a.pompa ? 'Ancora in moto' : 'Ferma'], press: ['Pressione di lavoro', (s, a) => a.press || '-'], forza: ['Forza', (s, a) => a.forza || '-']
};
export const COND = {
  freno: ['Freno a pedale', x => x ? 'premuto' : 'non usato'],
  modo: ['Come si ferma', x => ['pulsante Arresto', 'fungo di emergenza', 'asta nella barriera', 'si lasciano i due pulsanti'][x]]
};
const media = (a, k, v) => { a['n' + k] = (a['n' + k] || 0) + 1; a[k] = (a[k] || 0) + (v - (a[k] || 0)) / a['n' + k]; };
// lavorazione: foro, passata o rettifica, secondo la macchina
const lavora = {
  nome: 'La macchina lavora', avvio(s, a, p) { a.t = 0; a.v0 = s.rpm; a.i0 = s.amp; a.i1 = 0; a.min = s.rpm; if (p.m === 'drill') s.fresh(); else { if (p.m === 'grinder') { s.cool = true; s.fresh(); } s.startPass(); } a.fermo = p.m !== 'drill' && !s.pass; },
  passo(s, dt, a, p) {
    a.t += dt; if (p.m === 'drill') { s.hold = true; s.lever = .78; } if (s.load > .3 || s.press > .3) { a.i1 = Math.max(a.i1, s.amp); a.min = Math.min(a.min, s.rpm); } if (s.smoke > .3) a.fumo = 1;
    if (a.fermo) { if (a.t > 3) { a.esito = 'Il mandrino gira, il carrello non avanza'; return true; } return false; }
    const ok = p.m === 'drill' ? s.made : !s.pass, no = a.t > (p.m === 'drill' ? 9 : 40); if (!ok && !no) return false; s.hold = false; s.lever = 0; a.fine = ok && (p.m === 'drill' || s.made); a.esito = p.m === 'grinder' ? a.fine ? 'Pezzo rettificato' : 'Il pezzo si sposta' : p.m === 'drill' ? a.fine ? 'La punta attraversa il pezzo' : 'Il mandrino si ferma sul pezzo' : 'Passata finita'; return true;
  }
};
const pressa = {
  nome: 'La pressa lavora', avvio(s, a) { a.t = 0; a.f = 0; a.q = 0; }, fine: c => c.discesa(0),
  passo(s, dt, a, p, c) {
    a.t += dt; if (!a.f) { if (s.y > .01 && a.t < 9) { c.discesa(-1); return false; } s.fresh(); a.f = 1; a.t = 0; }
    if (a.f === 1) { c.discesa(1); if (s.v > 0 && s.y < s.bear - .01) { if (s.y > .15) media(a, 'pgiu', s.p); } else if (a.tgiu === undefined && s.y >= .59) a.tgiu = a.t; if (s.y > .66 && s.v > 0) media(a, 'pspi', s.p); if (s.stall > 1.2 || a.t > 20 || a.t > 4 && s.y < .02) { a.pmax = s.p; a.fmax = s.force; a.piant = s.made; a.press = it(s.p, 0) + ' bar'; a.forza = 'circa ' + it(s.force, 0) + ' tonnellate'; a.f = 2; a.t = 0; } return false; }
    c.discesa(-1); return s.y <= .01 || a.t > 9;
  }
};
export const PROVE = {
  lavora, pressa,
  ferma: { nome: 'Aspetto che si fermi', avvio(s, a, p, c) { a.t = 0; if (p.freno) c.freno(true); else c.stop(); }, passo(s, dt, a) { a.t += dt; return s.wm <= .004 || a.t > 40; }, fine: c => c.freno(false) },
  riavvio: { nome: 'Provo ad avviare', avvio(s, a) { a.t = 0; a.ok = !s.lock && s.power && s.start(); }, passo(s, dt, a) { a.t += dt; if (a.t < 2) return false; a.esito = a.ok && s.wm > .5 ? 'La macchina parte' : 'La macchina non parte'; return true; }, fine: c => c.stop() },
  tavola: { nome: 'La tavola va avanti e indietro', avvio(s, a) { a.t = 0; s.table = true; a.bmin = 99; a.bmax = 0; }, passo(s, dt, a) { a.t += dt; const k = [5, 12, 20][s.sp] / [1.4, 2.8, 4.4][s.sp]; if (a.t > 1) { a.bmin = Math.min(a.bmin, s.bar); a.bmax = Math.max(a.bmax, s.bar); if (Math.abs(s.tx) < 1.6) media(a, s.tv > 0 ? 'and' : 'rit', Math.abs(s.tv) * k); } return a.t > 9; }, fine: c => c.tavola(false) },
  ciclo: { nome: 'Cronometro due cicli', avvio(s, a) { a.t = 0; a.n0 = s.n; a.pd = 99; a.z = {}; }, passo(s, dt, a) {
    a.t += dt; a.pl = s.pl; const mov = Math.abs(s.vA) + Math.abs(s.vB) > .05; if (mov && a.t > 1) a.pd = Math.min(a.pd, s.pd);
    for (const [k, x] of [['A', s.a], ['B', s.b]]) { const z = a.z[k] ||= { p: x }; if (z.p < .02 && x >= .02) z.u = a.t; if (z.p < .98 && x >= .98 && z.u !== undefined) a[k] = a.t - z.u; if (z.p > .98 && x <= .98) z.r = a.t; if (z.p > .02 && x <= .02 && z.r !== undefined) a[k + 'r'] = a.t - z.r; z.p = x; }
    const fatto = a.A && a.B && a.Ar && a.Br && s.n > a.n0 + 1; if (!fatto && a.t < 26) return false; a.esito = fatto ? 'Il ciclo si ripete' : 'Il ciclo si ferma con A fuori'; return true;
  } },
  attesa: { nome: 'Ascolto e guardo il manometro', avvio(s, a) { a.t = 0; a.f = 0; }, passo(s, dt, a) { a.t += dt; if (!a.f) { if ((s.comp || s.pt < 7.4) && a.t < 20) { s.comp = true; return false; } s.comp = false; a.f = 1; a.t = 0; a.p0 = s.pt; } a.p1 = Math.min(a.p1 ?? 99, s.pt); return a.t > 8; } },
  fermaCiclo: { nome: 'Fermo mentre A sta uscendo', avvio(s, a) { a.t = 0; a.f = 0; }, passo(s, dt, a, p, c) {
    a.t += dt; if (!a.f) { if (!(s.va && s.a > .3 && s.a < .7) && a.t < 20) return false; a.f = 1; a.t = 0; p.modo ? c.emergenza() : c.stop(); return false; } if (a.t < 6) return false; a.pl = s.pl; a.esito = s.a > .02 && s.a < .98 ? 'I cilindri si bloccano a metà corsa' : 'Il ciclo finisce e i cilindri tornano a posto'; return true;
  }, fine: c => c.sblocca() },
  fermaSlitta: { nome: 'Fermo la slitta mentre scende', avvio(s, a) { a.t = 0; a.f = 0; }, passo(s, dt, a, p, c) {
    a.t += dt; if (!a.f) { if (s.y > .3 && a.t < 9 && !a.g) { c.discesa(-1); return false; } a.g = 1; c.discesa(1); if (s.y < .3 && a.t < 18) return false; a.f = 1; a.t = 0; if (p.modo === 1) c.emergenza(); else if (p.modo === 2) s.beam = true; else c.discesa(0); return false; }
    if (p.modo === 2) c.discesa(1); if (a.y0 === undefined && a.t > .3) a.y0 = s.y; if (a.t < 1.8) return false; a.esito = s.y - a.y0 > .02 ? 'La slitta continua a scendere' : 'La slitta si ferma subito'; a.pompa = s.run; s.beam = false; return true;
  }, fine: c => { c.discesa(0); c.sblocca(); } },
  spinta: { nome: 'Misuro la spinta', avvio(s, a, p) { if (p.m === 'hydr') pressa.avvio(s, a); else a.t = 0; }, passo(s, dt, a, p, c) { if (p.m === 'hydr') return pressa.passo(s, dt, a, p, c); a.t += dt; a.press = it(s.pl, 0) + ' bar'; a.forza = 'circa ' + it(s.pl * 76 / 9.81, 0) + ' chili'; return a.t > 2; }, fine: c => c.discesa(0) }
};
export const valore = (k, s, a, m) => GR[k][1](s, a, m);
