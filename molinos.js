/* molinos.js v3 (2026-12-11, David approved): painted La Mancha plain (ElevenLabs), figures repainted as smooth shaded
   shapes (warm glaze), instrumental Cantiga 100 recording (ElevenLabs Music), gentler armour flourish + new giant voice.
   Earlier header follows.
   molinos.js: "Los molinos de viento", a pixel-art verb game (Spanish 1 S2, Lesson 2.03 opener; 2026-11-09).
   Original art drawn in code (no assets from any existing game). Music: Cantiga de Santa María 100, "Santa María,
   strela do día" (13th c., public domain), synthesised in code; see the music section for the source and arrangement.
   Don Quijote faces a shape on the plain of La Mancha carrying a banner with a verb form.
   Wrong form = a windmill in disguise: TURN AWAY earns the next, shinier piece of armour, shown large in the centre
   with a trumpet fanfare, then flown onto him; CHARGE = the sails throw him (the tragic mistake).
   Right form = a real giant: CHARGE and it falls crying "¡Nooo! ¡He perdido!"; TURN AWAY = it laughs + a hint.
   Missed items come back two shapes later. Ungraded practice.
   Markup: <div class="molinos" data-molinos='{"items":[{"who","form","inf","ok","fix","why"}]}'></div>
   Optional cfg: audioBase (default "../../audio/"), giantClip (default "game/molinos-he-perdido.mp3").
   Canvas: 640x360 device pixels drawn on a 320x180 design grid at half-unit precision (finer detail, same layout). */
