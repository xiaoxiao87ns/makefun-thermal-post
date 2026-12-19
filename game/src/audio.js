// WebAudio: engine hum tracking throttle, ring chime, parcel whistle, thud.
// Guarded everywhere; only starts after the first pilot input.
TP.audio = {
  ctx: null, engine: null, engineGain: null,
  start: function () {
    if (this.ctx || typeof window === 'undefined' || !window.AudioContext) return;
    try {
      this.ctx = new window.AudioContext();
      this.engine = this.ctx.createOscillator();
      this.engine.type = 'sawtooth';
      this.engineGain = this.ctx.createGain();
      this.engineGain.gain.value = 0.0;
      var filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass'; filter.frequency.value = 420;
      this.engine.connect(filter); filter.connect(this.engineGain);
      this.engineGain.connect(this.ctx.destination);
      this.engine.start();
    } catch (e) { this.ctx = null; }
  },
  setEngine: function (throttle, flying) {
    if (!this.ctx) return;
    this.engine.frequency.value = 52 + throttle * 88;
    this.engineGain.gain.value = flying ? 0.035 + throttle * 0.05 : 0;
  },
  blip: function (freq, dur, type, vol) {
    if (!this.ctx) return;
    var o = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.type = type || 'sine'; o.frequency.value = freq;
    g.gain.setValueAtTime(vol || 0.12, this.ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + dur);
    o.connect(g); g.connect(this.ctx.destination);
    o.start(); o.stop(this.ctx.currentTime + dur);
  },
  event: function (name) {
    if (name === 'ring') { this.blip(880, 0.35, 'sine', 0.14); this.blip(1318, 0.4, 'sine', 0.08); }
    if (name === 'parcel') this.blip(520, 0.3, 'triangle', 0.14);
    if (name === 'drop') this.blip(1400, 0.7, 'sine', 0.05);
    if (name === 'landed') this.blip(90, 0.4, 'sine', 0.25);
    if (name === 'scrape' || name === 'crash') this.blip(65, 0.6, 'sawtooth', 0.2);
    if (name === 'miss') this.blip(300, 0.25, 'triangle', 0.08);
  }
};
