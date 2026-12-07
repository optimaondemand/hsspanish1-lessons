/* La gozadera · Sp1 S2 Módulo 8 opener (8.01).  A living plaza fiesta (AI video loop) with
 * music: students first MEET the words by clicking people and things, then FIND them
 * ("¿Dónde está la guitarra?").  One mute switch silences everything (music + voices).
 * Click areas are in video pixels (1920 x 1088) and scale with the stage, so they line up
 * at any width, including inside Canvas.  Each area covers the full range of the moving
 * figure across the 10-second loop (checked frame by frame, 2026-12-02).
 * Usage: <div class="gozadera" data-goz='{"audioBase":"../../audio/","video":"img/gozadera.mp4",
 *         "poster":"img/gozadera-poster.jpg","music":"music/s2m8-gozadera.mp3"}'></div>          */
(function () {
  'use strict';
  var W = 1920, H = 1088;
  // name: areas [x0,y0,x1,y1]; es/en shown; clip(s) played when met / found
  var ITEMS = {
    cantante:  { a: [[370, 360, 540, 720]], es: 'la cantante', en: 'the singer (a woman)', note: 'La cantante canta una canci&oacute;n. <span class="gz-en">The singer sings a song.</span>', meet: ['grammar/s2m8-goz-l-cantante.mp3'], q: 'grammar/s2m8-goz-q-cantante.mp3', qes: '&iquest;D&oacute;nde est&aacute; la cantante?', qen: 'Where is the singer?' },
    guitarra:  { a: [[30, 430, 380, 1050]], es: 'la guitarra', en: 'the guitar', meet: ['vocab/s2-la-guitarra.mp3'], q: 'grammar/s2m8-goz-q-guitarra.mp3', qes: '&iquest;D&oacute;nde est&aacute; la guitarra?', qen: 'Where is the guitar?' },
    celebracion: { a: [[1140, 375, 1460, 465]], es: 'la celebraci&oacute;n', en: 'the celebration', note: '&iexcl;Es una fiesta! Es una celebraci&oacute;n. <span class="gz-en">It&rsquo;s a party! It&rsquo;s a celebration.</span>', meet: ['grammar/s2m8-goz-l-celebracion.mp3'] },
    tambor:    { a: [[1420, 460, 1610, 920]], es: 'el tambor', en: 'the drum', meet: ['vocab/s2-el-tambor.mp3'], q: 'grammar/s2m8-goz-q-tambor.mp3', qes: '&iquest;D&oacute;nde est&aacute; el tambor?', qen: 'Where is the drum?' },
    disfraz:   { a: [[1600, 300, 1915, 1060]], es: 'el disfraz', en: 'the costume', meet: ['vocab/s2-el-disfraz.mp3'], q: 'grammar/s2m8-goz-q-disfraz.mp3', qes: '&iquest;D&oacute;nde est&aacute; el disfraz?', qen: 'Where is the costume?' },
    fuegos:    { a: [[960, 0, 1780, 300]], es: 'los fuegos artificiales', en: 'the fireworks', meet: ['vocab/s2-los-fuegos-artificiales.mp3'], q: 'grammar/s2m8-goz-q-fuegos.mp3', qes: '&iquest;D&oacute;nde est&aacute;n los fuegos artificiales?', qen: 'Where are the fireworks?' },
    baile:     { a: [[500, 465, 1450, 960]], es: 'el baile &middot; la cumbia', en: 'the dance &middot; cumbia', note: 'La cumbia es un baile de Colombia. <span class="gz-en">Cumbia is a dance from Colombia.</span>', meet: ['vocab/s2-el-baile.mp3', 'grammar/s2m8-goz-l-cumbia.mp3'], q: 'grammar/s2m8-goz-q-baile.mp3', qes: '&iquest;D&oacute;nde est&aacute; el baile?', qen: 'Where is the dance?' },
    concierto: { a: [[0, 0, 640, 700]], es: 'el concierto', en: 'the concert (the band on the stage)', meet: ['vocab/s2-el-concierto.mp3'], q: 'grammar/s2m8-goz-q-concierto.mp3', qes: '&iquest;D&oacute;nde est&aacute; el concierto?', qen: 'Where is the concert?' }
  };
  // the cumbia question is answered on the dancers too
  var CUMBIA = { a: ITEMS.baile.a, es: 'la cumbia', en: 'cumbia', q: 'grammar/s2m8-goz-q-cumbia.mp3', qes: '&iquest;D&oacute;nde bailan la cumbia?', qen: 'Where are they dancing cumbia?', meet: ['vocab/s2-la-cumbia.mp3'] };
  var ORDER = ['cantante', 'guitarra', 'celebracion', 'tambor', 'disfraz', 'fuegos', 'baile', 'concierto'];   // click priority where areas overlap
  var HUNT = ['guitarra', 'tambor', 'cantante', 'concierto', 'disfraz', 'fuegos', 'baile', 'cumbia'];

  var AC = null, MASTER = null, VOICE = {}, muted = false;
  try { muted = localStorage.getItem('gz-muted') === '1'; } catch (e) {}
  function ctx() { if (!AC) { var C = window.AudioContext || window.webkitAudioContext; if (C) { AC = new C(); MASTER = AC.createGain(); MASTER.gain.value = muted ? 0 : 1; MASTER.connect(AC.destination); } } if (AC && AC.state === 'suspended') AC.resume(); return AC; }
  function h(tag, cls, html, parent) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; if (parent) parent.appendChild(e); return e; }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function inside(areas, x, y) { for (var i = 0; i < areas.length; i++) { var r = areas[i]; if (x >= r[0] && x <= r[2] && y >= r[1] && y <= r[3]) return true; } return false; }

  var CSS = '.gz{border:3px solid #b8892e;border-radius:10px;overflow:hidden;background:#1a1410;font-family:Lato,"Helvetica Neue",Arial,sans-serif;margin:8px 0 6px}' +
    '.gz-top{display:flex;flex-wrap:wrap;align-items:center;gap:8px;padding:10px 12px;background:#2a1f16;color:#f7f1e3}' +
    '.gz-title{font-size:19px;font-weight:bold;margin-right:auto}.gz-hb{font-size:20px;background:#3a2c20;color:#f7f1e3;border:1px solid #b8892e;border-radius:8px;padding:4px 10px;cursor:pointer}' +
    '.gz-chips{display:flex;flex-wrap:wrap;gap:6px;padding:8px 12px;background:#efe6d2;border-bottom:1px solid #d8c9a8}' +
    '.gz-chip{font-size:15px;padding:4px 10px;border-radius:999px;border:1px solid #c9b58a;background:#fffdf7;color:#8a7d66}.gz-chip.on{background:#2f6b4f;color:#fff;border-color:#2f6b4f;font-weight:bold}' +
    '.gz-stage{position:relative;width:100%;aspect-ratio:1920/1088;background:#000;cursor:crosshair;user-select:none}' +
    '.gz-stage video{position:absolute;inset:0;width:100%;height:100%;object-fit:fill;display:block}' +
    '.gz-box{position:absolute;border:4px solid #2fbf71;border-radius:10px;box-shadow:0 0 0 3px rgba(0,0,0,.35);pointer-events:none;display:none}' +
    '.gz-box.hint{border-color:#ffd24a;animation:gzp 0.9s infinite}@keyframes gzp{50%{opacity:.35}}' +
    '.gz-x{position:absolute;width:44px;height:44px;margin:-22px 0 0 -22px;border-radius:50%;background:rgba(190,30,45,.85);color:#fff;font:bold 28px/44px Arial;text-align:center;pointer-events:none;display:none}' +
    '.gz-card{position:absolute;left:50%;bottom:4%;transform:translateX(-50%);max-width:88%;background:rgba(255,253,247,.96);border:3px solid #b8892e;border-radius:12px;padding:10px 18px;text-align:center;box-shadow:0 6px 18px rgba(0,0,0,.45);display:none}' +
    '.gz-card .gz-es{font-size:28px;font-weight:bold;color:#8e1b2c}.gz-card .gz-enl{font-size:18px;color:#2a1f16;font-weight:600}.gz-card .gz-note{font-size:18px;color:#2a1f16;margin-top:4px}.gz-en{color:#5f554a;font-weight:normal}' +
    '.gz-start{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;padding-bottom:7%!important;background:linear-gradient(rgba(20,14,10,0) 30%,rgba(20,14,10,.55));gap:14px;text-align:center;padding:20px}' +
    '.gz-start p{color:#fff;font-size:19px;max-width:640px;margin:0;text-shadow:0 1px 3px #000}' +
    '.gz-go{font-size:24px;font-weight:bold;background:#8e1b2c;color:#fff;border:3px solid #e9d39a;border-radius:999px;padding:14px 34px;cursor:pointer}' +
    '.gz-bar{padding:12px 14px;background:#fffdf7;color:#2a1f16;font-size:18px;line-height:1.5;min-height:28px;display:flex;flex-wrap:wrap;gap:10px;align-items:center}' +
    '.gz-q{font-size:24px;font-weight:bold;color:#8e1b2c}.gz-btn{font-size:17px;padding:7px 16px;border-radius:8px;border:2px solid #1d4e8f;background:#fff;color:#1d4e8f;font-weight:bold;cursor:pointer}' +
    '.gz-btn.main{background:#1d4e8f;color:#fff}.gz-stage:fullscreen{width:100vw;height:auto;max-height:100vh}.gz:fullscreen{overflow:auto;border:0}';

  function Goz(root) {
    var cfg = {}; try { cfg = JSON.parse(root.getAttribute('data-goz') || '{}'); } catch (e) {}
    this.root = root; this.base = cfg.audioBase || '../../audio/'; this.cfg = cfg;
    this.met = {}; this.phase = 'start'; this.build();
  }
  Goz.prototype.say = function (clips) {
    var self = this; clips = [].concat(clips || []);
    self.tok = (self.tok || 0) + 1; var tok = self.tok;
    try { if (self.src) self.src.stop(); } catch (e) {} try { if (self.au) self.au.pause(); } catch (e) {}
    (function next(i) {
      if (i >= clips.length || tok !== self.tok) return;
      var url = self.base + clips[i], a = AC || ctx();
      var go = function () { setTimeout(function () { next(i + 1); }, 250); };
      if (a && a.state === 'running') {
        (VOICE[url] || (VOICE[url] = fetch(url).then(function (r) { return r.arrayBuffer(); }).then(function (b) { return new Promise(function (ok, no) { a.decodeAudioData(b, ok, no); }); })))
          .then(function (buf) { if (tok !== self.tok) return; var s = self.src = a.createBufferSource(); s.buffer = buf; s.connect(MASTER); s.onended = go; s.start(); })
          .catch(function () { delete VOICE[url]; el(); });
      } else el();
      function el() { try { var e = self.au = new Audio(url); e.muted = muted; e.onended = go; var p = e.play(); if (p && p.catch) p.catch(function () {}); } catch (x) {} }
    })(0);
  };
  Goz.prototype.build = function () {
    var self = this, cfg = this.cfg;
    if (!document.getElementById('gz-css')) { var st = h('style', null, CSS, document.head); st.id = 'gz-css'; }
    var box = this.box = h('div', 'gz', null, this.root);
    var top = h('div', 'gz-top', null, box);
    this.title = h('div', 'gz-title', 'La gozadera &middot; the fiesta in the plaza', top);
    var mu = h('button', 'gz-hb', muted ? '&#128263;' : '&#128264;', top); mu.type = 'button'; mu.title = 'Sound on / off';
    mu.onclick = function () { muted = !muted; mu.innerHTML = muted ? '&#128263;' : '&#128264;'; try { localStorage.setItem('gz-muted', muted ? '1' : '0'); } catch (e) {}
      if (MASTER) MASTER.gain.value = muted ? 0 : 1; if (self.au) self.au.muted = muted; if (self.music) self.music.muted = muted; };   // one switch silences everything
    var fsOK = document.fullscreenEnabled || document.webkitFullscreenEnabled;
    if (fsOK) { var fs = h('button', 'gz-hb', '&#x26F6;', top); fs.type = 'button'; fs.title = 'Full screen';
      fs.onclick = function () { var d = document; if (d.fullscreenElement || d.webkitFullscreenElement) { (d.exitFullscreen || d.webkitExitFullscreen).call(d); } else { (box.requestFullscreen || box.webkitRequestFullscreen).call(box); } }; }
    this.chips = h('div', 'gz-chips', null, box); this.chipEl = {};
    ORDER.forEach(function (k) { self.chipEl[k] = h('span', 'gz-chip', ITEMS[k].es, self.chips); });
    var stage = this.stage = h('div', 'gz-stage', null, box);
    var v = this.video = h('video', null, null, stage); v.muted = true; v.loop = true; v.playsInline = true; v.setAttribute('playsinline', ''); v.preload = 'auto';
    if (cfg.poster) v.poster = cfg.poster; v.autoplay = true; v.setAttribute('autoplay', ''); v.setAttribute('muted', ''); v.src = cfg.video;
    // the plaza is alive from the start (muted video may autoplay); if a browser holds it back,
    // any click in the game starts it
    var kick = function () { if (v.paused) { var p = v.play(); if (p && p.catch) p.catch(function () {}); } };
    v.addEventListener('canplay', kick); box.addEventListener('click', kick, true);
    this.hbox = h('div', 'gz-box', null, stage); this.xm = h('div', 'gz-x', '&#10007;', stage); this.card = h('div', 'gz-card', null, stage);
    var s0 = this.start = h('div', 'gz-start', null, stage);
    h('p', null, 'A fiesta in a town plaza in Colombia. Turn your sound on, then click the button.', s0);
    var go = h('button', 'gz-go', '&iexcl;Vamos a la fiesta!', s0); go.type = 'button';
    go.onclick = function (ev) { ev.stopPropagation(); ctx(); s0.style.display = 'none';   // the start click must not count as a click on the plaza var p = v.play(); if (p && p.catch) p.catch(function () {});
      if (cfg.music) { var m = self.music = new Audio(self.base + cfg.music); m.loop = true; m.volume = 0.3; m.muted = muted; var q = m.play(); if (q && q.catch) q.catch(function () {}); }
      self.explore(); };
    this.bar = h('div', 'gz-bar', 'Click <strong>&iexcl;Vamos a la fiesta!</strong> to start.', box);
    stage.addEventListener('click', function (ev) { if (self.phase === 'start') return; var r = stage.getBoundingClientRect();
      var x = (ev.clientX - r.left) / r.width * W, y = (ev.clientY - r.top) / r.height * H; self.click(x, y, (ev.clientX - r.left) / r.width, (ev.clientY - r.top) / r.height); });
  };
  Goz.prototype.show = function (areas, cls) {   // outline the union of an item's areas
    var x0 = 1e9, y0 = 1e9, x1 = 0, y1 = 0; areas.forEach(function (r) { x0 = Math.min(x0, r[0]); y0 = Math.min(y0, r[1]); x1 = Math.max(x1, r[2]); y1 = Math.max(y1, r[3]); });
    var b = this.hbox; b.className = 'gz-box' + (cls ? ' ' + cls : ''); b.style.left = (x0 / W * 100) + '%'; b.style.top = (y0 / H * 100) + '%';
    b.style.width = ((x1 - x0) / W * 100) + '%'; b.style.height = ((y1 - y0) / H * 100) + '%'; b.style.display = 'block';
  };
  Goz.prototype.cardShow = function (it) {
    this.card.innerHTML = '<div class="gz-es">' + it.es + '</div><div class="gz-enl">' + it.en + '</div>' + (it.note ? '<div class="gz-note">' + it.note + '</div>' : '');
    this.card.style.display = 'block';
  };
  // ---- 1 · meet the words --------------------------------------------------------------
  Goz.prototype.explore = function () {
    this.phase = 'explore';
    this.bar.innerHTML = '<span><strong>Step 1 &middot; Meet the fiesta.</strong> Click the people and things in the plaza to hear their names in Spanish. Find all eight (the list above turns green).</span>';
  };
  Goz.prototype.click = function (x, y, fx, fy) {
    var self = this;
    if (this.phase === 'explore') {
      for (var i = 0; i < ORDER.length; i++) { var k = ORDER[i], it = ITEMS[k];
        if (inside(it.a, x, y)) { this.show(it.a); this.cardShow(it); this.say(it.meet);
          if (!this.met[k]) { this.met[k] = 1; this.chipEl[k].className = 'gz-chip on'; }
          if (Object.keys(this.met).length === ORDER.length && !this.ready) { this.ready = 1;
            this.bar.innerHTML = '<span>&iexcl;Muy bien! You met all eight. Now the hunt: listen and find each one.</span>';
            var b = h('button', 'gz-btn main', 'Start the hunt &#9654;', this.bar); b.type = 'button'; b.onclick = function () { self.hunt(); }; }
          return; } }
      this.hbox.style.display = 'none'; this.card.style.display = 'none';
      return;
    }
    if (this.phase === 'hunt' && !this.lock) {
      var t = this.cur, it2 = t === 'cumbia' ? CUMBIA : ITEMS[t];
      if (inside(it2.a, x, y)) {
        this.lock = 1; if (!this.miss) this.first++;
        this.show(it2.a); this.cardShow(t === 'cumbia' ? { es: 'la cumbia', en: 'cumbia', note: ITEMS.baile.note } : it2);
        this.say(['grammar/s2m8-goz-ok.mp3'].concat(t === 'cumbia' ? ['vocab/s2-la-cumbia.mp3'] : it2.meet.slice(0, 1)));
        setTimeout(function () { self.lock = 0; self.next(); }, 2600);
      } else {
        this.miss++; var xm = this.xm; xm.style.left = (fx * 100) + '%'; xm.style.top = (fy * 100) + '%'; xm.style.display = 'block';
        setTimeout(function () { xm.style.display = 'none'; }, 700);
        this.say(it2.q);
        this.hint.innerHTML = this.miss >= 2 ? 'Look where the <strong>yellow box</strong> is flashing.' : 'Not there. Listen again and try another spot.';
        if (this.miss >= 2) this.show(it2.a, 'hint');
      }
    }
  };
  // ---- 2 · find them ---------------------------------------------------------------------
  Goz.prototype.hunt = function () {
    this.phase = 'hunt'; this.list = shuffle(HUNT); this.n = 0; this.first = 0;
    this.title.innerHTML = 'La gozadera &middot; the hunt'; this.next();
  };
  Goz.prototype.next = function () {
    var self = this; this.hbox.style.display = 'none'; this.card.style.display = 'none';
    if (this.n >= this.list.length) return this.finish();
    var t = this.cur = this.list[this.n++], it = t === 'cumbia' ? CUMBIA : ITEMS[t]; this.miss = 0;
    this.bar.innerHTML = '<span style="color:#5f554a">' + this.n + ' of ' + this.list.length + '</span> <span class="gz-q">' + it.qes + '</span> <span class="gz-en">(' + it.qen + ')</span>';
    var r = h('button', 'gz-btn', '&#128266; Again', this.bar); r.type = 'button'; r.onclick = function () { self.say(it.q); };
    this.hint = h('span', 'gz-en', 'Click it in the plaza.', this.bar);
    this.say(it.q);
  };
  Goz.prototype.finish = function () {
    var self = this; this.phase = 'done';
    this.title.innerHTML = 'La gozadera &middot; &iexcl;muy bien!';
    this.cardShow(ITEMS.celebracion); this.show(ITEMS.celebracion.a); this.say(ITEMS.celebracion.meet);
    this.bar.innerHTML = '<span><strong>&iexcl;Es una celebraci&oacute;n!</strong> You found all ' + this.list.length + ': <strong>' + this.first + '</strong> on the first try.</span>';
    var b = h('button', 'gz-btn main', 'Play the hunt again', this.bar); b.type = 'button'; b.onclick = function () { self.hunt(); };
  };
  function boot() { var els = document.querySelectorAll('.gozadera'); for (var i = 0; i < els.length; i++) if (!els[i].__gz) { els[i].__gz = 1; new Goz(els[i]); } }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
