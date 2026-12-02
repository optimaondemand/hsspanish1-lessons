/* viaje3d.js v3: "Mi viaje", a first-person 3D trip for Spanish 1 S2, Lesson 7.01 (David 2026-12-01).
   The student lands in Perú (el avión), walks into the airport (el aeropuerto, "¡Bienvenido a Perú!"), rides the coast road
   to the Hotel de las Cinco Estrellas (el hotel), hands over the passport at check-in (el pasaporte, dragged to the desk),
   looks out of the lobby windows at the mountains (la montaña, condors) and the sea (el mar, gulls and breaking waves), says
   "Yo soy turista" (el turista), is shown the map (el mapa) and meets the guide (el guía), who takes them into the map:
   the real Perú–Ecuador border from the Pacific up into the Andes (la frontera), a town (el pueblo: Zaruma) and a ruin
   (una ruina: Ingapirca). Then "find it": the guide asks ¿Dónde está…? and the student clicks the place (zoom and drag).
   Voices: Sabina (receptionist, you), Raúl (the guide, placeholder voice); word clips = the course vocabulary clips.
   3D: three.js r158 (MIT) lib/three.min.js + lib/gltf-loader.js; people = Quaternius "Ultimate Modular" characters (CC0),
   lib/people/*.glb; map = peru-ecuador-geo.js (Natural Earth 1:10m, public domain; built by fourday/siglo/mapa/
   peru_ecuador_build.py). Everything else is drawn here in code. Hotel name font: Great Vibes (Google Fonts, OFL).
   Markup: <div class="viaje3d" data-viaje='{"title","audioBase"}'></div>
   Practice only; reports to All Your Work with a 'mw-game' event at the end. */
