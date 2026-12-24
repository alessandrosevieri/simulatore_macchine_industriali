// Suoni della macchina sintetizzati: motore elettrico, ingranaggi, taglio, difetti.
class MachineVoice extends AudioWorkletProcessor {
  constructor() { super(); this.p = {}; this.f = {}; this.s = {}; this.lp = 0; this.lq = 0; this.g = 0; this.r = 0; this.kn = 0; this.kf = 0; this.port.onmessage = e => this.p = e.data; }
  osc(k, hz) { return Math.sin(2 * Math.PI * (this.f[k] = ((this.f[k] || 0) + hz / sampleRate) % 1)); }
  sm(k, v) { return this.s[k] = (this.s[k] || 0) + ((v || 0) - (this.s[k] || 0)) * .0006; }
  process(_, out) {
    const o = out[0][0], p = this.p; for (let i = 0; i < o.length; i++) {
      const w = Math.random() * 2 - 1; this.lp += (w - this.lp) * .06; this.lq += (w - this.lq) * .3; const hi = w - this.lq, g = this.sm('g', p.gain), m = this.sm('m', p.m), r = this.sm('r', p.r), c = this.sm('c', p.cut); let s = 0;
      if (m > .003) { s += m * (.10 * this.osc('a', 100) + .05 * this.osc('b', 200) + .05 * this.osc('v', 23.3 * m * 24) + this.lp * .35 * m); const ge = this.sm('ge', p.gear); s += ge * m * (.10 * this.osc('g1', r * 32 + 60 * m) + .06 * this.osc('g2', r * 51 + 20) + this.lp * .3); }
      if (p.hum) s += .34 * this.osc('h', 100) + .16 * this.osc('h2', 200) + .08 * this.osc('h3', 300) + (Math.random() < .002 ? .3 : 0);
      if (c > .01) s += c * (hi * .22 + this.lp * .8 + .07 * this.osc('cu', 340 + r * 9) + .05 * this.osc('cw', 910 + r * 4)) * (.8 + .2 * Math.sin(2 * Math.PI * (this.f.cx = ((this.f.cx || 0) + r / sampleRate) % 1)));
      const ch = this.sm('ch', p.chat); if (ch > .01) s += ch * .3 * this.osc('ct', 178) * (.6 + .4 * this.osc('cy', 23)); const sq = this.sm('sq', p.squeal); if (sq > .01) s += sq * .17 * this.osc('sq', 1750 + 160 * this.osc('sw', 6)) * (.7 + .3 * this.osc('sz', 31));
      const b = this.sm('be', p.bear); if (b > .01 && r > .3) s += b * Math.min(1, r / 6) * (this.lp * 1.5 * (.6 + .4 * this.osc('bf', r * 5.3)) + .06 * this.osc('bg', r * 41)); const ru = this.sm('ru', p.rub); if (ru > .01 && m > .02) s += ru * hi * .24 * (.55 + .45 * this.osc('rf', 5.2 * m));
      const gd = this.sm('gd', p.grind), wh = this.sm('wh', p.whine), ol = this.sm('ol', p.oil), ml = this.sm('ml', p.mill); if (gd > .01) s += gd * (hi * .55 + .06 * this.osc('gz', 2650)) * (.75 + .25 * this.osc('gy', r)); if (wh > .02) s += wh * (.05 * this.osc('w1', r * 5) + .035 * this.osc('w2', r * 11) + hi * .05); if (ol > .01) s += ol * (.05 * this.osc('o1', 146) + .04 * this.osc('o2', 438) + this.lp * .12); if (ml > .01) s += ml * .5 * Math.max(0, this.osc('mi', r * 6)) ** 6 * (this.lq + .4 * this.osc('mj', 260));
      const hs = this.sm('hs', p.hiss), cp = this.sm('cp', p.comp); if (hs > .01) s += hs * hi * .3; if (cp > .01) { const q = .5 + .5 * this.osc('c1', 31), z = .5 + .5 * this.osc('c4', 15.5); s += cp * (q ** 3 * (.075 * this.osc('c2', 93) + .05 * this.osc('c3', 217) + this.lq * .10) * (.85 + .15 * z) + hi * .022 + .03 * this.osc('c5', 100) + .018 * this.osc('c6', 300)); } if (p.puff !== this.pu) { if (this.pu !== undefined) this.pk = 1; this.pu = p.puff; } if (this.pk > .001) { s += this.pk * (w * .5 + this.lq * .5); this.pk *= .99982; } if (p.bang !== this.ba) { if (this.ba !== undefined) this.kn = 1; this.ba = p.bang; }
      if (p.knock && r > .2) { this.kf += r / sampleRate; if (this.kf >= 1) { this.kf -= 1; this.kn = 1; } } if (this.kn > .001) { s += this.kn * (.75 * this.osc('k', 165) + .35 * this.osc('k2', 410) + w * .15); this.kn *= .9991; }
      if (p.click !== this.cl) { if (this.cl !== undefined) this.kc = 1; this.cl = p.click; } if (this.kc > .001) { s += this.kc * (.5 * this.osc('q', 720) + w * .3); this.kc *= .9975; }
      o[i] = Math.tanh(s * 1.25) * g;
    } for (let k = 1; k < out[0].length; k++) out[0][k].set(o); return true;
  }
}
registerProcessor('machine-voice', MachineVoice);
