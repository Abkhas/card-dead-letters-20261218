// Synthesized sound + card feel: snap on play, stamp thump on
// settlement, dawn flourish on victory. Labels on screen cover
// silent play; no audio files, no network.
(function (root) {
  'use strict';
  var ctx = null;
  function ensure() {
    if (!ctx && typeof AudioContext !== 'undefined') ctx = new AudioContext();
    if (ctx && ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  function tone(freq, dur, type, gain, when) {
    var ac = ensure(); if (!ac) return;
    var t = ac.currentTime + (when || 0);
    var osc = ac.createOscillator(), g = ac.createGain();
    osc.type = type || 'sine'; osc.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(gain || 0.08, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    osc.connect(g); g.connect(ac.destination);
    osc.start(t); osc.stop(t + dur);
  }
  root.DeadLettersAudio = {
    snap: function () { tone(880, 0.07, 'triangle', 0.06); tone(1320, 0.05, 'sine', 0.04, 0.03); },
    deal: function () { tone(520, 0.06, 'triangle', 0.05); },
    thump: function () { tone(110, 0.22, 'sine', 0.14); },
    burn: function () { tone(220, 0.3, 'sawtooth', 0.05); tone(165, 0.35, 'sawtooth', 0.05, 0.12); },
    flourish: function () {
      [523, 659, 784, 1046].forEach(function (f, i) { tone(f, 0.35, 'triangle', 0.09, i * 0.13); });
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
