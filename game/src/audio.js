// Dawncatch Lake - every sound is synthesized with WebAudio.
// No audio files: oscillators for tones, filtered noise for water and wind.

var DC = window.DC = window.DC || {};

DC.audio = (function () {
  var ctx = null, master = null, muted = false, ambientOn = false;

  function ensure() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return true; }
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = muted ? 0 : 0.55;
    master.connect(ctx.destination);
    return true;
  }

  function tone(freq, dur, type, vol, slideTo, delay) {
    if (!ensure()) return;
    var t0 = ctx.currentTime + (delay || 0);
    var osc = ctx.createOscillator(), g = ctx.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol || 0.2, t0 + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g); g.connect(master);
    osc.start(t0); osc.stop(t0 + dur + 0.05);
  }

  function noise(dur, vol, filterFreq, type, delay) {
    if (!ensure()) return;
    var t0 = ctx.currentTime + (delay || 0);
    var len = Math.max(1, Math.floor(ctx.sampleRate * dur));
    var buf = ctx.createBuffer(1, len, ctx.sampleRate);
    var data = buf.getChannelData(0);
    for (var i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    var src = ctx.createBufferSource(); src.buffer = buf;
    var f = ctx.createBiquadFilter();
    f.type = type || 'lowpass'; f.frequency.value = filterFreq || 900;
    var g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol || 0.2, t0 + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(f); f.connect(g); g.connect(master);
    src.start(t0); src.stop(t0 + dur + 0.05);
  }

  // Gentle lake bed: looping filtered noise plus occasional bird chirps.
  function startAmbient() {
    if (ambientOn || !ensure()) return;
    ambientOn = true;
    var len = ctx.sampleRate * 3;
    var buf = ctx.createBuffer(1, len, ctx.sampleRate);
    var data = buf.getChannelData(0), last = 0;
    for (var i = 0; i < len; i++) {
      var white = Math.random() * 2 - 1;
      last = (last + 0.02 * white) / 1.02;   // brownish, soft
      data[i] = last * 3.2;
    }
    var src = ctx.createBufferSource(); src.buffer = buf; src.loop = true;
    var f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 520;
    var g = ctx.createGain(); g.gain.value = 0.10;
    var lfo = ctx.createOscillator(), lfoG = ctx.createGain();
    lfo.frequency.value = 0.13; lfoG.gain.value = 0.035;
    lfo.connect(lfoG); lfoG.connect(g.gain);
    src.connect(f); f.connect(g); g.connect(master);
    src.start(); lfo.start();
    (function chirp() {
      if (!muted && Math.random() < 0.75) {
        var base = 2100 + Math.random() * 900;
        tone(base, 0.09, 'sine', 0.045, base * 1.35);
        tone(base * 1.12, 0.08, 'sine', 0.04, base * 0.9, 0.13);
      }
      setTimeout(chirp, 2600 + Math.random() * 5200);
    })();
  }

  return {
    unlock: function () { if (ensure()) startAmbient(); },
    toggleMute: function () {
      muted = !muted;
      if (master) master.gain.value = muted ? 0 : 0.55;
      return muted;
    },
    isMuted: function () { return muted; },
    cast: function () { noise(0.35, 0.16, 2400, 'bandpass'); tone(620, 0.3, 'sine', 0.05, 240); },
    splash: function (big) {
      noise(big ? 0.55 : 0.3, big ? 0.34 : 0.2, big ? 700 : 1100, 'lowpass');
      tone(big ? 180 : 260, 0.22, 'sine', 0.12, 70);
    },
    plip: function () { tone(880, 0.12, 'sine', 0.14, 420); },
    bite: function () { tone(1180, 0.1, 'square', 0.08); tone(1560, 0.14, 'square', 0.08, null, 0.1); },
    hook: function (perfect) {
      tone(perfect ? 990 : 740, 0.16, 'triangle', 0.22, perfect ? 1480 : 990);
      noise(0.2, 0.18, 900, 'lowpass');
    },
    reelTick: function () { tone(1900 + Math.random() * 500, 0.03, 'square', 0.035); },
    strain: function () { tone(140, 0.18, 'sawtooth', 0.05, 110); },
    snap: function () { noise(0.12, 0.3, 3200, 'highpass'); tone(420, 0.3, 'sawtooth', 0.1, 90, 0.03); },
    escape: function () { tone(520, 0.35, 'sine', 0.14, 180); noise(0.3, 0.14, 800, 'lowpass'); },
    catchJingle: function (rarity) {
      var notes = rarity === 'legendary' ? [523, 659, 784, 1046, 1318, 1568]
        : rarity === 'epic' ? [523, 659, 784, 1046]
        : rarity === 'rare' ? [587, 740, 880] : [659, 784];
      for (var i = 0; i < notes.length; i++) {
        tone(notes[i], 0.34, 'triangle', 0.2, null, i * 0.11);
      }
      noise(0.4, 0.12, 1400, 'lowpass');
    },
    buy: function () { tone(988, 0.12, 'triangle', 0.18); tone(1319, 0.2, 'triangle', 0.18, null, 0.09); },
    error: function () { tone(196, 0.2, 'square', 0.09, 147); },
    goal: function () {
      var notes = [784, 988, 1175, 1568];
      for (var i = 0; i < notes.length; i++) tone(notes[i], 0.3, 'triangle', 0.18, null, i * 0.12);
    },
    click: function () { tone(700, 0.06, 'triangle', 0.1, 520); }
  };
})();
