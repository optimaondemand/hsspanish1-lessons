/* El mapa musical del mundo hispano · Sp1 S2 Módulo 8 (8.01 Part IV).
 * Seven styles the lesson names (cumbia, vallenato, tango, salsa, son, mariachi, música andina):
 * click a music note or a country to SEE (photo) and HEAR (a short sample + a native speaker from
 * that country: "El tango es de Argentina y Uruguay.").  Then "Escucha y encuentra": a sample plays
 * and the student clicks where that music is from.  Shapes = window.HISP_GEO (mapa-hispano/geo.js,
 * Natural Earth, public domain).  One mute switch silences everything.
 * Usage: <div class="musica-mapa" data-mm='{"audioBase":"../../audio/","img":"img/musica/","flags":"../../mapa-hispano/flags/"}'></div> */
(function () {
  'use strict';
  var NS = 'http://www.w3.org/2000/svg';
  var S = [
    { k: 'mariachi', es: 'el mariachi', place: 'M&eacute;xico', c: ['mx'], pin: [-101.5, -23.2], left: 1, say: 'El mariachi es de M&eacute;xico.', en: 'Mariachi is from Mexico. Trumpets, violins and guitars, in charro suits and wide sombreros.' },
    { k: 'son', es: 'el son', place: 'Cuba', c: ['cu'], pin: [-80.2, -23.6], say: 'El son es de Cuba.', en: 'Son is from Cuba: the tres guitar, bongos, maracas and bass.' },
    { k: 'salsa', es: 'la salsa', place: 'Cuba y Puerto Rico (el Caribe)', c: ['cu', 'pr'], pin: [-66.4, -20.6], say: 'La salsa es de Cuba y Puerto Rico.', en: 'Salsa is from Cuba and Puerto Rico, in the Caribbean: trumpets, piano, congas and timbales.' },
    { k: 'cumbia', es: 'la cumbia', place: 'Colombia (la costa caribe&ntilde;a)', c: ['co'], pin: [-75.6, -11.0], say: 'La cumbia es de Colombia.', en: 'Cumbia is from the Caribbean coast of Colombia, the dance you saw at the fiesta.' },
    { k: 'vallenato', es: 'el vallenato', place: 'Colombia', c: ['co'], pin: [-72.0, -4.6], say: 'El vallenato es de Colombia.', en: 'Vallenato is from Colombia too: the accordion, a small drum and the guacharaca.' },
    { k: 'andina', es: 'la m&uacute;sica andina', place: 'Per&uacute;, Bolivia y Ecuador', c: ['pe', 'bo', 'ec'], pin: [-71.0, 14.0], say: 'La m&uacute;sica andina es de Per&uacute;, Bolivia y Ecuador.', en: 'Andean music is from Peru, Bolivia and Ecuador: panpipes, flutes, the small charango guitar and a big drum.' },
    { k: 'tango', es: 'el tango', place: 'Argentina y Uruguay', c: ['ar', 'uy'], pin: [-60.0, 37.5], say: 'El tango es de Argentina y Uruguay.', en: 'Tango is from Argentina and Uruguay: the bandone&oacute;n accordion, violin and a dancing couple.' }
  ];
  var BYC = { mx: 'mariachi', cu: 'son', pr: 'salsa', co: 'cumbia', pe: 'andina', bo: 'andina', ec: 'andina', ar: 'tango', uy: 'tango' };   // a click on a country opens its first style
  var VB = [-121, -38, 92, 108];   // the Americas, in the map's own units (lon, Mercator y)
  var AC = null, MASTER = null, CACHE = {}, muted = false;
  try { muted = localStorage.getItem('mm-muted') === '1'; } catch (e) {}
  function ctx() { if (!AC) { var C = window.AudioContext || window.webkitAudioContext; if (C) { AC = new C(); MASTER = AC.createGain(); MASTER.gain.value = muted ? 0 : 1; MASTER.connect(AC.destination); } } if (AC && AC.state === 'suspended') AC.resume(); return AC; }
  function h(tag, cls, html, parent) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; if (parent) parent.appendChild(e); return e; }
  function sv(tag, attrs, parent) { var e = document.createElementNS(NS, tag); for (var a in attrs) e.setAttribute(a, attrs[a]); if (parent) parent.appendChild(e); return e; }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function find(k) { for (var i = 0; i < S.length; i++) if (S[i].k === k) return S[i]; }

  var CSS = '.mm{border:3px solid #b8892e;border-radius:10px;overflow:hidden;background:#fffdf7;font-family:Lato,"Helvetica Neue",Arial,sans-serif;margin:8px 0}' +
    '.mm-top{display:flex;flex-wrap:wrap;align-items:center;gap:8px;padding:10px 12px;background:#2a1f16;color:#f7f1e3}.mm-title{font-size:19px;font-weight:bold;margin-right:auto}' +
    '.mm-hb{font-size:20px;background:#3a2c20;color:#f7f1e3;border:1px solid #b8892e;border-radius:8px;padding:4px 10px;cursor:pointer}' +
    '.mm-tab{font-size:16px;font-weight:bold;background:#3a2c20;color:#f7f1e3;border:1px solid #b8892e;border-radius:999px;padding:6px 14px;cursor:pointer}.mm-tab.on{background:#b8892e;color:#2a1f16}' +
    '.mm-body{display:flex;flex-wrap:wrap}.mm-map{flex:1 1 360px;min-width:300px;background:#cfe3ee;position:relative}.mm-map svg{display:block;width:100%;height:auto;max-height:720px}' +
    '.mm-card{flex:1 1 360px;min-width:300px;padding:14px 16px;border-left:1px solid #ddcba4}' +
    '.mm-ctx{fill:#e9e4d6;stroke:#b9b09c;stroke-width:.6;vector-effect:non-scaling-stroke}.mm-t{fill:#f3e7c4;stroke:#8a6a24;stroke-width:.8;vector-effect:non-scaling-stroke}' +
    '.mm-t.mus{fill:#e6c77a;cursor:pointer}.mm-t.mus:hover{fill:#f0d58f}.mm-t.hl{fill:#e07b1f;stroke:#4a2600;stroke-width:2}.mm-t.ok{fill:#7cc48a;stroke:#1d6b2b;stroke-width:2}' +
    '.mm-pin{cursor:pointer}.mm-pin circle{fill:#8e1b2c;stroke:#fff;stroke-width:1.6;vector-effect:non-scaling-stroke}.mm-pin text{fill:#fff;font-weight:bold;text-anchor:middle;pointer-events:none}' +
    '.mm-pin.on circle{fill:#1d4e8f}.mm-pin text.mm-pl{text-anchor:start;font-weight:900;fill:#2a1f16;paint-order:stroke;stroke:#fff;stroke-width:.8;stroke-linejoin:round;pointer-events:none}' +
    '.mm-ph{width:100%;border-radius:8px;border:2px solid #c9b58a;display:block}.mm-name{font-size:30px;font-weight:bold;color:#8e1b2c;margin:10px 0 0}' +
    '.mm-place{font-size:19px;color:#2a1f16;font-weight:600;display:flex;align-items:center;gap:8px;flex-wrap:wrap}.mm-place img{height:22px;border:1px solid #999}' +
    '.mm-say{font-size:20px;color:#1a2340;margin:8px 0 2px;font-weight:bold}.mm-en{font-size:16px;color:#5f554a;line-height:1.5}' +
    '.mm-btns{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}.mm-btn{font-size:17px;padding:8px 16px;border-radius:8px;border:2px solid #1d4e8f;background:#fff;color:#1d4e8f;font-weight:bold;cursor:pointer}.mm-btn.main{background:#1d4e8f;color:#fff}' +
    '.mm-hint{font-size:18px;color:#2a1f16;line-height:1.55}.mm-q{font-size:24px;font-weight:bold;color:#8e1b2c;margin:4px 0}.mm-chips{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px}' +
    '.mm-chip{font-size:14px;padding:3px 9px;border-radius:999px;border:1px solid #c9b58a;color:#8a7d66;background:#fffdf7}.mm-chip.on{background:#2f6b4f;border-color:#2f6b4f;color:#fff;font-weight:bold}';

  function MM(root) {
    var cfg = {}; try { cfg = JSON.parse(root.getAttribute('data-mm') || '{}'); } catch (e) {}
    this.cfg = cfg; this.base = cfg.audioBase || '../../audio/'; this.root = root; this.seen = {}; this.mode = 'explore';
    if (!window.HISP_GEO) { root.innerHTML = '<p>The map could not load. Reload the page.</p>'; return; }
    this.build();
  }
  MM.prototype.voice = function (clip) {
    var self = this; self.tok = (self.tok || 0) + 1; var tok = self.tok;
    try { if (self.src) self.src.stop(); } catch (e) {}
    return new Promise(function (res) {
      var url = self.base + clip, a = AC || ctx(), fin = function () { res(); };
      setTimeout(fin, 6000);
      if (a && a.state === 'running') {
        (CACHE[url] || (CACHE[url] = fetch(url).then(function (r) { return r.arrayBuffer(); }).then(function (b) { return new Promise(function (ok, no) { a.decodeAudioData(b, ok, no); }); })))
          .then(function (buf) { if (tok !== self.tok) return fin(); var s = self.src = a.createBufferSource(); s.buffer = buf; s.connect(MASTER); s.onended = fin; s.start(); }).catch(fin);
      } else { try { var e = new Audio(url); e.muted = muted; e.onended = fin; var p = e.play(); if (p && p.catch) p.catch(fin); } catch (x) { fin(); } }
    });
  };
  MM.prototype.sample = function (k) {    // the style's 24-second music sample (stops any other)
    this.stopSample(); var m = this.mus = new Audio(this.base + 'music/s2m8-muestra-' + k + '.mp3'); m.volume = 0.75; m.muted = muted;
    var p = m.play(); if (p && p.catch) p.catch(function () {}); this.playing = k; this.sync();
    var self = this; m.onended = function () { self.playing = null; self.sync(); };
  };
  MM.prototype.stopSample = function () { if (this.mus) { try { this.mus.pause(); } catch (e) {} } this.playing = null; this.sync && this.sync(); };
  MM.prototype.build = function () {
    var self = this, G = window.HISP_GEO;
    if (!document.getElementById('mm-css')) { var st = h('style', null, CSS, document.head); st.id = 'mm-css'; }
    var box = h('div', 'mm', null, this.root), top = h('div', 'mm-top', null, box);
    this.title = h('div', 'mm-title', 'El mapa musical &middot; the music map', top);
    this.t1 = h('button', 'mm-tab on', '1 &middot; Explora', top); this.t1.type = 'button'; this.t1.onclick = function () { self.explore(); };
    this.t2 = h('button', 'mm-tab', '2 &middot; Escucha y encuentra', top); this.t2.type = 'button'; this.t2.onclick = function () { self.game(); };
    var mu = h('button', 'mm-hb', muted ? '&#128263;' : '&#128264;', top); mu.type = 'button'; mu.title = 'Sound on / off';
    mu.onclick = function () { muted = !muted; mu.innerHTML = muted ? '&#128263;' : '&#128264;'; try { localStorage.setItem('mm-muted', muted ? '1' : '0'); } catch (e) {} if (MASTER) MASTER.gain.value = muted ? 0 : 1; if (self.mus) self.mus.muted = muted; };
    var body = h('div', 'mm-body', null, box), mapBox = h('div', 'mm-map', null, body); this.card = h('div', 'mm-card', null, body);
    var svg = this.svg = sv('svg', { viewBox: VB.join(' '), preserveAspectRatio: 'xMidYMid meet' }, mapBox);
    var gc = sv('g', {}, svg); G.context.forEach(function (d) { sv('path', { d: d, 'class': 'mm-ctx' }, gc); });
    this.cpath = {}; var gt = sv('g', {}, svg);
    Object.keys(G.targets).forEach(function (c) { if (c === 'es' || c === 'gq') return;
      var p = sv('path', { d: G.targets[c].d, 'class': 'mm-t' + (BYC[c] ? ' mus' : '') }, gt); self.cpath[c] = p;
      if (BYC[c]) p.addEventListener('click', function () { self.pick(c, null); }); });
    // a bigger click target for little Puerto Rico
    var prb = G.targets.pr.box, hit = sv('rect', { x: prb[0] - 1.5, y: prb[1] - 1.5, width: prb[2] - prb[0] + 3, height: prb[3] - prb[1] + 3, fill: 'transparent', style: 'cursor:pointer' }, gt);
    hit.addEventListener('click', function () { self.pick('pr', null); });
    this.pins = {}; var gp = sv('g', {}, svg);
    S.forEach(function (s) { var g = sv('g', { 'class': 'mm-pin', transform: 'translate(' + s.pin[0] + ',' + s.pin[1] + ')' }, gp);
      sv('circle', { r: 2.6 }, g); var t = sv('text', { y: 1.1, 'font-size': 3.2 }, g); t.textContent = '♪';
      var lb = sv('text', { 'class': 'mm-pl', x: s.left ? 0 : 3.6, y: s.left ? 6.2 : 1.2, 'font-size': 3.1, style: s.left ? 'text-anchor:middle' : '' }, g); lb.textContent = s.es.replace('&uacute;', 'ú');
      g.addEventListener('click', function (ev) { ev.stopPropagation(); self.pick(null, s.k); }); self.pins[s.k] = g; });
    this.explore();
  };
  MM.prototype.paint = function (codes, cls) { var self = this; Object.keys(this.cpath).forEach(function (c) { var p = self.cpath[c]; p.setAttribute('class', 'mm-t' + (BYC[c] ? ' mus' : '') + (codes.indexOf(c) >= 0 ? ' ' + cls : '')); }); };
  MM.prototype.explore = function () {
    this.mode = 'explore'; this.stopSample(); this.t1.className = 'mm-tab on'; this.t2.className = 'mm-tab'; this.paint([], '');
    this.pinsShow(true);
    this.card.innerHTML = '<div class="mm-hint"><strong>Explora.</strong> Click a red music note <span style="color:#8e1b2c">&#9834;</span> (or a gold country) to see and hear its music. ' +
      'A speaker from that country tells you where the music is from. Try all seven.</div>';
    this.chipRow();
  };
  MM.prototype.chipRow = function () { var self = this, row = h('div', 'mm-chips', null, this.card); this.chips = {};
    S.forEach(function (s) { self.chips[s.k] = h('span', 'mm-chip' + (self.seen[s.k] ? ' on' : ''), s.es, row); }); };
  MM.prototype.pinsShow = function (on) { var self = this; S.forEach(function (s) { self.pins[s.k].style.display = on ? '' : 'none'; }); };
  MM.prototype.pick = function (code, k) {
    ctx();
    if (this.mode === 'game') return this.answer(code || find(k).c[0]);
    var s = find(k || BYC[code]); this.show(s, true);
  };
  MM.prototype.show = function (s, playAll) {
    var self = this, img = this.cfg.img || 'img/musica/', fl = this.cfg.flags || '../../mapa-hispano/flags/';
    this.paint(s.c, 'hl'); S.forEach(function (x) { self.pins[x.k].setAttribute('class', 'mm-pin' + (x.k === s.k ? ' on' : '')); });
    var flags = s.c.map(function (c) { return '<img src="' + fl + c + '.png" alt="">'; }).join('');
    this.card.innerHTML = '<img class="mm-ph" src="' + img + s.k + '.jpg" alt="' + s.es.replace(/&[a-z]+;/g, '') + ', ' + s.place.replace(/&[a-z]+;/g, '') + '">' +
      '<div class="mm-name">' + s.es + '</div><div class="mm-place">' + flags + '<span>' + s.place + '</span></div>' +
      '<div class="mm-say">' + s.say + '</div><div class="mm-en">' + s.en + '</div>';
    var b = h('div', 'mm-btns', null, this.card);
    var pl = this.pbtn = h('button', 'mm-btn main', '', b); pl.type = 'button'; pl.onclick = function () { if (self.playing === s.k) self.stopSample(); else self.sample(s.k); };
    var vb = h('button', 'mm-btn', '&#128266; ' + s.say.replace(/\.$/, ''), b); vb.type = 'button'; vb.onclick = function () { self.voice('grammar/s2m8-mus-' + s.k + '.mp3'); };
    this.cur = s; this.sync();
    if (this.mode === 'explore') { this.seen[s.k] = 1; this.chipRow(); }
    if (playAll) { this.stopSample(); this.voice('grammar/s2m8-mus-' + s.k + '.mp3').then(function () { if (self.cur === s) self.sample(s.k); }); }
  };
  MM.prototype.sync = function () { if (this.pbtn && this.cur) this.pbtn.innerHTML = this.playing === this.cur.k ? '&#9632; Stop the music' : '&#9654; Play the music'; };
  // ---- 2 · listen and find ----------------------------------------------------------------
  MM.prototype.game = function () {
    var self = this; ctx(); this.mode = 'game'; this.t1.className = 'mm-tab'; this.t2.className = 'mm-tab on';
    this.list = shuffle(S.map(function (s) { return s.k; })); this.n = 0; this.first = 0; this.pinsShow(false); this.paint([], ''); this.next();
  };
  MM.prototype.next = function () {
    var self = this; this.stopSample(); this.paint([], ''); this.lock = 0;
    if (this.n >= this.list.length) return this.done();
    var s = this.q = find(this.list[this.n++]); this.miss = 0; this.cur = null;
    this.card.innerHTML = '<div class="mm-hint" style="color:#5f554a">' + this.n + ' of ' + this.list.length + '</div><div class="mm-q">Escucha. &iquest;De d&oacute;nde es esta m&uacute;sica?</div>' +
      '<div class="mm-hint">Listen, then click the country on the map. <span style="color:#5f554a">(Where is this music from?)</span></div><div class="mm-hint mm-fb" style="margin-top:8px"></div>';
    var b = h('div', 'mm-btns', null, this.card), again = h('button', 'mm-btn', '&#9654; Play it again', b); again.type = 'button'; again.onclick = function () { self.sample(s.k); };
    this.voice('grammar/s2m8-mus-escucha.mp3').then(function () { if (self.q === s && self.mode === 'game') self.sample(s.k); });
  };
  MM.prototype.answer = function (code) {
    if (this.lock || !this.q) return; var s = this.q, self = this, fb = this.card.querySelector('.mm-fb');
    if (s.c.indexOf(code) >= 0) {
      this.lock = 1; if (!this.miss) this.first++; this.paint(s.c, 'ok');
      fb.innerHTML = '&iexcl;S&iacute;! <strong>' + s.say + '</strong>';
      this.voice('grammar/s2m8-mus-' + s.k + '.mp3').then(function () { setTimeout(function () { if (self.q === s) self.reveal(s); }, 300); });
    } else {
      this.miss++; this.paint([code], 'hl'); setTimeout(function () { if (!self.lock) self.paint([], ''); }, 700);
      fb.innerHTML = this.miss >= 2 ? 'Here it is: the country flashing <strong>green</strong>. Click it.' : 'Not that one. Listen again and try another country.';
      if (this.miss >= 2) this.paint(s.c, 'ok');
    }
  };
  MM.prototype.reveal = function (s) {   // after a right answer: the photo and the name, then go on
    var self = this; this.show(s, false); this.paint(s.c, 'ok');
    var b = this.card.querySelector('.mm-btns'), nx = h('button', 'mm-btn main', 'Next &#9654;', b); nx.type = 'button'; nx.onclick = function () { self.next(); };
  };
  MM.prototype.done = function () {
    var self = this; this.stopSample(); this.paint([], ''); this.cur = null;
    this.card.innerHTML = '<div class="mm-q">&iexcl;Muy bien!</div><div class="mm-hint">You placed all seven kinds of music: <strong>' + this.first + '</strong> on the first try.</div>';
    var b = h('div', 'mm-btns', null, this.card), a = h('button', 'mm-btn main', 'Play again', b); a.type = 'button'; a.onclick = function () { self.game(); };
    var e = h('button', 'mm-btn', 'Back to Explora', b); e.type = 'button'; e.onclick = function () { self.explore(); };
  };
  function boot() { var els = document.querySelectorAll('.musica-mapa'); for (var i = 0; i < els.length; i++) if (!els[i].__mm) { els[i].__mm = 1; new MM(els[i]); } }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
