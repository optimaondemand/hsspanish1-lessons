/* espana.js — "La España de Marta": in-lesson map of Spain for Spanish 1 S2 (Optima Academy Online).
 * Data per lesson in <script type="application/json" class="espana-data"> inside <div class="espana">.
 * Geography = window.ESPANA_GEO (espana-geo.js, Natural Earth 1:10m, public domain): the 17 comunidades
 * autónomas + Ceuta and Melilla, the Canary Islands in an inset. Train, compass and all art drawn here in code.
 * Step types: explore, find, choose, train, write, europe, end.
 * europe (David 2026-12-01, 6.01): the map zooms out to show Spain in Europe (needs europa-geo.js), then a question. */
(function () {
  'use strict';
  var NS = 'http://www.w3.org/2000/svg';
  var C = { ink: '#2b1d10', sepia: '#6b4a24', red: '#9b1b1b', gold: '#b8862b', sea: '#dfe6e0', land: '#f3e8cc',
            star: '#ecd391', ctx: '#e4dcc6', green: '#2e6b33', blue: '#1f3f78', river: '#5d7f9c' };
  function el(tag, a, p) { var e = document.createElementNS(NS, tag); for (var k in a) if (a[k] != null) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e; }
  function h(tag, cls, html, p) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; if (p) p.appendChild(e); return e; }
  function play(src) { if (!src) return; try { var a = new Audio(src); a.play(); } catch (e) {} }
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var CSS = [
    '.esp{font-family:"Segoe UI",system-ui,sans-serif;color:#1a2340;border:2px solid #b8862b;border-radius:6px;background:#f7f0de;margin:18px 0;box-shadow:0 2px 0 #e3d3a6;overflow:hidden}',
    '.esp-head{display:flex;align-items:center;gap:14px;padding:10px 16px;background:linear-gradient(#fbf5e4,#f1e5c4);border-bottom:2px solid #b8862b}',
    '.esp-cart{font-family:"IM Fell English SC",Garamond,Georgia,serif;font-size:28px;color:#9b1b1b;line-height:1.05}',
    '.esp-cart small{display:block;font-family:"IM Fell English",Georgia,serif;font-style:italic;font-size:16px;color:#5b4a33}',
    '.esp-dots{margin-left:auto;display:flex;gap:5px;flex-wrap:wrap;justify-content:flex-end}',
    '.esp-dot{width:14px;height:14px;border-radius:50%;border:2px solid #b9a57a;background:#fbf6e8}',
    '.esp-dot.now{border-color:#9b1b1b}.esp-dot.done{background:#9b1b1b;border-color:#9b1b1b}',
    '.esp-body{display:grid;grid-template-columns:minmax(0,1fr) 320px}',
    '@media (max-width:900px){.esp-body{grid-template-columns:1fr}}',
    '.esp-stage{position:relative;background:' + C.sea + '}',
    '.esp-stage svg{display:block;width:100%;height:auto;user-select:none}',
    '.esp-stage .rg{cursor:pointer;transition:fill .2s}',
    '.esp-stage .rg:hover,.esp-stage .rg:focus-visible{fill:#f0d48a;outline:none}',
    '.esp-stage .pin{cursor:pointer}.esp-stage .pin:hover circle.dot,.esp-stage .pin:focus-visible circle.dot{fill:#f0d48a}',
    '.esp-stage .pin:focus{outline:none}',
    '.esp-tip{position:absolute;pointer-events:none;background:#2b1d10;color:#fbf5e4;font-size:15px;padding:3px 9px;border-radius:4px;display:none;white-space:nowrap}',
    '.esp-panel{padding:16px 18px;border-left:2px solid #d9c592;background:#fbf7ea;display:flex;flex-direction:column;gap:10px}',
    '@media (max-width:900px){.esp-panel{border-left:0;border-top:2px solid #d9c592}}',
    '.esp-stepno{font-size:13px;font-weight:700;letter-spacing:.06em;color:#9b1b1b;text-transform:uppercase}',
    '.esp-prompt{font-size:18px;line-height:1.45}',
    '.esp-es{font-family:"IM Fell English",Georgia,serif;font-size:23px;color:#2b1d10;line-height:1.35}',
    '.esp-es .gap{display:inline-block;min-width:70px;border-bottom:2px solid #9b1b1b;text-align:center;color:#9b1b1b}',
    '.esp-en{font-size:15px;color:#4a5570;font-style:italic}',
    '.esp-opts{display:flex;flex-wrap:wrap;gap:8px}',
    '.esp-btn{font:600 16px "Segoe UI",system-ui,sans-serif;border:2px solid #b8862b;background:#fff8e6;color:#2b1d10;border-radius:6px;padding:8px 14px;cursor:pointer}',
    '.esp-btn:hover{background:#f6e6b8}',
    '.esp-btn.primary{background:#9b1b1b;border-color:#7a1414;color:#fff}.esp-btn.primary:hover{background:#b02222}',
    '.esp-btn.small{font-size:14px;padding:4px 9px}',
    '.esp-btn[disabled]{opacity:.45;cursor:default}',
    '.esp-fb{font-size:16px;line-height:1.45;border-radius:6px;padding:8px 12px;display:none}',
    '.esp-fb.ok{display:block;background:#e7f3e3;border:2px solid #2e6b33;color:#1d4a22}',
    '.esp-fb.no{display:block;background:#fbeaea;border:2px solid #9b1b1b;color:#6d1212}',
    '.esp-fb.info{display:block;background:#eef2fb;border:2px solid #1f3f78;color:#1a2340}',
    '.esp-fb b.ck{color:#2e6b33;font-size:20px}',
    '.esp-nav{margin-top:auto;display:flex;gap:8px;align-items:center;padding-top:6px}',
    '.esp-say{border:0;background:none;cursor:pointer;font-size:20px;padding:0 4px;vertical-align:middle}',
    '.esp-seen{font-size:14px;color:#5b4a33}',
    '.esp-key{display:flex;flex-wrap:wrap;gap:6px}',
    '.esp-key button{font:600 15px "Segoe UI",system-ui,sans-serif;border:2px solid #1f3f78;background:#eef2fb;color:#1f3f78;border-radius:16px;padding:4px 10px;cursor:pointer}',
    '.esp-key button:hover{background:#dce5f8}',
    '.esp-key.acc button{border-radius:5px;border-color:#b8862b;background:#fff8e6;color:#2b1d10;min-width:34px}',
    '.esp-ta{display:block;width:100%;box-sizing:border-box;font:20px "IM Fell English",Georgia,serif;padding:8px 10px;border:2px solid #b9a57a;border-radius:6px;background:#fff;color:#2b1d10}',
    '.esp-small{font-size:14px;color:#5b4a33}',
    '.esp-credit{font-size:12px;color:#6b5a3a;padding:6px 16px;border-top:1px solid #e3d3a6;background:#f7f0de}',
    '.esp-visit{margin-top:8px}',
    '.esp-col{position:absolute;inset:4% 5%;background:#fbf5e4;border:3px solid #b8862b;border-radius:8px;box-shadow:0 8px 28px rgba(43,29,16,.45);padding:14px 16px 12px;display:flex;flex-direction:column;gap:10px;opacity:0;transform:scale(.92);transition:opacity .45s,transform .45s}',
    '.esp-col.on{opacity:1;transform:none}',
    '.esp-col h4{margin:0;font-family:"IM Fell English SC",Georgia,serif;font-size:30px;font-weight:400;color:#9b1b1b;line-height:1}',
    '.esp-col h4 small{font-family:"IM Fell English",Georgia,serif;font-style:italic;font-size:18px;color:#5b4a33;margin-left:10px}',
    '.esp-grid{flex:1;min-height:0;display:grid;grid-template-columns:1.45fr 1fr;grid-template-rows:1fr 1fr;gap:10px}',
    '.esp-grid figure{margin:0;position:relative;overflow:hidden;border-radius:5px;border:2px solid #fff;box-shadow:0 1px 4px rgba(0,0,0,.3);background:#ddd}',
    '.esp-grid figure:first-child{grid-row:1 / span 2}',
    '.esp-grid img{width:100%;height:100%;object-fit:cover;display:block}',
    '.esp-grid figcaption{position:absolute;left:0;right:0;bottom:0;padding:18px 10px 6px;background:linear-gradient(transparent,rgba(20,12,4,.78));color:#fff;font-size:17px;font-weight:700}',
    '.esp-grid figcaption i{font-weight:400;font-size:14px;opacity:.9}',
    '.esp-grid figcaption a{display:block;font-size:10.5px;font-weight:400;color:#e8e0d0;text-decoration:none;margin-top:2px}',
    '.esp-colbar{display:flex;align-items:center;gap:10px}',
    '.esp-done{font-family:"IM Fell English",Georgia,serif;font-size:21px;color:#9b1b1b}'
  ].join('\n');
  function addCSS() { if (document.getElementById('esp-css')) return; var s = document.createElement('style'); s.id = 'esp-css'; s.textContent = CSS; document.head.appendChild(s); }

  /* ------------------------------------------------------------- geometry */
  var G = window.ESPANA_GEO;
  function xy(ll) {
    var y = Math.log(Math.tan(Math.PI / 4 + ll[1] * Math.PI / 360)) * 180 / Math.PI;
    return [(ll[0] - G.lon0) * G.S, (G.y0 - y) * G.S];
  }

  /* ------------------------------------------------------------- art (all drawn for this course) */
  function compass(g, cx, cy, r, words) {
    var c = el('g', { transform: 'translate(' + cx + ',' + cy + ')', 'pointer-events': 'none' }, g);
    el('circle', { r: r * 1.06, fill: '#fbf1d8', 'fill-opacity': .7, stroke: C.sepia, 'stroke-width': 1 }, c);
    for (var i = 0; i < 8; i++) {
      var a = i * Math.PI / 4, len = i % 2 === 0 ? r : r * .55, wd = i % 2 === 0 ? r * .13 : r * .09;
      var tip = [Math.sin(a) * len, -Math.cos(a) * len], l = [Math.sin(a - Math.PI / 2) * wd, -Math.cos(a - Math.PI / 2) * wd];
      el('path', { d: 'M0,0L' + l + 'L' + tip + 'Z', fill: i % 2 === 0 ? C.red : C.gold, stroke: C.ink, 'stroke-width': .6 }, c);
      el('path', { d: 'M0,0L' + [-l[0], -l[1]] + 'L' + tip + 'Z', fill: '#fbf1d8', stroke: C.ink, 'stroke-width': .6 }, c);
    }
    el('circle', { r: r * .08, fill: C.gold, stroke: C.ink, 'stroke-width': .6 }, c);
    var pos = [[0, -r - 10, 'middle'], [r + 8, 6, 'start'], [0, r + 22, 'middle'], [-r - 8, 6, 'end']];
    words.forEach(function (w, i) {
      var t = el('text', { x: pos[i][0], y: pos[i][1], 'text-anchor': pos[i][2], 'font-size': 18, fill: C.red, 'font-family': 'IM Fell English, Georgia, serif' }, c);
      t.textContent = w;
    });
  }
  // high-speed train (own drawing): long white body, pointed nose to the right, red stripe; origin = centre
  function train(g) {
    var t = el('g', { 'pointer-events': 'none' }, g);
    el('ellipse', { cx: 0, cy: 5, rx: 26, ry: 3, fill: '#000', 'fill-opacity': .18 }, t);
    el('path', { d: 'M-26,-6 L12,-6 Q24,-5 30,1 L30,2 Q24,6 12,6 L-26,6 Q-29,6 -29,3 L-29,-3 Q-29,-6 -26,-6Z', fill: '#fdfdfb', stroke: C.ink, 'stroke-width': 1.1 }, t);
    el('path', { d: 'M-29,1 L14,1 Q22,1.5 29,1.6 L29,3 Q22,4.6 13,4.6 L-29,4.6Z', fill: C.red }, t);
    el('path', { d: 'M15,-5 Q22,-4 26,-1 L16,-1Z', fill: '#2f4a6d' }, t);
    for (var i = 0; i < 5; i++) el('rect', { x: -24 + i * 7.5, y: -3.6, width: 5, height: 3, rx: .8, fill: '#2f4a6d' }, t);
    return t;
  }

  /* ------------------------------------------------------------- widget */
  function Map(root, data) {
    this.root = root; this.data = data; this.i = 0; this.seen = {};
    this.audio = data.audio || '../../audio/grammar/';
    this.build();
  }
  Map.prototype.build = function () {
    var self = this, d = this.data, root = this.root;
    root.innerHTML = '';
    var box = h('div', 'esp', null, root);
    var head = h('div', 'esp-head', null, box);
    h('div', 'esp-cart', d.title + '<small>' + d.subtitle + '</small>', head);
    this.dots = h('div', 'esp-dots', null, head);
    d.steps.forEach(function () { h('span', 'esp-dot', null, self.dots); });
    var body = h('div', 'esp-body', null, box);
    var stage = h('div', 'esp-stage', null, body);
    this.panel = h('div', 'esp-panel', null, body);
    h('div', 'esp-credit', G.credit, box);
    this.tip = h('div', 'esp-tip', null, stage);

    var svg = el('svg', { viewBox: '0 0 ' + G.w + ' ' + G.h, role: 'img', 'aria-label': d.aria || 'Map of Spain and its comunidades autónomas' }, stage);
    this.svg = svg;
    el('rect', { width: G.w, height: G.h, fill: C.sea }, svg);
    // sea labels
    (d.seas || []).forEach(function (s) {
      var p = xy(s.ll), t = el('text', { x: p[0], y: p[1], 'text-anchor': 'middle', 'font-size': 19, 'font-style': 'italic', fill: '#5d7f9c', 'font-family': 'IM Fell English, Georgia, serif', 'pointer-events': 'none' }, svg);
      t.textContent = s.name;
    });
    var gc = el('g', {}, svg);
    G.context.forEach(function (c) {
      el('path', { d: c.d, fill: C.ctx, stroke: '#a99b7c', 'stroke-width': .8 }, gc);
    });
    (d.countries || []).forEach(function (c) {
      var p = xy(c.ll), t = el('text', { x: p[0], y: p[1], 'text-anchor': 'middle', 'font-size': 17, fill: '#8a7a5a', 'letter-spacing': 2, 'font-family': 'IM Fell English SC, Georgia, serif', 'pointer-events': 'none' }, svg);
      t.textContent = c.name;
    });
    // Canary inset frame
    var ib = G.inset;
    el('rect', { x: ib[0], y: ib[1], width: ib[2], height: ib[3], fill: C.sea, stroke: C.sepia, 'stroke-width': 1.2 }, svg);
    // Spain's coast underlay (thicker stroke)
    el('path', { d: G.spain, fill: 'none', stroke: C.sepia, 'stroke-width': 3, 'stroke-linejoin': 'round' }, svg);
    var gr = el('g', {}, svg);
    this.rg = {};
    var star = {}; (d.star || []).forEach(function (s) { star[s] = 1; });
    this.star = star;
    G.regions.forEach(function (r) {
      var p = el('path', { d: r.d, 'class': 'rg', fill: star[r.id] ? C.star : C.land, stroke: '#8c6d3f', 'stroke-width': 1, 'stroke-linejoin': 'round', tabindex: 0, role: 'button', 'aria-label': r.name }, gr);
      p.addEventListener('click', function () { self.region(r); });
      p.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); self.region(r); } });
      p.addEventListener('mousemove', function (e) { self.showTip(e, r.name); });
      p.addEventListener('mouseleave', function () { self.tip.style.display = 'none'; });
      self.rg[r.id] = { el: p, r: r };
    });
    var gRiv = el('g', { 'pointer-events': 'none' }, svg);
    G.rivers.forEach(function (rv) { el('path', { d: rv.d, fill: 'none', stroke: C.river, 'stroke-width': 1.6, 'stroke-opacity': .8 }, gRiv); });
    var it = el('text', { x: ib[0] + 2, y: ib[1] - 7, 'font-size': 14, 'font-style': 'italic', fill: C.sepia, 'font-family': 'IM Fell English, Georgia, serif', 'pointer-events': 'none' }, svg);
    it.textContent = 'las Islas Canarias';
    this.gLab = el('g', { 'pointer-events': 'none' }, svg);
    this.gTrack = el('g', { 'pointer-events': 'none' }, svg);
    this.gPins = el('g', {}, svg);
    var cp = xy(d.compass || [3.2, 36.4]);
    compass(svg, cp[0], cp[1], 34, d.compassWords || ['norte', 'este', 'sur', 'oeste']);
    if (window.EUROPA_GEO && d.steps.some(function (s) { return s.type === 'europe'; })) this.buildEurope();
    this.go(0);
  };
  // Europe locator: a second map on top of the first, framed to the same size; Spain gold, the Spain map's area boxed
  Map.prototype.buildEurope = function () {
    var E = window.EUROPA_GEO, ge = el('g', { 'pointer-events': 'none' }, this.svg);
    ge.style.opacity = 0; ge.style.display = 'none';
    el('rect', { width: E.w, height: E.h, fill: C.sea }, ge);
    E.lands.forEach(function (l) {
      el('path', { d: l.d, fill: l.k === 'es' ? '#f0c95a' : l.k === 'eu' ? C.land : C.ctx, stroke: l.k === 'es' ? C.red : '#a99b7c', 'stroke-width': l.k === 'es' ? 2.6 : .7, 'stroke-linejoin': 'round' }, ge);
    });
    var L = E.labels;
    L.seas.forEach(function (t) { var x = el('text', { x: t.p[0], y: t.p[1], 'text-anchor': 'middle', 'font-size': 20, 'font-style': 'italic', fill: '#5d7f9c', 'font-family': 'IM Fell English, Georgia, serif' }, ge); x.textContent = t.t; });
    L.continents.forEach(function (t) { var x = el('text', { x: t.p[0], y: t.p[1], 'text-anchor': 'middle', 'font-size': t.t === 'EUROPA' ? 46 : 34, 'letter-spacing': 8, 'font-weight': 700, fill: t.t === 'EUROPA' ? C.blue : '#8a7a5a', 'fill-opacity': .85, stroke: '#fbf5e4', 'stroke-width': 5, 'paint-order': 'stroke', 'font-family': 'IM Fell English SC, Georgia, serif' }, ge); x.textContent = t.t; });
    L.countries.forEach(function (t) { var x = el('text', { x: t.p[0], y: t.p[1], 'text-anchor': 'middle', 'font-size': t.es ? 26 : 17, 'font-weight': 700, fill: t.es ? C.red : '#6b5a3e', stroke: '#fbf5e4', 'stroke-width': 4, 'paint-order': 'stroke', 'font-family': '"Segoe UI", system-ui, sans-serif' }, ge); x.textContent = t.t; });
    var b = E.spainBox;
    el('rect', { x: b[0][0], y: b[0][1], width: b[1][0] - b[0][0], height: b[1][1] - b[0][1], fill: 'none', stroke: C.red, 'stroke-width': 2.5, 'stroke-dasharray': '9 6' }, ge);
    var cap = el('text', { x: b[0][0] + 4, y: b[0][1] - 8, 'font-size': 15, 'font-style': 'italic', fill: C.red, 'font-family': 'IM Fell English, Georgia, serif' }, ge); cap.textContent = 'el mapa de España';
    var cr = this.root.querySelector('.esp-credit'); if (cr && E.credit) cr.textContent += ' ' + E.credit;
    this.ge = ge; this.euOn = false;
  };
  // zoom out (on = true): Europe grows from the Spain box to the full frame while it fades in; zoom in = the reverse
  Map.prototype.europe = function (on, done, instant) {
    var ge = this.ge; if (!ge) return;
    this.closeVisit(true); this.svg.setAttribute('viewBox', '0 0 ' + G.w + ' ' + G.h);
    var b = window.EUROPA_GEO.spainBox, s0 = G.w / (b[1][0] - b[0][0]), self = this;
    function at(k) {   // k = 0: Spain box fills the frame, k = 1: all of Europe
      var sc = s0 + (1 - s0) * k, tx = -b[0][0] * s0 * (1 - k), ty = -b[0][1] * s0 * (1 - k);
      ge.setAttribute('transform', 'translate(' + tx.toFixed(1) + ',' + ty.toFixed(1) + ') scale(' + sc.toFixed(4) + ')');
      ge.style.opacity = Math.min(1, k * 3);
    }
    this.euOn = on; ge.style.display = '';
    if (instant || reduce || window.ESP_TEST) { at(on ? 1 : 0); if (!on) ge.style.display = 'none'; if (done) done(); return; }
    var t0 = null, ms = 1600;
    function f(t) {
      if (t0 == null) t0 = t; var k = Math.min(1, (t - t0) / ms), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      at(on ? e : 1 - e);
      if (k < 1) requestAnimationFrame(f); else { if (!on) ge.style.display = 'none'; if (done) done(); }
    }
    requestAnimationFrame(f);
  };
  Map.prototype.showTip = function (e, txt) {
    if (!this.tipsOn) return;
    var b = this.root.querySelector('.esp-stage').getBoundingClientRect();
    this.tip.textContent = txt; this.tip.style.display = 'block';
    this.tip.style.left = (e.clientX - b.left + 12) + 'px'; this.tip.style.top = (e.clientY - b.top - 30) + 'px';
  };
  Map.prototype.label = function (r) {
    if (this.labeled && this.labeled[r.id]) return;
    this.labeled = this.labeled || {}; this.labeled[r.id] = 1;
    var off = (this.data.labelOff || {})[r.id] || [0, 0];
    var t = el('text', { x: r.c[0] + off[0], y: r.c[1] + off[1], 'text-anchor': 'middle', 'font-size': r.area < 2500 ? 16 : 20, 'font-weight': 700, fill: C.ink, 'font-family': '"Segoe UI", system-ui, sans-serif', stroke: '#fbf5e4', 'stroke-width': 4, 'paint-order': 'stroke', 'stroke-linejoin': 'round' }, this.gLab);
    t.textContent = r.name.replace(/^(la|las|el) /, '');
  };
  Map.prototype.region = function (r) {
    var s = this.data.steps[this.i];
    if (!s || s.type !== 'explore') return;
    play(this.audio + 's2m5-es-r-' + r.id + '.mp3');
    this.label(r);
    this.seen[r.id] = 1;
    var note = (s.notes || {})[r.id];
    this.fb.className = 'esp-fb info';
    this.fb.innerHTML = '<span class="esp-es">' + r.name + '</span>' + (r.en ? ' <span class="esp-en">(' + r.en + ')</span>' : '') + (note ? '<br>' + note : '');
    var n = 0; for (var k in this.star) if (this.seen[k]) n++;
    var tot = Object.keys(this.star).length;
    this.count.innerHTML = 'Gold regions found: <b>' + n + ' of ' + tot + '</b>';
    if (n >= tot) this.next.disabled = false;
  };
  Map.prototype.clearPins = function () { this.gPins.innerHTML = ''; };
  Map.prototype.pins = function (list, onPick) {
    var self = this; this.clearPins();
    list.forEach(function (c) {
      var p = xy(c.ll), g = el('g', { 'class': 'pin', tabindex: 0, role: 'button', 'aria-label': 'a city' }, self.gPins);
      el('circle', { cx: p[0], cy: p[1], r: 16, fill: 'transparent' }, g);
      el('circle', { 'class': 'dot', cx: p[0], cy: p[1], r: 8, fill: '#fff8e6', stroke: C.red, 'stroke-width': 3 }, g);
      c._g = g; c._p = p;
      g.addEventListener('click', function () { onPick(c); });
      g.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onPick(c); } });
    });
  };
  Map.prototype.cityLabel = function (c, big) {
    var g = c._g; if (!g || g._lab) return; g._lab = 1;
    g.querySelector('circle.dot').setAttribute('fill', C.red);
    var dx = c.dx || 14, t = el('text', { x: c._p[0] + dx, y: c._p[1] + 6, 'text-anchor': dx < 0 ? 'end' : 'start', 'font-size': big ? 22 : 18, 'font-weight': 700, fill: C.red, 'font-family': 'IM Fell English, Georgia, serif', stroke: '#fbf5e4', 'stroke-width': 4, 'paint-order': 'stroke', 'pointer-events': 'none' }, g);
    t.textContent = c.name;
    if (c.capital) {
      var p = c._p; el('path', { d: 'M' + p[0] + ',' + (p[1] - 6) + 'l1.8,4.2 4.4,.4 -3.4,2.9 1,4.4 -3.8,-2.4 -3.8,2.4 1,-4.4 -3.4,-2.9 4.4,-.4z', fill: C.gold, stroke: C.ink, 'stroke-width': .6, 'pointer-events': 'none' }, g);
    }
  };
  Map.prototype.say = function (clip) { var b = h('button', 'esp-say', '&#128266;'); b.type = 'button'; b.setAttribute('aria-label', 'Escuchar'); var self = this; b.onclick = function () { play(self.audio + clip); }; return b; };

  Map.prototype.go = function (i) {
    var self = this, s = this.data.steps[i]; this.i = i; this.tipsOn = false;
    [].forEach.call(this.dots.children, function (dt, k) { dt.className = 'esp-dot' + (k < i ? ' done' : k === i ? ' now' : ''); });
    var P = this.panel;
    if (this.euOn) this.europe(false, null, true);
    this.closeVisit(true);
    if (this.ta && this.taHome && this.ta.parentNode !== this.taHome) { this.taHome.appendChild(this.ta); this.ta.hidden = true; }
    P.innerHTML = '';
    h('div', 'esp-stepno', 'Step ' + (i + 1) + ' of ' + this.data.steps.length + ' · ' + s.label, P);
    if (s.prompt) h('div', 'esp-prompt', s.prompt, P);
    var es;
    if (s.es) { es = h('div', 'esp-es', s.es.replace('___', '<span class="gap">&nbsp;</span>'), P); if (s.qclip) es.appendChild(this.say(s.qclip)); }
    if (s.en) h('div', 'esp-en', s.en, P);
    var body = h('div', null, null, P);
    this.fb = h('div', 'esp-fb', null, P);
    var nav = h('div', 'esp-nav', null, P);
    if (i > 0) { var back = h('button', 'esp-btn small', '&larr; Back', nav); back.type = 'button'; back.onclick = function () { self.go(i - 1); }; }
    this.next = h('button', 'esp-btn primary', s.type === 'end' ? 'Start again' : 'Next &rarr;', nav); this.next.type = 'button';
    this.next.onclick = function () { if (s.type === 'end') { self.restart(); } else self.go(i + 1); };
    this.next.disabled = s.type !== 'end' && !s.free;
    var ok = function (html, clip) {
      self.fb.className = 'esp-fb ok'; self.fb.innerHTML = '<b class="ck">&#10003;</b> ' + html;
      if (clip) { self.fb.appendChild(self.say(clip)); play(self.audio + clip); }
      self.next.disabled = false;
    };
    var no = function (html) { self.fb.className = 'esp-fb no'; self.fb.innerHTML = html; };

    if (s.type !== 'find' && s.type !== 'train') this.clearPins();
    if (s.type === 'explore') {
      this.tipsOn = false;
      this.count = h('div', 'esp-seen', '', body);
      var n = 0; for (var k in this.star) if (this.seen[k]) n++;
      this.count.innerHTML = 'Gold regions found: <b>' + n + ' of ' + Object.keys(this.star).length + '</b>';
      if (n >= Object.keys(this.star).length) this.next.disabled = false;
    } else if (s.type === 'find') {
      this.tipsOn = true;
      var done = {};
      (this.data.found || []).forEach(function (f) { done[f] = 1; });
      this.pins(this.data.cities, function (c) {
        if (self.next.disabled === false && !s._again) return;
        if (c.id === s.answer) {
          self.cityLabel(c, true); self.data.found = (self.data.found || []).concat([c.id]);
          ok(s.ok, s.clip); self.visitBtn(c, self.fb);
        } else no((s.why && s.why[c.id]) || ('That city is <b>' + c.name + '</b>. ' + (s.hint || 'Look again.')));
      });
      this.data.cities.forEach(function (c) { if ((self.data.found || []).indexOf(c.id) >= 0) self.cityLabel(c); });
    } else if (s.type === 'choose') {
      this.relabelFound();
      var opts = h('div', 'esp-opts', null, body);
      s.options.forEach(function (o) {
        var b = h('button', 'esp-btn', o, opts); b.type = 'button';
        b.onclick = function () {
          if (o === s.answer) { es.innerHTML = s.es.replace('___', '<b style="color:#9b1b1b">' + o + '</b>'); ok(s.ok, s.clip); }
          else no((s.why && s.why[o]) || 'Look again.');
        };
      });
    } else if (s.type === 'train') {
      this.relabelFound();
      var go = h('button', 'esp-btn primary', s.button || '&#128644; ¡Al tren!', body); go.type = 'button';
      go.onclick = function () {
        go.disabled = true;
        self.runTrain(s.route, function () {
          ok(s.ok, null);
          if (s.then) {
            self.fb.insertAdjacentHTML('beforeend', '<div style="margin-top:8px">' + s.then + '</div>');
            self.next.disabled = true;
            self.pins(self.data.cities, function (c) {
              if (c.id === s.answer) { self.cityLabel(c, true); self.data.found = (self.data.found || []).concat([c.id]); self.fb.className = 'esp-fb ok'; self.fb.innerHTML = '<b class="ck">&#10003;</b> ' + s.thenOk; self.fb.appendChild(self.say(s.thenClip)); play(self.audio + s.thenClip); self.visitBtn(c, self.fb); self.next.disabled = false; }
              else { self.fb.className = 'esp-fb no'; self.fb.innerHTML = (s.why && s.why[c.id]) || ('That is <b>' + c.name + '</b>. Look for the city where the train stopped, between Madrid and Sevilla.'); }
            });
            self.data.cities.forEach(function (c) { if ((self.data.found || []).indexOf(c.id) >= 0) self.cityLabel(c); });
          }
        });
        play(self.audio + s.clip);
      };
      if (s.facts) h('div', 'esp-small', s.facts, body);
      var rp = h('div', null, null, body); rp.appendChild(this.say(s.clip)); rp.insertAdjacentHTML('beforeend', '<span class="esp-small">' + s.esLine + '</span>');
    } else if (s.type === 'europe') {
      this.relabelFound();
      var zb = h('button', 'esp-btn primary', s.button || '&#127757; Zoom out to Europe', body); zb.type = 'button';
      var seen = false;
      zb.onclick = function () {
        zb.disabled = true;
        if (!self.euOn) self.europe(true, function () { seen = true; zb.disabled = false; zb.innerHTML = s.back || '&#128269; Back to the map of Spain'; if (s.look) { self.fb.className = 'esp-fb info'; self.fb.innerHTML = s.look; } });
        else self.europe(false, function () { zb.disabled = false; zb.innerHTML = s.button || '&#127757; Zoom out to Europe'; });
      };
      if (s.options) {
        var eo = h('div', 'esp-opts', null, body); eo.style.marginTop = '10px';
        s.options.forEach(function (o) {
          var b = h('button', 'esp-btn', o, eo); b.type = 'button';
          b.onclick = function () {
            if (!seen) { no('First press <b>Zoom out to Europe</b> and look where Spain is.'); return; }
            if (o === s.answer) { if (es) es.innerHTML = s.es.replace('___', '<b style="color:#9b1b1b">' + o + '</b>'); ok(s.ok, s.clip); }
            else no((s.why && s.why[o]) || 'Look at the map again.');
          };
        });
      }
    } else if (s.type === 'write') {
      this.relabelFound();
      this.writeStep(s, body, ok, no);
    } else if (s.type === 'end') {
      this.relabelFound();
      h('div', 'esp-done', s.done || '¡Buen viaje!', body);
      var again = h('div', 'esp-opts', null, body); again.style.marginTop = '8px';
      this.data.cities.forEach(function (c) { self.visitBtn(c, again); });
    }
  };
  Map.prototype.relabelFound = function () {
    var self = this, f = this.data.found || [];
    var shown = this.data.cities.filter(function (c) { return f.indexOf(c.id) >= 0; });
    this.pins(shown, function () {});
    shown.forEach(function (c) { self.cityLabel(c); });
  };
  // zoom the map to a city, show its photo collage; "Back to the map" zooms out again
  Map.prototype.zoomTo = function (box, ms, done) {
    var svg = this.svg, a = (svg.getAttribute('viewBox') || '').split(' ').map(Number);
    if (reduce || window.ESP_TEST) { svg.setAttribute('viewBox', box.join(' ')); if (done) done(); return; }
    var t0 = null;
    function f(t) {
      if (t0 == null) t0 = t; var k = Math.min(1, (t - t0) / ms), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      svg.setAttribute('viewBox', a.map(function (v, i) { return (v + (box[i] - v) * e).toFixed(2); }).join(' '));
      if (k < 1) requestAnimationFrame(f); else if (done) done();
    }
    requestAnimationFrame(f);
  };
  Map.prototype.visit = function (c) {
    var self = this, p = xy(c.ll), W = G.w / 4.2, H = W * G.h / G.w;
    var box = [Math.max(0, Math.min(G.w - W, p[0] - W / 2)), Math.max(0, Math.min(G.h - H, p[1] - H / 2)), W, H];
    this.closeVisit(true);
    this.busy = true;
    this.zoomTo(box, 1100, function () {
      var stage = self.root.querySelector('.esp-stage'), col = h('div', 'esp-col', null, stage);
      self.col = col;
      var top = h('div', 'esp-colbar', null, col);
      h('h4', null, c.name + (c.region ? '<small>' + c.region + '</small>' : ''), top);
      var back = h('button', 'esp-btn primary small', '&#128269; Back to the map', top); back.type = 'button'; back.style.marginLeft = 'auto';
      back.onclick = function () { self.closeVisit(); };
      var grid = h('div', 'esp-grid', null, col);
      (c.photos || []).forEach(function (ph) {
        var f = h('figure', null, null, grid), im = h('img', null, null, f);
        im.src = ph.src; im.alt = ph.alt || ph.es; im.loading = 'lazy';
        h('figcaption', null, ph.es + (ph.en ? ' <i>(' + ph.en + ')</i>' : '') + '<a href="' + ph.url + '" target="_blank" rel="noopener">Photo: ' + ph.credit + '</a>', f);
      });
      requestAnimationFrame(function () { col.classList.add('on'); });
      back.focus();
      self.busy = false;
    });
  };
  Map.prototype.closeVisit = function (instant) {
    if (this.col) { this.col.remove(); this.col = null; }
    var full = [0, 0, G.w, G.h];
    if (instant) { this.svg.setAttribute('viewBox', full.join(' ')); return; }
    this.zoomTo(full, 900);
  };
  Map.prototype.visitBtn = function (c, parent) {
    var self = this; if (!c || !c.photos) return;
    var b = h('button', 'esp-btn esp-visit', '&#128269; Zoom in: visit ' + c.name, parent); b.type = 'button';
    b.onclick = function () { if (!self.busy) self.visit(c); };
  };
  Map.prototype.city = function (id) { return this.data.cities.filter(function (c) { return c.id === id; })[0]; };
  Map.prototype.restart = function () {
    this.data.found = []; this.seen = {}; this.labeled = {}; this.gLab.innerHTML = ''; this.gTrack.innerHTML = '';
    var self = this; G.regions.forEach(function (r) { self.rg[r.id].el.setAttribute('fill', self.star[r.id] ? C.star : C.land); });
    this.go(0);
  };
  Map.prototype.runTrain = function (route, done) {
    var g = this.gTrack; g.innerHTML = '';
    var pts = route.map(xy), d = 'M' + pts.map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' L');
    el('path', { d: d, fill: 'none', stroke: '#fbf5e4', 'stroke-width': 7, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, g);
    el('path', { d: d, fill: 'none', stroke: C.ink, 'stroke-width': 2.2, 'stroke-linejoin': 'round' }, g);
    var ties = el('path', { d: d, fill: 'none', stroke: C.ink, 'stroke-width': 6, 'stroke-dasharray': '1.5 5' }, g);
    var path = el('path', { d: d, fill: 'none', stroke: 'none' }, g);
    var L = path.getTotalLength(), t = train(g), END = 1 - 40 / L;   // stop just short of the city dot
    var stops = (this.data.trainStops || []).map(xy);
    function place(k) {
      k = Math.min(k, END);
      var a = path.getPointAtLength(L * k), b = path.getPointAtLength(Math.min(L, L * k + 1));
      var ang = Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI;
      // heading left: mirror the drawing so it stays right side up
      var flip = Math.abs(ang) > 90;
      t.setAttribute('transform', 'translate(' + a.x + ',' + (a.y - 2) + ') rotate(' + (flip ? ang - 180 : ang) + ') scale(' + (flip ? -1.7 : 1.7) + ',1.7)');
    }
    if (reduce || window.ESP_TEST) { place(1); done(); return; }
    // the train pauses briefly at each intermediate stop
    var lens = stops.map(function (s) { var best = 0, bd = 1e9; for (var k = 0; k <= 400; k++) { var p = path.getPointAtLength(L * k / 400), dd = (p.x - s[0]) * (p.x - s[0]) + (p.y - s[1]) * (p.y - s[1]); if (dd < bd) { bd = dd; best = k / 400; } } return best; });
    var MS = 5200, PAUSE = 900, t0 = null, paused = 0, pauseAt = -1, fin = false;
    function finish() { if (fin) return; fin = true; place(1); done(); }
    function f(ts) {
      if (fin) return; if (t0 == null) t0 = ts;
      var k = Math.min(1, (ts - t0 - paused) / MS);
      for (var j = 0; j < lens.length; j++) {
        if (k >= lens[j] && pauseAt < j) { pauseAt = j; var hold = ts; place(lens[j]);
          var wait = function (ts2) { if (ts2 - hold < PAUSE) return requestAnimationFrame(wait); paused += ts2 - hold; requestAnimationFrame(f); };
          return requestAnimationFrame(wait); }
      }
      place(k < 1 ? k : 1);
      if (k < 1) requestAnimationFrame(f); else finish();
    }
    requestAnimationFrame(f);
    setTimeout(finish, MS + PAUSE * (lens.length + 1) + 1500);
  };
  Map.prototype.writeStep = function (s, body, ok, no) {
    var self = this;
    // the box lives in the page (so "All Your Work" finds it at load); it is moved into the panel for this step
    var ta = s.saveId && document.getElementById(s.saveId);
    if (ta) { this.ta = ta; this.taHome = this.taHome || ta.parentNode; ta.hidden = false; body.appendChild(ta); }
    else { ta = h('textarea', 'esp-ta journal-box', null, body); ta.rows = 2; ta.lang = 'es'; }
    ta.classList.add('esp-ta');
    if (!ta.placeholder) ta.placeholder = s.placeholder || 'Sevilla está en…';
    function ins(txt) {
      var a = ta.selectionStart, b = ta.selectionEnd, v = ta.value;
      var pre = v.slice(0, a), sp = (txt.length > 1 && pre && !/\s$/.test(pre)) ? ' ' : '';
      ta.value = pre + sp + txt + v.slice(b); var p = a + sp.length + txt.length; ta.focus(); ta.setSelectionRange(p, p);
    }
    h('div', 'esp-small', 'Accent letters: click to add at the cursor.', body);
    var acc = h('div', 'esp-key acc', null, body);
    ['á', 'é', 'í', 'ó', 'ú', 'ñ'].forEach(function (c) { var b = h('button', null, c, acc); b.type = 'button'; b.onclick = function () { ins(c); }; });
    h('div', 'esp-small', 'Words you need (click to add):', body);
    var key = h('div', 'esp-key', null, body);
    s.words.forEach(function (w) { var b = h('button', null, w, key); b.type = 'button'; b.onclick = function () { ins(w); }; });
    var chk = h('button', 'esp-btn primary', 'Check', body); chk.type = 'button'; chk.style.marginTop = '8px';
    chk.onclick = function () { var r = check(ta.value, s); if (r.ok) ok(r.msg, null); else no(r.msg); };
  };
  function strip(s) { return s.normalize('NFD').replace(/[̀-ͯ]/g, ''); }
  function check(raw, s) {
    var v = raw.toLowerCase().replace(/[¿?¡!.,;:]/g, ' ').replace(/\s+/g, ' ').trim();
    if (!v) return { ok: false, msg: 'Write one sentence first. Start with a city: <i>Sevilla está en…</i>' };
    var city = null;
    s.facts.forEach(function (f) { if (strip(v).indexOf(strip(f.city)) === 0) city = f; });
    if (!city) return { ok: false, msg: 'Start your sentence with one of Marta’s cities: Sevilla, Madrid, Barcelona or Córdoba.' };
    var rest = v.slice(strip(v).indexOf(strip(city.city)) + city.city.length).trim();
    if (/^es en\b/.test(rest)) return { ok: false, msg: 'This sentence says <b>where</b> the city is. Location takes <b>estar</b>: ' + city.cityCap + ' <b>está</b> en…' };
    if (/^esta\b/.test(rest)) return { ok: false, msg: 'Almost! <b>está</b> needs its accent: <b>á</b>. Use the á button.' };
    if (!/^está en\b/.test(rest)) return { ok: false, msg: 'Use <b>está en</b> to say where: ' + city.cityCap + ' está en…' };
    var place = strip(rest.replace(/^está en\s*/, ''));
    if (!place) return { ok: false, msg: 'Finish the sentence: where is ' + city.cityCap + '?' };
    for (var i = 0; i < city.right.length; i++) if (place.indexOf(strip(city.right[i])) === 0) {
      var accMiss = rest.indexOf(city.right[i]) < 0 && /[áéíóúñ]/.test(city.right[i]);
      if (accMiss) return { ok: false, msg: 'Right place! Now check the accent: <b>' + city.right[i] + '</b>.' };
      return { ok: true, msg: '<b>' + city.cityCap + ' está en ' + city.right[i] + '.</b> ' + (city.note || '') };
    }
    for (var j = 0; j < (city.wrong || []).length; j++) if (place.indexOf(strip(city.wrong[j][0])) === 0) return { ok: false, msg: city.wrong[j][1] };
    return { ok: false, msg: 'Check the map: where is ' + city.cityCap + '? Try one of: ' + city.right.slice(0, 2).map(function (r) { return '<i>en ' + r + '</i>'; }).join(' or ') + '.' };
  }
  window.ESP_check = check;

  function init() {
    if (!window.ESPANA_GEO) return;
    addCSS();
    [].forEach.call(document.querySelectorAll('.espana'), function (root) {
      if (root._esp) return;
      var s = root.querySelector('script.espana-data'); if (!s) return;
      root._esp = new Map(root, JSON.parse(s.textContent));
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