(function () {
  'use strict';
  var SRC = (document.currentScript && document.currentScript.src) || '';
  var DIR = SRC ? SRC.replace(/[^\/]*$/, '') : '../../';
  var THREE;
  var WORDS = [
    ['avion', 'el avión', 'the airplane', 'vocab/s2-el-avion.mp3'], ['aeropuerto', 'el aeropuerto', 'the airport', 'vocab/s2-el-aeropuerto.mp3'],
    ['hotel', 'el hotel', 'the hotel', 'vocab/s2-el-hotel.mp3'], ['pasaporte', 'el pasaporte', 'the passport', 'vocab/s2-el-pasaporte.mp3'],
    ['montana', 'la montaña', 'the mountain', 'vocab/s2-la-montana.mp3'], ['mar', 'el mar', 'the sea', 'vocab/s2-el-mar.mp3'],
    ['turista', 'el turista', 'the tourist', 'vocab/s2-el-turista.mp3'], ['mapa', 'el mapa', 'the map', 'vocab/s2-el-mapa.mp3'],
    ['guia', 'el guía', 'the guide', 'vocab/s2-el-guia.mp3'], ['frontera', 'la frontera', 'the border', 'vocab/s2-la-frontera.mp3'],
    ['pueblo', 'el pueblo', 'the town / village', 'vocab/s2-el-pueblo.mp3'], ['ruina', 'la ruina', 'the ruin', 'vocab/s2-la-ruina.mp3']];
  var W = {}; WORDS.forEach(function (w) { W[w[0]] = { id: w[0], es: w[1], en: w[2], clip: w[3] }; });
  var LINES = {
    r1: ['Hola. El pasaporte, por favor.', 'Hello. Your passport, please.', 'grammar/s2m7-v-r1.mp3', 'La recepcionista'],
    s1: ['Yo soy turista.', 'I am a tourist.', 'grammar/s2m7-v-s1.mp3', 'Tú'],
    r2: ['¡Muy bien! Aquí está el mapa.', 'Very good! Here is the map.', 'grammar/s2m7-v-r2.mp3', 'La recepcionista'],
    g1: ['Hola. Yo soy el guía.', 'Hello. I am the guide.', 'grammar/s2m7-v-g1.mp3', 'El guía'],
    g2: ['Aquí está Perú, y aquí está Ecuador. Es la frontera.', 'Here is Peru, and here is Ecuador. It is the border.', 'grammar/s2m7-v-g2b.mp3', 'El guía'],
    g3: ['Es el pueblo.', 'It is the village.', 'grammar/s2m7-v-g3.mp3', 'El guía'],
    g4: ['Es una ruina.', 'It is a ruin.', 'grammar/s2m7-v-g4.mp3', 'El guía'],
    g5: ['¡Buen viaje!', 'Have a good trip!', 'grammar/s2m7-v-g5.mp3', 'El guía'],
    qfrontera: ['¿Dónde está la frontera?', 'Where is the border?', 'grammar/s2m7-v-qfrontera.mp3', 'El guía'],
    qpueblo: ['¿Dónde está el pueblo?', 'Where is the village?', 'grammar/s2m7-v-qpueblo.mp3', 'El guía'],
    qruina: ['¿Dónde está la ruina?', 'Where is the ruin?', 'grammar/s2m7-v-qruina.mp3', 'El guía'],
    qmontana: ['¿Dónde está la montaña?', 'Where is the mountain?', 'grammar/s2m7-v-qmontana.mp3', 'El guía'],
    qmar: ['¿Dónde está el mar?', 'Where is the sea?', 'grammar/s2m7-v-qmar.mp3', 'El guía']
  };

  var CSS = [
    '.vj{font-family:"Segoe UI",system-ui,sans-serif;color:#1a2340;border:2px solid #b8862b;border-radius:6px;background:#f7f0de;margin:18px 0;overflow:hidden;user-select:none}',
    '.vj-head{display:flex;align-items:center;gap:12px;padding:8px 14px;background:linear-gradient(#fbf5e4,#f1e5c4);border-bottom:2px solid #b8862b;flex-wrap:wrap}',
    '.vj-title{font-family:"IM Fell English SC",Georgia,serif;font-size:26px;color:#9b1b1b;line-height:1.05}',
    '.vj-title small{display:block;font-family:"IM Fell English",Georgia,serif;font-style:italic;font-size:15px;color:#5b4a33}',
    '.vj-btns{margin-left:auto;display:flex;gap:8px}',
    '.vj-hb{font:600 14px "Segoe UI";border:2px solid #b8862b;background:#fff8e6;color:#2b1d10;border-radius:6px;padding:4px 10px;cursor:pointer}',
    '.vj-strip{display:flex;flex-wrap:wrap;gap:6px;padding:8px 14px;background:#fbf7ea;border-bottom:2px solid #d9c592;min-height:40px}',
    '.vj-chip{font:600 14px "Segoe UI";border:1px dashed #c9b98f;color:#b3a585;border-radius:16px;padding:3px 10px;background:#fff}',
    '.vj-chip.on{border:2px solid #2e6b33;color:#1d4a22;background:#e7f3e3;cursor:pointer;animation:vjpop .4s}',
    '@keyframes vjpop{0%{transform:scale(.5)}60%{transform:scale(1.2)}100%{transform:scale(1)}}',
    '.vj-stage{position:relative;background:#9fd0f0;overflow:hidden}',
    '.vj-stage canvas{display:block;width:100%;height:100%;outline:none;touch-action:none}',
    '.vj-stage canvas.hot{cursor:pointer}',
    '.vj-stage canvas.pan{cursor:grab}',
    '.vj-stage canvas.panning{cursor:grabbing}',
    '.vj-panel{position:absolute;left:50%;bottom:14px;transform:translateX(-50%);width:min(760px,92%);background:rgba(20,22,38,.86);color:#fff;border-radius:12px;padding:12px 18px;box-shadow:0 6px 20px rgba(0,0,0,.35);display:none}',
    '.vj-who{font:700 12px "Segoe UI";letter-spacing:.08em;text-transform:uppercase;color:#f6dc8c}',
    '.vj-es{font-family:"IM Fell English",Georgia,serif;font-size:28px;line-height:1.25;color:#fff}',
    '.vj-en{font-size:16px;color:#cfe0ff;font-style:italic;margin-top:2px}',
    '.vj-say{border:0;background:#f6dc8c;color:#2b1d10;border-radius:50%;width:34px;height:34px;cursor:pointer;font-size:15px;vertical-align:middle;margin-left:8px}',
    '.vj-act{display:flex;gap:10px;flex-wrap:wrap;margin-top:10px}',
    '.vj-btn{font:700 16px "Segoe UI";border:2px solid #7a1414;background:#9b1b1b;color:#fff;border-radius:8px;padding:8px 16px;cursor:pointer}',
    '.vj-btn.alt{background:#fff8e6;color:#2b1d10;border-color:#b8862b}',
    '.vj-btn.speak{font-family:"IM Fell English",Georgia,serif;font-size:22px;background:#2e6b33;border-color:#1d4a22}',
    '.vj-hint{position:absolute;left:50%;top:12px;transform:translateX(-50%);background:rgba(155,27,27,.92);color:#fff;font:700 16px "Segoe UI";padding:7px 16px;border-radius:20px;display:none;white-space:nowrap}',
    '.vj-label{position:absolute;transform:translate(-50%,-100%);pointer-events:none;background:#fff8e6;border:2px solid #2e6b33;color:#1d4a22;font:700 15px "Segoe UI";padding:2px 10px;border-radius:14px;white-space:nowrap;box-shadow:0 3px 8px rgba(0,0,0,.25)}',
    '.vj-fade{position:absolute;inset:0;background:#fff;opacity:0;pointer-events:none;transition:opacity .6s}',
    '.vj-pass{position:absolute;right:26px;bottom:150px;width:92px;height:122px;border-radius:6px;background:#7a1730;border:2px solid #4d0d1d;box-shadow:0 8px 18px rgba(0,0,0,.35);color:#f2d27a;font:700 12px Georgia;text-align:center;padding-top:16px;cursor:grab;touch-action:none;display:none}',
    '.vj-pass .crest{width:40px;height:40px;margin:8px auto;border:2px solid #f2d27a;border-radius:50%}',
    '.vj-pass.drag{cursor:grabbing;box-shadow:0 14px 28px rgba(0,0,0,.45)}',
    '.vj-drop{position:absolute;border:3px dashed #f6dc8c;border-radius:12px;background:rgba(246,220,140,.18);display:none;pointer-events:none}',
    '.vj-drop.hot{background:rgba(246,220,140,.45)}',
    '.vj-score{position:absolute;right:14px;top:12px;background:rgba(20,22,38,.8);color:#f6dc8c;font:700 15px "Segoe UI";padding:5px 12px;border-radius:14px;display:none}',
    '.vj-zoom{position:absolute;left:14px;top:12px;display:none;flex-direction:column;gap:6px;align-items:flex-start}',
    '.vj-zoom button{width:44px;height:40px;font:700 22px "Segoe UI";border:2px solid #b8862b;background:#fff8e6;color:#2b1d10;border-radius:8px;cursor:pointer;line-height:1}',
    '.vj-zoom span{font:600 13px "Segoe UI";color:#fff;background:rgba(20,22,38,.75);padding:3px 8px;border-radius:10px;max-width:150px}',
    '.vj-load{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;color:#1a2340;font-size:18px}',
    '.vj:fullscreen{display:flex;flex-direction:column;width:100vw;height:100vh;margin:0;border:0;border-radius:0}',
    '.vj:fullscreen .vj-stage{flex:1}'
  ].join('\n');
  function addCSS() { if (document.getElementById('vj-css')) return; var s = document.createElement('style'); s.id = 'vj-css'; s.textContent = CSS; document.head.appendChild(s); }
  function h(tag, cls, html, p) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; if (p) p.appendChild(e); return e; }
  function wait(ms) { return new Promise(function (r) { setTimeout(r, window.VJ_FAST ? 0 : ms); }); }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function rnd(i, k) { var v = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function sstep(a, b, x) { var t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }
  function vnoise(x, z) {
    var xi = Math.floor(x), zi = Math.floor(z), xf = x - xi, zf = z - zi, u = xf * xf * (3 - 2 * xf), v = zf * zf * (3 - 2 * zf);
    var a = rnd(xi * 57 + zi * 131, 7), b = rnd(xi * 57 + 57 + zi * 131, 7), c = rnd(xi * 57 + zi * 131 + 131, 7), d = rnd(xi * 57 + 57 + zi * 131 + 131, 7);
    return (a + (b - a) * u) * (1 - v) + (c + (d - c) * u) * v;
  }
  function fbm(x, z) { var s = 0, a = .5, f = 1; for (var o = 0; o < 5; o++) { s += a * vnoise(x * f, z * f); f *= 2.03; a *= .5; } return s; }
  function ridged(x, z) { var s = 0, a = .55, f = 1; for (var o = 0; o < 5; o++) { var n = 1 - Math.abs(vnoise(x * f, z * f) * 2 - 1); s += a * n * n; f *= 2.1; a *= .5; } return s; }

  /* ------------------------------------------------------------------ sounds (made in the browser) */
  var AC = null, MASTER = null, muted = false, NOISE = null, VOICE = {};
  try { muted = localStorage.getItem('dg-muted') === '1'; } catch (e) {}
  function ctx() { if (!AC) { var C = window.AudioContext || window.webkitAudioContext; if (C) { AC = new C(); MASTER = AC.createGain(); MASTER.gain.value = muted ? 0 : 1; MASTER.connect(AC.destination); } } if (AC && AC.state === 'suspended') AC.resume(); return AC; }
  function noise(a) { if (NOISE) return NOISE; var n = a.sampleRate * 2, b = a.createBuffer(1, n, a.sampleRate), d = b.getChannelData(0), last = 0; for (var i = 0; i < n; i++) { var w = Math.random() * 2 - 1; last = (last + .02 * w) / 1.02; d[i] = last * 3.5; } return (NOISE = b); }   // brown noise
  function tone(f, t, dur, type, vol, f2) {
    var a = ctx(); if (!a) return;
    var o = a.createOscillator(), g = a.createGain(), t0 = a.currentTime + t;
    o.type = type; o.frequency.setValueAtTime(f, t0); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t0 + dur);
    g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol, t0 + .02); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g); g.connect(MASTER); o.start(t0); o.stop(t0 + dur + .05);
  }
  // a soft thud (the passport stamp, the wheels touching down): a short burst of low noise, no buzzing
  function thud(vol, t) {
    var a = ctx(); if (!a) return;
    var s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(), t0 = a.currentTime + (t || 0);
    s.buffer = noise(a); f.type = 'lowpass'; f.frequency.value = 420;
    g.gain.setValueAtTime(vol || .6, t0); g.gain.exponentialRampToValueAtTime(.001, t0 + .18);
    s.connect(f); f.connect(g); g.connect(MASTER); s.start(t0, Math.random()); s.stop(t0 + .22);
  }
  function stamp() { thud(.9); thud(.7, .32); }
  // the plane's engines: rushing air and a low turbine hum
  function engine() {
    var a = ctx(); if (!a) return { set: function () {}, stop: function () {} };
    var src = a.createBufferSource(); src.buffer = noise(a); src.loop = true;
    var lp = a.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 700;
    var hum = a.createOscillator(); hum.type = 'sawtooth'; hum.frequency.value = 92;
    var hl = a.createBiquadFilter(); hl.type = 'lowpass'; hl.frequency.value = 260;
    var whine = a.createOscillator(); whine.type = 'sine'; whine.frequency.value = 1450;
    var g = a.createGain(), gh = a.createGain(), gw = a.createGain(); g.gain.value = 0; gh.gain.value = .05; gw.gain.value = .012;
    src.connect(lp); lp.connect(g); hum.connect(hl); hl.connect(gh); gh.connect(g); whine.connect(gw); gw.connect(g); g.connect(MASTER);
    src.start(); hum.start(); whine.start();
    return {
      set: function (level, sec, bright) { var t = a.currentTime; g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(g.gain.value, t); g.gain.linearRampToValueAtTime(level, t + (sec || 1)); if (bright) { lp.frequency.setValueAtTime(lp.frequency.value, t); lp.frequency.linearRampToValueAtTime(bright, t + (sec || 1)); } },
      stop: function () { var t = a.currentTime; g.gain.setValueAtTime(g.gain.value, t); g.gain.linearRampToValueAtTime(0, t + 1.2); setTimeout(function () { try { src.stop(); hum.stop(); whine.stop(); } catch (e) {} }, 1400); }
    };
  }
  // the surf: filtered noise whose loudness follows the breaking waves on screen
  function surf() {
    var a = ctx(); if (!a) return { g: null };
    var src = a.createBufferSource(); src.buffer = noise(a); src.loop = true;
    var bp = a.createBiquadFilter(); bp.type = 'lowpass'; bp.frequency.value = 1300;
    var hp = a.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 120;
    var g = a.createGain(); g.gain.value = 0; src.connect(bp); bp.connect(hp); hp.connect(g); g.connect(MASTER); src.start();
    return { g: g };
  }
  function happy() { [523.25, 659.25, 783.99, 1046.5].forEach(function (f, i) { tone(f, i * .075, .32, 'triangle', .2); }); }
  function sad() { tone(311, 0, .32, 'sawtooth', .08, 294); tone(233, .3, .6, 'sawtooth', .08, 196); }

  /* ------------------------------------------------------------------ small model kit */
  var MAT = {}, GB, GS, GC, GN, GP, SUN, C1, C2;
  function mat(c, r, extra) { var k = c + '|' + r + (extra ? JSON.stringify(extra) : ''); if (MAT[k]) return MAT[k]; var o = { color: c, roughness: r == null ? .7 : r, metalness: 0 }; if (extra) for (var e in extra) o[e] = extra[e]; return (MAT[k] = new THREE.MeshStandardMaterial(o)); }
  function M(geo, m, sx, sy, sz, x, y, z, rx, ry, rz, p) { var o = new THREE.Mesh(geo, m); o.scale.set(sx, sy, sz); o.position.set(x || 0, y || 0, z || 0); o.rotation.set(rx || 0, ry || 0, rz || 0); if (p) p.add(o); return o; }
  function texCanvas(w, hh, draw) { var c = document.createElement('canvas'); c.width = w; c.height = hh; draw(c.getContext('2d'), w, hh); var t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }
  function flat(w, d, m, x, y, z, p, uvs) { var g = new THREE.PlaneGeometry(w, d, Math.min(120, Math.ceil(w / 100)), Math.min(120, Math.ceil(d / 100))); if (uvs) { var uv = g.attributes.uv; for (var i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * w / uvs, uv.getY(i) * d / uvs); } var o = new THREE.Mesh(g, m); o.rotation.x = -Math.PI / 2; o.position.set(x, y, z); o.userData.noCast = true; if (p) p.add(o); return o; }
  var TEX = {};
  function grassTex() { return TEX.grass || (TEX.grass = (function () { var t = texCanvas(256, 256, function (x, w) { x.fillStyle = '#7aa651'; x.fillRect(0, 0, w, w); for (var i = 0; i < 2600; i++) { x.fillStyle = ['#6a9846', '#86b35a', '#93ba62', '#5f8c3f', '#a3b866'][i % 5]; x.globalAlpha = .35 + rnd(i, 3) * .5; x.fillRect(rnd(i, 1) * w, rnd(i, 2) * w, 1 + rnd(i, 4) * 3, 1 + rnd(i, 5) * 3); } }); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; })()); }
  function sandTex() { return TEX.sand || (TEX.sand = (function () { var t = texCanvas(128, 128, function (x, w) { x.fillStyle = '#ead8a6'; x.fillRect(0, 0, w, w); for (var i = 0; i < 900; i++) { x.fillStyle = ['#dcc791', '#f3e5bb', '#d6bf86'][i % 3]; x.globalAlpha = .5; x.fillRect(rnd(i, 1) * w, rnd(i, 2) * w, 1.5, 1.5); } }); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; })()); }
  function seaTex() {
    return TEX.sea || (TEX.sea = (function () {
      var t = texCanvas(256, 256, function (x, w) {
        var g = x.createLinearGradient(0, 0, w, w); g.addColorStop(0, '#2a83bd'); g.addColorStop(.5, '#2f8fc8'); g.addColorStop(1, '#2a83bd'); x.fillStyle = g; x.fillRect(0, 0, w, w);
        for (var i = 0; i < 1100; i++) { var px = rnd(i, 1) * w, py = rnd(i, 2) * w, l = 6 + rnd(i, 3) * 20; x.strokeStyle = i % 3 ? 'rgba(255,255,255,' + (.06 + rnd(i, 4) * .16) + ')' : 'rgba(10,60,110,.18)'; x.lineWidth = 1 + rnd(i, 5) * 1.4; x.beginPath(); x.moveTo(px, py); x.quadraticCurveTo(px + l / 2, py - 2.5, px + l, py); x.stroke(); }
      }); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
    })());
  }
  function seaMat() { return TEX.seaM || (TEX.seaM = new THREE.MeshStandardMaterial({ map: seaTex(), roughness: .16, metalness: .08, color: '#ffffff' })); }

  /* the airplane: fuselage, wings, engines, tail, windows, and landing gear (the tyres touch local y = -3.45) */
  function airplane(color, gearUp) {
    var g = new THREE.Group(), white = mat('#f4f6f8', .35), tail = mat(color || '#9b1b1b', .45), dark = mat('#2b3442', .3), grey = mat('#c9ced6', .35);
    M(new THREE.CapsuleGeometry(1, 6, 10, 24), white, 2.2, 2.2, 2.2, 0, 0, 0, Math.PI / 2, 0, 0, g);
    M(GB, white, 26, .35, 5, 0, -.6, .5, 0, 0, 0, g);                                    // wings
    M(GB, tail, 26.2, .12, .6, 0, -.6, 3, 0, 0, 0, g);                                  // wing trailing stripe
    M(GB, white, 9, .25, 2.4, 0, .4, 8.6, 0, 0, 0, g);                                   // tail plane
    var fs = new THREE.Shape(); fs.moveTo(0, 0); fs.lineTo(3.0, 4.6); fs.lineTo(4.3, 4.6); fs.lineTo(4.4, 0); fs.lineTo(0, 0);
    var fg = new THREE.ExtrudeGeometry(fs, { depth: .34, bevelEnabled: false }); fg.translate(0, 0, -.17); fg.rotateY(-Math.PI / 2);
    M(fg, tail, 1, 1, 1, 0, 1.5, 5.4, 0, 0, 0, g);                                       // fin
    M(GB, tail, 4.42, .5, 15, 0, -.9, 0, 0, 0, 0, g);                                    // belly stripe
    [-6.5, 6.5].forEach(function (x) { M(GC, grey, 1, 2.6, 1, x, -1.5, -.6, Math.PI / 2, 0, 0, g); M(GC, dark, .8, .1, .8, x, -1.5, -1.92, Math.PI / 2, 0, 0, g); });
    for (var i = -5; i <= 5; i++) { M(GS, dark, .02, .22, .17, 2.17, .55, i * 1.1, 0, 0, 0, g); M(GS, dark, .02, .22, .17, -2.17, .55, i * 1.1, 0, 0, 0, g); }
    M(GB, dark, 2.6, .9, .8, 0, .9, -8.2, .35, 0, 0, g);                                 // cockpit window
    M(GB, grey, .06, 1.6, .8, 2.2, .2, -5.6, 0, 0, 0, g);                                // door
    var gear = new THREE.Group(); g.add(gear); g.gear = gear;
    var tyre = mat('#1b1b1d', .85), strut = mat('#b9bec6', .3), hub = mat('#e3e6ea', .3);
    [[0, -6.2, 2], [-2.4, .8, 2], [2.4, .8, 2]].forEach(function (q) {
      M(GC, strut, .13, 1.0, .13, q[0], -2.6, q[1], 0, 0, 0, gear);
      for (var k = 0; k < q[2]; k++) { var wx = q[0] + (k - (q[2] - 1) / 2) * .4; M(GC, tyre, .45, .3, .45, wx, -3.0, q[1], 0, 0, Math.PI / 2, gear); M(GC, hub, .22, .32, .22, wx, -3.0, q[1], 0, 0, Math.PI / 2, gear); }
    });
    gear.visible = !gearUp;
    return g;
  }
  // a tiered stone fountain: octagonal basin, two bowls on a column, water sheets falling from the rims, a jet with spray
  function fountain(p, x, z) {
    var f = new THREE.Group(); f.position.set(x, 0, z); p.add(f);
    var st = mat('#efe7d6', .5), st2 = mat('#d9cfba', .55);
    var oct = new THREE.CylinderGeometry(1, 1, 1, 8);
    M(oct, st2, 5.4, .3, 5.4, 0, .15, 0, 0, Math.PI / 8, 0, f); M(oct, st, 5, .9, 5, 0, .6, 0, 0, Math.PI / 8, 0, f); M(oct, st2, 4.6, .92, 4.6, 0, .62, 0, 0, Math.PI / 8, 0, f);
    var water = new THREE.MeshStandardMaterial({ map: seaTex(), color: '#c8ecff', roughness: .08, metalness: .2, transparent: true, opacity: .85 });
    M(oct, water, 4.55, .05, 4.55, 0, 1.0, 0, 0, Math.PI / 8, 0, f);
    function bowl(r, y) { var pts = [new THREE.Vector2(.25 * r, 0), new THREE.Vector2(.6 * r, .1 * r), new THREE.Vector2(.92 * r, .3 * r), new THREE.Vector2(r, .42 * r), new THREE.Vector2(.94 * r, .46 * r), new THREE.Vector2(.85 * r, .34 * r)]; M(new THREE.LatheGeometry(pts, 32), st, 1, 1, 1, 0, y, 0, 0, 0, 0, f).material.side = THREE.DoubleSide; M(new THREE.CircleGeometry(.86 * r, 32), water, 1, 1, 1, 0, y + .33 * r, 0, -Math.PI / 2, 0, 0, f); }
    var col = [new THREE.Vector2(.45, 0), new THREE.Vector2(.3, .3), new THREE.Vector2(.22, 1.2), new THREE.Vector2(.32, 1.5), new THREE.Vector2(.18, 1.7), new THREE.Vector2(.16, 2.9), new THREE.Vector2(.26, 3.1), new THREE.Vector2(.12, 3.3), new THREE.Vector2(.1, 4.3), new THREE.Vector2(.18, 4.5), new THREE.Vector2(0, 4.75)];
    M(new THREE.LatheGeometry(col, 24), st, 1, 1, 1, 0, 1, 0, 0, 0, 0, f);
    bowl(2.2, 2.6); bowl(1.1, 4.1);
    var sheetT = texCanvas(64, 128, function (x, w, hh) { x.clearRect(0, 0, w, hh); for (var i = 0; i < 40; i++) { x.strokeStyle = 'rgba(235,248,255,' + (.25 + rnd(i, 1) * .5) + ')'; x.lineWidth = 1 + rnd(i, 2) * 2; var sx = rnd(i, 3) * w; x.beginPath(); x.moveTo(sx, 0); x.lineTo(sx + (rnd(i, 4) - .5) * 3, hh); x.stroke(); } });
    sheetT.wrapS = sheetT.wrapT = THREE.RepeatWrapping; sheetT.repeat.set(8, 1);
    var sheetM = new THREE.MeshBasicMaterial({ map: sheetT, transparent: true, depthWrite: false, side: THREE.DoubleSide });
    M(new THREE.CylinderGeometry(2.2, 2.35, 1.6, 40, 1, true), sheetM, 1, 1, 1, 0, 2.75 - .8 + .92, 0, 0, 0, 0, f);
    M(new THREE.CylinderGeometry(1.1, 1.2, 1.4, 32, 1, true), sheetM, 1, 1, 1, 0, 4.1 + .45 - .7, 0, 0, 0, 0, f);
    var N = 260, pg = new THREE.BufferGeometry(), pa = new Float32Array(N * 3), pv = [];
    for (var i = 0; i < N; i++) pv.push({ t: rnd(i, 7) * 1.4, a: rnd(i, 8) * 6.28, s: .5 + rnd(i, 9) * .6 });
    pg.setAttribute('position', new THREE.BufferAttribute(pa, 3));
    var pts = new THREE.Points(pg, new THREE.PointsMaterial({ color: '#eaf7ff', size: .16, transparent: true, opacity: .85, depthWrite: false })); pts.frustumCulled = false; f.add(pts);
    MOVERS.push(function (t) {
      sheetT.offset.y = -t * 1.6;
      for (var i = 0; i < N; i++) { var q = pv[i], k = (t * .9 + q.t) % 1.4, vy = 3.4 * q.s, r = k * .7 * q.s; pa[i * 3] = Math.cos(q.a) * r; pa[i * 3 + 1] = 4.85 + vy * k - 4.9 * k * k; pa[i * 3 + 2] = Math.sin(q.a) * r; if (pa[i * 3 + 1] < 4.45) pa[i * 3 + 1] = -99; }
      pg.attributes.position.needsUpdate = true;
    });
    return f;
  }
  function car(color) {
    var g = new THREE.Group(), b = mat(color, .35, { metalness: .3 });
    M(GB, b, 1.9, .75, 4.2, 0, .75, 0, 0, 0, 0, g); M(GB, b, 1.7, .65, 2.2, 0, 1.4, -.2, 0, 0, 0, g);
    M(GB, mat('#26364a', .1), 1.72, .5, 2.0, 0, 1.42, -.2, 0, 0, 0, g);
    [[-.9, 1.3], [.9, 1.3], [-.9, -1.3], [.9, -1.3]].forEach(function (q) { M(GC, mat('#151515', .8), .36, .25, .36, q[0], .36, q[1], 0, 0, Math.PI / 2, g); });
    return g;
  }

  /* sky: a gradient dome, a radiant sun with a halo, and drifting clouds */
  function radial(stops) { return texCanvas(256, 256, function (x, w) { var g = x.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); stops.forEach(function (s) { g.addColorStop(s[0], s[1]); }); x.fillStyle = g; x.fillRect(0, 0, w, w); }); }
  function cloudTex() {
    return TEX.cloud || (TEX.cloud = texCanvas(512, 256, function (x, w, hh) {
      for (var i = 0; i < 16; i++) {
        var cx = w * (.18 + .64 * rnd(i, 1)), cy = hh * (.45 + .25 * rnd(i, 2)) - Math.sin(Math.PI * (cx / w)) * hh * .18, r = hh * (.16 + .2 * rnd(i, 3));
        var g = x.createRadialGradient(cx, cy - r * .2, 0, cx, cy, r); g.addColorStop(0, 'rgba(255,255,255,.95)'); g.addColorStop(.55, 'rgba(250,251,255,.75)'); g.addColorStop(1, 'rgba(235,240,248,0)'); x.fillStyle = g; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill();
      }
    }));
  }
  var CLOUDS = [], BIRDS = [], WAVES = [], ACTORS = [], MOVERS = [];
  function clouds(p, cx, cz, n, R, y0, y1, s0, s1, seed) {
    for (var i = 0; i < n; i++) {
      var sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: cloudTex(), transparent: true, depthWrite: false, opacity: .92 })), a = rnd(i, seed) * 6.283, r = R * (.3 + .7 * Math.sqrt(rnd(i, seed + 1))), s = s0 + rnd(i, seed + 3) * (s1 - s0);
      sp.position.set(cx + Math.cos(a) * r, y0 + rnd(i, seed + 2) * (y1 - y0), cz + Math.sin(a) * r); sp.scale.set(s, s * .5, 1); p.add(sp);
      CLOUDS.push({ o: sp, v: 3 + rnd(i, seed + 4) * 5, cx: cx, R: R });
    }
  }
  /* birds: condors (black, white collar, broad wings, gliding) and gulls (white, grey wings, flapping) */
  function bird(kind) {
    var g = new THREE.Group(), condor = kind === 'condor';
    var body = mat(condor ? '#1c1c20' : '#f5f5f2', .8), wing = mat(condor ? '#232328' : '#c3c8cf', .8), tip = mat(condor ? '#0e0e10' : '#2b2b2e', .8);
    M(GS, body, .11, .1, .34, 0, 0, 0, 0, 0, 0, g); M(GS, condor ? mat('#d9a089', .7) : body, .065, .065, .08, 0, .04, .36, 0, 0, 0, g);
    if (condor) M(GS, mat('#f4f4f4', .7), .085, .075, .06, 0, .02, .28, 0, 0, 0, g); else M(GN, mat('#f2b632', .5), .02, .07, .02, 0, .03, .45, Math.PI / 2, 0, 0, g);
    M(GB, body, .22, .02, .2, 0, 0, -.38, 0, 0, 0, g);
    g.wings = [-1, 1].map(function (s) {
      var pv = new THREE.Group(); pv.position.set(s * .08, .02, .02); g.add(pv);
      var L = condor ? 1.35 : .85; M(GB, wing, L, .02, condor ? .36 : .24, s * L / 2, 0, 0, 0, 0, 0, pv);
      if (condor) M(GB, mat('#efefef', .8), L * .45, .022, .12, s * L * .38, 0, -.06, 0, 0, 0, pv);   // the white wing patch
      M(GB, tip, L * .22, .021, condor ? .3 : .2, s * L * .92, 0, -.01, 0, 0, 0, pv);
      return pv;
    });
    return g;
  }
  function flock(p, kind, cx, cy, cz, R, n, sc, seed) {
    for (var i = 0; i < n; i++) {
      var b = bird(kind); b.scale.setScalar(sc * (.85 + rnd(i, seed) * .3)); p.add(b);
      BIRDS.push({ o: b, kind: kind, cx: cx + (rnd(i, seed + 1) - .5) * R, cz: cz + (rnd(i, seed + 2) - .5) * R, y: cy + (rnd(i, seed + 3) - .5) * R * .25, r: R * (.35 + .5 * rnd(i, seed + 4)), a: rnd(i, seed + 5) * 6.28, w: (kind === 'condor' ? .1 : .32) * (rnd(i, seed + 6) > .5 ? 1 : -1) * (.8 + rnd(i, seed + 7) * .4), ph: rnd(i, seed + 8) * 6 });
    }
  }
  /* a beach with breaking waves: the shoreline runs along z at x = x0 and the sea lies toward +x */
  function shore(p, area, x0, za, zb, seaW) {
    var len = zb - za, zc = (za + zb) / 2;
    var sm = new THREE.MeshStandardMaterial({ map: sandTex(), roughness: .95 });
    flat(40, len, sm, x0 - 16, .04, zc, p, 6);
    flat(14, len, mat('#c9b47f', .5), x0 + 1, .02, zc, p);                                     // wet sand
    flat(seaW, len + 600, seaMat(), x0 + seaW / 2 + 2, .1, zc, p, 40);
    var crestM = new THREE.MeshStandardMaterial({ color: '#6fc0e6', roughness: .2, transparent: true, opacity: .95 });
    var crestG = new THREE.CylinderGeometry(1, 1, 1, 20, 1, false); crestG.rotateX(Math.PI / 2);
    var foamM = new THREE.MeshBasicMaterial({ map: radial([[0, 'rgba(255,255,255,1)'], [.6, 'rgba(255,255,255,.85)'], [1, 'rgba(255,255,255,0)']]), transparent: true, depthWrite: false });
    for (var k = 0; k < 3; k++) {
      var crest = M(crestG, crestM.clone(), 1, 1, len, x0 + 40, 0, zc, 0, 0, 0, p); crest.userData.noCast = true;
      var foam = flat(1, len, foamM.clone(), x0, .16, zc, p); foam.scale.set(8, 1, 1);
      var white = flat(1, len, foamM.clone(), x0 + 20, .14, zc, p);
      WAVES.push({ area: area, crest: crest, foam: foam, white: white, x0: x0, ph: k / 3, per: 9 });
    }
  }
  /* trees: palms and round broadleaf trees, drawn as instanced meshes (a few draw calls for hundreds of trees) */
  var PALMG = null;
  function palmGeos() {
    if (PALMG) return PALMG;
    var trunk = new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, .55, 0), new THREE.Vector3(.16, 1, 0)), 12, .032, 8, false);
    var fr = new THREE.PlaneGeometry(1, 1, 12, 2), p = fr.attributes.position;
    for (var i = 0; i < p.count; i++) { var u = p.getX(i) + .5, v = p.getY(i) * 2, hw = .055 * Math.sin(Math.PI * Math.min(1, u * 1.04)) + .004; p.setXYZ(i, u * .42, -.16 * u * u + Math.abs(v) * hw * .45, v * hw); }
    fr.computeVertexNormals();
    var nut = new THREE.SphereGeometry(.03, 8, 6);
    return (PALMG = { trunk: trunk, frond: fr, nut: nut });
  }
  function palms(p, list) {
    var G = palmGeos(), n = list.length, nf = 11, d = new THREE.Object3D(), col = new THREE.Color();
    var tr = new THREE.InstancedMesh(G.trunk, mat('#8b6f4e', .9), n), fr = new THREE.InstancedMesh(G.frond, new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: .7, side: THREE.DoubleSide }), n * nf), nu = new THREE.InstancedMesh(G.nut, mat('#6b4d22', .7), n * 3);
    list.forEach(function (q, i) {
      var x = q[0], y = q[1], z = q[2], hgt = q[3], r = q[4] || rnd(i, 9) * 6.28;
      d.position.set(x, y, z); d.rotation.set(0, r, 0); d.scale.setScalar(hgt); d.updateMatrix(); tr.setMatrixAt(i, d.matrix);
      var top = new THREE.Vector3(.16, 1, 0).applyAxisAngle(new THREE.Vector3(0, 1, 0), r).multiplyScalar(hgt).add(new THREE.Vector3(x, y, z));
      for (var k = 0; k < nf; k++) {
        d.position.copy(top); d.rotation.set(0, r + k * 6.283 / nf + rnd(i, k) * .3, .45 - rnd(k, i) * .55 - (k % 3 === 0 ? .25 : 0), 'YZX'); d.scale.setScalar(hgt * (.85 + rnd(i + k, 3) * .3)); d.updateMatrix(); fr.setMatrixAt(i * nf + k, d.matrix);
        fr.setColorAt(i * nf + k, col.set(['#3c8a35', '#4b9a3a', '#357a2f', '#5aa444'][(i + k) % 4]));
      }
      for (var c = 0; c < 3; c++) { d.position.copy(top).add(new THREE.Vector3(Math.cos(c * 2.1) * .04 * hgt, -.03 * hgt, Math.sin(c * 2.1) * .04 * hgt)); d.rotation.set(0, 0, 0); d.scale.setScalar(hgt); d.updateMatrix(); nu.setMatrixAt(i * 3 + c, d.matrix); }
    });
    [tr, fr, nu].forEach(function (m) { m.castShadow = true; m.receiveShadow = true; p.add(m); });
  }
  function trees(p, list) {
    var n = list.length, d = new THREE.Object3D(), col = new THREE.Color();
    var tr = new THREE.InstancedMesh(new THREE.CylinderGeometry(.12, .2, 1, 7), mat('#6b4c30', .9), n), cr = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 2), new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: .85 }), n * 3);
    list.forEach(function (q, i) {
      var s = q[3]; d.position.set(q[0], q[1] + s * .35, q[2]); d.rotation.set(0, 0, 0); d.scale.set(s, s * .7, s); d.updateMatrix(); tr.setMatrixAt(i, d.matrix);
      for (var k = 0; k < 3; k++) {
        d.position.set(q[0] + (k - 1) * s * .28, q[1] + s * (.95 + (k === 1 ? .25 : 0)), q[2] + (rnd(i, k) - .5) * s * .4); d.scale.set(s * .5, s * .42, s * .5); d.updateMatrix(); cr.setMatrixAt(i * 3 + k, d.matrix);
        cr.setColorAt(i * 3 + k, col.set(['#3f7d33', '#4f8f3b', '#5d9b42', '#386f2e'][(i + k) % 4]));
      }
    });
    [tr, cr].forEach(function (m) { m.castShadow = true; m.receiveShadow = true; p.add(m); });
  }
  /* mountains: a height field coloured by height (green slopes, brown rock, snow) */
  function ridgeField(p, cx, cz, w, d, sw, sd, fn, snow) {
    var g = new THREE.PlaneGeometry(w, d, sw, sd); g.rotateX(-Math.PI / 2);
    var pos = g.attributes.position, col = [], c = new THREE.Color(), c2 = new THREE.Color();
    for (var i = 0; i < pos.count; i++) {
      var x = pos.getX(i) + cx, z = pos.getZ(i) + cz, y = fn(x, z); pos.setY(i, y);
      var k = y / snow;
      if (k < .05) c.set('#6f9d4c'); else if (k < .35) c.set('#5d8f43').lerp(c2.set('#7f7a52'), (k - .05) / .3); else if (k < .7) c.set('#7f7a52').lerp(c2.set('#8d8479'), (k - .35) / .35); else if (k < .85) c.set('#8d8479').lerp(c2.set('#f3f4f8'), (k - .7) / .15); else c.set('#f6f7fb');
      c.multiplyScalar(.92 + .16 * vnoise(x / 40, z / 40)); col.push(c.r, c.g, c.b);
    }
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals();
    var m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .95 })); m.position.set(cx, 0, cz); p.add(m); return m;
  }

  /* ------------------------------------------------------------------ the real map (Natural Earth): Perú, Ecuador, the border */
  var MAPK = 4.2;                                       // map units per km of height (about 6x, as on a classroom relief map)
  var PG = null;
  function decodeGeo(G) { if (G.h) return; var b = atob(G.h16), u = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); var a = new Int16Array(u.buffer), h = new Float32Array(a.length); for (var k = 0; k < a.length; k++) h[k] = a[k] / 1000; G.h = h; }
  function gIdx(x, z) { var fi = clamp((x + PG.size / 2) / PG.size * (PG.nx - 1), 0, PG.nx - 1.001), fj = clamp((z + PG.depth / 2) / PG.depth * (PG.nz - 1), 0, PG.nz - 1.001); return [fi, fj]; }
  function gKm(x, z) { var q = gIdx(x, z), i = Math.floor(q[0]), j = Math.floor(q[1]), u = q[0] - i, v = q[1] - j, H = PG.h, n = PG.nx; return (H[j * n + i] * (1 - u) + H[j * n + i + 1] * u) * (1 - v) + (H[(j + 1) * n + i] * (1 - u) + H[(j + 1) * n + i + 1] * u) * v; }
  function gH(x, z) { return gKm(x, z) * MAPK; }
  function gC(x, z) { var q = gIdx(x, z); return PG.c[Math.round(q[1]) * PG.nx + Math.round(q[0])]; }
  function mapGeo() {
    var g = new THREE.PlaneGeometry(PG.size, PG.depth, PG.nx - 1, PG.nz - 1); g.rotateX(-Math.PI / 2);
    var pos = g.attributes.position, uv = g.attributes.uv;
    for (var i = 0; i < pos.count; i++) {
      var x = pos.getX(i), z = pos.getZ(i), km = gKm(x, z);
      pos.setY(i, gC(x, z) === 'S' ? Math.max(km * MAPK, -2.2) : km * MAPK);
      uv.setXY(i, (PG.size / 2 - x) / PG.size, (z + PG.depth / 2) / PG.depth);
    }
    g.computeVertexNormals();
    return g;
  }
  // a ribbon that lies on the ground along the border; dashed red and white (the hit version is wide and invisible)
  function borderGeo(width, lift, dashed) {
    var pts = [];
    PG.border.forEach(function (line) { for (var i = 0; i < line.length - 1; i++) { var a = line[i], b = line[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.ceil(L / 2)); for (var k = 0; k < n; k++) pts.push([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]); } pts.push(line[line.length - 1]); });
    var P = [], C = [], dist = 0, red = new THREE.Color('#d0142c'), wht = new THREE.Color('#ffffff');
    for (var i = 0; i < pts.length - 1; i++) {
      var a = pts[i], b = pts[i + 1], dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz) || 1, nx = -dz / L * width / 2, nz = dx / L * width / 2;
      var q = [[a[0] + nx, a[1] + nz], [a[0] - nx, a[1] - nz], [b[0] + nx, b[1] + nz], [b[0] - nx, b[1] - nz]].map(function (s) { return [s[0], Math.max(gH(s[0], s[1]), 0) + lift, s[1]]; });
      [0, 1, 2, 2, 1, 3].forEach(function (k) { P.push(q[k][0], q[k][1], q[k][2]); var cc = (!dashed || Math.floor(dist / 5) % 2) ? red : wht; C.push(cc.r, cc.g, cc.b); });
      dist += L;
    }
    var g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.computeVertexNormals();
    g.userData.pts = pts; return g;
  }
  function mapModel(p, geo, border) {                    // the terrain, its sea and the border line, in map units
    if (!TEX.map) { TEX.map = new THREE.TextureLoader().load(DIR + PG.tex); TEX.map.colorSpace = THREE.SRGBColorSpace; TEX.map.anisotropy = 8; }
    var land = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: TEX.map, roughness: .9 })); p.add(land);
    if (!TEX.water) TEX.water = new THREE.MeshStandardMaterial({ map: seaTex(), color: '#bfe6ff', roughness: .15, metalness: .1, transparent: true, opacity: .28, depthWrite: false });
    var sea = flat(PG.size, PG.depth, TEX.water, 0, 0, 0, p, 30); sea.userData.noCast = true;
    var line = new THREE.Mesh(border, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2 })); line.userData.noCast = true; p.add(line);
    // skirts round the edges, like a relief model
    var wood = mat('#6b4524', .6), D = PG.depth, S = PG.size;                                   // a carved wooden frame round the map
    M(GB, wood, S + 24, 8, 12, 0, -1, -D / 2 - 6, 0, 0, 0, p); M(GB, wood, S + 24, 8, 12, 0, -1, D / 2 + 6, 0, 0, 0, p); M(GB, wood, 12, 8, D, -S / 2 - 6, -1, 0, 0, 0, 0, p); M(GB, wood, 12, 8, D, S / 2 + 6, -1, 0, 0, 0, 0, p);
    return land;
  }

  /* ------------------------------------------------------------------ people (Quaternius CC0 characters) */
  function Actor(gltf, o) {
    var self = this, m = gltf.scene; this.root = new THREE.Group(); this.model = m;
    m.traverse(function (x) {
      if (!x.isMesh) return;
      x.castShadow = true; x.receiveShadow = true; x.frustumCulled = false;
      [].concat(x.material).forEach(function (mm) { if (o.colors && o.colors[mm.name]) mm.color.set(o.colors[mm.name]); mm.roughness = .7; mm.metalness = 0; });
      if (o.smooth && x.geometry && THREE.BufferGeometryUtils) { try { var g = x.geometry.clone(); g.deleteAttribute('normal'); g = THREE.BufferGeometryUtils.mergeVertices(g, 1e-4); g.computeVertexNormals(); x.geometry = g; } catch (e) {} }
    });
    if (o.extras) {
      m.updateMatrixWorld(true); var head = null;
      m.traverse(function (b) { if (b.isBone && !head && b.name.replace(/^.*[|:]/, '') === 'Head') head = b; });
      if (head) { var hp = new THREE.Vector3(); head.getWorldPosition(hp); o.extras(hp).forEach(function (e) { e.castShadow = true; m.add(e); m.updateMatrixWorld(true); head.attach(e); }); }
    }
    this.mixer = new THREE.AnimationMixer(m); this.clips = gltf.animations; this.cur = null;
    this.root.add(m); this.play('Idle'); ACTORS.push(this);
  }
  Actor.prototype.play = function (n, once, then) {
    var c = null; this.clips.forEach(function (k) { if (k.name.split('|').pop() === n) c = k; }); if (!c) return;
    var a = this.mixer.clipAction(c); if (this.cur === a && !once) return;
    a.reset(); a.setLoop(once ? THREE.LoopOnce : THREE.LoopRepeat, Infinity); a.clampWhenFinished = !!once; a.enabled = true; a.setEffectiveWeight(1); a.play();
    if (this.cur && this.cur !== a) this.cur.crossFadeTo(a, .35, false);
    this.cur = a; clearTimeout(this.tmo);
    if (once) { var self = this; this.tmo = setTimeout(function () { self.play(then || 'Idle'); }, Math.max(200, c.duration * 1000 - 350)); }
  };
  function longHair(hp) {   // long black hair falling behind the receptionist's shoulders
    var m = new THREE.MeshStandardMaterial({ color: '#17110e', roughness: .5 }), a = [], cap = new THREE.CapsuleGeometry(1, 1, 8, 20);
    var back = new THREE.Mesh(cap, m); back.scale.set(.128, .16, .07); back.position.set(hp.x, hp.y - .11, hp.z - .085); a.push(back);
    [-1, 1].forEach(function (s) { var l = new THREE.Mesh(cap, m); l.scale.set(.045, .11, .05); l.position.set(hp.x + s * .105, hp.y - .06, hp.z - .02); a.push(l); });
    return a;
  }
  function hat(hp) {        // the guide's explorer hat
    var a = [], f = new THREE.MeshStandardMaterial({ color: '#9a7446', roughness: .85 }), band = new THREE.MeshStandardMaterial({ color: '#7a2a1c', roughness: .7 });
    var brim = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 40), f); brim.scale.set(.215, .014, .215); brim.position.set(hp.x, hp.y + .225, hp.z + .035); a.push(brim);
    var crown = new THREE.Mesh(new THREE.CylinderGeometry(.84, 1, 1, 40), f); crown.scale.set(.128, .12, .128); crown.position.set(hp.x, hp.y + .29, hp.z + .035); a.push(crown);
    var b = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 40), band); b.scale.set(.13, .028, .13); b.position.set(hp.x, hp.y + .248, hp.z + .035); a.push(b);
    return a;
  }
  var CAST = {
    rec: { file: 'qt-woman-suit', colors: { Skin: '#b47a52', Hair_Blond: '#17110e', Hair_Brown: '#17110e', Black: '#1f2b47' }, extras: longHair, smooth: true },
    guide: { file: 'qt-man-adventurer', colors: { Skin: '#a8714a', Hair: '#1c1411', Eyebrows: '#1c1411' }, extras: hat, smooth: true },
    t1: { file: 'qt-man-casual', colors: { Skin: '#c99a72' }, smooth: true },
    t2: { file: 'qt-man-business', colors: { Skin: '#e7bd97' }, smooth: true },
    t3: { file: 'qt-woman-casual', colors: { Skin: '#8d5a3b' }, smooth: true }
  };

  /* ------------------------------------------------------------------ the world: five places far apart */
  var AIR = { x: 0, y: 0, z: 0 }, TERM = { x: 6000, y: 0, z: 0 }, LOBBY = { x: -7000, y: 0, z: 0 }, MAP = { x: 0, y: 0, z: 9000 };
  var SCRIPT = '"Great Vibes", "Segoe Script", "Brush Script MT", cursive';
  function fit(x, txt, maxW, size, fam, pre) { var s = size; do { x.font = (pre || '') + s + 'px ' + fam; s -= 2; } while (x.measureText(txt).width > maxW && s > 10); }
  function welcomeTex() {
    return texCanvas(1024, 300, function (x, w, hh) {
      x.fillStyle = '#ffffff'; x.fillRect(0, 0, w, hh); x.fillStyle = '#d91023'; x.fillRect(0, 0, 70, hh); x.fillRect(w - 70, 0, 70, hh);
      x.strokeStyle = '#d91023'; x.lineWidth = 8; x.strokeRect(4, 4, w - 8, hh - 8);
      x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#b30d1f'; fit(x, '¡Bienvenido a Perú!', w - 200, 104, '"Segoe UI", Arial, sans-serif', 'bold '); x.fillText('¡Bienvenido a Perú!', w / 2, hh * .42);
      x.fillStyle = '#3a3a44'; x.font = 'italic 46px "Segoe UI", Arial, sans-serif'; x.fillText('Welcome to Peru', w / 2, hh * .78);
    });
  }
  function hotelTex() {
    return texCanvas(1024, 340, function (x, w, hh) {
      var g = x.createLinearGradient(0, 0, 0, hh); g.addColorStop(0, '#1a3466'); g.addColorStop(1, '#10224a'); x.fillStyle = g; x.fillRect(0, 0, w, hh);
      x.strokeStyle = '#e8c56b'; x.lineWidth = 8; x.strokeRect(10, 10, w - 20, hh - 20); x.lineWidth = 2; x.strokeRect(24, 24, w - 48, hh - 48);
      x.fillStyle = '#f3d27a'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '54px serif';
      for (var i = 0; i < 5; i++) x.fillText('★', w / 2 + (i - 2) * 64, 72);
      x.shadowColor = 'rgba(0,0,0,.45)'; x.shadowBlur = 8; x.shadowOffsetY = 3; fit(x, 'Hotel de las Cinco Estrellas', w - 110, 112, SCRIPT); x.fillText('Hotel de las Cinco Estrellas', w / 2, hh * .64);
    });
  }
  function buildWorld(scene, self) {
    var hs = self.hot = {};
    scene.fog = new THREE.Fog('#d9eaf5', 2200, 6000);
    var hemi = new THREE.HemisphereLight('#dfefff', '#7d8a5a', 1.25); scene.add(hemi);
    var sun = self.sunL = new THREE.DirectionalLight('#fff1d6', 3.0); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0004; sun.shadow.normalBias = .6; scene.add(sun); scene.add(sun.target);
    var fill = new THREE.DirectionalLight('#fff4e4', .9); fill.position.set(-.3, .6, 1); scene.add(fill);
    function hot(id, sx, sy, sz, x, y, z, p, word) { var m = M(GB, new THREE.MeshBasicMaterial({ visible: false }), sx, sy, sz, x, y, z, 0, 0, 0, p); m.userData.word = word || id; m.userData.noCast = true; hs[id] = m; return m; }
    var grass = new THREE.MeshStandardMaterial({ map: grassTex(), roughness: .95 });
    var welcome = welcomeTex(), hotelT = hotelTex();

    // ---- 1. the airport outside: plain, Andes (east, left on landing), the Pacific (west, right), runway, terminal, planes
    flat(12000, 12000, grass, 0, 0, -1500, scene, 14);
    ridgeField(scene, -3000, -1500, 4800, 10000, 190, 380, function (x, z) { var r = sstep(-650, -1350, x); return r <= 0 ? -1 : r * (110 + 360 * ridged(x / 560, z / 560)) + 30 * fbm(x / 110, z / 110) - 1; }, 380);
    shore(scene, 'air', 400, -4500, 1200, 3000);
    flat(46, 1450, mat('#3a3d43', .9), 0, .06, -500, scene);
    for (var dz = 160; dz > -1180; dz -= 40) flat(1.2, 18, mat('#ffffff', .6), 0, .1, dz, scene);
    flat(24, 260, mat('#4a4d53', .9), 60, .05, -930, scene); flat(160, 110, mat('#9a9ca0', .85), 120, .04, -950, scene);    // taxiway and apron
    var term = new THREE.Group(); term.position.set(160, 0, -1000); scene.add(term);
    M(GB, mat('#ece6d6', .6), 180, 22, 40, 0, 11, 0, 0, 0, 0, term);
    M(GB, mat('#5d8fb8', .12, { metalness: .4 }), 182, 8, 41, 0, 13, 0, 0, 0, 0, term);
    M(GB, mat('#c9c2b0', .6), 186, 1.5, 46, 0, 22.5, 0, 0, 0, 0, term);
    M(GC, mat('#e7e1d2', .7), 6, 44, 6, 120, 22, -40, 0, 0, 0, term); M(GC, mat('#5d8fb8', .2), 10, 8, 10, 120, 46, -40, 0, 0, 0, term);    // control tower
    var signT = texCanvas(512, 128, function (x, w, hh) { x.fillStyle = '#9b1b1b'; x.fillRect(0, 0, w, hh); x.fillStyle = '#fff'; x.font = 'bold 64px "Segoe UI"'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('✈  AEROPUERTO', w / 2, hh / 2 + 4); });
    M(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: signT }), 60, 15, 1, 0, 30, 20.6, 0, 0, 0, term);
    M(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: welcome }), 48, 14, 1, 0, 4.6, 20.6, 0, 0, 0, term);
    var bb = new THREE.Group(); bb.position.set(34, 0, -902); bb.rotation.y = -.75; scene.add(bb);                       // the welcome billboard on the apron
    [-4.2, 4.2].forEach(function (x) { M(GC, mat('#6f737a', .4), .18, 4, .18, x, 2, 0, 0, 0, 0, bb); });
    M(GB, mat('#e8e8e8', .5), 10.6, 3.3, .2, 0, 4.7, -.12, 0, 0, 0, bb); M(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: welcome }), 10.24, 3, 1, 0, 4.7, 0, 0, 0, 0, bb);
    hot('aeropuerto', 190, 40, 50, 160, 20, -1000, scene);
    var plane = airplane('#9b1b1b'); plane.scale.setScalar(1.6); plane.position.set(70, 3.45 * 1.6, -930); plane.rotation.y = Math.PI * .9; scene.add(plane);
    var stairs = new THREE.Group(); stairs.position.set(70 + 4.5, 0, -930 + 7.2); stairs.rotation.y = Math.PI * .9 + Math.PI / 2; scene.add(stairs);   // air stairs at the door
    for (var st = 0; st < 10; st++) M(GB, mat('#e9e9ec', .5), 1.6, .12, .5, 0, .35 + st * .38, st * .42, 0, 0, 0, stairs);
    [-.85, .85].forEach(function (x) { M(GB, mat('#c9ccd2', .4), .08, 4.4, .08, x, 2.6, 2.2, -.73, 0, 0, stairs); });
    hot('avion', 48, 16, 48, 70, 8, -930, scene);
    var dep = self.dep = airplane('#1f3f78', true); dep.scale.setScalar(1.4); scene.add(dep);                         // a plane taking off in the distance
    MOVERS.push(function (t) { var k = (t % 46) / 46, s = k * k; dep.position.set(-30 + 1200 * s, 6 + Math.max(0, s - .08) * 700, -1300 - 2600 * s); dep.rotation.set(-Math.min(.25, Math.max(0, s - .06) * 2), Math.PI * .82, 0); dep.visible = k > .02 && k < .98; });
    // trees: palms by the terminal and the beach, round trees on the plain
    var P = [];
    for (var pi = 0; pi < 16; pi++) P.push([80 + pi * 12, 0, -970 + (pi % 2) * 3, 8 + rnd(pi, 1) * 3]);
    for (var pz = 600; pz > -4300; pz -= 34) { P.push([360 + rnd(pz, 1) * 20, 0, pz + rnd(pz, 2) * 14, 8 + rnd(pz, 3) * 5]); P.push([318 + rnd(pz, 4) * 10, 0, pz + 17, 7 + rnd(pz, 5) * 4]); }
    palms(scene, P);
    var T2 = [];
    for (var ti = 0; ti < 260; ti++) { var tx = -80 - rnd(ti, 1) * 620, tz = 500 - rnd(ti, 2) * 4200; if (Math.abs(tx) < 50) continue; T2.push([tx, 0, tz, 5 + rnd(ti, 3) * 5]); }
    trees(scene, T2);
    clouds(scene, 0, -1400, 34, 2600, 260, 620, 220, 520, 5);
    flock(scene, 'condor', -900, 300, -1400, 420, 6, 9, 3); flock(scene, 'gull', 470, 30, -950, 160, 9, 2.4, 7);
    // the coast road to the hotel, with cars; it ends at the hotel's front door
    flat(12, 1600, mat('#55585e', .9), 300, .08, -1950, scene);
    var curve = new THREE.CatmullRomCurve3([new THREE.Vector3(300, .09, -2740), new THREE.Vector3(296, .09, -2790), new THREE.Vector3(270, .09, -2830), new THREE.Vector3(252, .09, -2852)]);
    var rp = curve.getPoints(30);
    for (var ri = 0; ri < rp.length - 1; ri++) { var a = rp[ri], b2 = rp[ri + 1], seg = flat(12, a.distanceTo(b2) + .6, mat('#55585e', .9), (a.x + b2.x) / 2, .085, (a.z + b2.z) / 2, scene); seg.rotation.z = -Math.atan2(b2.x - a.x, -(b2.z - a.z)); }
    for (var dz2 = -1160; dz2 > -2740; dz2 -= 20) flat(.4, 8, mat('#f2e9c8', .6), 300, .1, dz2, scene);
    [['#c4102a', 0], ['#f2f2f2', .4], ['#2f68c2', .72]].forEach(function (cc) { var c = car(cc[0]); scene.add(c); MOVERS.push(function (t) { var k = ((t / 70) + cc[1]) % 1; c.position.set(297 + 6, 0, -2700 + 1600 * k); c.rotation.y = 0; }); });
    var hotel = new THREE.Group(); hotel.position.set(250, 0, -2900); scene.add(hotel);
    var wall = mat('#f4ead6', .7), trim = mat('#c4643a', .7), glassM = mat('#6f9cc0', .08, { metalness: .5 });
    M(GB, wall, 90, 46, 34, 0, 23, 0, 0, 0, 0, hotel); M(GB, trim, 92, 1.6, 36, 0, 46.8, 0, 0, 0, 0, hotel);
    for (var fy = 10; fy < 44; fy += 7) for (var fx = -40; fx <= 40; fx += 8) { if (fy < 12 && Math.abs(fx) < 10) continue; M(GB, glassM, 4, 4, .3, fx, fy, 17.1, 0, 0, 0, hotel); M(GB, mat('#ffffff', .6), 4.8, .35, 1.2, fx, fy - 2.2, 17.6, 0, 0, 0, hotel); }
    M(GB, mat('#e7dcc2', .6), 16, 9, 1, 0, 4.5, 17.2, 0, 0, 0, hotel);                                                   // the entrance surround
    var doorL = M(GB, glassM, 2.9, 4.2, .2, -1.5, 2.1, 17.75, 0, 0, 0, hotel), doorR = M(GB, glassM, 2.9, 4.2, .2, 1.5, 2.1, 17.75, 0, 0, 0, hotel);
    [-3, 0, 3].forEach(function (x) { M(GB, mat('#c9a227', .3, { metalness: .6 }), .18, 4.4, .3, x, 2.2, 17.8, 0, 0, 0, hotel); }); M(GB, mat('#c9a227', .3, { metalness: .6 }), 6.2, .2, .3, 0, 4.35, 17.8, 0, 0, 0, hotel);
    self.doors = [doorL, doorR];
    M(GB, mat('#1f3f78', .6), 12, .5, 7, 0, 6.2, 21, 0, 0, 0, hotel);                                                     // canopy
    [-5.5, 5.5].forEach(function (x) { M(GC, mat('#c9a227', .3, { metalness: .6 }), .15, 6, .15, x, 3, 24.2, 0, 0, 0, hotel); });
    M(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: hotelT }), 20, 6.64, 1, 0, 11.2, 17.3, 0, 0, 0, hotel);
    M(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: hotelT }), 40, 13.3, 1, 0, 52, 17.3, 0, 0, 0, hotel);
    flat(40, 36, new THREE.MeshStandardMaterial({ map: sandTex(), color: '#e9e1cf', roughness: .7 }), 0, .07, 36, hotel, 3);
    flat(4, 8, mat('#a3242c', .8), 0, .1, 22, hotel);                                                                    // red carpet
    fountain(hotel, -17, 40);
    [-4, 4].forEach(function (x) { M(GC, mat('#8a5a3a', .7), .7, 1, .7, x * 1.7, .5, 19.5, 0, 0, 0, hotel); M(new THREE.IcosahedronGeometry(1, 1), mat('#3f8a3a', .8), 1, 1.2, 1, x * 1.7, 1.8, 19.5, 0, 0, 0, hotel); });
    palms(hotel, [[-22, 0, 24, 11], [22, 0, 24, 12], [-36, 0, 26, 10], [36, 0, 26, 11], [-12, 0, 42, 9], [12, 0, 42, 9.5]]);
    hot('hotel', 96, 60, 40, 250, 28, -2900, scene);

    // ---- 2. inside the terminal (a hall with tall windows onto the apron)
    var T = new THREE.Group(); T.position.copy(TERM); scene.add(T); self.T = T;
    flat(600, 600, grass, 0, -.05, -200, T, 14);
    var floorT = texCanvas(256, 256, function (x, w) { x.fillStyle = '#e4e0d6'; x.fillRect(0, 0, w, w); x.strokeStyle = '#cfc9bb'; x.lineWidth = 3; for (var i = 0; i <= 4; i++) { x.beginPath(); x.moveTo(i * w / 4, 0); x.lineTo(i * w / 4, w); x.moveTo(0, i * w / 4); x.lineTo(w, i * w / 4); x.stroke(); } }); floorT.wrapS = floorT.wrapT = THREE.RepeatWrapping;
    flat(40, 30, new THREE.MeshStandardMaterial({ map: floorT, roughness: .35 }), 0, .02, 0, T, 4);
    var ceil = M(GB, new THREE.MeshBasicMaterial({ color: '#efeadf' }), 40, .2, 30, 0, 9, 0, 0, 0, 0, T); ceil.userData.noCast = true;
    for (var lz = -10; lz <= 10; lz += 5) M(GB, new THREE.MeshBasicMaterial({ color: '#ffffff' }), 30, .05, 1, 0, 8.88, lz, 0, 0, 0, T).userData.noCast = true;
    [-20, 20].forEach(function (x) { M(GB, mat('#ece6d8', .8), .3, 9, 30, x, 4.5, 0, 0, 0, 0, T).userData.noCast = true; });
    M(GB, mat('#ece6d8', .8), 40, 9, .3, 0, 4.5, 15, 0, 0, 0, T).userData.noCast = true;
    M(GB, mat('#a9d6f2', .05, { transparent: true, opacity: .16 }), 40, 9, .2, 0, 4.5, -15, 0, 0, 0, T).userData.noCast = true;
    for (var wx = -18; wx <= 18; wx += 6) M(GB, mat('#5b5f66', .4), .3, 9, .4, wx, 4.5, -15, 0, 0, 0, T).userData.noCast = true;
    M(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: signT }), 9, 2.25, 1, 0, 7.2, 14.8, 0, Math.PI, 0, T);
    M(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: welcome }), 11, 3.2, 1, -9, 6.9, -14.7, 0, 0, 0, T);
    M(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: welcome, side: THREE.DoubleSide }), 8, 2.35, 1, 0, 6.6, 2, 0, 0, 0, T);
    [-6, 6].forEach(function (x) { M(GC, mat('#6f737a', .4), .06, 2.4, .06, x * .6, 7.8, 2, 0, 0, 0, T); });
    for (var row = 0; row < 3; row++) for (var sx = -12; sx <= 12; sx += 2.2) { M(GB, mat('#2f68c2', .6), 1.6, .5, .6, sx, .45, 6 + row * 3, 0, 0, 0, T); M(GB, mat('#2f68c2', .6), 1.6, .8, .15, sx, .9, 6.3 + row * 3, 0, 0, 0, T); }
    [[-16, -12], [16, -12], [-16, 12], [16, 12]].forEach(function (q) { M(GC, mat('#8a5a3a', .7), .5, .8, .5, q[0], .4, q[1], 0, 0, 0, T); M(new THREE.IcosahedronGeometry(1, 1), mat('#3f8a3a', .8), .8, 1.3, .8, q[0], 1.7, q[1], 0, 0, 0, T); });
    var tp = airplane('#1f3f78'); tp.scale.setScalar(1.4); tp.position.set(6, 3.45 * 1.4, -45); tp.rotation.y = .5; T.add(tp);
    flat(120, 60, mat('#9a9ca0', .85), 0, .02, -45, T);
    palms(T, [[-30, 0, -24, 9], [30, 0, -24, 10], [-48, 0, -60, 11], [52, 0, -70, 10]]);
    clouds(T, 0, -500, 12, 700, 160, 320, 150, 320, 21);

    // ---- 3. the hotel lobby: desk, receptionist, windows to the mountains (left) and the sea (right), the table map
    var L = new THREE.Group(); L.position.copy(LOBBY); scene.add(L); self.L = L;
    var tiles = texCanvas(256, 256, function (x, w) { x.fillStyle = '#efe4cc'; x.fillRect(0, 0, w, w); x.fillStyle = '#d6c49d'; x.fillRect(0, 0, w / 2, w / 2); x.fillRect(w / 2, w / 2, w / 2, w / 2); x.strokeStyle = 'rgba(120,90,50,.25)'; x.strokeRect(0, 0, w, w); }); tiles.wrapS = tiles.wrapT = THREE.RepeatWrapping;
    flat(24, 18, new THREE.MeshStandardMaterial({ map: tiles, roughness: .3 }), 0, .01, 0, L, 2.5);
    flat(8, 5, mat('#8e2430', .9), 0, .02, 1.5, L);                                                                       // rug
    M(GB, new THREE.MeshBasicMaterial({ color: '#f6efe0' }), 24, .2, 18, 0, 5.3, 0, 0, 0, 0, L).userData.noCast = true;
    [-4, 4].forEach(function (x) { var ch = new THREE.Group(); ch.position.set(x, 4.3, -1); L.add(ch); M(GC, mat('#c9a227', .3, { metalness: .6 }), .02, 1, .02, 0, .5, 0, 0, 0, 0, ch); for (var k = 0; k < 8; k++) M(GS, new THREE.MeshBasicMaterial({ color: '#fff3cf' }), .09, .13, .09, Math.cos(k * .785) * .55, 0, Math.sin(k * .785) * .55, 0, 0, 0, ch); M(new THREE.TorusGeometry(.55, .03, 8, 32), mat('#c9a227', .3, { metalness: .6 }), 1, 1, 1, 0, -.05, 0, Math.PI / 2, 0, 0, ch); });
    M(GB, mat('#efe3c8', .8), 24, 5.3, .3, 0, 2.65, -9, 0, 0, 0, L).userData.noCast = true;
    var glass = mat('#bfe0f5', .05, { transparent: true, opacity: .12 });
    [-12, 12].forEach(function (x) {
      M(GB, glass, .2, 5.3, 18, x, 2.65, 0, 0, 0, 0, L).userData.noCast = true;
      for (var z = -9; z <= 9; z += 3) M(GB, mat('#8a6a3f', .6), .3, 5.3, .3, x, 2.65, z, 0, 0, 0, L).userData.noCast = true;
      M(GB, mat('#8a6a3f', .6), .3, .3, 18, x, .15, 0, 0, 0, 0, L).userData.noCast = true; M(GB, mat('#8a6a3f', .6), .3, .3, 18, x, 5.1, 0, 0, 0, 0, L).userData.noCast = true;
    });
    M(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: hotelT }), 6, 2, 1, 0, 3.75, -8.84, 0, 0, 0, L);
    M(GB, mat('#7a4a22', .45), 2.8, 1.0, .7, 0, .5, -5, 0, 0, 0, L); M(GB, mat('#e8d6ae', .3), 3.0, .06, .85, 0, 1.03, -5, 0, 0, 0, L);
    for (var pnl = -1; pnl <= 1; pnl++) M(GB, mat('#8d5a2e', .4), .8, .7, .04, pnl * .9, .5, -4.64, 0, 0, 0, L);
    M(GS, mat('#c9a227', .25, { metalness: .7 }), .08, .06, .08, 1.1, 1.1, -4.85, 0, 0, 0, L);                       // bell
    [[-9, -6], [9, -6], [-10, 6], [10.5, 7.5]].forEach(function (q) { M(GC, mat('#8a5a3a', .7), .45, .8, .45, q[0], .4, q[1], 0, 0, 0, L); M(new THREE.IcosahedronGeometry(1, 1), mat('#3f8a3a', .8), .7, 1.2, .7, q[0], 1.6, q[1], 0, 0, 0, L); });
    var sofa = new THREE.Group(); sofa.position.set(-6, 0, 3); sofa.rotation.y = Math.PI / 2; L.add(sofa); M(GB, mat('#2f4f7a', .8), 3, .5, 1, 0, .45, 0, 0, 0, 0, sofa); M(GB, mat('#2f4f7a', .8), 3, .8, .25, 0, .9, -.45, 0, 0, 0, sofa);
    self.recSpot = { x: 0, z: -5.75 };
    self.desk = new THREE.Vector3(LOBBY.x, 1.05, -5 + LOBBY.z);
    self.passOnDesk = M(GB, mat('#7a1730', .6), .2, .025, .28, -.35, 1.075, -4.85, 0, .3, 0, L); self.passOnDesk.visible = false;
    // outside: mountains beyond the left window, palms, the beach and the sea beyond the right one
    flat(5000, 7000, grass, -2485, -.05, 0, L, 14);
    ridgeField(L, -1500, 0, 2500, 6000, 160, 340, function (x, z) { var r = sstep(-320, -1100, x); return r <= 0 ? -1 : r * (60 + 330 * ridged(x / 520 + 3, z / 520)) + 18 * fbm(x / 80, z / 80) * Math.min(1, r * 4) - 1; }, 420);
    shore(L, 'lobby', 30, -3000, 3000, 3000);
    var LP = [];
    for (var lz2 = -60; lz2 <= 60; lz2 += 9) LP.push([17 + rnd(lz2, 1) * 6, 0, lz2 + rnd(lz2, 2) * 4, 7 + rnd(lz2, 3) * 4]);
    palms(L, LP);
    var LT = []; for (var li = 0; li < 90; li++) LT.push([-30 - rnd(li, 1) * 240, 0, -400 + rnd(li, 2) * 800, 5 + rnd(li, 3) * 4]); trees(L, LT);
    for (var b = 0; b < 3; b++) { var boat = new THREE.Group(); boat.position.set(140 + b * 110, .1, -90 + b * 80); L.add(boat); M(GB, mat('#ffffff', .5), 6, 1.4, 2.2, 0, .6, 0, 0, 0, 0, boat); M(GB, mat('#ffffff', .5), .2, 7, .2, 0, 4.5, 0, 0, 0, 0, boat); M(new THREE.ConeGeometry(1, 1, 3), mat('#fff6d6', .6), 2.4, 6, .2, 1.2, 4.6, 0, 0, 0, 0, boat); MOVERS.push((function (bt, k) { return function (t) { bt.position.y = .1 + Math.sin(t * 1.3 + k) * .25; bt.rotation.z = Math.sin(t * 1.1 + k) * .05; }; })(boat, b)); }
    clouds(L, 0, 0, 30, 1500, 180, 420, 160, 380, 31);
    flock(L, 'condor', -420, 170, -60, 220, 6, 8, 11); flock(L, 'gull', 110, 22, -10, 90, 10, 2.6, 13);
    hot('montana', 800, 420, 2000, -800, 170, 0, L);
    hot('mar', 1200, 30, 2000, 640, 5, 0, L);
    // the table map: the real map, small (north away from the door, the sea on the left)
    var table = new THREE.Group(); table.position.set(5.5, 0, 1); L.add(table); self.table = table;
    M(GB, mat('#6b4a24', .55), 3.3, .12, 3.4, 0, .9, 0, 0, 0, 0, table); [-1.5, 1.5].forEach(function (x) { [-1.55, 1.55].forEach(function (z) { M(GB, mat('#6b4a24', .55), .12, .9, .12, x, .45, z, 0, 0, 0, table); }); });
    var frame = mat('#4a2f17', .5), ms = .0036;
    M(GB, frame, 3.06, .1, .08, 0, 1.0, 1.55, 0, 0, 0, table); M(GB, frame, 3.06, .1, .08, 0, 1.0, -1.55, 0, 0, 0, table); M(GB, frame, .08, .1, 3.1, 1.48, 1.0, 0, 0, 0, 0, table); M(GB, frame, .08, .1, 3.1, -1.48, 1.0, 0, 0, 0, 0, table);
    var mini = new THREE.Group(); mini.position.set(0, 1.03, 0); mini.scale.set(ms, ms * 1.3, ms); mini.rotation.y = Math.PI; table.add(mini);
    var MG = mapGeo(), BG = borderGeo(2.6, 1.2, true);
    mapModel(mini, MG, BG);
    hot('mapa', 3.4, 1, 3.4, 5.5, 1.1, 1, L);
    self.mapTable = new THREE.Vector3(LOBBY.x + 5.5, 1.05, LOBBY.z + 1);
    // the guide and the receptionist arrive when their models load (see loadCast)
    self.guide = new THREE.Group(); self.guide.position.set(10, 0, 7.5); self.guide.visible = false; L.add(self.guide);
    hot('guia', .9, 1.9, .9, 0, .95, 0, self.guide);
    self.rec = new THREE.Group(); self.rec.position.set(0, 0, -5.75); L.add(self.rec);
    self.travelers = new THREE.Group(); T.add(self.travelers);

    // ---- 4. the big map: the same land, full size
    var B = new THREE.Group(); B.position.copy(MAP); scene.add(B); self.big = B;
    var land = mapModel(B, MG, BG); land.userData.solid = true; land.userData.fn = function (pt) { var x = pt.x - MAP.x, z = pt.z - MAP.z; return gC(x, z) !== 'S' && gKm(x, z) > 2.3 ? 'montana' : null; };
    hs.terrain = land;
    var seaIn = B.children[1]; seaIn.userData.solid = true; seaIn.userData.word = 'mar'; hs.sea2 = seaIn;
    flat(9000, 9000, mat('#8a5e36', .8), 0, -5, 0, B);
    var hitB = new THREE.Mesh(borderGeo(16, 3, false), new THREE.MeshBasicMaterial({ visible: false, side: THREE.DoubleSide })); hitB.userData.word = 'frontera'; hitB.userData.noCast = true; B.add(hitB); hs.frontera = hitB;
    // border stones (hitos) along the line
    var bp = BG.userData.pts, acc = 0;
    for (var k = 1; k < bp.length; k++) { acc += Math.hypot(bp[k][0] - bp[k - 1][0], bp[k][1] - bp[k - 1][1]); if (acc > 26) { acc = 0; var y = Math.max(0, gH(bp[k][0], bp[k][1])); M(GB, mat('#fbfbf7', .5), 1.3, 6, 1.3, bp[k][0], y + 3, bp[k][1], 0, 0, 0, B); M(GB, mat('#d0142c', .5), 1.4, 1.2, 1.4, bp[k][0], y + 5.4, bp[k][1], 0, 0, 0, B); } }
    // the border crossing at Macará – La Tina: a post, a barrier, the two flags
    var cx0 = PG.places.crossing, best = null, bd = 1e9; bp.forEach(function (q, i) { var dd = Math.hypot(q[0] - cx0[0], q[1] - cx0[1]); if (dd < bd) { bd = dd; best = i; } });
    var cp = bp[best], cq = bp[Math.min(best + 2, bp.length - 1)], ang = Math.atan2(cq[0] - cp[0], cq[1] - cp[1]), cy = gH(cp[0], cp[1]);
    var post = new THREE.Group(); post.position.set(cp[0], cy, cp[1]); post.rotation.y = ang; B.add(post);
    for (var rr = -50; rr <= 50; rr += 3) { var px = cp[0] + Math.cos(ang) * rr, pz = cp[1] - Math.sin(ang) * rr; M(GB, mat('#b9a27a', .9), 3.4, .5, 3.4, px, gH(px, pz) + .5, pz, 0, ang, 0, B); }   // the road across
    M(GB, mat('#f2ead8', .7), 7, 5, 5, 9, 2.5, 0, 0, 0, 0, post); M(GB, mat('#9b1b1b', .7), 8, .8, 6, 9, 5.4, 0, 0, 0, 0, post);
    for (var bb2 = 0; bb2 < 4; bb2++) M(GB, mat(bb2 % 2 ? '#ffffff' : '#c4102a', .5), .6, .6, 1.4, 4, 3, -3 + bb2 * 1.4, 0, 0, 0, post);
    function flag(dz, draw) { var f = new THREE.Group(); f.position.set(cp[0] + Math.sin(ang) * dz + Math.cos(ang) * 14, 0, cp[1] + Math.cos(ang) * dz - Math.sin(ang) * 14); f.position.y = gH(f.position.x, f.position.z); B.add(f); M(GC, mat('#cfcfcf', .3), .25, 16, .25, 0, 8, 0, 0, 0, 0, f); var t = texCanvas(192, 128, draw); var fl = M(new THREE.PlaneGeometry(1, 1, 8, 1), new THREE.MeshStandardMaterial({ map: t, side: THREE.DoubleSide }), 7.5, 5, 1, 3.9, 13.4, 0, 0, 0, 0, f); MOVERS.push(function (tt) { fl.rotation.y = Math.sin(tt * 2 + dz) * .25; }); return f; }
    flag(-9, function (x, w, hh) { x.fillStyle = '#d91023'; x.fillRect(0, 0, w, hh); x.fillStyle = '#ffffff'; x.fillRect(w / 3, 0, w / 3, hh); });                                  // Perú (south side)
    flag(9, function (x, w, hh) { x.fillStyle = '#ffd100'; x.fillRect(0, 0, w, hh / 2); x.fillStyle = '#034ea2'; x.fillRect(0, hh / 2, w, hh / 4); x.fillStyle = '#ed1c24'; x.fillRect(0, hh * .75, w, hh / 4); });   // Ecuador (north side)
    function name(txt, x, z, y, col) { var t = texCanvas(512, 128, function (c, w, hh) { c.font = 'bold 84px Georgia'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 12; c.strokeStyle = 'rgba(255,255,255,.95)'; c.strokeText(txt, w / 2, hh / 2); c.fillStyle = col; c.fillText(txt, w / 2, hh / 2); }); var sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false, transparent: true })); sp.scale.set(64, 16, 1); sp.position.set(x, y, z); sp.renderOrder = 5; B.add(sp); return sp; }
    self.names = [name('ECUADOR', PG.places.ecuador[0], PG.places.ecuador[1], 40, '#7a5a00'), name('PERÚ', PG.places.peru[0], PG.places.peru[1], 40, '#8a1010')];
    // el pueblo: Zaruma, a hill town with white and coloured houses, red tile roofs and a church with two towers
    var pv = PG.places.pueblo;
    var vil = new THREE.Group(); vil.position.set(pv[0], gH(pv[0], pv[1]), pv[1]); B.add(vil);
    for (var hk = 0; hk < 26; hk++) {
      var aa = hk * 2.399, rad = 7 + (hk % 7) * 3.6, hx = Math.cos(aa) * rad, hz = Math.sin(aa) * rad, house = new THREE.Group(); house.position.set(hx, gH(pv[0] + hx, pv[1] + hz) - vil.position.y, hz); house.rotation.y = aa; vil.add(house);
      M(GB, mat(['#f7f2e6', '#f3e3b0', '#cfe3ef', '#f7f2e6', '#f2d0c0'][hk % 5], .8), 4.2, 3.4, 5, 0, 1.7, 0, 0, 0, 0, house); M(new THREE.ConeGeometry(1, 1, 4), mat('#c4643a', .8), 3.9, 2.4, 4.4, 0, 4.6, 0, 0, Math.PI / 4, 0, house);
    }
    M(GB, mat('#f8f3e6', .8), 7, 7, 13, 0, 3.5, 0, 0, 0, 0, vil); M(new THREE.ConeGeometry(1, 1, 4), mat('#c4643a', .8), 5.4, 3, 9.6, 0, 8.5, 0, 0, Math.PI / 4, 0, vil);
    [-2.6, 2.6].forEach(function (x) { M(GB, mat('#f8f3e6', .8), 2.6, 13, 2.6, x, 6.5, 6.6, 0, 0, 0, vil); M(new THREE.ConeGeometry(1, 1, 4), mat('#3d6db0', .5), 2, 3, 2, x, 14.5, 6.6, 0, Math.PI / 4, 0, vil); });
    hot('pueblo', 56, 34, 56, pv[0], vil.position.y + 10, pv[1], B);
    // una ruina, modelled on Machu Picchu: green terraces stepping down the slope, a grass plaza, roofless stone houses
    // (three with thatched roofs) and a steep green peak behind it, like Huayna Picchu
    var ru0 = PG.places.ruina, ry = gH(ru0[0], ru0[1]), ru = new THREE.Group(); ru.position.set(ru0[0], ry, ru0[1]); B.add(ru);
    var stone = mat('#b3a68c', .95), stone2 = mat('#9c917a', .95), turf = mat('#6fa04a', .9), thatch = mat('#a8803e', .95);
    for (var tr = 0; tr < 6; tr++) { var tw = 30 - tr * 1.5, tz = -9 - tr * 2.6, ty = -tr * 1.3; M(GB, stone2, tw, 3, 2.6, 0, ty - 1.5 + .2, tz, 0, 0, 0, ru); M(GB, turf, tw - .1, .25, 2.5, 0, ty + .12, tz, 0, 0, 0, ru); }
    M(GB, stone2, 32, 3, 18, 0, -1.3, 0, 0, 0, 0, ru); M(GB, turf, 31.8, .3, 17.8, 0, .25, 0, 0, 0, 0, ru);           // the levelled site
    flat(9, 5, mat('#7fb257', .9), 0, .45, 0, ru);                                                                      // the plaza
    function hut(x, z, r, roof) {
      var hg = new THREE.Group(); hg.position.set(x, .4, z); hg.rotation.y = r; ru.add(hg);
      M(GB, stone, 3.2, 1.6, .35, 0, .8, -1.1, 0, 0, 0, hg); M(GB, stone, 3.2, 1.6, .35, 0, .8, 1.1, 0, 0, 0, hg);
      var gs = new THREE.Shape(); gs.moveTo(-1.25, 0); gs.lineTo(1.25, 0); gs.lineTo(1.25, 1.6); gs.lineTo(0, 2.6); gs.lineTo(-1.25, 1.6); gs.lineTo(-1.25, 0);
      var gg = new THREE.ExtrudeGeometry(gs, { depth: .35, bevelEnabled: false }); gg.rotateY(Math.PI / 2);
      M(gg, stone, 1, 1, 1, -1.6, 0, 0, 0, 0, 0, hg); M(gg, stone, 1, 1, 1, 1.25, 0, 0, 0, 0, 0, hg);                 // gable ends
      if (roof) { var rs = new THREE.Shape(); rs.moveTo(-1.5, 1.5); rs.lineTo(1.5, 1.5); rs.lineTo(0, 2.8); rs.lineTo(-1.5, 1.5); var rg = new THREE.ExtrudeGeometry(rs, { depth: 3.7, bevelEnabled: false }); rg.rotateY(Math.PI / 2); M(rg, thatch, 1, 1, 1, -1.85, 0, 0, 0, 0, 0, hg); }
    }
    [[-11, -3, 0, 1], [-7, -3.5, 0, 0], [-3, -4, 0, 0], [6, -4, 0, 1], [10, -3, 0, 0], [-12, 4, .2, 0], [-8, 5, .2, 0], [8, 4.5, -.1, 1], [12, 5, -.1, 0], [3, 6, 0, 0]].forEach(function (q) { hut(q[0], q[1], q[2], q[3]); });
    var hp = new THREE.ConeGeometry(1, 1, 28, 14), hpp = hp.attributes.position, hcol = [], hc = new THREE.Color(), hc2 = new THREE.Color();
    for (var hi = 0; hi < hpp.count; hi++) {
      var yy = hpp.getY(hi) + .5, ang = Math.atan2(hpp.getZ(hi), hpp.getX(hi)), rr = 1 + .55 * (vnoise(ang * 2.2 + 9, yy * 5) - .5) + .25 * (vnoise(ang * 6, yy * 11) - .5);
      hpp.setX(hi, hpp.getX(hi) * rr + .25 * (1 - yy)); hpp.setZ(hi, hpp.getZ(hi) * rr);
      hc.set('#3f7d33').lerp(hc2.set('#5b8a43'), sstep(.1, .5, yy)).lerp(hc2.set('#7d776a'), sstep(.6, .85, yy) * (.6 + .4 * vnoise(ang * 4, yy * 8))); hcol.push(hc.r, hc.g, hc.b);
    }
    hp.setAttribute('color', new THREE.Float32BufferAttribute(hcol, 3)); hp.computeVertexNormals();
    M(hp, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .95 }), 10, 22, 9, 4, 8, 20, 0, .4, 0, ru);   // the peak, green slopes and bare rock at the top
    hot('ruina', 40, 30, 46, ru0[0], ry + 8, ru0[1] + 4, B);
    // trees on the map: forest in the Amazon and the green lowlands, none in the coastal desert or on the peaks
    var cone = new THREE.InstancedMesh(new THREE.ConeGeometry(1, 1, 7), new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: .9 }), 4200), dd = new THREE.Object3D(), cc2 = new THREE.Color(), nt = 0, amazonX = -(-77.8 + 77.5) * (PG.size / 10);
    for (var ti2 = 0; ti2 < 30000 && nt < 4200; ti2++) {
      var mx = (rnd(ti2, 41) - .5) * PG.size, mz = (rnd(ti2, 42) - .5) * PG.depth, ch = gC(mx, mz), km = gKm(mx, mz);
      if (ch === 'S' || km < .08 || km > 3.1) continue; if (ch === 'P' && mz < -40 && km < .9 && mx > 130) continue;
      var dens = mx < amazonX ? 1 : km < 1.6 ? .45 : .15; if (rnd(ti2, 43) > dens) continue;
      var s = .7 + rnd(ti2, 44) * .6; dd.position.set(mx, km * MAPK + s * 1.5, mz); dd.scale.set(s, s * 3.2, s); dd.updateMatrix(); cone.setMatrixAt(nt, dd.matrix); cone.setColorAt(nt, cc2.set(['#2f6b2a', '#3b7a31', '#2a5f27', '#467f36'][nt % 4])); nt++;
    }
    cone.count = nt; cone.castShadow = true; cone.receiveShadow = true; B.add(cone);
    clouds(B, -260, 120, 9, 200, 70, 100, 60, 120, 51);
    flock(B, 'condor', PG.places.montana[0], 45, PG.places.montana[1] - 20, 40, 5, 2.4, 61); flock(B, 'gull', 290, 10, -20, 50, 7, 1.4, 63);

    // shadows: everything casts and receives except the marked big flat things
    scene.traverse(function (o) { if (o.isMesh && !o.isInstancedMesh) { o.castShadow = !o.userData.noCast && !(o.material && o.material.isMeshBasicMaterial); o.receiveShadow = true; } });
  }

  /* ------------------------------------------------------------------ the trip */
  function Trip(root, cfg) { this.root = root; this.cfg = cfg; this.base = cfg.audioBase || '../../audio/'; this.found = {}; this.labels = []; this.surfLevel = 0; this.build(); }
  Trip.prototype.play = function (clip) {
    var self = this; return new Promise(function (res) {
      if (!clip || window.VJ_FAST) return res();
      var done = false, fin = function () { if (!done) { done = true; res(); } };
      try { if (self.au) self.au.pause(); } catch (e) {}
      try { if (self.src) self.src.stop(); } catch (e) {}
      self.src = null;
      // Voices go through the page's sound channel (unlocked by the first click and kept open),
      // so a line that comes long after the last click still plays (Brave/Safari block a plain
      // audio clip that starts more than a few seconds after a click).
      var a = AC || ctx();
      if (a && a.state === 'running') {
        var url = self.base + clip, token = self.tok = (self.tok || 0) + 1;
        setTimeout(fin, 9000);
        (VOICE[url] || (VOICE[url] = fetch(url).then(function (r) { return r.arrayBuffer(); }).then(function (b) {
          return new Promise(function (ok, no) { a.decodeAudioData(b, ok, no); });
        }))).then(function (buf) {
          if (token !== self.tok) return fin();   // a newer line has started
          var s = self.src = a.createBufferSource(); s.buffer = buf; s.connect(MASTER);
          s.onended = fin; s.start();
        }).catch(function () { delete VOICE[url]; self.tok++; elPlay(); });
        return;
      }
      elPlay();
      function elPlay() {
        try { var e = self.au = new Audio(self.base + clip); e.muted = muted;
          e.addEventListener('ended', fin); e.addEventListener('error', fin); setTimeout(fin, 6000); var p = e.play(); if (p && p.catch) p.catch(fin); } catch (x) { fin(); }
      }
    });
  };
  Trip.prototype.build = function () {
    var self = this, box = h('div', 'vj', null, this.root); this.box = box;
    var head = h('div', 'vj-head', null, box);
    h('div', 'vj-title', (this.cfg.title || 'Mi viaje') + '<small>Módulo 7 · de viaje: the plane, the hotel, the map</small>', head);
    var btns = h('div', 'vj-btns', null, head);
    var mu = h('button', 'vj-hb', muted ? '&#128263;' : '&#128264;', btns); mu.type = 'button'; mu.onclick = function () { muted = !muted; mu.innerHTML = muted ? '&#128263;' : '&#128264;'; try { localStorage.setItem('dg-muted', muted ? '1' : '0'); } catch (e) {} if (MASTER) MASTER.gain.value = muted ? 0 : 1; if (self.au) self.au.muted = muted; };   // one switch silences everything: voices, words, plane, surf, chimes
    if (document.fullscreenEnabled && box.requestFullscreen) { var fs = h('button', 'vj-hb', '&#x26F6; Full screen', btns); fs.type = 'button'; fs.onclick = function () { if (document.fullscreenElement) document.exitFullscreen(); else box.requestFullscreen().catch(function () {}); }; }
    this.strip = h('div', 'vj-strip', null, box);
    this.chips = {};
    WORDS.forEach(function (w) { var c = h('span', 'vj-chip', w[1], self.strip); c.title = w[2]; c.onclick = function () { ctx(); if (c.classList.contains('on')) self.play(w[3]); }; self.chips[w[0]] = c; });
    this.stage = h('div', 'vj-stage', null, box);
    this.loadEl = h('div', 'vj-load', 'Preparing the trip…', this.stage);
    this.stage.style.height = Math.round((this.stage.clientWidth || 900) * 9 / 16) + 'px';
    load(function (ok) {
      self.loadEl.remove();
      if (!ok) { h('div', 'vj-load', 'This trip needs 3D graphics (WebGL), which this browser has turned off.', self.stage); return; }
      try { self.start3d(); } catch (e) { h('div', 'vj-load', 'This trip needs 3D graphics (WebGL), which this browser has turned off.', self.stage); if (window.console) console.error(e); return; }
      self.loadCast();
      self.intro();
    });
  };
  Trip.prototype.loadCast = function () {
    var self = this, L = new THREE.GLTFLoader(), names = Object.keys(CAST);
    this.cast = {};
    this.castReady = Promise.all(names.map(function (k) {
      return new Promise(function (res) {
        L.load(DIR + 'lib/people/' + CAST[k].file + '.glb', function (g) { try { self.cast[k] = new Actor(g, CAST[k]); } catch (e) { if (window.console) console.error(e); } res(); }, undefined, function () { res(); });
      });
    })).then(function () {
      var c = self.cast;
      if (c.rec) self.rec.add(c.rec.root);
      if (c.guide) { self.guide.add(c.guide.root); }
      var spots = [[c.t1, -8, -6, .8], [c.t2, 7, -9, -2.4], [c.t3, 10, 2, -1.2]];
      spots.forEach(function (q) { if (!q[0]) return; q[0].root.position.set(q[1], 0, q[2]); q[0].root.rotation.y = q[3]; self.travelers.add(q[0].root); });
      if (c.t1) { var w = c.t1; w.play('Walk'); MOVERS.push(function (t) { var k = (t / 14) % 2, f = k < 1 ? k : 2 - k; w.root.position.set(-14 + 26 * f, 0, -4 + Math.sin(f * 3) * 1.5); w.root.rotation.y = k < 1 ? Math.PI / 2 : -Math.PI / 2; }); }
      if (c.t3) c.t3.play('Idle_Neutral');
      self.rec.traverse(function (o) { if (o.isMesh) o.castShadow = true; });
    });
  };
  Trip.prototype.start3d = function () {
    var self = this;
    GB = new THREE.BoxGeometry(1, 1, 1); GS = new THREE.SphereGeometry(1, 20, 14); GC = new THREE.CylinderGeometry(1, 1, 1, 20); GN = new THREE.ConeGeometry(1, 1, 12);
    SUN = new THREE.Vector3(.5, .4, -.77).normalize(); C1 = new THREE.Color(); C2 = new THREE.Color();
    var r = new THREE.WebGLRenderer({ antialias: true, logarithmicDepthBuffer: true, preserveDrawingBuffer: /[?&]shot=/.test(location.search) });   // log depth: no flicker between nearby surfaces far away
    r.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2)); r.outputColorSpace = THREE.SRGBColorSpace; r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.05;
    r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
    this.r = r; this.stage.insertBefore(r.domElement, this.stage.firstChild);
    this.scene = new THREE.Scene(); this.cam = new THREE.PerspectiveCamera(60, 16 / 9, .3, 6000); this.look = new THREE.Vector3(0, 0, -1);
    // sky dome, sun and halo
    var sky = this.sky = new THREE.Mesh(new THREE.SphereGeometry(5200, 32, 16), new THREE.ShaderMaterial({
      uniforms: { sun: { value: SUN.clone() } }, side: THREE.BackSide, depthWrite: false, depthTest: false, fog: false,
      vertexShader: 'varying vec3 vD; void main(){ vD = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: 'uniform vec3 sun; varying vec3 vD; void main(){ vec3 d = normalize(vD); float h = d.y; vec3 top = vec3(.16,.45,.88), mid = vec3(.47,.74,.96), hor = vec3(.85,.92,.97); vec3 c = mix(hor, mid, smoothstep(0.0, .22, h)); c = mix(c, top, smoothstep(.22, .85, h)); if (h < 0.0) c = hor; float s = max(dot(d, normalize(sun)), 0.0); c += vec3(1.0,.88,.62) * (pow(s, 5.0) * .22 + pow(s, 48.0) * .55); gl_FragColor = vec4(min(c, vec3(1.0)), 1.0); }'
    }));
    sky.renderOrder = -10; sky.frustumCulled = false; sky.userData.noCast = true; this.scene.add(sky);
    var sunCore = this.sunCore = new THREE.Sprite(new THREE.SpriteMaterial({ map: radial([[0, 'rgba(255,255,250,1)'], [.18, 'rgba(255,250,225,1)'], [.32, 'rgba(255,230,160,.55)'], [1, 'rgba(255,210,120,0)']]), blending: THREE.AdditiveBlending, depthWrite: false, fog: false, toneMapped: false }));
    sunCore.scale.set(620, 620, 1); this.scene.add(sunCore);
    var halo = this.halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: radial([[0, 'rgba(255,240,200,.55)'], [.4, 'rgba(255,225,170,.18)'], [1, 'rgba(255,220,160,0)']]), blending: THREE.AdditiveBlending, depthWrite: false, depthTest: false, fog: false, toneMapped: false, opacity: .8 }));
    halo.scale.set(2600, 2600, 1); halo.renderOrder = -5; this.scene.add(halo);
    PG = window.PE_GEO; decodeGeo(PG);
    buildWorld(this.scene, this);
    // the cockpit (only while landing): dashboard and window posts in front of the camera
    var ck = this.cockpit = new THREE.Group(); this.cam.add(ck); this.scene.add(this.cam);
    M(GB, mat('#2b2f38', .6), 3.4, .5, 1.2, 0, -.85, -1.3, -.2, 0, 0, ck);
    M(GB, mat('#1c1f26', .5), .08, 1.4, .08, -1.05, -.1, -1.25, 0, 0, .35, ck); M(GB, mat('#1c1f26', .5), .08, 1.4, .08, 1.05, -.1, -1.25, 0, 0, -.35, ck);
    for (var i = 0; i < 5; i++) M(GC, mat(i % 2 ? '#7dffb0' : '#ffcf5a', .3, { emissive: i % 2 ? '#2bff86' : '#ffb000', emissiveIntensity: .8 }), .05, .02, .05, -.6 + i * .3, -.58, -1.05, Math.PI / 2 - .2, 0, 0, ck);
    ck.traverse(function (o) { o.castShadow = false; });
    this.panel = h('div', 'vj-panel', null, this.stage); this.hint = h('div', 'vj-hint', '', this.stage); this.fade = h('div', 'vj-fade', null, this.stage);
    this.score = h('div', 'vj-score', '', this.stage);
    this.zoomEl = h('div', 'vj-zoom', null, this.stage);
    [['+', .8], ['&minus;', 1.25], ['&#10227;', 0]].forEach(function (z) { var b = h('button', '', z[0], self.zoomEl); b.type = 'button'; b.title = z[1] ? (z[1] < 1 ? 'Zoom in' : 'Zoom out') : 'Back to the whole map'; b.onclick = function () { if (z[1]) self.zoom(z[1]); else if (self.mapHome) { self.cam.position.copy(self.mapHome[0]); self.look.copy(self.mapHome[1]); } }; });
    h('span', '', 'Scroll or + / &minus; to zoom. Drag to move the map.', this.zoomEl);
    this.pass = h('div', 'vj-pass', 'PASAPORTE<div class="crest"></div>', this.stage); this.drop = h('div', 'vj-drop', null, this.stage);
    this.ray = new THREE.Raycaster(); this.mouse = null;
    function size() { var w = self.stage.clientWidth || 900, hh = document.fullscreenElement === self.box ? self.stage.clientHeight : Math.round(w * 9 / 16); if (document.fullscreenElement !== self.box) self.stage.style.height = hh + 'px'; else self.stage.style.height = ''; r.setSize(w, hh, false); self.cam.aspect = w / hh; self.cam.updateProjectionMatrix(); }
    size(); window.addEventListener('resize', size); document.addEventListener('fullscreenchange', function () { setTimeout(size, 50); });
    var cv = r.domElement;
    cv.addEventListener('pointermove', function (e) {
      var b = cv.getBoundingClientRect(); self.mouse = new THREE.Vector2((e.clientX - b.left) / b.width * 2 - 1, -(e.clientY - b.top) / b.height * 2 + 1);
      if (self.down && self.mapCtl && (e.buttons & 1)) { var dx = e.clientX - self.down.x, dy = e.clientY - self.down.y; self.down.moved += Math.abs(dx) + Math.abs(dy); self.down.x = e.clientX; self.down.y = e.clientY; if (self.down.moved > 6) { cv.classList.add('panning'); self.pan(dx, dy); } }
    });
    cv.addEventListener('pointerdown', function (e) { self.down = { x: e.clientX, y: e.clientY, moved: 0 }; });
    cv.addEventListener('pointerup', function () { self.dragged = !!(self.down && self.down.moved > 6); self.down = null; cv.classList.remove('panning'); });
    cv.addEventListener('pointerleave', function () { self.mouse = null; self.down = null; cv.classList.remove('panning'); });
    cv.addEventListener('click', function () { ctx(); if (self.dragged) { self.dragged = false; return; } if (self.pick && self.hover) self.pick(self.hover); });
    cv.addEventListener('wheel', function (e) { if (!self.mapCtl) return; e.preventDefault(); self.zoom(e.deltaY > 0 ? 1.15 : 1 / 1.15); }, { passive: false });
    this.onScreen = true; if (window.IntersectionObserver) new IntersectionObserver(function (es) { self.onScreen = es[0].isIntersecting; }).observe(this.stage);
    this.cam.position.set(0, 220, 1400); this.look.set(0, 0, -300); this.cam.lookAt(this.look); this.setArea('air');
    var last = null;
    function loop(t) { if (last == null) last = t; var dt = Math.min(.05, (t - last) / 1000); last = t; if (self.onScreen) self.frame(dt, t / 1000); requestAnimationFrame(loop); }
    requestAnimationFrame(loop);
  };
  // where the sunlight's shadows are drawn, and how loud the surf is, depends on where we are
  var AREAS = { air: [40, -900, 300, .05], coast: [270, -2600, 420, .14], term: [6000, 0, 60, 0], lobby: [-7000, 0, 40, .06], map: [60, 9000, 480, 0] };
  Trip.prototype.setArea = function (name) {
    var a = AREAS[name], L = this.sunL, c = new THREE.Vector3(a[0], 0, a[1]); this.area = name; this.surfLevel = a[3];
    L.target.position.copy(c); L.position.copy(c).addScaledVector(SUN, 2000);
    var sc = L.shadow.camera; sc.left = -a[2]; sc.right = a[2]; sc.top = a[2]; sc.bottom = -a[2]; sc.near = 10; sc.far = 4500; sc.updateProjectionMatrix();
    L.shadow.normalBias = a[2] / 400;
  };
  Trip.prototype.frame = function (dt, t) {
    var self = this;
    if (this.tw) this.tw(dt);
    this.cam.lookAt(this.look);
    if (this.guideWalk) this.guideWalk(dt);
    ACTORS.forEach(function (a) { a.mixer.update(dt); });
    MOVERS.forEach(function (f) { f(t); });
    if (this.names) this.names.forEach(function (n) { n.visible = n.position.clone().add(self.big.position).distanceTo(self.cam.position) > 160; });
    // sky, sun
    this.sky.position.copy(this.cam.position);
    this.sunCore.position.copy(this.cam.position).addScaledVector(SUN, 4200); this.halo.position.copy(this.sunCore.position);
    seaTex().offset.set(t * .006, t * .013);
    CLOUDS.forEach(function (c) { c.o.position.x += c.v * dt; if (c.o.position.x > c.cx + c.R) c.o.position.x -= 2 * c.R; });
    BIRDS.forEach(function (b) {
      b.a += b.w * dt; var s = b.w > 0 ? 1 : -1, x = b.cx + Math.cos(b.a) * b.r, z = b.cz + Math.sin(b.a) * b.r;
      b.o.position.set(x, b.y + Math.sin(t * .5 + b.ph) * b.r * .06, z); b.o.rotation.set(0, Math.atan2(-Math.sin(b.a) * s, Math.cos(b.a) * s), (b.kind === 'condor' ? .3 : .15) * s, 'YXZ');
      var fl = b.kind === 'condor' ? .08 + .05 * Math.sin(t * 1.2 + b.ph) : Math.sin(t * 8 + b.ph) * .55;
      b.o.wings[0].rotation.z = -fl; b.o.wings[1].rotation.z = fl;
    });
    // the waves: a swell rolls in, steepens, breaks into foam that runs up the beach and fades
    var env = 0;
    WAVES.forEach(function (w) {
      var p = ((t / w.per) + w.ph) % 1, len = w.crest.scale.z;
      if (p < .8) { var k = p / .8; w.crest.visible = true; w.crest.position.x = w.x0 + 6 + 62 * (1 - k); w.crest.scale.set(1.6 + k * .8, .25 + 1.1 * k * k, len); w.crest.position.y = -.1; w.crest.material.color.setRGB(.42 + .45 * k * k, .74 + .2 * k * k, .9 + .08 * k); w.foam.visible = false; w.white.visible = k > .7; w.white.position.x = w.crest.position.x - 1.6; w.white.scale.x = 2 + 4 * (k - .7) * 10; w.white.material.opacity = (k - .7) * 6; }
      else { var q = (p - .8) / .2; w.crest.scale.y = 1.35 * (1 - q) * (1 - q) + .02; w.crest.position.x = w.x0 + 6 - 3 * q; w.white.visible = false; w.foam.visible = true; w.foam.position.x = w.x0 + 4 - 9 * q; w.foam.scale.x = 6 + 12 * q; w.foam.material.opacity = .95 * (1 - q); }
      if (w.area === self.area) env = Math.max(env, p < .8 ? .25 + .2 * (p / .8) : 1 - .75 * ((p - .8) / .2));
    });
    if (this.surfS && this.surfS.g) { var g = this.surfS.g.gain, want = muted ? 0 : this.surfLevel * env; g.value += (want - g.value) * Math.min(1, dt * 6); }
    // hover over the active hotspots (on the map: the nearest solid surface wins unless a place sits on it)
    this.hover = null;
    if (this.active && this.mouse) {
      this.ray.setFromCamera(this.mouse, this.cam);
      var hits = this.ray.intersectObjects(this.active, false), cands = [];
      for (var i = 0; i < hits.length; i++) { var o = hits[i].object, wd = o.userData.fn ? o.userData.fn(hits[i].point) : o.userData.word; cands.push(wd); if (o.userData.solid) break; }
      var RANK = { pueblo: 0, ruina: 0, frontera: 1, montana: 2, mar: 3 }, best = null;
      cands.forEach(function (wd) { if (wd && (best == null || (RANK[wd] == null ? 0 : RANK[wd]) < (RANK[best] == null ? 0 : RANK[best]))) best = wd; });
      this.hover = best;
    }
    this.r.domElement.classList.toggle('hot', !!this.hover);
    this.r.domElement.classList.toggle('pan', !this.hover && !!this.mapCtl);
    // labels follow their objects
    var w = this.stage.clientWidth, hh = this.stage.clientHeight, v = new THREE.Vector3();
    this.labels.forEach(function (l) {
      v.copy(l.p).project(self.cam);
      var vis = v.z < 1 && Math.abs(v.x) < 1.1 && Math.abs(v.y) < 1.1 && l.p.distanceTo(self.cam.position) < (l.max || 1e9);
      l.el.style.display = vis ? '' : 'none';
      if (vis) { l.el.style.left = ((v.x + 1) / 2 * w) + 'px'; l.el.style.top = ((1 - v.y) / 2 * hh) + 'px'; }
    });
    if (!window.VJ_NORENDER) this.r.render(this.scene, this.cam);
  };
  // map controls: drag to move, wheel or buttons to zoom
  Trip.prototype.pan = function (dx, dy) {
    var c = this.cam.position, l = this.look, d = c.distanceTo(l), k = d * .0016;
    var f = l.clone().sub(c); f.y = 0; f.normalize(); var rt = new THREE.Vector3(-f.z, 0, f.x);
    var mv = rt.multiplyScalar(-dx * k).add(f.multiplyScalar(dy * k));
    var nl = l.clone().add(mv); nl.x = clamp(nl.x, MAP.x - 380, MAP.x + 460); nl.z = clamp(nl.z, MAP.z - 400, MAP.z + 400);
    mv.subVectors(nl, l); c.add(mv); l.add(mv);
  };
  Trip.prototype.zoom = function (f) { var v = this.cam.position.clone().sub(this.look), d = clamp(v.length() * f, 40, 700); this.cam.position.copy(this.look).add(v.setLength(d)); };
  // move the camera along points [pos, look] with easing
  Trip.prototype.fly = function (pts, ms) {
    var self = this;
    return new Promise(function (res) {
      if (window.VJ_FAST) { var last = pts[pts.length - 1]; self.cam.position.copy(last[0]); self.look.copy(last[1]); return res(); }
      var P = [self.cam.position.clone()].concat(pts.map(function (p) { return p[0]; })), Lk = [self.look.clone()].concat(pts.map(function (p) { return p[1]; }));
      var cp = new THREE.CatmullRomCurve3(P), cl = new THREE.CatmullRomCurve3(Lk), el = 0, dur = ms / 1000;
      self.tw = function (dt) {
        el += dt; var k = Math.min(1, el / dur), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
        self.cam.position.copy(cp.getPoint(e)); self.look.copy(cl.getPoint(e));
        if (k >= 1) { self.tw = null; res(); }
      };
    });
  };
  Trip.prototype.jump = function (pos, look) { this.cam.position.copy(pos); this.look.copy(look); };
  Trip.prototype.flash = function (fn) { var self = this; return new Promise(function (res) { self.fade.style.opacity = 1; setTimeout(function () { if (fn) fn(); self.fade.style.opacity = 0; setTimeout(res, window.VJ_FAST ? 0 : 600); }, window.VJ_FAST ? 0 : 650); }); };
  // a Spanish line with English below; waits for the voice
  Trip.prototype.say = async function (key, extraHTML) {
    var L = LINES[key], self = this; this.panel.style.display = 'block';
    this.panel.innerHTML = '<div class="vj-who">' + L[3] + '</div><div class="vj-es">' + L[0] + '</div><div class="vj-en">' + L[1] + '</div>' + (extraHTML || '');
    var b = h('button', 'vj-say', '&#128266;', this.panel.querySelector('.vj-es')); b.type = 'button'; b.onclick = function () { ctx(); self.play(L[2]); };
    await this.play(L[2]); await wait(500);
  };
  Trip.prototype.note = function (html) { this.panel.style.display = 'block'; this.panel.innerHTML = html; return this.panel; };
  Trip.prototype.button = function (html, cls) { var self = this; return new Promise(function (res) { var act = self.panel.querySelector('.vj-act') || h('div', 'vj-act', null, self.panel); var b = h('button', 'vj-btn ' + (cls || ''), html, act); b.type = 'button'; b.onclick = function () { ctx(); b.disabled = true; res(); }; if (window.VJ_FAST) res(); }); };
  // learn a word: chip lights up, the word is heard, a label sits on the object
  Trip.prototype.learn = async function (id, at, max) {
    var w = W[id]; if (!w) return;
    if (!this.found[id]) { this.found[id] = 1; this.chips[id].classList.add('on'); happy(); }
    if (at) { var el = h('div', 'vj-label', w.es, this.stage); this.labels.push({ p: at.clone(), el: el, max: max }); }
    this.note('<div class="vj-who">Nueva palabra · New word</div><div class="vj-es">' + w.es + '</div><div class="vj-en">' + w.en + '</div>');
    await this.play(w.clip); await wait(700);
  };
  Trip.prototype.clickOne = function (ids, hintText, preferWord) {
    var self = this; this.hint.style.display = 'block'; this.hint.innerHTML = hintText;
    this.active = ids.map(function (id) { return self.hot[id]; });
    return new Promise(function (res) {
      self.pick = function (word) { self.pick = null; self.active = null; self.hint.style.display = 'none'; res(word); };
      if (window.VJ_FAST) self.pick(preferWord || self.hot[ids[0]].userData.word);   // test mode: answer at once
    });
  };
  Trip.prototype.wp = function (id) { var v = new THREE.Vector3(); this.hot[id].getWorldPosition(v); return v; };
  Trip.prototype.intro = function () {
    var self = this;
    this.note('<div class="vj-who">Mi viaje · My trip</div><div class="vj-es">¡Vamos de viaje!</div><div class="vj-en">You are flying to Perú, a country in the Andes by the Pacific. Land the plane, check in at the hotel, and meet your guide. Click the things you see to learn their names.</div>');
    this.button('&#9992;&#65039; ¡Vamos! (Let&rsquo;s go!)').then(function () { self.run(); });
  };
  Trip.prototype.run = async function () {
    var S = this, V3 = function (x, y, z) { return new THREE.Vector3(x, y, z); }, LB = function (x, y, z) { return V3(LOBBY.x + x, y, LOBBY.z + z); }, MP = function (x, y, z) { return V3(MAP.x + x, y, MAP.z + z); };
    S.panel.style.display = 'none'; S.cockpit.visible = true; S.setArea('air');
    if (!S.surfS) S.surfS = surf();
    // 1. landing
    S.note('<div class="vj-who">&#9992;&#65039; Landing in Perú</div><div class="vj-en">Look out of the cockpit: the Andes mountains on the left, the Pacific on the right.</div>');
    var eng = S.eng = engine(); eng.set(.5, 1.5, 700);
    await S.fly([[V3(0, 120, 700), V3(0, 0, -400)], [V3(0, 30, 200), V3(0, 2, -500)], [V3(0, 5, 20), V3(0, 4, -600)]], 9000);
    thud(.8); thud(.6, .25); eng.set(.85, .6, 1500);                                       // touchdown, then reverse thrust
    await S.fly([[V3(0, 4.6, -500), V3(0, 4, -1100)]], 3500);
    eng.set(.22, 1.5, 500);
    await S.fly([[V3(20, 4.6, -820), V3(70, 4, -930)]], 2200);
    eng.stop();
    await S.flash(function () { S.cockpit.visible = false; S.jump(V3(10, 1.7, -870), V3(70, 6, -930)); });
    // 2. outside: the plane and the airport
    await S.clickOne(['avion'], '&#128070; Click the plane you came in');
    await S.learn('avion', S.wp('avion').add(V3(0, 14, 0)), 600);
    await S.fly([[V3(60, 1.7, -900), V3(160, 12, -1000)]], 2200);
    S.note('<div class="vj-who">Perú</div><div class="vj-es">¡Bienvenido a Perú!</div><div class="vj-en">The signs say: Welcome to Peru!</div>');
    await wait(1800);
    await S.clickOne(['aeropuerto'], '&#128070; Click the building');
    await S.learn('aeropuerto', V3(160, 46, -980), 900);
    // inside the terminal: walk through, planes outside the window
    await S.flash(function () { S.setArea('term'); S.jump(V3(TERM.x, 1.7, TERM.z + 12), V3(TERM.x, 2, TERM.z - 20)); });
    await S.fly([[V3(TERM.x, 1.7, TERM.z + 2), V3(TERM.x + 6, 5, TERM.z - 45)], [V3(TERM.x - 4, 1.7, TERM.z - 6), V3(TERM.x + 6, 5, TERM.z - 45)]], 5000);
    S.note('<div class="vj-who">El aeropuerto</div><div class="vj-en">Through the window: more planes. Now, out to the coast road, to the hotel!</div>');
    await wait(2200);
    // 3. the coast road to the hotel's front door
    await S.flash(function () { S.setArea('coast'); S.jump(V3(298, 2.6, -1150), V3(298, 2.6, -1400)); });
    await S.fly([[V3(298, 2.6, -1700), V3(310, 4, -2100)], [V3(298, 2.6, -2450), V3(290, 6, -2800)], [V3(292, 2.6, -2780), V3(250, 14, -2890)], [V3(256, 2.4, -2836), V3(250, 9, -2883)]], 11000);
    await S.clickOne(['hotel'], '&#128070; Click the building');
    await S.learn('hotel', V3(250, 20, -2880), 700);
    S.doorOpen = true; S.doors[0].position.x = -4.2; S.doors[1].position.x = 4.2;
    await S.fly([[V3(250, 1.8, -2875), V3(250, 1.8, -2890)]], 2200);
    // 4. the lobby: check in
    await S.flash(function () { S.setArea('lobby'); S.jump(LB(0, 1.65, 3), LB(0, 1.5, -6)); });
    if (S.castReady) await S.castReady;
    await S.fly([[LB(0, 1.62, -3.55), LB(0, 1.45, -5.8)]], 2500);
    if (S.cast.rec) S.cast.rec.play('Wave', true);
    await S.say('r1');
    await S.passport();
    if (S.cast.rec) S.cast.rec.play('Interact', true);
    await S.learn('pasaporte', LB(-.35, 1.3, -4.85), 30);
    // 5. the windows
    S.note('<div class="vj-who">El hotel</div><div class="vj-en">While she types, look out of the big windows.</div>');
    await wait(1200);
    await S.fly([[LB(-4, 1.65, -1), LB(-600, 60, 0)]], 2500);
    await S.clickOne(['montana'], '&#128070; What do you see? Click it');
    await S.learn('montana', LB(-900, 230, -60), 3000);
    S.surfLevel = .16;
    await S.fly([[LB(4, 1.65, -1), LB(200, 0, 0)]], 3000);
    await S.clickOne(['mar'], '&#128070; And on this side? Click it');
    await S.learn('mar', LB(110, 8, 20), 2000);
    S.surfLevel = .06;
    // 6. "Yo soy turista" and the map
    await S.fly([[LB(0, 1.62, -3.55), LB(0, 1.45, -5.8)]], 2500);
    S.note('<div class="vj-who">Tú</div><div class="vj-en">The receptionist smiles. Tell her who you are: click to say it.</div>');
    await S.button('&#128483;&#65039; Yo soy turista.', 'speak');
    await S.say('s1'); await S.learn('turista');
    if (S.cast.rec) S.cast.rec.play('Interact', true);
    await S.say('r2');
    await S.fly([[LB(3, 2.3, 4.6), S.mapTable.clone()]], 2500);
    await S.clickOne(['mapa'], '&#128070; Click the map');
    await S.learn('mapa', S.mapTable.clone().add(V3(0, .6, 0)), 12);
    // 7. the guide walks up
    S.guide.visible = true; var gp = S.guide.position, tgt = new THREE.Vector3(8.1, 0, 3.6), gA = S.cast.guide;
    if (gA) gA.play('Walk');
    await new Promise(function (res) { if (window.VJ_FAST) { gp.copy(tgt); return res(); } S.guideWalk = function (dt) { var d = tgt.clone().sub(gp); if (d.length() < .05) { S.guideWalk = null; return res(); } d.setLength(Math.min(d.length(), dt * 1.25)); gp.add(d); S.guide.rotation.y = Math.atan2(d.x, d.z); }; });
    await S.fly([[LB(4.4, 1.7, 5.4), LB(8.1, 1.55, 3.6)]], 1600);
    S.guide.rotation.y = Math.atan2(4.4 - 8.1, 5.4 - 3.6);
    if (gA) gA.play('Wave', true);
    await S.say('g1');
    await S.clickOne(['guia'], '&#128070; Click the guide');
    await S.learn('guia', S.wp('guia').add(V3(0, 1.25, 0)), 14);
    // 8. into the map
    S.note('<div class="vj-who">El guía</div><div class="vj-en">The guide leans over the map&hellip; and takes you into it!</div>');
    if (gA) gA.play('Interact', true);
    await S.fly([[S.mapTable.clone().add(V3(0, 1.4, 1.2)), S.mapTable.clone()], [S.mapTable.clone().add(V3(0, .35, .25)), S.mapTable.clone()]], 2600);
    var bpts = PG.border[0], bmid = bpts[Math.round(bpts.length * .22)];
    await S.flash(function () { S.setArea('map'); S.cam.fov = 52; S.cam.updateProjectionMatrix(); S.jump(MP(150, 330, -420), MP(150, 0, 0)); });
    await S.fly([[MP(175, 120, -250), MP(160, 0, -50)]], 4500);
    await S.say('g2'); await S.clickOne(['frontera'], '&#128070; Click la frontera'); await S.learn('frontera', MP(bmid[0], gH(bmid[0], bmid[1]) + 8, bmid[1]), 2000);
    var pv = PG.places.pueblo, py = gH(pv[0], pv[1]);
    await S.fly([[MP(pv[0] + 8, py + 50, pv[1] - 70), MP(pv[0], py + 3, pv[1])]], 3500);
    await S.say('g3'); await S.clickOne(['pueblo'], '&#128070; Click el pueblo'); await S.learn('pueblo', MP(pv[0], py + 22, pv[1]), 2000);
    var ru = PG.places.ruina, ry = gH(ru[0], ru[1]);
    await S.fly([[MP(ru[0] + 6, ry + 26, ru[1] - 44), MP(ru[0], ry + 4, ru[1] + 4)]], 3500);
    await S.say('g4'); await S.clickOne(['ruina'], '&#128070; Click la ruina'); await S.learn('ruina', MP(ru[0], ry + 20, ru[1]), 2000);
    // 9. find it
    S.mapHome = [MP(165, 175, -160), MP(150, 0, 30)];
    await S.fly([[S.mapHome[0].clone(), S.mapHome[1].clone()]], 3500);
    await S.findIt();
  };
  // drag the passport onto the desk
  Trip.prototype.passport = function () {
    var self = this, pass = this.pass, drop = this.drop;
    return new Promise(function (res) {
      var v = self.desk.clone().project(self.cam), w = self.stage.clientWidth, hh = self.stage.clientHeight;
      var cx = (v.x + 1) / 2 * w, cy = (1 - v.y) / 2 * hh;
      drop.style.left = (cx - 120) + 'px'; drop.style.top = (cy - 50) + 'px'; drop.style.width = '240px'; drop.style.height = '90px';
      pass.style.display = 'block'; drop.style.display = 'block'; pass.style.left = ''; pass.style.top = ''; pass.style.right = '26px'; pass.style.bottom = '150px';
      self.hint.style.display = 'block'; self.hint.innerHTML = '&#128070; Drag your passport to the desk';
      function done() { pass.style.display = 'none'; drop.style.display = 'none'; self.hint.style.display = 'none'; self.passOnDesk.visible = true; stamp(); res(); }
      if (window.VJ_FAST) return done();
      pass.onpointerdown = function (e) {
        e.preventDefault(); ctx(); pass.setPointerCapture(e.pointerId); pass.classList.add('drag');
        var b = self.stage.getBoundingClientRect(), ox = e.clientX - pass.getBoundingClientRect().left, oy = e.clientY - pass.getBoundingClientRect().top;
        function over(ev) { var d = drop.getBoundingClientRect(); return ev.clientX > d.left - 30 && ev.clientX < d.right + 30 && ev.clientY > d.top - 30 && ev.clientY < d.bottom + 30; }
        pass.onpointermove = function (ev) { pass.style.right = 'auto'; pass.style.bottom = 'auto'; pass.style.left = (ev.clientX - b.left - ox) + 'px'; pass.style.top = (ev.clientY - b.top - oy) + 'px'; drop.classList.toggle('hot', over(ev)); };
        pass.onpointerup = function (ev) { pass.onpointermove = pass.onpointerup = null; pass.classList.remove('drag'); drop.classList.remove('hot'); if (over(ev)) done(); else { pass.style.left = ''; pass.style.top = ''; pass.style.right = '26px'; pass.style.bottom = '150px'; } };
      };
    });
  };
  // find it on the map: the guide asks, the student clicks (zoom and drag allowed)
  Trip.prototype.findIt = async function () {
    var S = this, rounds = shuffle(['frontera', 'pueblo', 'ruina', 'montana', 'mar']), first = 0;
    S.labels.forEach(function (l) { l.el.style.visibility = 'hidden'; });
    S.score.style.display = 'block'; S.mapCtl = true; S.zoomEl.style.display = 'flex';
    for (var i = 0; i < rounds.length; i++) {
      var id = rounds[i], tries = 0;
      S.score.innerHTML = '¿Dónde está? ' + (i + 1) + ' / ' + rounds.length;
      var Q = LINES['q' + id];
      S.note('<div class="vj-who">El guía · ¿Dónde está?</div><div class="vj-es">' + Q[0] + '</div><div class="vj-en">' + Q[1] + ' Click it on the map. Zoom in if you like.</div>');
      var rp = h('button', 'vj-btn alt', '&#128266; Listen again', h('div', 'vj-act', null, S.panel)); rp.type = 'button'; rp.onclick = (function (c) { return function () { ctx(); S.play(c); }; })(Q[2]);
      await S.play(Q[2]);
      while (true) {
        var got = await S.clickOne(['pueblo', 'ruina', 'frontera', 'terrain', 'sea2'], '&#128070; Click it on the map', id);
        if (got === id) { happy(); if (!tries) first++; S.note('<div class="vj-who">&#10003; ¡Correcto!</div><div class="vj-es">' + W[id].es + '</div><div class="vj-en">' + W[id].en + '</div>'); await wait(1600); break; }
        tries++; sad();
        S.note('<div class="vj-who">&#10007; Not that one</div><div class="vj-es">' + Q[0] + '</div><div class="vj-en">That is <b>' + W[got].es + '</b>. Look for <i>another</i> place.</div>');
        await S.play(Q[2]);
      }
    }
    S.mapCtl = false; S.zoomEl.style.display = 'none';
    S.labels.forEach(function (l) { l.el.style.visibility = ''; });
    S.score.innerHTML = 'Found on the first try: ' + first + ' / ' + rounds.length;
    await S.say('g5');
    S.note('<div class="vj-who">¡Fin del viaje!</div><div class="vj-es">¡Muy bien, turista!</div><div class="vj-en">You learned 12 travel words and found ' + first + ' of ' + rounds.length + ' places on the first try. Click any word at the top to hear it again.</div>');
    S.button('&#8635; Take the trip again', 'alt').then(function () {
      location.hash = ''; S.labels.forEach(function (l) { l.el.remove(); }); S.labels = []; S.score.style.display = 'none'; S.passOnDesk.visible = false;
      S.guide.visible = false; S.guide.position.set(10, 0, 7.5); S.doors[0].position.x = -1.5; S.doors[1].position.x = 1.5;
      S.cam.fov = 60; S.cam.updateProjectionMatrix(); S.cam.position.set(0, 220, 1400); S.look.set(0, 0, -300); S.run();
    });
    try { window.dispatchEvent(new CustomEvent('mw-game', { detail: { name: S.cfg.title || 'Mi viaje', done: true, summary: 'Learned the 12 travel words; found ' + first + ' of ' + rounds.length + ' places on the map on the first try' } })); } catch (e) {}
  };

  // loading: three.js, the model loader, the map data, and the hotel's script font
  var waiting = null;
  function script(src) { return new Promise(function (res, rej) { var s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = rej; document.head.appendChild(s); }); }
  function font() {
    if (!document.getElementById('vj-font')) { var l = document.createElement('link'); l.id = 'vj-font'; l.rel = 'stylesheet'; l.href = 'https://fonts.googleapis.com/css2?family=Great+Vibes&display=swap'; document.head.appendChild(l); }
    if (!document.fonts || !document.fonts.load) return Promise.resolve();
    return Promise.race([document.fonts.load('108px "Great Vibes"', 'Hotel de las Cinco Estrellas').catch(function () {}), new Promise(function (r) { setTimeout(r, 2500); })]);
  }
  function load(cb) {
    if (waiting) { waiting.push(cb); return; } waiting = [cb];
    var p = window.THREE ? Promise.resolve() : script(DIR + 'lib/three.min.js');
    p.then(function () { THREE = window.THREE; return THREE.GLTFLoader ? null : script(DIR + 'lib/gltf-loader.js'); })
      .then(function () { return window.PE_GEO ? null : script(DIR + 'peru-ecuador-geo.js'); })
      .then(font)
      .then(function () { var w = waiting; waiting = null; w.forEach(function (f) { f(!!(THREE && window.PE_GEO)); }); })
      .catch(function () { var w = waiting; waiting = null; w.forEach(function (f) { f(false); }); });
  }
  function init() {
    addCSS();
    [].forEach.call(document.querySelectorAll('.viaje3d'), function (el) { if (el._vj) return; var cfg = {}; try { cfg = JSON.parse(el.getAttribute('data-viaje') || '{}'); } catch (e) {} el._vj = new Trip(el, cfg); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
