// Schema pneumatico a simboli, aggiornato mentre l'impianto lavora.
const L = (id, d, dash) => `<path id="l-${id}" class="ln${dash ? ' pil' : ''}" d="${d}"/>`, T = (x, y, s, c = '') => `<text x="${x}" y="${y}" ${c}>${s}</text>`;
const v52 = (id, x, y) => `<g id="v-${id}"><rect x="${x - 17}" y="${y}" width="34" height="34"/><rect x="${x + 17}" y="${y}" width="34" height="34"/><path class="ar" d="M${x} ${y + 33}L${x - 9} ${y + 3}M${x + 9} ${y + 3}L${x + 14} ${y + 31}"/><path class="ar" d="M${x + 34} ${y + 33}L${x + 43} ${y + 3}M${x + 25} ${y + 3}L${x + 20} ${y + 31}"/><path class="tk" d="M${x - 14} ${y + 34}v-7m-4 0h8M${x + 48} ${y + 34}v-7m-4 0h8"/><path class="pt" d="M${x - 17} ${y + 11}h-9v12h9M${x + 51} ${y + 11}h9v12h-9"/></g>`;
const cyl = (id, x) => `<rect x="${x}" y="34" width="96" height="28"/><g id="c-${id}"><rect class="pi" x="${x + 5}" y="35" width="8" height="26"/><path class="rod" d="M${x + 13} 48h92"/></g>${T(x + 40, 26, id, 'class="big"')}`;
const lim = (id, x, y) => `<g id="s-${id}"><rect x="${x - 11}" y="${y}" width="22" height="22"/><rect x="${x + 11}" y="${y}" width="22" height="22"/><path class="ar" d="M${x - 4} ${y + 21}L${x - 4} ${y + 2}"/><path class="tk" d="M${x + 18} ${y + 22}v-6m-3 0h6"/><circle cx="${x - 17}" cy="${y + 11}" r="4"/></g>${T(x + 12, y + 37, id)}`;
export const pneuSchema = {
  svg: `<svg viewBox="0 0 370 470" role="img" aria-label="Schema pneumatico del ciclo">
  ${L('A4', 'M71 150V96H34V62')}${L('A2', 'M89 150V80H110V62')}${L('B4', 'M256 150V96H219V62')}${L('B2', 'M274 150V80H295V62')}
  ${L('PA', 'M80 184V330')}${L('PB', 'M265 184V330')}${L('P', 'M24 330H346M185 330V352')}${L('T', 'M185 400V424')}
  ${L('b0', 'M42 250V218H12V167H20', 1)}${L('b1', 'M132 250V167H140', 1).replace('H140', 'H142')}${L('a1', 'M227 250V218H197V167H205', 1)}${L('a0', 'M317 250V167H327', 1)}
  ${L('sb0', 'M42 272V330')}${L('sb1', 'M132 272V330')}${L('sa1', 'M227 272V330')}${L('sa0', 'M317 272V330')}
  <g class="sy">${cyl('A', 24)}${cyl('B', 209)}${v52('A', 80, 150)}${v52('B', 265, 150)}${lim('b0', 46, 250)}${lim('b1', 136, 250)}${lim('a1', 231, 250)}${lim('a0', 321, 250)}
  <g><rect x="120" y="352" width="130" height="48" rx="3" stroke-dasharray="7 3 2 3"/><path d="M150 362l15 14-15 14-15-14z"/><path class="tk" d="M150 362v28" stroke-dasharray="3 2"/><rect x="180" y="365" width="22" height="22"/><path class="ar" d="M191 385V367"/><path class="tk" d="M191 387l-5 4 10 3-10 3"/><circle cx="230" cy="376" r="11"/><path id="ndl" class="ar2" d="M230 376L223 369"/></g>
  <rect x="150" y="424" width="70" height="24" rx="12"/><circle cx="296" cy="436" r="13"/><path class="fil" d="M296 425l5 8h-10z"/><path class="tk" d="M283 436H220M309 436h14"/><circle cx="333" cy="436" r="10"/></g>
  ${T(329, 440, 'M')}${T(170, 440, '')}${T(20, 432, 'Serbatoio e')}${T(20, 446, 'compressore')}${T(20, 372, 'Filtro, riduttore,')}${T(20, 386, 'manometro')}${T(12, 145, 'A+')}${T(136, 145, 'A−')}${T(197, 145, 'B+')}${T(322, 145, 'B−')}</svg><p class="empty">Azzurro: in pressione. Linee tratteggiate: comandi dei finecorsa. Il ciclo è A+ B+ A− B−: A esce, B esce, A rientra, B rientra.</p>`,
  update(el, m) {
    const p = m.pl > 1.2, on = { T: m.pt > 1, P: p, PA: p, PB: p, sa0: p, sa1: p, sb0: p, sb1: p, A4: p && m.va, A2: p && !m.va, B4: p && m.vb, B2: p && !m.vb, a0: p && m.a0, a1: p && m.a1, b0: p && m.b0, b1: p && m.b1 };
    for (const k in on) el.querySelector('#l-' + k)?.classList.toggle('on', on[k]); const mv = (i, x) => el.querySelector(i)?.setAttribute('transform', `translate(${x} 0)`); mv('#c-A', m.a * 72); mv('#c-B', m.b * 72); mv('#v-A', m.va ? 0 : -34); mv('#v-B', m.vb ? 0 : -34); for (const k of ['a0', 'a1', 'b0', 'b1']) { mv('#s-' + k, m[k] ? 0 : -22); el.querySelector('#s-' + k)?.classList.toggle('act', m[k]); } el.querySelector('#ndl')?.setAttribute('transform', `rotate(${m.pd * 27} 230 376)`);
  }
};
