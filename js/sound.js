export class Sound {
  constructor() { this.on = true; this.click = 0; }
  async start() { if (this.ctx) return this.ctx.resume(); try { this.ctx = new (window.AudioContext || window.webkitAudioContext)(); await this.ctx.audioWorklet.addModule(new URL('./sound-worklet.js', import.meta.url)); this.node = new AudioWorkletNode(this.ctx, 'machine-voice', { outputChannelCount: [1] }); this.node.connect(this.ctx.destination); } catch { this.node = null; } }
  tick() { this.click++; }
  update(sim) { const q = sim.sound(); this.node?.port.postMessage({ ...q, gain: this.on ? .6 : 0, click: this.click + (q.click2 || 0) }); }
}
