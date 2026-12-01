/* calendario.js v1: "¿Presente o pretérito?", a calendar game for Spanish 1 S2, Lesson 6.04 (David 2026-12-01).
   Each round shows a short sentence with a time phrase (ayer, anoche, la semana pasada, el fin de semana pasado,
   el año pasado, hoy, ahora, todos los días, los sábados). The calendar lights up that time; today (hoy) is always the
   green Tuesday. The student drags the right ending onto the verb: the BLUE chip is the present ending, the RED chip the
   preterite ending. Right = the ending sticks, a chime, and the sentence is read aloud; wrong = a sad sound and a reason.
   Two rounds use nosotros -ar verbs, where both chips say -amos: the student must decide by the time phrase alone.
   Regular verbs only (irregular preterites start in Módulo 7). Sounds are made in the browser (Web Audio).
   Markup: <div class="cal-game" data-cal='{"id","title","audioBase","items":[{when, pre, stem, pres, pret, post, tense, en, same, clip}]}'></div>
   Practice only; reports to All Your Work with a 'mw-game' event at the end. */
(function () {
  'use strict';
  var CSS = [
    '.cg{font-family:"Segoe UI",system-ui,sans-serif;color:#1a2340;border:2px solid #C7922C;border-radius:8px;background:#fbf7ea;margin:18px 0;overflow:hidden;user-select:none}',
    '.cg-head{display:flex;align-items:center;gap:14px;padding:10px 16px;background:linear-gradient(#fbf5e4,#f1e5c4);border-bottom:2px solid #C7922C}',
    '.cg-title{font-family:"IM Fell English SC",Georgia,serif;font-size:27px;color:#9b1b1b;line-height:1.05}',
    '.cg-title small{display:block;font-family:"IM Fell English",Georgia,serif;font-style:italic;font-size:15px;color:#5b4a33}',
    '.cg-score{margin-left:auto;text-align:right;font-size:14px;font-weight:700;color:#9b1b1b}',
    '.cg-mute{border:1px solid #C7922C;background:#fff8e6;border-radius:6px;cursor:pointer;font-size:16px;padding:2px 8px}',
    '.cg-body{display:grid;grid-template-columns:420px minmax(0,1fr);gap:18px;padding:18px 20px 20px;min-height:380px}',
    '@media (max-width:900px){.cg-body{grid-template-columns:1fr}}',
    /* calendar */
    '.cg-cal{background:#fff;border:3px solid #9b1b1b;border-radius:14px;overflow:hidden;box-shadow:0 5px 0 #e3d3a6;align-self:start}',
    '.cg-top{background:#9b1b1b;color:#fff;display:flex;align-items:center;justify-content:center;gap:10px;padding:6px 0}',
    '.cg-yr{font:700 17px Georgia,serif;padding:2px 12px;border-radius:14px;background:rgba(255,255,255,.15);transition:all .4s}',
    '.cg-yr.on{background:#f6dc8c;color:#5b3d00;transform:scale(1.15)}',
    '.cg-yr.now{background:#2f6b4f}',
    '.cg-grid{display:grid;grid-template-columns:repeat(7,1fr);gap:5px;padding:8px 10px 12px;transition:opacity .4s}',
    '.cg-grid.dim{opacity:.35}',
    '.cg-dh{text-align:center;font:700 13px "Segoe UI";color:#9b1b1b;padding:2px 0}',
    '.cg-dh.we{color:#14204a}',
    '.cg-d{position:relative;height:50px;border-radius:8px;border:2px solid #e3d6b4;background:#fff;font:700 19px Georgia,serif;color:#2a1f16;display:flex;align-items:center;justify-content:center;transition:background .35s,border-color .35s,transform .35s;overflow:hidden}',
    '.cg-d.old{color:#a89a80}',
    '.cg-d.hoy{background:#2f6b4f;border-color:#2f6b4f;color:#fff;flex-direction:column;line-height:1}',
    '.cg-d.hoy small{font:700 11px "Segoe UI";margin-top:2px}',
    '.cg-d.lit{background:#f6dc8c;border-color:#c99a2e;color:#2a1f16;transform:scale(1.06)}',
    '.cg-d.hoy.lit{background:#2f6b4f;box-shadow:0 0 0 4px #f6dc8c}',
    '.cg-d.night::after{content:"";position:absolute;left:0;right:0;bottom:0;height:52%;background:#14204a}',
    '.cg-d.night .moon{position:absolute;z-index:2;right:6px;bottom:3px;font-size:15px}',
    '.cg-d .clock{position:absolute;right:3px;top:1px;font-size:13px}',
    '.cg-cap{text-align:center;font:italic 700 17px Georgia,serif;color:#9b1b1b;padding:0 8px 10px;min-height:24px}',
    '.cg-arrow{display:flex;align-items:center;gap:6px;justify-content:center;font-size:13px;color:#5b4a33;padding:0 10px 10px}',
    '.cg-arrow span{flex:1;height:4px;border-radius:2px;background:linear-gradient(90deg,#c9b98f,#2f6b4f)}',
    /* sentence */
    '.cg-lead{font-size:15px;color:#5b4a33;font-weight:700;text-transform:uppercase;letter-spacing:.05em}',
    '.cg-sent{font-family:"IM Fell English",Georgia,serif;font-size:32px;line-height:1.5;color:#1a2340;margin:6px 0 4px}',
    '.cg-sent .time{background:#fff1b8;border-bottom:3px solid #C7922C;padding:0 4px;border-radius:4px}',
    '.cg-sent{padding-bottom:24px}.cg-sent .stem{white-space:nowrap;position:relative}',
    '.cg-hint{position:absolute;left:0;top:100%;margin-top:4px;white-space:nowrap;font:700 13px "Segoe UI",sans-serif;color:#5b3d00;background:#fff1b8;border:1px solid #e0c56e;border-radius:10px;padding:1px 9px;line-height:1.5}',
    '.cg-slot{display:inline-block;min-width:64px;height:40px;vertical-align:middle;border:3px dashed #b9a77c;border-radius:4px 20px 20px 4px;margin-left:1px;transition:background .15s,border-color .15s}',
    '.cg-slot.hot{background:#fff1b8;border-color:#C7922C}',
    '.cg-slot.bad{background:#f6d4d4;border-color:#c0392b}',
    '.cg-end{display:inline-flex;flex-direction:column;align-items:center;justify-content:center;font:700 26px "Segoe UI",sans-serif;color:#fff;border-radius:4px 22px 22px 4px;padding:2px 14px 3px 8px;vertical-align:middle;margin-left:1px;line-height:1.05}',
    '.cg-end small{font:700 11px "Segoe UI";letter-spacing:.04em;opacity:.9}',
    '.cg-end.pres{background:#2f68c2}.cg-end.pret{background:#9b1b1b}',
    '.cg-chips{display:flex;gap:16px;margin:14px 0 6px;flex-wrap:wrap}',
    '.cg-chip{border:0;cursor:grab;touch-action:none;box-shadow:0 4px 0 rgba(0,0,0,.18);transition:transform .12s}',
    '.cg-chip:hover{transform:translateY(-3px)}',
    '.cg-chip.sel{box-shadow:0 0 0 4px #ffd24a}',
    '.cg-chip.lift{opacity:.35}',
    '.cg-chip.shake{animation:cgshake .45s}',
    '@keyframes cgshake{0%,100%{transform:translateX(0)}25%{transform:translateX(-7px)}75%{transform:translateX(7px)}}',
    '.cg-ghost{position:fixed;z-index:9999;pointer-events:none;transform:translate(-50%,-50%) rotate(-4deg) scale(1.08);box-shadow:0 10px 24px rgba(0,0,0,.35)}',
    '.cg-ghost.fly{transition:left .35s,top .35s,opacity .35s}',
    '.cg-stuck{animation:cgpop .45s}',
    '@keyframes cgpop{0%{transform:scale(.3)}60%{transform:scale(1.25)}100%{transform:scale(1)}}',
    '.cg-en{font-size:16px;color:#4a5570;font-style:italic;min-height:22px}',
    '.cg-msg{margin-top:10px;font-size:17px;line-height:1.5;border-radius:8px;padding:10px 14px;background:#eef2fb;border:2px solid #1f3f78}',
    '.cg-msg.ok{background:#e7f3e3;border-color:#2e6b33;color:#1d4a22}.cg-msg.no{background:#fbeaea;border-color:#9b1b1b;color:#6d1212}',
    '.cg-say{border:0;background:#0E1C42;color:#fff;border-radius:50%;width:36px;height:36px;cursor:pointer;font-size:15px;vertical-align:middle;margin-left:8px}',
    '.cg-btn{font:600 16px "Segoe UI",system-ui,sans-serif;border:2px solid #7a1414;background:#9b1b1b;color:#fff;border-radius:6px;cursor:pointer;padding:8px 16px;margin-top:12px}',
    '.cg-btn.alt{background:#fff8e6;color:#2b1d10;border-color:#C7922C}',
    '.cg-endscr h4{margin:0 0 8px;font-family:"IM Fell English SC",Georgia,serif;font-weight:400;font-size:34px;color:#9b1b1b}',
    '.cg-endscr p{font-size:17px;line-height:1.55;margin:0 0 8px}'
  ].join('\n');
  function addCSS() { if (document.getElementById('cg-css')) return; var s = document.createElement('style'); s.id = 'cg-css'; s.textContent = CSS; document.head.appendChild(s); }
  function h(tag, cls, html, p) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; if (p) p.appendChild(e); return e; }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

  /* sounds */
  var AC = null, muted = false;
  try { muted = localStorage.getItem('dg-muted') === '1'; } catch (e) {}
  function ctx() { if (!AC) { var C = window.AudioContext || window.webkitAudioContext; if (C) AC = new C(); } if (AC && AC.state === 'suspended') AC.resume(); return AC; }
  function tone(f, t, dur, type, vol, f2) {
    var a = ctx(); if (!a || muted) return;
    var o = a.createOscillator(), g = a.createGain(), t0 = a.currentTime + t;
    o.type = type; o.frequency.setValueAtTime(f, t0); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t0 + dur);
    g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol, t0 + .02); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g); g.connect(a.destination); o.start(t0); o.stop(t0 + dur + .05);
  }
  function happy() { [523.25, 659.25, 783.99, 1046.5].forEach(function (f, i) { tone(f, i * .075, .32, 'triangle', .22); }); tone(2093, .3, .5, 'sine', .07); }
  function sad() { tone(311, 0, .32, 'sawtooth', .09, 294); tone(233, .3, .6, 'sawtooth', .09, 196); tone(155, 0, .9, 'sine', .12, 123); }

  // the time phrase in each sentence, what the calendar shows, and why it takes that tense
  var WHEN = {
    ayer: { cap: 'ayer = Monday, the day before today', why: '<i>Ayer</i> is the day <b>before</b> today: it is over. Finished past &rarr; <b>preterite</b>.' },
    anoche: { cap: 'anoche = Monday night', why: '<i>Anoche</i> was last night: it is over. Finished past &rarr; <b>preterite</b>.' },
    semana: { cap: 'la semana pasada = the whole week before', why: '<i>La semana pasada</i> is the week <b>before</b> this one: it is over &rarr; <b>preterite</b>.' },
    finde: { cap: 'el fin de semana pasado = last Saturday and Sunday', why: '<i>El fin de semana pasado</i> is already over &rarr; <b>preterite</b>.' },
    ano: { cap: 'el año pasado = 2029, the year before', why: '<i>El año pasado</i> is the year <b>before</b> this one &rarr; <b>preterite</b>.' },
    hoy: { cap: 'hoy = today', why: '<i>Hoy</i> is today, not the past &rarr; <b>present</b>.' },
    ahora: { cap: 'ahora = right now', why: '<i>Ahora</i> means right now &rarr; <b>present</b>.' },
    todos: { cap: 'todos los días = every day', why: '<i>Todos los días</i> is a habit, something that happens every day &rarr; <b>present</b>.' },
    sabados: { cap: 'los sábados = every Saturday', why: '<i>Los sábados</i> means every Saturday: a habit &rarr; <b>present</b>.' }
  };
  var TIME_WORDS = /^(Ayer|Anoche|La semana pasada|El fin de semana pasado|El año pasado|Hoy|Ahora|Todos los días|Los sábados)/;
  var DAYS = ['lun', 'mar', 'mié', 'jue', 'vie', 'sáb', 'dom'];

  function Game(root, cfg) {
    this.root = root; this.cfg = cfg; this.base = cfg.audioBase || '../../audio/';
    this.build(); this.start();
  }
  Game.prototype.play = function (clip) { if (!clip) return; try { if (this.au) this.au.pause(); this.au = new Audio(this.base + clip); this.au.play(); } catch (e) {} };
  Game.prototype.build = function () {
    var self = this, box = h('div', 'cg', null, this.root);
    var head = h('div', 'cg-head', null, box);
    h('div', 'cg-title', (this.cfg.title || '¿Presente o pretérito?') + '<small>Mira el calendario &middot; Look at the calendar</small>', head);
    this.scoreEl = h('div', 'cg-score', '', head);
    var m = h('button', 'cg-mute', muted ? '&#128263;' : '&#128264;', head); m.type = 'button'; m.title = 'Sound effects on/off';
    m.onclick = function () { muted = !muted; m.innerHTML = muted ? '&#128263;' : '&#128264;'; try { localStorage.setItem('dg-muted', muted ? '1' : '0'); } catch (e) {} };
    this.body = h('div', 'cg-body', null, box);
  };
  Game.prototype.start = function () {
    this.items = shuffle(this.cfg.items); this.n = 0; this.first = 0; this.round();
  };
  Game.prototype.calendar = function (parent) {
    var cal = h('div', 'cg-cal', null, parent);
    var top = h('div', 'cg-top', null, cal);
    this.y29 = h('span', 'cg-yr', '2029', top); this.y30 = h('span', 'cg-yr now', '2030', top);
    var grid = h('div', 'cg-grid', null, cal); this.grid = grid;
    DAYS.forEach(function (d, i) { h('div', 'cg-dh' + (i > 4 ? ' we' : ''), d, grid); });
    this.cells = [];
    for (var n = 1; n <= 28; n++) {
      var c = h('div', 'cg-d' + (n < 15 ? ' old' : ''), n === 16 ? '16<small>hoy</small>' : String(n), grid);
      if (n === 16) c.classList.add('hoy');
      this.cells.push(c);
    }
    h('div', 'cg-arrow', 'el pasado <span></span> hoy', cal);
    this.capEl = h('div', 'cg-cap', '', cal);
  };
  // light up the time phrase on the calendar (with a short animation)
  Game.prototype.light = function (when) {
    var self = this, C = this.cells, lit = [];
    C.forEach(function (c) { c.classList.remove('lit', 'night'); var m = c.querySelector('.moon,.clock'); if (m) m.remove(); });
    this.grid.classList.remove('dim'); this.y29.classList.remove('on');
    function cell(n) { return C[n - 1]; }
    if (when === 'ayer') lit = [15];
    else if (when === 'anoche') { lit = [15]; cell(15).classList.add('night'); h('span', 'moon', '&#127769;', cell(15)); }
    else if (when === 'semana') lit = [8, 9, 10, 11, 12, 13, 14];
    else if (when === 'finde') lit = [13, 14];
    else if (when === 'hoy') lit = [16];
    else if (when === 'ahora') { lit = [16]; h('span', 'clock', '&#9200;', cell(16)); }
    else if (when === 'todos') { for (var i = 1; i <= 28; i++) lit.push(i); }
    else if (when === 'sabados') lit = [6, 13, 20, 27];
    else if (when === 'ano') { this.grid.classList.add('dim'); this.y29.classList.add('on'); }
    lit.forEach(function (n, k) { setTimeout(function () { cell(n).classList.add('lit'); }, 120 + k * (lit.length > 8 ? 35 : 90)); });
    this.capEl.innerHTML = WHEN[when] ? WHEN[when].cap : '';
  };
  Game.prototype.round = function () {
    var self = this, it = this.items[this.n];
    this.body.innerHTML = '';
    if (!it) return this.end();
    this.scoreEl.textContent = 'Sentence ' + (this.n + 1) + ' of ' + this.items.length;
    this.it = it; this.tries = 0; this.done = false;
    this.calendar(this.body);
    var R = h('div', null, null, this.body);
    h('div', 'cg-lead', 'Which ending? Look at the time words and the calendar.', R);
    var tm = it.pre.match(TIME_WORDS), pre = tm ? '<span class="time">' + tm[0] + '</span>' + it.pre.slice(tm[0].length) : it.pre;
    var sent = h('div', 'cg-sent', pre + ' <span class="stem">' + it.stem + '<span class="cg-slot"></span>' + (it.inf ? '<span class="cg-hint">' + it.inf + ' &middot; -' + it.inf.slice(-2) + ' verb</span>' : '') + '</span> ' + it.post, R);
    this.slot = sent.querySelector('.cg-slot');
    this.enEl = h('div', 'cg-en', '', R);
    var chips = h('div', 'cg-chips', null, R);
    var opts = shuffle([{ t: 'pres', e: it.pres, lab: 'presente' }, { t: 'pret', e: it.pret, lab: 'pretérito' }]);
    this.chips = opts.map(function (o) {
      var b = h('button', 'cg-chip cg-end ' + o.t, '-' + o.e + '<small>' + o.lab + '</small>', chips); b.type = 'button';
      b._o = o; b.setAttribute('aria-label', 'ending ' + o.e + ', ' + o.lab);
      b.addEventListener('pointerdown', function (e) { self.grab(e, b); });
      b.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); self.drop(b, null); } });
      return b;
    });
    this.msg = h('div', 'cg-msg', 'Drag the <b style="color:#2f68c2">blue</b> present ending or the <b style="color:#9b1b1b">red</b> preterite ending onto <i>' + it.stem + '-</i>.' + (it.same ? ' <b>Careful:</b> both chips say <i>-' + it.pres + '</i>! Decide by the time words.' : ''), R);
    this.nav = h('div', null, null, R);
    var token = this.token = {};   // a late timer from an earlier round must not light this calendar
    setTimeout(function () { if (self.token === token) self.light(it.when); }, 250);
  };
  Game.prototype.grab = function (e, b) {
    var self = this; if (this.done || e.button > 0) return;
    e.preventDefault(); ctx();
    var sx = e.clientX, sy = e.clientY, ghost = null, hot = false, moved = false;
    try { b.setPointerCapture(e.pointerId); } catch (er) {}
    function near(x, y) { var r = self.slot.getBoundingClientRect(); return Math.hypot(x - (r.left + r.width / 2), y - (r.top + r.height / 2)) < 90; }
    function move(ev) {
      if (!moved && Math.abs(ev.clientX - sx) + Math.abs(ev.clientY - sy) < 5) return;
      if (!moved) { moved = true; ghost = b.cloneNode(true); ghost.className = b.className.replace('cg-chip', '') + ' cg-ghost'; document.body.appendChild(ghost); b.classList.add('lift'); }
      hot = near(ev.clientX, ev.clientY); self.slot.classList.toggle('hot', hot);
      if (hot) { var r = self.slot.getBoundingClientRect(); ghost.style.left = (r.left + ghost.offsetWidth / 2) + 'px'; ghost.style.top = (r.top + r.height / 2) + 'px'; }
      else { ghost.style.left = ev.clientX + 'px'; ghost.style.top = ev.clientY + 'px'; }
    }
    function up() {
      b.removeEventListener('pointermove', move); b.removeEventListener('pointerup', up); b.removeEventListener('pointercancel', up);
      b.classList.remove('lift'); self.slot.classList.remove('hot');
      if (!moved) { self.drop(b, null); return; }        // a plain click also answers
      if (hot) self.drop(b, ghost);
      else self.flyBack(ghost, b);
    }
    b.addEventListener('pointermove', move); b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up);
  };
  Game.prototype.flyBack = function (g, b) {
    if (!g) return; var r = b.getBoundingClientRect(); g.classList.add('fly');
    g.style.left = (r.left + r.width / 2) + 'px'; g.style.top = (r.top + r.height / 2) + 'px'; g.style.opacity = '.2';
    setTimeout(function () { g.remove(); }, 380);
  };
  Game.prototype.drop = function (b, ghost) {
    var self = this, it = this.it, o = b._o; if (this.done) return;
    var w = WHEN[it.when];
    if (o.t !== it.tense) {
      this.tries++; sad();
      this.slot.classList.add('bad'); setTimeout(function () { self.slot.classList.remove('bad'); }, 700);
      b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake');
      if (ghost) this.flyBack(ghost, b);
      this.msg.className = 'cg-msg no';
      this.msg.innerHTML = '&#10007; Not the ' + (o.t === 'pres' ? 'present' : 'preterite') + ' here. ' + w.why + (it.same ? ' (Both chips look the same: <i>-' + it.pres + '</i> is the nosotros ending in both tenses, so the time words decide.)' : '');
      return;
    }
    this.done = true; if (ghost) ghost.remove();
    if (this.tries === 0) this.first++;
    var stuck = h('span', 'cg-end cg-stuck ' + o.t, o.e, null);
    this.slot.replaceWith(stuck);
    this.chips.forEach(function (c) { c.disabled = true; c.style.opacity = c === b ? .35 : .6; });
    happy(); setTimeout(function () { self.play(it.clip); }, 600);
    this.enEl.innerHTML = it.en;
    this.msg.className = 'cg-msg ok';
    this.msg.innerHTML = '&#10003; ' + w.why + (it.same ? ' Both chips said <i>-' + it.pres + '</i>: for <i>nosotros</i>, -ar verbs look the same in both tenses, so the time words tell you which one it is.' : '');
    var sb = h('button', 'cg-say', '&#128266;', this.msg); sb.type = 'button'; sb.setAttribute('aria-label', 'Escuchar'); sb.onclick = function () { self.play(it.clip); };
    var nb = h('button', 'cg-btn', this.n + 1 < this.items.length ? 'Next sentence &rarr;' : 'Finish &rarr;', this.nav); nb.type = 'button';
    nb.onclick = function () { self.n++; self.round(); };
  };
  Game.prototype.end = function () {
    var self = this, n = this.items.length;
    this.scoreEl.textContent = 'Done!';
    var e = h('div', 'cg-endscr', null, this.body); e.style.gridColumn = '1 / -1';
    h('h4', null, '¡Muy bien!', e);
    h('p', null, 'You chose the right ending on the first try in <b>' + this.first + ' of ' + n + '</b> sentences.', e);
    h('p', null, '<b>Remember:</b> <i>ayer, anoche, la semana pasada, el fin de semana pasado, el año pasado</i> &rarr; it is over &rarr; <b style="color:#9b1b1b">preterite</b>. <i>Hoy, ahora, todos los días, los sábados</i> &rarr; now or a habit &rarr; <b style="color:#2f68c2">present</b>.', e);
    var b = h('button', 'cg-btn alt', 'Play again', e); b.type = 'button'; b.onclick = function () { self.start(); };
    happy();
    try { window.dispatchEvent(new CustomEvent('mw-game', { detail: { name: this.cfg.title || '¿Presente o pretérito?', done: true, summary: 'Right ending on the first try in ' + this.first + ' of ' + n + ' sentences' } })); } catch (er) {}
  };

  function init() {
    addCSS();
    [].forEach.call(document.querySelectorAll('.cal-game'), function (el) {
      if (el._cg) return;
      var cfg = {}; try { cfg = JSON.parse(el.getAttribute('data-cal') || '{}'); } catch (e) {}
      if (cfg.items) el._cg = new Game(el, cfg);
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