(function () {
  'use strict';
  var W = 320, H = 180, SCALE = 4;
  var ARMOR = [
    { key: 'helmet', en: 'Helmet', es: 'el yelmo' },
    { key: 'breast', en: 'Breastplate', es: 'la coraza' },
    { key: 'shield', en: 'Shield', es: 'el escudo' },
    { key: 'gaunt', en: 'Gauntlets', es: 'los guanteletes' },
    { key: 'lance', en: 'Lance', es: 'la lanza' },
    { key: 'sword', en: 'Sword', es: 'la espada' }
  ];
  var METAL = { helmet: '#9aa3ab', breast: '#b9c2cb', shield: '#cdd5dd', gaunt: '#dde4ea', lance: '#eef3f7', sword: '#f8fbfd' };
  var OUT = 'rgba(64,40,22,.82)';   // warm, soft outline (painted POC)
  var CSS =
    '.mq{max-width:1000px;margin:0 auto;color:#1a2340;font-family:"Segoe UI",Roboto,Arial,sans-serif}' +
    '.mq-hud{display:flex;flex-wrap:wrap;gap:6px;align-items:center;justify-content:space-between;background:#20140c;border:3px solid #5a3b1c;border-bottom:0;padding:6px 10px;color:#f3e2b3}' +
    '.mq-slots{display:flex;gap:5px;flex-wrap:wrap}.mq-slot{font:600 12.5px "Segoe UI",Arial,sans-serif;padding:3px 7px;border:2px solid #5a4a36;color:#7d6b55;background:#2b1d12;border-radius:3px}' +
    '.mq-slot.on{border-color:#e9c46a;color:#20140c;background:linear-gradient(#fff6d6,#e9c46a);box-shadow:0 0 6px #e9c46a}' +
    '.mq-count{font:700 13px "Segoe UI",Arial,sans-serif}' +
    '.mq-stage{position:relative;border:3px solid #5a3b1c;background:#000;line-height:0;overflow:hidden}' +
    '.mq-cv{display:block;width:100%;height:auto;image-rendering:auto}' +
    '.mq-banner{position:absolute;right:3%;top:5%;line-height:1.15;text-align:center;background:#fbf3dc;border:4px solid #20140c;box-shadow:4px 4px 0 #20140c;padding:8px 14px;min-width:150px}' +
    '.mq-banner .who{display:block;font:600 15px "Segoe UI",Arial,sans-serif;color:#5f554a}' +
    '.mq-banner .form{display:block;font:800 30px "Segoe UI",Arial,sans-serif;color:#1a2340;letter-spacing:.5px}' +
    '.mq-banner .inf{display:block;font:italic 600 14px "Segoe UI",Arial,sans-serif;color:#8a5a00}' +
    '.mq-say{position:absolute;right:3%;top:20%;line-height:1.2;background:#fff;border:4px solid #20140c;border-radius:14px;padding:8px 14px;text-align:center;box-shadow:4px 4px 0 #20140c}' +
    '.mq-say b{display:block;font:900 24px "Segoe UI",Arial,sans-serif;color:#8f1d12}.mq-say span{font:italic 600 13px "Segoe UI",Arial,sans-serif;color:#5f554a}' +
    '.mq-say:after{content:"";position:absolute;left:40%;bottom:-14px;border:10px solid transparent;border-top-color:#20140c;border-bottom:0}' +
    '.mq-award{position:absolute;left:0;right:0;bottom:7%;text-align:center;line-height:1.15;pointer-events:none}' +
    '.mq-award .k{display:inline-block;font:800 15px "Segoe UI",Arial,sans-serif;letter-spacing:2px;color:#20140c;background:#e9c46a;border:3px solid #20140c;padding:3px 12px}' +
    '.mq-award .n{display:block;margin-top:6px;font:900 clamp(26px,4.5vw,44px) Georgia,serif;color:#fff6d6;text-shadow:3px 3px 0 #20140c,-2px -2px 0 #20140c,2px -2px 0 #20140c,-2px 2px 0 #20140c}' +
    '.mq-award .e{display:block;font:italic 700 clamp(16px,2.6vw,24px) Georgia,serif;color:#ffe9a8;text-shadow:2px 2px 0 #20140c}' +
    '.mq-banner[hidden],.mq-title[hidden],.mq-say[hidden],.mq-award[hidden]{display:none}' +
    '.mq-title{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;background:rgba(18,12,8,.55);line-height:1.3;text-align:center;padding:12px}' +
    '.mq-title h3{margin:0;font:800 clamp(22px,4vw,40px) Georgia,serif;color:#fff6d6;text-shadow:3px 3px 0 #20140c;letter-spacing:1px}' +
    '.mq-title p{margin:0;color:#fff6d6;font:600 16px "Segoe UI",Arial,sans-serif;text-shadow:2px 2px 0 #20140c}' +
    '.mq-rules{background:rgba(251,243,220,.95);border:3px solid #20140c;box-shadow:4px 4px 0 #20140c;padding:10px 16px;text-align:left;max-width:560px;font:16px/1.45 "Segoe UI",Arial,sans-serif;color:#20140c}' +
    '.mq-rules .ok{color:#1d5e20}.mq-rules .no{color:#8f1d12;margin-top:4px}.mq-rules .tip{margin-top:6px;font-style:italic;color:#5f554a}' +
    '.mq-go{font:800 20px "Segoe UI",Arial,sans-serif;background:#b3261e;color:#fff;border:4px solid #20140c;box-shadow:4px 4px 0 #20140c;padding:10px 26px;cursor:pointer}' +
    '.mq-go:hover{background:#cf3a2f}.mq-go:focus-visible,.mq-btn:focus-visible,.mq-small:focus-visible{outline:3px solid #2b4c8c;outline-offset:3px}' +
    '.mq-bar{display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:center;background:#20140c;border:3px solid #5a3b1c;border-top:0;padding:10px}' +
    '.mq-btn{font:800 18px "Segoe UI",Arial,sans-serif;border:4px solid #0f0a06;box-shadow:4px 4px 0 #0f0a06;padding:10px 20px;cursor:pointer;min-width:220px}' +
    '.mq-btn.charge{background:#b3261e;color:#fff}.mq-btn.turn{background:#e9d9b0;color:#20140c}' +
    '.mq-btn:disabled{opacity:.45;cursor:default;box-shadow:2px 2px 0 #0f0a06}' +
    '.mq-small{font:600 13px "Segoe UI",Arial,sans-serif;background:#3a2716;color:#f3e2b3;border:2px solid #5a3b1c;padding:5px 10px;cursor:pointer}' +
    '.mq-keys{color:#cdb88a;font:12.5px "Segoe UI",Arial,sans-serif;width:100%;text-align:center}' +
    '.mq-fb{min-height:64px;margin:10px 0 0;padding:12px 16px;border:3px solid #20140c;background:#fbf3dc;font:16.5px/1.5 "Segoe UI",Arial,sans-serif;color:#1a2340}' +
    '.mq-fb b.sp{color:#8a1f14}.mq-fb .good{color:#1d5e20;font-weight:700}.mq-fb .bad{color:#8f1d12;font-weight:700}' +
    '.mq-sum ul{margin:6px 0 0;padding-left:20px}';

  // ======================= sound =======================
  var AC = null, MASTER = null, sfxOn = true, musicOn = true, music = null, voice = null;
  function ac() {
    if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); MASTER = AC.createDynamicsCompressor(); MASTER.connect(AC.destination); } catch (e) { return null; } }
    if (AC.state === 'suspended') AC.resume(); return AC;
  }
  function env(g, t, a, peak, d, rel) { g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(peak, t + a); g.gain.setValueAtTime(peak, t + Math.max(a, d - rel)); g.gain.exponentialRampToValueAtTime(0.0001, t + d); }
  function osc(type, f, t, d, peak, dest, opts) {
    var a = ac(); if (!a) return; opts = opts || {};
    var o = a.createOscillator(), g = a.createGain(); o.type = type; o.frequency.setValueAtTime(f, t);
    if (opts.glide) o.frequency.exponentialRampToValueAtTime(opts.glide, t + d);
    if (opts.detune) o.detune.value = opts.detune;
    env(g, t, opts.attack || 0.01, peak, d, opts.release || d * 0.4); o.connect(g); g.connect(dest || MASTER); o.start(t); o.stop(t + d + 0.05);
  }
  function noiseBurst(t, d, peak, ftype, freq, dest) {
    var a = ac(); if (!a) return; var b = a.createBuffer(1, Math.ceil(a.sampleRate * d), a.sampleRate), ch = b.getChannelData(0);
    for (var i = 0; i < ch.length; i++) ch[i] = Math.random() * 2 - 1;
    var s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(); s.buffer = b; f.type = ftype || 'lowpass'; f.frequency.value = freq || 800;
    env(g, t, 0.005, peak, d, d * 0.8); s.connect(f); f.connect(g); g.connect(dest || MASTER); s.start(t);
  }
  // brass: detuned saws through an opening low-pass (a trumpet)
  function brass(f, t, d, peak) {
    var a = ac(); if (!a) return; var lp = a.createBiquadFilter(), g = a.createGain();
    lp.type = 'lowpass'; lp.Q.value = 2; lp.frequency.setValueAtTime(500, t); lp.frequency.linearRampToValueAtTime(3200, t + 0.06); lp.frequency.linearRampToValueAtTime(1800, t + d);
    env(g, t, 0.02, peak, d, 0.12); lp.connect(g); g.connect(MASTER);
    [-7, 0, 7].forEach(function (dt) { var o = a.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f; o.detune.value = dt; o.connect(lp); o.start(t); o.stop(t + d + 0.05); });
  }
  function timpani(t, f) { osc('sine', f || 98, t, 0.6, 0.35, null, { glide: (f || 98) * 0.8, attack: 0.005 }); noiseBurst(t, 0.08, 0.15, 'lowpass', 400); }
  function cymbal(t) { noiseBurst(t, 1.2, 0.09, 'highpass', 6000); }
  function hz(m) { return 440 * Math.pow(2, (m - 69) / 12); }
  var SFX = {
    blip: function (t) { osc('square', 880, t, 0.06, 0.05); },
    gallop: function (t) { for (var i = 0; i < 7; i++) noiseBurst(t + i * 0.1, 0.05, 0.18, 'lowpass', 350 + (i % 2) * 150); },
    crash: function (t) { noiseBurst(t, 0.6, 0.35, 'lowpass', 1200); osc('square', 110, t, 0.4, 0.08, null, { glide: 55 }); timpani(t + 0.12, 73); },
    victory: function (t) { [67, 72, 76, 79].forEach(function (m, i) { brass(hz(m), t + i * 0.09, 0.14, 0.07); }); timpani(t, 98); },
    laugh: function (t) { [52, 50, 52, 50].forEach(function (m, i) { osc('sawtooth', hz(m), t + i * 0.13, 0.1, 0.05); }); },
    fanfare: function (t) {                    // trumpet call: triplet pick-up, held tonic, rising arpeggio, drum roll + cymbal
      var seq = [[67, 0, 0.12], [67, 0.13, 0.12], [67, 0.26, 0.12], [72, 0.4, 0.5], [67, 0.95, 0.16], [72, 1.12, 0.16], [76, 1.29, 0.16], [79, 1.46, 0.9]];
      seq.forEach(function (n) { brass(hz(n[0]), t + n[1], n[2], 0.085); brass(hz(n[0] - 12), t + n[1], n[2], 0.04); });
      for (var i = 0; i < 6; i++) timpani(t + 0.4 + i * 0.07, 98);
      timpani(t + 1.46, 98); timpani(t + 1.46, 73); cymbal(t + 1.46);
    },
    equip: function (t) { osc('triangle', 1568, t, 0.25, 0.08); osc('triangle', 2093, t + 0.07, 0.35, 0.07); },
    end: function (t) { [60, 64, 67, 72, 67, 72, 76, 79].forEach(function (m, i) { brass(hz(m), t + i * 0.13, i === 7 ? 1 : 0.16, 0.08); }); timpani(t, 98); cymbal(t + 0.91); }
  };
  function sfx(n) { var a = ac(); if (sfxOn && a && SFX[n]) SFX[n](a.currentTime + 0.01); }
  function playVoice(src) {
    if (!sfxOn || !src) return; try { if (voice) voice.pause(); voice = new Audio(src); voice.play().catch(function () {}); } catch (e) {}
  }

  // ---- music: Cantiga 100, "Santa María, strela do día" (Alfonso X, 13th century; public domain).
  // Pitches read from the Escorial musicians' codex [E] (MS b.I.2, ff. 110r-110v; facsimile pbm.com/~lindahl/cantigas/
  // facsimiles/E/217 + 218), every staff checked note by note; A. Casson's Cantigas de Santa Maria for Singers consulted
  // for doubtful readings (C clef on line 2 / F clef on the middle line). The manuscript does not fix the rhythm: the 6/8 rhythm (long notes = 2-3
  // eighths, short = 1) and the arrangement (shawm, voice a fifth below, drone, tabor, bells) are this course's own.
  // [midi, eighths]; D Dorian. Form: refrain - stanza (two paired lines, twice) - volta (= refrain tune) - refrain.
  var REFRAIN = [[69, 2], [67, 1], [65, 2], [64, 1], [64, 3],                         // San-ta Ma-rí-a,
                 [65, 2], [67, 1], [69, 3], [62, 3], [62, 3],                         // Stre-la do dí-a,
                 [69, 2], [67, 1], [65, 2], [64, 1], [62, 3],                         // mós-tra-nos ví-a
                 [64, 2], [65, 1], [64, 2], [62, 1], [60, 3], [62, 3], [62, 6]];      // pe-ra Déus e nos guí-a.
  var VERSE = [[67, 2], [69, 1], [71, 2], [71, 1], [72, 2], [71, 1], [69, 2], [71, 1], [67, 3], [67, 3],   // Ca ve-er fa-ze-los e-rra-dos
               [67, 2], [69, 1], [71, 2], [71, 1], [72, 2], [71, 1], [69, 2], [67, 1], [69, 3], [69, 3],   // que per-der fo-ran per pe-ca-dos
               [71, 2], [72, 1], [74, 2], [71, 1], [72, 2], [74, 1], [72, 3], [69, 2], [71, 1], [71, 3], [71, 6], // en-ten-der de que mui cul-pa-dos son;
               [71, 2], [71, 1], [71, 2], [72, 1], [71, 2], [69, 1], [71, 2], [67, 1], [67, 6]];  // mais per ti son per-dõ-a-dos
  var TUNE = REFRAIN.concat(VERSE, REFRAIN, REFRAIN);
  var EIGHTH = 60 / (68 * 3);               // dotted quarter = 68
  var MUSIC_SRC = null;
  var AWARD_SRC = null;
  function playClip(src, vol) { if (!sfxOn) return; try { var au = new Audio(src); au.volume = vol || 1; au.play().catch(function () {}); } catch (e) {} }
  var REC = null;   // POC 2026-12-11: David's pick, ElevenLabs Cantiga 100 version 2, looped, instead of the synth
  function startMusic() {
    if (MUSIC_SRC) { if (music) return; REC = REC || new Audio(MUSIC_SRC); REC.loop = true; REC.volume = 0.45; REC.play().catch(function () {});
      music = { stop: function () { try { REC.pause(); } catch (e) {} } }; return; }
    var a = ac(); if (!a || music) return;
    var bus = a.createGain(); bus.gain.value = 0.9; bus.connect(MASTER);
    // drone (hurdy-gurdy): D3 + A3 + D4, slow swell
    var drone = a.createGain(); drone.gain.value = 0.0001; drone.gain.linearRampToValueAtTime(0.035, a.currentTime + 2); drone.connect(bus);
    var dlp = a.createBiquadFilter(); dlp.type = 'lowpass'; dlp.frequency.value = 900; dlp.connect(drone);
    var drones = [50, 57, 62].map(function (m, i) { var o = a.createOscillator(); o.type = i === 2 ? 'triangle' : 'sawtooth'; o.frequency.value = hz(m); o.detune.value = (i - 1) * 4; o.connect(dlp); o.start(); return o; });
    var vib = a.createOscillator(), vibg = a.createGain(); vib.frequency.value = 5.2; vibg.gain.value = 14; vib.connect(vibg); vib.start();
    var state = { idx: 0, next: a.currentTime + 0.2, beat: 0 };
    function shawm(m, t, d, peak) {                      // reedy lead: two saws, band-pass, vibrato
      var bp = a.createBiquadFilter(), g = a.createGain(); bp.type = 'bandpass'; bp.frequency.value = hz(m) * 2.2; bp.Q.value = 0.9;
      env(g, t, 0.03, peak, d, Math.min(0.12, d * 0.4)); bp.connect(g); g.connect(bus);
      [-6, 6].forEach(function (dt) { var o = a.createOscillator(); o.type = 'sawtooth'; o.frequency.value = hz(m); o.detune.value = dt; vibg.connect(o.detune); o.connect(bp); o.start(t); o.stop(t + d + 0.05); });
    }
    function tabor(t, accent) { noiseBurst(t, 0.12, accent ? 0.22 : 0.1, 'lowpass', accent ? 280 : 900, bus); if (accent) osc('sine', 110, t, 0.15, 0.12, bus, { glide: 70 }); }
    function bell(t, m) { osc('sine', hz(m), t, 1.4, 0.05, bus, { attack: 0.002 }); osc('sine', hz(m) * 2.76, t, 0.6, 0.02, bus, { attack: 0.002 }); }
    var timer = setInterval(function () {
      while (state.next < a.currentTime + 0.25) {
        var i = state.idx % TUNE.length, n = TUNE[i], t = state.next, d = n[1] * EIGHTH;
        var inRefrain = i < REFRAIN.length || i >= 2 * REFRAIN.length + VERSE.length;   // the volta is played by the lead alone
        shawm(n[0], t, d * 0.95, 0.07);
        if (inRefrain) shawm(n[0] - 7, t, d * 0.95, 0.035);   // second voice a fifth below
        var pos = state.beat % 6;
        for (var k = 0; k < n[1]; k++) { var p = (pos + k) % 6; if (p === 0) tabor(t + k * EIGHTH, true); else if (p === 3) tabor(t + k * EIGHTH, false); }
        if (i === 0 || i === REFRAIN.length || i === REFRAIN.length + VERSE.length || i === 2 * REFRAIN.length + VERSE.length) bell(t, 74);
        state.beat += n[1]; state.next += d; state.idx++;
      }
    }, 60);
    music = { stop: function () {
      clearInterval(timer); var now = a.currentTime;
      drone.gain.cancelScheduledValues(now); drone.gain.setValueAtTime(drone.gain.value, now); drone.gain.linearRampToValueAtTime(0.0001, now + 0.4);
      bus.gain.setValueAtTime(bus.gain.value, now); bus.gain.linearRampToValueAtTime(0.0001, now + 0.4);
      setTimeout(function () { drones.forEach(function (o) { try { o.stop(); } catch (e) {} }); try { vib.stop(); } catch (e) {} bus.disconnect(); }, 600);
    } };
  }
  function stopMusic() { if (music) { music.stop(); music = null; } }

  // ======================= drawing =======================
  // R draws on the 320x180 design grid at half-unit precision (= one device pixel of the 640x360 canvas).
  function snap(v) { return Math.round(v * 2) / 2; }
  var OUTLINE = false;   // when true, R draws a dark outline pass (each rect grown by half a unit)
  function R(c, x, y, w, h, col) {
    if (OUTLINE) { c.fillStyle = OUT; c.fillRect(snap(x) - 0.5, snap(y) - 0.5, snap(w) + 1, snap(h) + 1); return; }
    c.fillStyle = col; c.fillRect(snap(x), snap(y), snap(w), snap(h));
  }
  function line(c, x0, y0, x1, y1, col, th) {
    th = th || 1; var n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 2);
    for (var i = 0; i <= n; i++) { var t = n ? i / n : 0; R(c, x0 + (x1 - x0) * t - th / 2, y0 + (y1 - y0) * t - th / 2, th, th, col); }
  }
  function outlined(fn) { OUTLINE = true; fn(); OUTLINE = false; fn(); }

  var BG = null;   // painted background (POC 2026-12-11)
  function drawPainted(c){
    if (!BG || !BG.complete || !BG.naturalWidth) return false;
    var iw = BG.naturalWidth, ih = BG.naturalHeight, want = W / H, sw = iw, sh = iw / want;
    if (sh > ih) { sh = ih; sw = ih * want; }
    var sx = (iw - sw) / 2, sy = (ih - sh) * (BG_Y == null ? 0.5 : BG_Y);
    c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high';
    c.drawImage(BG, sx, sy, sw, sh, 0, 0, W, H);
    return true;
  }
  var BG_Y = null;
  function drawSky(c, t) {
    var top = [74, 150, 214], bot = [196, 228, 246];
    for (var i = 0; i < 28; i++) { var k = i / 27; R(c, 0, i * 2.5, W, 2.5, 'rgb(' + top.map(function (v, j) { return Math.round(v + (bot[j] - v) * k); }).join(',') + ')'); }
    for (var r = 14; r > 6; r -= 2) { c.fillStyle = 'rgba(255,230,140,' + (0.06 + (14 - r) * 0.03) + ')'; c.beginPath(); c.arc(276, 22, r, 0, 6.3); c.fill(); }
    R(c, 270, 16, 12, 12, '#ffdf6e'); R(c, 268, 18, 16, 8, '#ffdf6e'); R(c, 272, 14, 8, 16, '#ffdf6e'); R(c, 272, 17, 4, 3, '#fff4c0');
    [[40, 18, 1], [150, 10, 0.8], [220, 30, 1.2]].forEach(function (cl, k) {
      var x = ((cl[0] + t * (0.004 + k * 0.002)) % (W + 60)) - 30, s = cl[2];
      R(c, x, cl[1], 28 * s, 6, '#ffffff'); R(c, x + 6 * s, cl[1] - 4, 15 * s, 5, '#ffffff'); R(c, x + 14 * s, cl[1] - 2, 9 * s, 3, '#ffffff');
      R(c, x + 2, cl[1] + 5, 24 * s, 1.5, '#d9e9f5'); R(c, x + 4, cl[1] + 6.5, 18 * s, 1, '#c6dcee');
    });
  }
  function drawLand(c, t) {
    R(c, 0, 64, W, 10, '#9cae6a');
    for (var x = 0; x < W; x += 9) R(c, x, 62 + Math.round(Math.sin(x * 0.15) * 1.5), 6, 3, '#8fa35f');
    for (var x2 = 0; x2 < W; x2 += 3) R(c, x2, 72, 1.5, 0.5, '#7f9353');
    [[30, 54], [70, 56], [110, 55]].forEach(function (p, k) {   // distant windmills, sails turning slowly
      R(c, p[0], p[1], 4, 9, '#f2efe6'); R(c, p[0] + 3, p[1], 1, 9, '#d6d0c0'); R(c, p[0] - 1, p[1] - 2, 6, 2.5, '#4a3b2c');
      var a = t / 900 + k; for (var s = 0; s < 4; s++) { var aa = a + s * 1.5708; line(c, p[0] + 2, p[1] - 1, p[0] + 2 + Math.cos(aa) * 6, p[1] - 1 + Math.sin(aa) * 6, '#5a4a38', 0.5); }
    });
    R(c, 0, 74, W, H - 74, '#d7b35a');
    for (var y = 74; y < H; y += 2) { var shade = y < 110 ? '#cda852' : '#c79f48'; for (var x3 = ((y / 2) % 2) * 2; x3 < W; x3 += 4) R(c, x3, y, 1, 0.5, shade); }
    for (var y2 = 80; y2 < H; y2 += 7) R(c, 0, y2, W, 0.5, 'rgba(160,120,40,.35)');
    for (var yy = 112; yy < H; yy += 1) {   // the road, with darker edges and wheel ruts
      var w = 30 + (yy - 112) * 1.6, cx = 230 - (yy - 112) * 1.9;
      R(c, cx - w / 2, yy, w, 1, '#ead6a2'); R(c, cx - w / 2, yy, 1, 1, '#c9b07a'); R(c, cx + w / 2 - 1, yy, 1, 1, '#c9b07a');
      if (yy % 3 === 0) { R(c, cx - w * 0.22, yy, 0.5, 1, '#d8c08a'); R(c, cx + w * 0.22, yy, 0.5, 1, '#d8c08a'); }
    }
    [[18, 98], [130, 92], [300, 150], [176, 160], [60, 120], [290, 100]].forEach(function (b) {
      R(c, b[0], b[1], 9, 4, '#6f8540'); R(c, b[0] + 1, b[1] - 2, 6, 2, '#86a04f'); R(c, b[0] + 2, b[1] - 3, 2, 1, '#9bb563'); R(c, b[0], b[1] + 4, 9, 0.5, 'rgba(60,40,10,.35)');
    });
  }

  // ---------- painted figures (POC 2026-12-11): smooth shaded shapes instead of pixel blocks; same anchors + sizes ----------
  var TAU = Math.PI * 2;
  function sh(c, fill, stroke, w, fn) {
    c.beginPath(); fn();
    if (fill) { c.fillStyle = fill; c.fill(); }
    if (stroke !== false) { c.lineWidth = (w || 0.45) * 0.65; c.strokeStyle = stroke || OUT; c.lineJoin = 'round'; c.lineCap = 'round'; c.stroke(); }
  }
  function lg(c, x0, y0, x1, y1, cols) { var g = c.createLinearGradient(x0, y0, x1, y1); cols.forEach(function (s, i) { g.addColorStop(i / (cols.length - 1), s); }); return g; }
  function ell(c, x, y, rx, ry, col) { c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); c.fillStyle = col; c.fill(); }
  function stroke(c, col, w, fn) { c.beginPath(); fn(); c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke(); }
  function limb(c, pts, w, col) {   // a jointed limb: dark outline, then colour on top
    var go = function () { c.moveTo(pts[0][0], pts[0][1]); for (var i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]); };
    stroke(c, OUT, w + 0.5, go); stroke(c, col, w, go);
  }
  function metal(c, x0, y0, x1, y1) { return lg(c, x0, y0, x1, y1, ['#fff7e8', '#d3cbbd', '#9c9282', '#ece2cf']); }
  function star5(c, x, y, r, col) {
    c.beginPath(); for (var i = 0; i < 10; i++) { var a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r; c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
    c.closePath(); c.fillStyle = col; c.fill(); c.lineWidth = 0.3; c.strokeStyle = '#8a5a00'; c.stroke();
  }

  function drawWindmill(c, cx, by, ang, mode) {
    var dark = mode === 'mystery', top = by - 44;
    ell(c, cx + 3, by, 17, 2.2, 'rgba(60,40,15,.30)');
    // tower: whitewashed, tapered, lit from the right (the sun)
    sh(c, dark ? lg(c, cx - 13, 0, cx + 13, 0, ['#1a1422', '#2e2540', '#3a2f4f', '#241c31']) : lg(c, cx - 13, 0, cx + 13, 0, ['#bdb39d', '#e6dfcf', '#fbf8f0', '#efe9dc']), OUT, 0.55, function () {
      c.moveTo(cx - 9, top); c.lineTo(cx + 9, top); c.quadraticCurveTo(cx + 11.5, by - 20, cx + 13, by); c.lineTo(cx - 13, by); c.quadraticCurveTo(cx - 11.5, by - 20, cx - 9, top); c.closePath();
    });
    if (!dark) {
      for (var k = 0; k < 6; k++) stroke(c, 'rgba(150,135,110,.25)', 0.35, function () { var y = top + 6 + k * 6.5, w = 9 + (y - top) / 44 * 4; c.moveTo(cx - w + 1.5, y); c.lineTo(cx - w + 6 + (k % 3) * 2, y + 0.4); });
      sh(c, lg(c, 0, by - 12, 0, by, ['#7a5a3c', '#5a3f28']), OUT, 0.45, function () { c.moveTo(cx - 3.5, by); c.lineTo(cx - 3.5, by - 8.5); c.arc(cx, by - 8.5, 3.5, Math.PI, 0); c.lineTo(cx + 3.5, by); c.closePath(); });
      stroke(c, '#3e2a1a', 0.3, function () { c.moveTo(cx, by - 11.5); c.lineTo(cx, by); });
      ell(c, cx + 1.8, by - 5.5, 0.45, 0.45, '#d9b45a');
      [[top + 13, 2], [top + 25, 1.6]].forEach(function (w) { sh(c, '#2b241c', '#8a7a62', 0.5, function () { c.moveTo(cx - w[1], w[0] + 4); c.lineTo(cx - w[1], w[0]); c.arc(cx, w[0], w[1], Math.PI, 0); c.lineTo(cx + w[1], w[0] + 4); c.closePath(); }); });
    } else {
      // glowing eyes and a jagged grin: a windmill pretending to be a giant
      var gl = c.createRadialGradient(cx, top + 9, 0, cx, top + 9, 14); gl.addColorStop(0, 'rgba(255,70,50,.45)'); gl.addColorStop(1, 'rgba(255,70,50,0)');
      c.fillStyle = gl; c.fillRect(cx - 15, top - 5, 30, 28);
      sh(c, '#ff4b3e', '#120e18', 0.4, function () { c.moveTo(cx - 7.5, top + 7.5); c.lineTo(cx - 2, top + 8.5); c.lineTo(cx - 3, top + 10.5); c.lineTo(cx - 7, top + 9.5); c.closePath(); });
      sh(c, '#ff4b3e', '#120e18', 0.4, function () { c.moveTo(cx + 7.5, top + 7.5); c.lineTo(cx + 2, top + 8.5); c.lineTo(cx + 3, top + 10.5); c.lineTo(cx + 7, top + 9.5); c.closePath(); });
      ell(c, cx - 5, top + 9, 0.7, 0.7, '#ffd2a0'); ell(c, cx + 5, top + 9, 0.7, 0.7, '#ffd2a0');
      stroke(c, '#120e18', 0.9, function () { c.moveTo(cx - 5, top + 16); for (var i = 1; i <= 5; i++) c.lineTo(cx - 5 + i * 2, top + 16 + (i % 2 ? 1.5 : 0)); });
    }
    // conical roof
    sh(c, dark ? '#0f0b14' : lg(c, cx - 12, 0, cx + 12, 0, ['#3a2b1e', '#5e4630', '#7a5c3e', '#4a3826']), OUT, 0.55, function () {
      c.moveTo(cx - 12.5, top + 0.8); c.quadraticCurveTo(cx - 6, top - 8, cx, top - 12.5); c.quadraticCurveTo(cx + 6, top - 8, cx + 12.5, top + 0.8); c.closePath();
    });
    if (!dark) for (var r = 0; r < 4; r++) stroke(c, 'rgba(30,20,10,.35)', 0.3, function () { c.moveTo(cx - 10 + r * 6, top + 0.5); c.lineTo(cx - 1 + r * 0.6, top - 11); });
    // four lattice sails
    var hx = cx, hy = top + 2;
    for (var s = 0; s < 4; s++) {
      var a = ang + s * Math.PI / 2, ux = Math.cos(a), uy = Math.sin(a), px = -uy, py = ux;
      stroke(c, OUT, 2.1, function () { c.moveTo(hx, hy); c.lineTo(hx + ux * 39, hy + uy * 39); });
      stroke(c, dark ? '#2a2233' : '#6b4a2a', 1.3, function () { c.moveTo(hx, hy); c.lineTo(hx + ux * 39, hy + uy * 39); });
      var q = function (d, o) { return [hx + ux * d + px * o, hy + uy * d + py * o]; }, A1 = q(8, 1.5), A2 = q(38, 1.5), A3 = q(38, 6.8), A4 = q(8, 6.3);
      sh(c, dark ? 'rgba(58,47,71,.95)' : 'rgba(241,230,200,.93)', dark ? '#120e18' : '#6b4a2a', 0.45, function () { c.moveTo(A1[0], A1[1]); c.lineTo(A2[0], A2[1]); c.lineTo(A3[0], A3[1]); c.lineTo(A4[0], A4[1]); c.closePath(); });
      for (var d = 12; d < 38; d += 4) stroke(c, dark ? '#120e18' : 'rgba(107,74,42,.75)', 0.3, function () { var p1 = q(d, 1.5), p2 = q(d, 6.6); c.moveTo(p1[0], p1[1]); c.lineTo(p2[0], p2[1]); });
      stroke(c, dark ? '#120e18' : 'rgba(107,74,42,.6)', 0.25, function () { var p1 = q(8, 4), p2 = q(38, 4.1); c.moveTo(p1[0], p1[1]); c.lineTo(p2[0], p2[1]); });
    }
    sh(c, dark ? '#0f0b14' : lg(c, hx - 2.5, hy - 2.5, hx + 2.5, hy + 2.5, ['#8a7a62', '#3b3328']), OUT, 0.45, function () { c.arc(hx, hy, 2.6, 0, TAU); });
    ell(c, hx + 0.6, hy - 0.6, 0.8, 0.8, dark ? '#3a2f47' : '#c9b89a');
  }

  function drawGiant(c, cx, by, tilt) {
    c.save(); c.translate(cx, by); c.rotate(tilt || 0); c.translate(-cx, -by);
    ell(c, cx, by, 15, 2.2, 'rgba(60,40,15,.3)');
    var skin = lg(c, cx - 8, 0, cx + 8, 0, ['#a87048', '#d39a6c', '#b77d52']);
    limb(c, [[cx - 5, by - 18], [cx - 6, by - 9], [cx - 6.5, by - 1.5]], 4.6, '#4a3424');
    limb(c, [[cx + 5, by - 18], [cx + 6, by - 9], [cx + 6.5, by - 1.5]], 4.6, '#3e2b1d');
    sh(c, '#2a1d12', OUT, 0.4, function () { c.ellipse(cx - 7, by - 1, 4, 1.4, 0, 0, TAU); }); sh(c, '#2a1d12', OUT, 0.4, function () { c.ellipse(cx + 7.5, by - 1, 4, 1.4, 0, 0, TAU); });
    limb(c, [[cx - 12, by - 38], [cx - 16, by - 28], [cx - 15, by - 19]], 4.8, '#c98e62');
    sh(c, lg(c, cx - 13, 0, cx + 13, 0, ['#5f472b', '#8a6a44', '#6e5233']), OUT, 0.55, function () {
      c.moveTo(cx - 11, by - 42); c.quadraticCurveTo(cx, by - 45, cx + 11, by - 42); c.lineTo(cx + 13.5, by - 17); c.quadraticCurveTo(cx, by - 14.5, cx - 13.5, by - 17); c.closePath();
    });
    sh(c, '#4a3520', OUT, 0.4, function () { c.rect(cx - 13, by - 25, 26, 3); }); sh(c, '#d9b45a', OUT, 0.35, function () { c.rect(cx - 2, by - 25.4, 4, 3.8); });
    stroke(c, 'rgba(60,40,20,.5)', 0.35, function () { c.moveTo(cx - 6, by - 40); c.lineTo(cx - 7, by - 27); c.moveTo(cx + 5, by - 40); c.lineTo(cx + 6.5, by - 27); });
    // club arm
    limb(c, [[cx + 12, by - 38], [cx + 16, by - 30], [cx + 17, by - 22]], 4.8, '#c98e62');
    sh(c, lg(c, cx + 14, 0, cx + 22, 0, ['#5a3a1e', '#8a5e36', '#5a3a1e']), OUT, 0.5, function () { c.moveTo(cx + 16, by - 20); c.lineTo(cx + 15, by - 50); c.quadraticCurveTo(cx + 18.5, by - 61, cx + 22, by - 50); c.lineTo(cx + 18.5, by - 20); c.closePath(); });
    ell(c, cx + 17, by - 21, 2.3, 2.3, '#c98e62');
    // head, hair, beard, face
    sh(c, skin, OUT, 0.5, function () { c.ellipse(cx, by - 49, 7.2, 8, 0, 0, TAU); });
    sh(c, '#5a3d24', OUT, 0.45, function () { c.moveTo(cx - 7.5, by - 51); c.quadraticCurveTo(cx - 6, by - 59, cx, by - 58.5); c.quadraticCurveTo(cx + 6, by - 59, cx + 7.5, by - 51); c.quadraticCurveTo(cx + 3, by - 55, cx - 7.5, by - 51); c.closePath(); });
    sh(c, '#5a3d24', OUT, 0.45, function () { c.moveTo(cx - 7, by - 47); c.quadraticCurveTo(cx - 6, by - 38, cx, by - 37); c.quadraticCurveTo(cx + 6, by - 38, cx + 7, by - 47); c.quadraticCurveTo(cx, by - 43, cx - 7, by - 47); c.closePath(); });
    ell(c, cx - 2.8, by - 50.5, 1.4, 1.1, '#fff'); ell(c, cx + 2.8, by - 50.5, 1.4, 1.1, '#fff'); ell(c, cx - 2.6, by - 50.4, 0.7, 0.7, '#1a1a1a'); ell(c, cx + 3, by - 50.4, 0.7, 0.7, '#1a1a1a');
    stroke(c, '#3a2414', 0.6, function () { c.moveTo(cx - 5, by - 53.5); c.lineTo(cx - 1.2, by - 52.6); c.moveTo(cx + 5, by - 53.5); c.lineTo(cx + 1.2, by - 52.6); });
    stroke(c, '#3a2414', 0.6, function () { c.moveTo(cx - 2.5, by - 44.5); c.quadraticCurveTo(cx, by - 45.6, cx + 2.5, by - 44.5); });
    c.restore();
  }

  function drawSancho(c, x0, y0, t) {
    c.save(); c.translate(x0, y0); c.scale(1.5, 1.5);
    var bob = Math.floor(t / 300) % 2 * 0.5, grey = lg(c, 0, -10, 0, -2, ['#a9a6a0', '#8a8781', '#6c6964']);
    ell(c, 0, 0, 11, 1.4, 'rgba(60,40,15,.28)');
    [[-8, -1], [-4, 0.5], [2, -0.5], [5, 0.8]].forEach(function (l, i) { limb(c, [[l[0], -6], [l[0] + l[1] * 0.4, -3], [l[0] + l[1] * 0.2, -0.4]], 1.6, i % 2 ? '#7a7772' : '#66635e'); });
    sh(c, '#4a4743', OUT, 0.35, function () { c.moveTo(-9.5, -7.5); c.quadraticCurveTo(-12.5, -6, -11.6, -2.5); c.quadraticCurveTo(-11, -5, -9.3, -6); c.closePath(); });
    sh(c, grey, OUT, 0.45, function () { c.ellipse(-1, -6.8, 9.3, 3.7, 0, 0, TAU); });
    sh(c, grey, OUT, 0.45, function () { c.moveTo(5.5, -8.5); c.quadraticCurveTo(7, -12, 8.2, -13); c.lineTo(11.3, -10.5); c.quadraticCurveTo(12, -9, 10.8, -8.5); c.lineTo(8.5, -8.8); c.quadraticCurveTo(7.6, -7, 6.6, -5.5); c.closePath(); });
    sh(c, '#9c9993', OUT, 0.35, function () { c.ellipse(7.4, -15.2, 0.75, 2.5, -0.35, 0, TAU); }); sh(c, '#8a8781', OUT, 0.35, function () { c.ellipse(9, -14.9, 0.75, 2.5, 0.25, 0, TAU); });
    ell(c, 11.2, -9.6, 0.9, 0.8, '#d8d4cc'); ell(c, 9.4, -11, 0.4, 0.4, '#1a1a1a');
    stroke(c, '#3e3b37', 0.6, function () { c.moveTo(5.8, -8.8); c.quadraticCurveTo(7, -11.5, 8.1, -12.7); });
    // Sancho: round, brown tunic, straw hat
    limb(c, [[-1, -11 - bob], [2, -9], [1, -6]], 1.8, '#5a4030');
    sh(c, lg(c, -4, 0, 4, 0, ['#7d532c', '#a57444', '#8a5e36']), OUT, 0.45, function () { c.moveTo(-3.5, -18.5 - bob); c.quadraticCurveTo(-6, -14 - bob, -4, -9.5 - bob); c.lineTo(4, -9.5 - bob); c.quadraticCurveTo(6, -14 - bob, 3.5, -18.5 - bob); c.closePath(); });
    sh(c, '#6e4a2a', false, 0, function () { c.rect(-4.6, -12.8 - bob, 9.2, 1.1); });
    limb(c, [[2.5, -16.5 - bob], [4.5, -13.5 - bob], [6.5, -12 - bob]], 1.4, '#a57444'); ell(c, 6.8, -11.9 - bob, 0.75, 0.75, '#e2b48c');
    sh(c, '#e2b48c', OUT, 0.4, function () { c.ellipse(0.2, -21.3 - bob, 2.6, 2.5, 0, 0, TAU); });
    ell(c, 1.4, -21.6 - bob, 0.38, 0.38, '#222'); ell(c, 1.6, -20.3 - bob, 0.7, 0.45, 'rgba(200,90,70,.45)');
    stroke(c, '#5a3a24', 0.35, function () { c.moveTo(0.3, -19.6 - bob); c.quadraticCurveTo(1.3, -19.2 - bob, 2.2, -19.8 - bob); });
    sh(c, lg(c, -6, 0, 6, 0, ['#c99a3e', '#ecc76a', '#d4a548']), OUT, 0.4, function () { c.ellipse(0, -23.4 - bob, 5.6, 1.1, 0, 0, TAU); });
    sh(c, '#ddb455', OUT, 0.4, function () { c.moveTo(-2.8, -23.6 - bob); c.quadraticCurveTo(-2.6, -27 - bob, 0, -27 - bob); c.quadraticCurveTo(2.6, -27 - bob, 2.8, -23.6 - bob); c.closePath(); });
    stroke(c, '#8f2a1e', 0.5, function () { c.moveTo(-2.7, -24.4 - bob); c.lineTo(2.7, -24.4 - bob); });
    c.restore();
  }

  function quijoteBody(c, st, A, f, t) {
    var hide = lg(c, 0, -19, 0, -9, ['#c9b69c', '#a8937b', '#7d6a54']), hdk = '#7a6852', mane = '#3a2f25';
    var sw = st.gallop ? (f ? [-3, 2, -2, 3] : [2, -3, 3, -2]) : [0, 0, 0, 0];
    ell(c, 0, 0, 16, 1.8, 'rgba(60,40,15,.28)');
    // legs: far pair darker, drawn first
    [[-8, sw[1], '#6d5c48'], [6, sw[3], '#6d5c48'], [-12, sw[0], hdk], [2, sw[2], hdk]].forEach(function (l) {
      var x = l[0], d = l[1]; limb(c, [[x, -11], [x + d * 0.6, -5.5], [x + d, -1]], 1.7, l[2]);
      sh(c, '#2a2219', OUT, 0.3, function () { c.ellipse(x + d + 0.3, -0.6, 1.3, 0.7, 0, 0, TAU); });
    });
    sh(c, mane, OUT, 0.35, function () { c.moveTo(-14, -16.5); c.bezierCurveTo(-17.8, -15, -17.4, -10, -17, -6.5); c.bezierCurveTo(-16.2, -9, -15.6, -12, -14.2, -14.4); c.closePath(); });
    // body: a thin old horse (Rocinante), ribs showing
    sh(c, hide, OUT, 0.5, function () {
      c.moveTo(7, -18.5); c.bezierCurveTo(3, -19.6, -6, -17.6, -11, -18.6); c.bezierCurveTo(-15.5, -18.6, -16, -14, -14.5, -11.5);
      c.bezierCurveTo(-12, -9.4, -6, -10.6, -1, -10); c.bezierCurveTo(4, -9.8, 8.6, -11, 9, -14.5); c.bezierCurveTo(9.2, -16.5, 8.5, -18, 7, -18.5); c.closePath();
    });
    [-7, -5, -3, -1].forEach(function (x) { stroke(c, 'rgba(90,70,50,.55)', 0.3, function () { c.moveTo(x, -16.2); c.quadraticCurveTo(x - 0.8, -13.5, x, -11.2); }); });
    stroke(c, 'rgba(255,245,220,.45)', 0.5, function () { c.moveTo(-10, -17.8); c.quadraticCurveTo(-4, -18.3, 4, -18.4); });
    // neck + long head
    sh(c, lg(c, 5, -27, 16, -16, ['#c9b69c', '#a8937b', '#8a765f']), OUT, 0.5, function () {
      c.moveTo(5, -17); c.bezierCurveTo(6, -21, 8, -24, 9.5, -26.5); c.bezierCurveTo(10.5, -27.8, 12, -27.5, 13, -26); c.lineTo(16.6, -21.8);
      c.bezierCurveTo(17, -21, 16.4, -20.2, 15.4, -20.3); c.lineTo(12.5, -21.2); c.bezierCurveTo(11, -21.5, 10.5, -20.5, 9.8, -18.5); c.bezierCurveTo(9.3, -16.5, 8.8, -14.5, 8.5, -13.5); c.closePath();
    });
    sh(c, '#a8937b', OUT, 0.35, function () { c.moveTo(10.4, -26.8); c.lineTo(10.2, -29.6); c.lineTo(11.9, -27.2); c.closePath(); });
    sh(c, mane, false, 0, function () { c.moveTo(4.6, -17.4); c.bezierCurveTo(5.8, -21.2, 7.6, -24.4, 9.4, -26.9); c.lineTo(8.6, -25.2); c.lineTo(8, -24.6); c.lineTo(7.2, -22.8); c.lineTo(6.4, -22.2); c.lineTo(5.6, -20); c.lineTo(4.8, -19.4); c.closePath(); });
    ell(c, 12.4, -24.4, 0.55, 0.55, '#111'); ell(c, 15.9, -21.2, 0.35, 0.3, '#3a2a1e');
    stroke(c, '#4a3020', 0.3, function () { c.moveTo(14.6, -21.6); c.lineTo(11.5, -23.3); c.lineTo(5, -24); });
    // saddle cloth + stirrup
    sh(c, lg(c, 0, -19, 0, -14, ['#8a3a28', '#6b2a1e']), OUT, 0.4, function () { c.moveTo(-6.6, -18.6); c.lineTo(2.6, -18.8); c.lineTo(2.1, -14.6); c.quadraticCurveTo(-2, -13.2, -6.1, -14.6); c.closePath(); });
    stroke(c, '#d9b45a', 0.35, function () { c.moveTo(-6, -14.9); c.quadraticCurveTo(-2, -13.6, 2, -14.9); });
    stroke(c, '#4a3020', 0.35, function () { c.moveTo(-2.6, -15); c.lineTo(-2.6, -11.4); }); sh(c, '#b08a3a', OUT, 0.25, function () { c.rect(-3.5, -11.6, 1.8, 0.8); });
    // the knight: long, thin, grey-bearded
    limb(c, [[-2.4, -18.6], [1, -15.6], [-2.4, -11.6]], 2.1, A.gaunt ? '#c7d0d8' : '#4a3a28');
    sh(c, A.breast ? metal(c, -5, -28, 2, -18) : lg(c, -5, 0, 2, 0, ['#5a4a30', '#7a6844', '#5f5036']), OUT, 0.45, function () {
      c.moveTo(-4.8, -18.4); c.lineTo(-4.3, -25.8); c.quadraticCurveTo(-3.4, -27.8, -1, -27.8); c.quadraticCurveTo(1.6, -27.8, 2, -25.8); c.lineTo(1.5, -18.4); c.closePath();
    });
    if (A.breast) { stroke(c, '#7d8790', 0.3, function () { c.moveTo(-1.6, -27); c.lineTo(-1.6, -19); c.moveTo(-4.4, -21.5); c.quadraticCurveTo(-1.6, -20.6, 1.6, -21.5); }); stroke(c, '#fff', 0.35, function () { c.moveTo(-3.8, -26); c.lineTo(-4.1, -19.5); }); }
    if (A.sword) { stroke(c, OUT, 1.3, function () { c.moveTo(-5.2, -17.2); c.lineTo(-8.4, -9.2); }); stroke(c, '#e6ecf1', 0.8, function () { c.moveTo(-5.2, -17.2); c.lineTo(-8.4, -9.2); }); sh(c, '#f2c14e', OUT, 0.3, function () { c.moveTo(-6.9, -18); c.lineTo(-3.6, -16.4); c.lineTo(-3.9, -15.8); c.lineTo(-7.2, -17.4); c.closePath(); }); }
    if (A.shield) {
      sh(c, metal(c, -11, -26, -3, -17), OUT, 0.45, function () { c.arc(-6.8, -21.6, 4.3, 0, TAU); });
      stroke(c, '#b3261e', 1, function () { c.moveTo(-6.8, -25); c.lineTo(-6.8, -18.2); c.moveTo(-10, -21.6); c.lineTo(-3.6, -21.6); });
      stroke(c, 'rgba(255,255,255,.8)', 0.4, function () { c.arc(-6.8, -21.6, 3.4, 3.6, 4.6); });
    }
    sh(c, '#e8e4da', OUT, 0.3, function () { c.ellipse(-1.1, -27.7, 2.5, 0.8, 0, 0, TAU); });
    limb(c, [[0.4, -26.2], [2.6, -23.4], [4.8, -24.2]], 1.4, A.breast ? '#b9c2cb' : '#6b5b3e');
    ell(c, 5, -24.2, 0.95, 0.95, A.gaunt ? '#dde4ea' : '#e2b48c');
    // lance (or a plain wooden pole before it is earned)
    if (A.lance) {
      stroke(c, OUT, 1.4, function () { c.moveTo(3, -23.6); c.lineTo(30, -29); }); stroke(c, '#9a7448', 0.8, function () { c.moveTo(3, -23.6); c.lineTo(30, -29); });
      sh(c, metal(c, 29, -31, 33, -28), OUT, 0.35, function () { c.moveTo(29.4, -30); c.lineTo(33.6, -29.6); c.lineTo(29.8, -28); c.closePath(); });
      sh(c, metal(c, 5, -26, 8, -22), OUT, 0.35, function () { c.moveTo(6, -25.8); c.lineTo(8.6, -24.6); c.lineTo(6.6, -22.6); c.closePath(); });
    } else { stroke(c, OUT, 1.2, function () { c.moveTo(3.5, -23.7); c.lineTo(18, -27); }); stroke(c, '#8a6a45', 0.7, function () { c.moveTo(3.5, -23.7); c.lineTo(18, -27); }); }
    // head
    sh(c, lg(c, -3, 0, 1.5, 0, ['#c99a72', '#e8bf98']), OUT, 0.4, function () { c.ellipse(-0.8, -30.5, 1.9, 2.4, 0, 0, TAU); });
    sh(c, '#e2b48c', OUT, 0.3, function () { c.moveTo(0.9, -31); c.lineTo(2.1, -29.7); c.lineTo(0.9, -29.5); c.closePath(); });
    sh(c, '#d9d5cc', OUT, 0.3, function () { c.moveTo(-2.4, -29.4); c.lineTo(1, -29.2); c.quadraticCurveTo(0.6, -27.4, -0.4, -25.4); c.quadraticCurveTo(-1.6, -27, -2.4, -29.4); c.closePath(); });
    ell(c, 0.3, -31, 0.35, 0.35, '#111');
    if (A.helmet) {   // the barber's basin he takes for Mambrino's helmet, with a red plume
      sh(c, '#c4342a', OUT, 0.3, function () { c.moveTo(-1, -35.6); c.bezierCurveTo(-2.5, -39.5, -4.6, -41, -6, -40.8); c.bezierCurveTo(-4.6, -39.4, -3.4, -37.4, -2.6, -35.2); c.closePath(); });
      sh(c, metal(c, -4, -36, 3, -31), OUT, 0.4, function () { c.moveTo(-3.6, -31.9); c.quadraticCurveTo(-3.4, -36.1, -0.5, -36.2); c.quadraticCurveTo(2.4, -36.1, 2.6, -31.9); c.closePath(); });
      sh(c, metal(c, -4.5, -32, 3.6, -31), OUT, 0.35, function () { c.ellipse(-0.5, -31.9, 4.2, 0.75, 0, 0, TAU); });
    } else {
      sh(c, '#9a9488', OUT, 0.35, function () { c.moveTo(-2.9, -31.4); c.quadraticCurveTo(-2.6, -33.8, -0.6, -33.6); c.quadraticCurveTo(1.2, -33.4, 1.1, -32); c.quadraticCurveTo(-0.8, -32.6, -2.9, -31.4); c.closePath(); });
    }
  }
  function drawQuijote(c, x, y, t, st) {
    c.save(); c.translate(x, y); if (st.rot) c.rotate(st.rot); c.scale(st.face * 1.5, 1.5);
    var f = st.gallop ? Math.floor(t / 90) % 2 : Math.floor(t / 400) % 2;
    quijoteBody(c, st, st.armor, f, t);
    if (st.newest) {
      var g = Math.floor(t / 110) % 7, gp = { helmet: [-1, -36], breast: [-2, -23], shield: [-7, -22], gaunt: [5, -24], lance: [30, -29], sword: [-6, -13] }[st.newest];
      if (gp && g < 4) star5(c, gp[0], gp[1] - g * 0.5, 0.9 + g * 0.25, '#fffbe0');
    }
    c.restore();
  }

  // large armour icons for the award ceremony (about 24x24 units, centred on 0,0)
  function drawPiece(c, key, x, y, s) {
    c.save(); c.translate(x, y); c.scale(s, s);
    var m = metal(c, -12, -12, 12, 12);
    if (key === 'helmet') {
      sh(c, '#c4342a', OUT, 0.5, function () { c.moveTo(-1, -9); c.bezierCurveTo(-4, -16, -9, -18, -12, -17); c.bezierCurveTo(-8, -14, -5, -10, -3.5, -8); c.closePath(); });
      sh(c, m, OUT, 0.6, function () { c.moveTo(-9, 3); c.quadraticCurveTo(-8.5, -9, 0, -9.5); c.quadraticCurveTo(8.5, -9, 9, 3); c.closePath(); });
      sh(c, m, OUT, 0.6, function () { c.ellipse(0, 3.2, 12, 2.4, 0, 0, TAU); });
      stroke(c, 'rgba(255,255,255,.85)', 0.8, function () { c.moveTo(-6, -1); c.quadraticCurveTo(-5.5, -6.5, -1, -7.5); });
    }
    if (key === 'breast') {
      sh(c, m, OUT, 0.6, function () { c.moveTo(-9, -10); c.quadraticCurveTo(-5, -7, 0, -8); c.quadraticCurveTo(5, -7, 9, -10); c.lineTo(11, -5); c.quadraticCurveTo(9, 4, 8, 10); c.quadraticCurveTo(0, 12.5, -8, 10); c.quadraticCurveTo(-9, 4, -11, -5); c.closePath(); });
      stroke(c, '#6d7882', 0.5, function () { c.moveTo(0, -7.5); c.lineTo(0, 11); c.moveTo(-8.5, 4); c.quadraticCurveTo(0, 6, 8.5, 4); });
      stroke(c, 'rgba(255,255,255,.85)', 0.8, function () { c.moveTo(-7, -5); c.quadraticCurveTo(-7.5, 2, -6, 8); });
    }
    if (key === 'shield') {
      sh(c, m, OUT, 0.6, function () { c.arc(0, 0, 11, 0, TAU); });
      stroke(c, '#b3261e', 2.6, function () { c.moveTo(0, -9); c.lineTo(0, 9); c.moveTo(-9, 0); c.lineTo(9, 0); });
      sh(c, '#f2c14e', OUT, 0.4, function () { c.arc(0, 0, 2, 0, TAU); });
      stroke(c, 'rgba(255,255,255,.85)', 0.9, function () { c.arc(0, 0, 9, 3.6, 4.7); });
    }
    if (key === 'gaunt') {
      [-6.5, 6.5].forEach(function (cx) {
        sh(c, m, OUT, 0.6, function () { c.moveTo(cx - 5, 8); c.lineTo(cx - 5.5, -3); c.quadraticCurveTo(cx - 5, -9, cx, -9); c.quadraticCurveTo(cx + 5, -9, cx + 5.5, -3); c.lineTo(cx + 5, 8); c.closePath(); });
        [-4, -1, 2].forEach(function (yy) { stroke(c, '#6d7882', 0.45, function () { c.moveTo(cx - 4.5, yy); c.quadraticCurveTo(cx, yy + 1, cx + 4.5, yy); }); });
        stroke(c, 'rgba(255,255,255,.85)', 0.7, function () { c.moveTo(cx - 3.5, 6); c.lineTo(cx - 3.8, -5); });
      });
    }
    if (key === 'lance') {
      stroke(c, OUT, 3.2, function () { c.moveTo(-12, 11); c.lineTo(9, -8); }); stroke(c, '#9a7448', 2.2, function () { c.moveTo(-12, 11); c.lineTo(9, -8); });
      sh(c, m, OUT, 0.5, function () { c.moveTo(8, -10); c.lineTo(14, -14); c.lineTo(10.5, -7); c.closePath(); });
      sh(c, m, OUT, 0.5, function () { c.moveTo(-7, 2); c.lineTo(-2, 1); c.lineTo(-5.5, 7); c.closePath(); });
    }
    if (key === 'sword') {
      sh(c, m, OUT, 0.5, function () { c.moveTo(-1.6, 4); c.lineTo(-1.6, -11); c.lineTo(0, -14); c.lineTo(1.6, -11); c.lineTo(1.6, 4); c.closePath(); });
      stroke(c, 'rgba(255,255,255,.9)', 0.5, function () { c.moveTo(-0.6, 3); c.lineTo(-0.6, -11); });
      sh(c, '#f2c14e', OUT, 0.45, function () { c.moveTo(-7, 4); c.quadraticCurveTo(0, 2.6, 7, 4); c.lineTo(7, 6); c.quadraticCurveTo(0, 5, -7, 6); c.closePath(); });
      sh(c, '#6b4a2a', OUT, 0.4, function () { c.rect(-1.3, 6, 2.6, 5); }); sh(c, '#f2c14e', OUT, 0.4, function () { c.arc(0, 12.4, 1.9, 0, TAU); });
    }
    c.restore();
  }
  function rays(c, cx, cy, t, alpha) {
    c.save(); c.translate(cx, cy); c.rotate(t / 1400);
    for (var i = 0; i < 16; i++) { c.rotate(Math.PI / 8); c.fillStyle = i % 2 ? 'rgba(255,214,102,' + alpha * 0.55 + ')' : 'rgba(255,246,214,' + alpha * 0.35 + ')'; c.beginPath(); c.moveTo(0, 0); c.lineTo(-7, -150); c.lineTo(7, -150); c.closePath(); c.fill(); }
    c.restore();
  }
  function sparkles(c, cx, cy, t, alpha) {
    for (var i = 0; i < 10; i++) { var a = i * 0.628 + t / 900, r = 34 + 6 * Math.sin(t / 160 + i); if ((Math.floor(t / 120) + i) % 3) { c.globalAlpha = alpha; star5(c, cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.8, 1.6, '#fff6d6'); c.globalAlpha = 1; } }
  }
  function stars(c, x, y, t) { for (var i = 0; i < 4; i++) { var a = t / 200 + i * 1.57; star5(c, x + Math.cos(a) * 9, y + Math.sin(a) * 2.5, 1.8, '#ffe066'); } }
  function dust(c, x, y, k) { for (var i = 0; i < 6; i++) { c.globalAlpha = 0.55 - i * 0.06; ell(c, x - 10 + i * 4 + k, y - (i % 2) * 2 - k / 3, 2.6 + i * 0.3, 1.6 + i * 0.2, '#efe0bc'); } c.globalAlpha = 1; }

  // ======================= the game =======================
  function Game(root, cfg) {
    var self = this; this.cfg = cfg; this.root = root;
    root.classList.add('mq');
    root.innerHTML =
      '<div class="mq-hud"><div class="mq-slots" aria-label="Armour earned"></div><div class="mq-count"></div>' +
      '<div><button type="button" class="mq-small" data-k="music">&#9835; Music: on</button> <button type="button" class="mq-small" data-k="sfx">&#128266; Sound: on</button></div></div>' +
      '<div class="mq-stage"><canvas class="mq-cv" width="' + W * SCALE + '" height="' + H * SCALE + '" role="img" aria-label="Don Quijote on Rocinante and Sancho Panza on the plain of La Mancha, facing a windmill"></canvas>' +
      '<div class="mq-banner" hidden><span class="who"></span><span class="form" lang="es"></span><span class="inf"></span></div>' +
      '<div class="mq-say" hidden><b lang="es"></b><span></span></div>' +
      '<div class="mq-award" hidden aria-live="polite"><span class="k">&iexcl;NUEVA PIEZA! &middot; NEW PIECE</span><span class="n"></span><span class="e" lang="es"></span></div>' +
      '<div class="mq-title"><h3>Los molinos de viento</h3><p>Each shape on the plain carries a banner with a verb form. Read it before you act!</p>' +
      '<div class="mq-rules"><div class="ok">&#10004; <b>Right form?</b> It is a real giant: <b>CHARGE!</b></div>' +
      '<div class="no">&#10008; <b>Wrong form?</b> It is a windmill in disguise: <b>TURN AWAY</b> and win a piece of armour.</div>' +
      '<div class="tip">Do not fall for false forms, the way Don Quijote did!</div></div>' +
      '<button type="button" class="mq-go">&#9654; Start &middot; Empezar</button></div></div>' +
      '<div class="mq-bar"><button type="button" class="mq-btn turn" disabled>&#8617; Turn away</button><button type="button" class="mq-btn charge" disabled>&#9876; &iexcl;Al ataque! &middot; Charge</button>' +
      '<div class="mq-keys">Keys: &larr; turn away &middot; &rarr; or Space charge</div></div>' +
      '<div class="mq-fb" role="status" aria-live="polite">Press <strong>Start</strong>. Sancho will warn you: <b class="sp">&iquest;Gigante o molino?</b> (Giant or windmill?)</div>';
    this.cv = root.querySelector('canvas'); this.c = this.cv.getContext('2d'); this.c.imageSmoothingEnabled = true;
    this.banner = root.querySelector('.mq-banner'); this.say = root.querySelector('.mq-say'); this.award = root.querySelector('.mq-award');
    this.fb = root.querySelector('.mq-fb'); this.title = root.querySelector('.mq-title');
    this.bTurn = root.querySelector('.mq-btn.turn'); this.bCharge = root.querySelector('.mq-btn.charge');
    this.slots = root.querySelector('.mq-slots'); this.count = root.querySelector('.mq-count');
    ARMOR.forEach(function (a) { var s = document.createElement('span'); s.className = 'mq-slot'; s.textContent = a.en; s.title = a.en + ' · ' + a.es; self.slots.appendChild(s); });
    this.reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var AB0 = cfg.audioBase || '../../audio/';
    MUSIC_SRC = cfg.music || (AB0 + 'game/molinos-cantiga100.mp3'); AWARD_SRC = cfg.award || (AB0 + 'game/molinos-nueva-pieza.mp3');
    BG = new Image(); BG.src = cfg.bg || (AB0 + '../img/game/molinos-llanura.jpg'); BG_Y = cfg.bgY;
    this.giantClip = cfg.giantSrc || ((cfg.audioBase || '../../audio/') + (cfg.giantClip || 'game/molinos-he-perdido.mp3'));
    root.querySelector('.mq-go').addEventListener('click', function () { self.start(); });
    this.bTurn.addEventListener('click', function () { self.choose('turn'); });
    this.bCharge.addEventListener('click', function () { self.choose('charge'); });
    root.querySelector('[data-k="music"]').addEventListener('click', function (e) { musicOn = !musicOn; e.currentTarget.innerHTML = '&#9835; Music: ' + (musicOn ? 'on' : 'off'); if (musicOn) startMusic(); else stopMusic(); });
    root.querySelector('[data-k="sfx"]').addEventListener('click', function (e) { sfxOn = !sfxOn; e.currentTarget.innerHTML = (sfxOn ? '&#128266; Sound: on' : '&#128263; Sound: off'); if (!sfxOn && voice) voice.pause(); });
    root.addEventListener('keydown', function (e) {
      if (self.state !== 'ask') return;
      if (e.key === 'ArrowLeft') { e.preventDefault(); self.choose('turn'); }
      else if (e.key === 'ArrowRight' || e.key === ' ') { e.preventDefault(); self.choose('charge'); }
    });
    root.tabIndex = -1;
    this.reset(); this.visible = true;
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { self.visible = es[0].isIntersecting; if (!self.visible) stopMusic(); else if (musicOn && self.started) startMusic(); }).observe(root);
    var loop = function (ts) { if (self.visible) self.draw(ts); requestAnimationFrame(loop); };
    requestAnimationFrame(loop);
  }
  Game.prototype.reset = function () {
    var items = this.cfg.items.map(function (it, i) { return Object.assign({ id: i }, it); });
    for (var i = items.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = items[i]; items[i] = items[j]; items[j] = t; }
    var firstWrong = items.findIndex(function (x) { return !x.ok; }); if (firstWrong > 0) items.unshift(items.splice(firstWrong, 1)[0]);
    for (var k = 2; k < items.length; k++) if (items[k].ok === items[k - 1].ok && items[k].ok === items[k - 2].ok) { var m = items.findIndex(function (x, n) { return n > k && x.ok !== items[k].ok; }); if (m > 0) { var tmp = items[k]; items[k] = items[m]; items[m] = tmp; } }
    this.queue = items; this.armor = {}; this.newest = null; this.nArmor = 0; this.firstTry = 0; this.missed = []; this.seenIds = {};
    this.state = 'title'; this.qx = 80; this.qy = 158; this.face = 1; this.rot = 0; this.anim = null; this.mode = 'mystery'; this.tilt = 0; this.awardFx = null; this.dazed = 0; this.flash = 0;
    this.say.hidden = true; this.award.hidden = true; this.renderSlots(); this.count.textContent = '';
  };
  Game.prototype.renderSlots = function () { var self = this; [].forEach.call(this.slots.children, function (s, i) { s.className = 'mq-slot' + (self.armor[ARMOR[i].key] ? ' on' : ''); }); };
  Game.prototype.start = function () { ac(); sfx('blip'); this.started = true; if (musicOn) startMusic(); this.title.hidden = true; this.next(); try { this.root.focus({ preventScroll: true }); } catch (e) {} };
  Game.prototype.next = function () {
    if (!this.queue.length) return this.finish();
    this.cur = this.queue.shift(); this.mode = 'mystery'; this.tilt = 0; this.state = 'ask'; this.qx = 80; this.qy = 158; this.face = 1; this.rot = 0; this.say.hidden = true;
    var b = this.banner; b.hidden = false; b.querySelector('.who').textContent = this.cur.who; b.querySelector('.form').textContent = this.cur.form; b.querySelector('.inf').textContent = '(' + this.cur.inf + ')';
    this.bTurn.disabled = this.bCharge.disabled = false;
    this.count.textContent = 'Shapes left on the plain: ' + (this.queue.length + 1);
    this.fb.innerHTML = '<b class="sp">Sancho:</b> &iquest;Gigante o molino? Look closely, se&ntilde;or! Is <strong lang="es">' + this.cur.who + ' ' + this.cur.form + '</strong> the right form of <em lang="es">' + this.cur.inf + '</em>?';
  };
  Game.prototype.showSay = function (es, en) { this.say.querySelector('b').textContent = es; this.say.querySelector('span').textContent = en; this.say.hidden = false; };
  Game.prototype.choose = function (act) {
    if (this.state !== 'ask') return;
    var it = this.cur, self = this, first = !this.seenIds[it.id]; this.seenIds[it.id] = 1;
    this.bTurn.disabled = this.bCharge.disabled = true; this.state = 'anim'; sfx('blip');
    var right = (act === 'turn' && !it.ok) || (act === 'charge' && it.ok);
    if (right && first) this.firstTry++;
    if (!right) { this.missed.push(it); this.queue.splice(Math.min(2, this.queue.length), 0, Object.assign({}, it)); }
    var full = '<strong lang="es">' + it.who + ' ' + it.form + '</strong>', Rm = this.reduced;
    if (act === 'charge') {
      sfx('gallop');
      this.animate(Rm ? 200 : 750, function (k) { self.qx = 80 + 110 * k; self.gallop = true; }, function () {
        self.gallop = false;
        if (!it.ok) {
          self.mode = 'mill'; sfx('crash'); self.flash = 1; self.banner.hidden = true;
          self.fb.innerHTML = '<span class="bad">&iexcl;Ay! It was only a windmill.</span> ' + full + ' is wrong: the right form is <strong lang="es">' + it.who + ' ' + it.fix + '</strong>. ' + it.why + ' <em>It will come back for a second look.</em>';
          self.animate(Rm ? 200 : 950, function (k) { self.qx = 190 - 110 * k; self.qy = 158 - Math.sin(k * Math.PI) * 36; self.rot = Rm ? 0 : -k * Math.PI * 2; }, function () {
            self.qy = 158; self.rot = 0; self.dazed = 1;
            self.animate(900, null, function () { self.dazed = 0; self.after(); });
          });
        } else {
          self.mode = 'giant'; self.banner.hidden = true; sfx('victory'); playVoice(self.giantClip);
          self.showSay('¡Nooooo! ¡He perdido!', '(“Nooo! I have lost!”)');
          self.fb.innerHTML = '<span class="good">&iexcl;Victoria!</span> ' + full + ' is right, so this was a real giant, and down it goes. ' + it.why;
          self.animate(Rm ? 200 : 1400, function (k) { self.tilt = Math.min(1, k * 1.25) * 1.4; }, function () {
            self.animate(900, null, function () {
              self.say.hidden = true; self.face = -1;
              self.animate(500, function (k) { self.qx = 190 - 110 * k; self.gallop = true; }, function () { self.gallop = false; self.face = 1; self.after(); });
            });
          });
        }
      });
    } else {
      this.face = -1;
      this.animate(Rm ? 200 : 600, function (k) { self.qx = 80 - 45 * k; self.gallop = true; }, function () {
        self.gallop = false;
        if (!it.ok) {
          self.mode = 'mill'; self.banner.hidden = true;
          var piece = self.nArmor < ARMOR.length ? ARMOR[self.nArmor] : null;
          var text = '<span class="good">Wise!</span> Sancho was right: only a windmill. ' + full + ' is wrong; the right form is <strong lang="es">' + it.who + ' ' + it.fix + '</strong>. ' + it.why;
          self.fb.innerHTML = text;
          if (piece) {
            self.face = 1;   // he turns to receive the prize
            self.ceremony(piece, function () {
              self.fb.innerHTML = text + '<br>Don Quijote puts on a shinier piece of armour: <strong>' + piece.en + '</strong> <span lang="es">(' + piece.es + ')</span>.';
              self.ride_back();
            });
          } else { sfx('victory'); self.fb.innerHTML = text + ' His armour is already complete, so it gets a new shine.'; self.ride_back(); }
        } else {
          self.mode = 'giant'; self.banner.hidden = true; sfx('laugh'); self.showSay('¡Ja, ja, ja!', '(“Ha, ha, ha!”)');
          self.fb.innerHTML = '<span class="bad">The giant laughs.</span> ' + full + ' was right, so this was a real giant worth charging. ' + it.why + ' <em>It will come back.</em>';
          self.animate(1300, null, function () { self.say.hidden = true; self.ride_back(); });
        }
      });
    }
  };
  // Award ceremony: the piece appears large in the centre with rays and a trumpet fanfare, then flies onto Don Quijote.
  Game.prototype.ceremony = function (piece, done) {
    var self = this, Rm = this.reduced; this.state = 'award';
    this.award.querySelector('.n').textContent = piece.en; this.award.querySelector('.e').textContent = piece.es; this.award.hidden = false;
    (AWARD_SRC ? playClip(AWARD_SRC, 0.8) : sfx('fanfare'));
    var fx = this.awardFx = { key: piece.key, x: W / 2, y: 74, s: 0, alpha: 1 };
    this.animate(Rm ? 150 : 450, function (k) { var e = 1 - Math.pow(1 - k, 3); fx.s = 3.2 * e + Math.sin(k * Math.PI) * 0.5; }, function () {
      self.animate(Rm ? 900 : 1900, function () { fx.s = 3.2; }, function () {
        self.award.hidden = true;
        var off = { helmet: [-1, -36], breast: [-2, -21], shield: [-7, -21], gaunt: [5, -24], lance: [22, -27], sword: [-6, -12] }[piece.key];
        var tx = self.qx + off[0] * 1.5 * self.face, ty = self.qy + off[1] * 1.5;
        self.animate(Rm ? 150 : 650, function (k) {
          var e = k * k; fx.x = W / 2 + (tx - W / 2) * e; fx.y = 74 + (ty - 74) * e - Math.sin(k * Math.PI) * 20; fx.s = 3.2 - 2.6 * e; fx.alpha = 1 - k;
        }, function () {
          self.awardFx = null; self.armor[piece.key] = true; self.newest = piece.key; self.nArmor++; self.renderSlots(); sfx('equip'); self.flash = 0.6;
          done();
        });
      });
    });
  };
  Game.prototype.ride_back = function () {
    var self = this;
    this.animate(600, null, function () { self.face = 1; self.animate(500, function (k) { self.qx = 35 + 45 * k; self.gallop = true; }, function () { self.gallop = false; self.after(); }); });
  };
  Game.prototype.after = function () {
    var self = this; this.state = 'pause';
    var cont = document.createElement('button'); cont.type = 'button'; cont.className = 'mq-small'; cont.style.marginTop = '8px'; cont.style.display = 'block';
    cont.textContent = this.queue.length ? 'Next shape →' : 'See my armour →';
    this.fb.appendChild(cont); try { cont.focus({ preventScroll: true }); } catch (e) {}
    cont.addEventListener('click', function () { sfx('blip'); self.next(); try { self.root.focus({ preventScroll: true }); } catch (e) {} });
  };
  Game.prototype.animate = function (dur, step, done) { this.anim = { t0: performance.now(), dur: dur, step: step, done: done }; };
  Game.prototype.finish = function () {
    var self = this; this.state = 'end'; this.banner.hidden = true; this.mode = 'none'; sfx('end'); this.count.textContent = 'The plain is clear!';
    var seen = {}, miss = this.missed.filter(function (m) { if (seen[m.form]) return false; seen[m.form] = 1; return true; });
    this.fb.innerHTML = '<div class="mq-sum"><span class="good">&iexcl;Armadura completa!</span> Don Quijote rides on in full, shining armour.' +
      '<div>Right on the first try: <strong>' + this.firstTry + ' of ' + this.cfg.items.length + '</strong>.</div>' +
      (miss.length ? '<div>Worth another look:</div><ul>' + miss.map(function (m) { return '<li><span lang="es">' + m.who + ' <strong>' + m.form + '</strong></span> &rarr; ' + (m.ok ? 'was already right' : '<span lang="es">' + m.who + ' <strong>' + m.fix + '</strong></span>') + '</li>'; }).join('') + '</ul>' : '<div>No mistakes: a true knight of the verbs.</div>') +
      '<button type="button" class="mq-small" style="margin-top:8px">&#8635; Play again</button></div>';
    this.fb.querySelector('button').addEventListener('click', function () { self.reset(); self.title.hidden = true; self.next(); });
    this.newest = 'sword';
  };
  Game.prototype.draw = function (ts) {
    var c = this.c, t = ts || 0;
    if (this.anim) { var a = this.anim, k = Math.min(1, (t - a.t0) / a.dur); if (a.step) a.step(k); if (k >= 1 && this.anim === a) { this.anim = null; if (a.done) a.done(); } }
    c.setTransform(SCALE, 0, 0, SCALE, 0, 0);
    if (!drawPainted(c)) { drawSky(c, t); drawLand(c, t); }
    var ang = t / (this.mode === 'mill' ? 500 : 1400);
    if (!this.off) { this.off = document.createElement('canvas'); this.off.width = this.cv.width; this.off.height = this.cv.height; this.fc = this.off.getContext('2d'); }
    var fc = this.fc; fc.setTransform(1, 0, 0, 1, 0, 0); fc.clearRect(0, 0, this.off.width, this.off.height); fc.setTransform(SCALE, 0, 0, SCALE, 0, 0);
    if (this.mode === 'mystery') drawWindmill(fc, 245 + (this.reduced ? 0 : Math.round(Math.sin(t / 260) * 2) / 2), 128, ang, 'mystery');
    else if (this.mode === 'mill') drawWindmill(fc, 245, 128, ang, 'mill');
    else if (this.mode === 'giant') { drawGiant(fc, 245, 128, this.tilt); if (this.tilt > 1.2) stars(fc, 290, 120, t); }
    drawSancho(fc, Math.max(18, this.qx - 46), 156, t);
    drawQuijote(fc, this.qx, this.qy, t, { face: this.face, gallop: !!this.gallop, armor: this.armor, newest: this.newest, rot: this.rot });
    if (this.gallop) dust(fc, this.qx - 20 * this.face, 159, (t / 60) % 4);
    if (this.dazed) stars(fc, this.qx - 1, this.qy - 58, t);
    // one warm glaze + soft sun-side glow for all the figures at once
    c.setTransform(1, 0, 0, 1, 0, 0); c.filter = 'sepia(.22) saturate(1.12) brightness(1.03)'; c.shadowColor = 'rgba(255,214,150,.45)'; c.shadowBlur = 4; c.shadowOffsetX = 2;
    c.drawImage(this.off, 0, 0);
    c.filter = 'none'; c.shadowColor = 'transparent'; c.shadowBlur = 0; c.shadowOffsetX = 0; c.setTransform(SCALE, 0, 0, SCALE, 0, 0);
    if (this.awardFx) {
      var f = this.awardFx;
      c.fillStyle = 'rgba(20,12,4,' + (0.5 * f.alpha) + ')'; c.fillRect(0, 0, W, H);
      rays(c, f.x, f.y, t, f.alpha); sparkles(c, f.x, f.y, t, f.alpha);
      c.globalAlpha = Math.max(0.3, f.alpha); drawPiece(c, f.key, f.x, f.y, Math.max(0.6, f.s)); c.globalAlpha = 1;
    }
    if (this.flash) { c.fillStyle = 'rgba(255,255,255,' + (this.flash * 0.5) + ')'; c.fillRect(0, 0, W, H); this.flash = Math.max(0, this.flash - 0.08); }
    if (this.state === 'end') { for (var i = 0; i < 8; i++) { var aa = t / 300 + i * 0.8; R(c, this.qx + Math.cos(aa) * 26, 120 + Math.sin(aa) * 12, 2, 2, '#ffe066'); } }
  };

  function init() {
    var nodes = document.querySelectorAll('.molinos[data-molinos]'); if (!nodes.length) return;
    var st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
    [].forEach.call(nodes, function (n) { try { new Game(n, JSON.parse(n.getAttribute('data-molinos'))); } catch (e) { n.textContent = 'The game could not start.'; if (window.console) console.error(e); } });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
