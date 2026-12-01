/* donde.js v2: "¿Dónde va el pronombre?", a drag-and-drop placement game for direct-object pronouns
   (Spanish 1 S2, Lesson 5.03 Part III).
   David 2026-12-01: the pronoun goes before the conjugated verb OR is glued to the end of the infinitive; practise it as a game.
   v2 (same day, David): the pronoun tiles are dragged, the spots are "sticky" (the tile snaps into the nearest spot and stays
   in the sentence when it is right), with a happy chime when right and a sad sound when wrong.
   Each round: a food is named ("¿El postre?"); the student drags lo / la / los / las into the sentence. A wrong tile or a
   wrong spot: sad sound, the tile flies back, and a reason. Sentences with a conjugated verb + an infinitive have TWO right
   places: after the first, the sentence appears again ("Now the other way") for a gold star.
   Also works by clicking a tile, then a spot (and by keyboard: Tab, Enter). Sounds are made in the browser (Web Audio), no files.
   Markup: <div class="donde-game" data-donde='{"id","title","audioBase","items":[{cue, en, pron, why, w:[words], c, i, a, b}]}'></div>
     w = words without the final period; c = index of the conjugated verb; i = index of the infinitive (-1 if none);
     a = clip for the "before" sentence; b = clip for the "glued" sentence.
   Practice only; reports to All Your Work with a 'mw-game' event at the end.
   Also here: the movie (.donde-movie, David 2026-12-01: "an animated or visual 'movie' of how that happens"): the noun turns
   into the pronoun, which glides to each place it can go, step by step with captions and the course voice. */
(function () {
  'use strict';
  var CSS = [
    '.dg{font-family:"Segoe UI",system-ui,sans-serif;color:#1a2340;border:2px solid #C7922C;border-radius:8px;background:#fbf7ea;margin:18px 0;overflow:hidden;user-select:none}',
    '.dg-head{display:flex;align-items:center;gap:14px;padding:10px 16px;background:linear-gradient(#fbf5e4,#f1e5c4);border-bottom:2px solid #C7922C}',
    '.dg-title{font-family:"IM Fell English SC",Georgia,serif;font-size:27px;color:#9b1b1b;line-height:1.05}',
    '.dg-title small{display:block;font-family:"IM Fell English",Georgia,serif;font-style:italic;font-size:15px;color:#5b4a33}',
    '.dg-score{margin-left:auto;text-align:right;font-size:14px;font-weight:700;color:#9b1b1b;letter-spacing:.04em}',
    '.dg-stars{font-size:20px;letter-spacing:2px;color:#C7922C;min-height:24px}',
    '.dg-mute{border:1px solid #C7922C;background:#fff8e6;border-radius:6px;cursor:pointer;font-size:16px;padding:2px 8px;margin-left:10px}',
    '.dg-body{padding:18px 22px 20px;min-height:330px;position:relative}',
    '.dg-cue{display:flex;align-items:baseline;gap:14px;flex-wrap:wrap;margin-bottom:4px}',
    '.dg-cue .es{font-family:"IM Fell English",Georgia,serif;font-size:34px;color:#2b1d10}',
    '.dg-cue .en{font-size:17px;color:#5b4a33;font-style:italic}',
    '.dg-tray{display:flex;gap:12px;align-items:center;margin:12px 0 16px;flex-wrap:wrap}',
    '.dg-tray .lbl{font-size:14px;font-weight:700;color:#5b4a33;text-transform:uppercase;letter-spacing:.05em;margin-right:4px}',
    '.dg-tok{font:700 26px "Segoe UI",system-ui,sans-serif;min-width:70px;padding:8px 16px;border-radius:24px;border:2px solid #9b1b1b;background:#fff;color:#9b1b1b;cursor:grab;touch-action:none;box-shadow:0 4px 0 #d9b9b0;transition:transform .12s,box-shadow .12s}',
    '.dg-tok:hover{transform:translateY(-3px);box-shadow:0 7px 0 #d9b9b0}',
    '.dg-tok:active{cursor:grabbing}',
    '.dg-tok.sel{background:#9b1b1b;color:#fff;box-shadow:0 0 0 4px #ffd24a}',
    '.dg-tok.lift{opacity:.35}',
    '.dg-ghost{position:fixed;z-index:9999;pointer-events:none;font:700 26px "Segoe UI",sans-serif;padding:8px 16px;border-radius:24px;background:#9b1b1b;color:#fff;border:2px solid #7a1414;box-shadow:0 10px 24px rgba(0,0,0,.35);transform:translate(-50%,-50%) rotate(-4deg) scale(1.08);transition:transform .12s}',
    '.dg-ghost.snap{transform:translate(-50%,-50%) rotate(0) scale(1);box-shadow:0 0 0 5px #ffd24a,0 8px 18px rgba(0,0,0,.3)}',
    '.dg-ghost.fly{transition:left .35s cubic-bezier(.3,1.4,.6,1),top .35s cubic-bezier(.3,1.4,.6,1),opacity .35s,transform .35s}',
    '.dg-lines{display:flex;flex-direction:column;gap:10px}',
    '.dg-lab{font-size:14px;font-weight:700;color:#5b4a33;text-transform:uppercase;letter-spacing:.05em;margin:4px 2px -4px}',
    '.dg-line{display:flex;align-items:center;flex-wrap:wrap;background:#fff;border:2px solid #e3d3a6;border-radius:10px;padding:14px 12px;min-height:78px;transition:border-color .3s,background .3s}',
    '.dg-line.done{border-color:#2e6b33;background:#f1f8ee}',
    '.dg-w{font-family:"IM Fell English",Georgia,serif;font-size:34px;color:#1a2340;padding:0 2px;display:inline-flex;align-items:center;white-space:nowrap}',
    '.dg-w.verb{border-bottom:3px solid #C7922C}',
    '.dg-w.inf{border-bottom:3px dashed #2f68c2}',
    '.dg-slot{border:0;background:none;padding:0;display:inline-flex;align-items:center;justify-content:center;border-radius:10px;cursor:pointer;transition:background .15s,width .15s}',
    '.dg-slot.gap{width:40px;height:52px;margin:0 4px}',
    '.dg-slot.gap::before{content:"";width:4px;height:36px;border-radius:2px;background:#d8c9a3;transition:all .15s}',
    '.dg-slot.glue{width:30px;height:52px;margin:0 10px 0 -1px}',
    '.dg-slot.glue::before{content:"+";font:700 20px "Segoe UI",sans-serif;color:#b9a77c}',
    '.dg-slot.hot{background:#fff1b8}.dg-slot.gap.hot{width:64px}.dg-slot.glue.hot{width:56px}',
    '.dg-slot.hot::before{background:#C7922C;width:6px}',
    '.dg-slot.glue.hot::before{color:#C7922C}',
    '.dg-slot.bad{background:#f6d4d4 !important}',
    '.dg-slot.off{visibility:hidden;width:10px}',
    '.dg-line.done .dg-slot{display:none}',
    '.dg-line.done .dg-w{margin:0 .13em}.dg-line.done .dg-w.dot{margin-left:-.13em}.dg-line.done .dg-chip{margin:0 .13em}.dg-line.done .dg-chip.glued{margin:0 0 0 1px}',
    '.dg-chip{font:700 26px "Segoe UI",sans-serif;color:#fff;background:#2e6b33;border-radius:20px;padding:4px 12px;margin:0 6px;animation:dgpop .45s}',
    '.dg-chip.glued{margin:0 0 0 1px;border-radius:4px 20px 20px 4px;padding:4px 10px 4px 6px}',
    '@keyframes dgpop{0%{transform:scale(.3)}60%{transform:scale(1.3)}100%{transform:scale(1)}}',
    '.dg-line .dg-say{margin-left:auto}',
    '.dg-key{display:flex;gap:18px;flex-wrap:wrap;font-size:14px;color:#5b4a33;margin:10px 2px 0}',
    '.dg-key span::before{content:"";display:inline-block;width:22px;height:0;vertical-align:middle;margin-right:6px}',
    '.dg-key .k1::before{border-bottom:3px solid #C7922C}.dg-key .k2::before{border-bottom:3px dashed #2f68c2}',
    '.dg-msg{margin-top:14px;font-size:17px;line-height:1.5;border-radius:8px;padding:10px 14px;background:#eef2fb;border:2px solid #1f3f78;min-height:26px}',
    '.dg-msg.ok{background:#e7f3e3;border-color:#2e6b33;color:#1d4a22}.dg-msg.no{background:#fbeaea;border-color:#9b1b1b;color:#6d1212}.dg-msg.gold{background:#fff6d6;border-color:#C7922C;color:#5b3d00}',
    '.dg-say{border:0;background:#0E1C42;color:#fff;border-radius:50%;width:38px;height:38px;cursor:pointer;font-size:16px;flex:0 0 auto}',
    '.dg-btn{font:600 16px "Segoe UI",system-ui,sans-serif;border:2px solid #C7922C;background:#fff8e6;color:#2b1d10;border-radius:6px;cursor:pointer;padding:8px 16px;margin-top:14px}',
    '.dg-btn.primary{background:#9b1b1b;border-color:#7a1414;color:#fff}',
    '.dg-help{font-size:15px;color:#6b5a3e;margin-top:10px}',
    '.dg-spark{position:fixed;z-index:9998;pointer-events:none;font-size:20px;color:#C7922C;animation:dgspark .8s ease-out forwards}',
    '@keyframes dgspark{0%{opacity:1;transform:translate(-50%,-50%) scale(.6)}100%{opacity:0;transform:translate(calc(-50% + var(--dx)),calc(-50% + var(--dy))) scale(1.2)}}',
    '.dg-end h4{margin:0 0 8px;font-family:"IM Fell English SC",Georgia,serif;font-weight:400;font-size:34px;color:#9b1b1b}',
    '.dg-end p{font-size:17px;line-height:1.55;margin:0 0 8px}'
  ].join('\n');
  function addCSS() { if (document.getElementById('dg-css2')) return; var s = document.createElement('style'); s.id = 'dg-css2'; s.textContent = CSS; document.head.appendChild(s); }
  function h(tag, cls, html, p) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; if (p) p.appendChild(e); return e; }
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function low(s) { return s.charAt(0).toLowerCase() + s.slice(1); }

  /* ---- sounds, made in the browser */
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
  function happy(big) {   // a bright rising arpeggio (bigger for a gold star)
    [523.25, 659.25, 783.99, 1046.5].forEach(function (f, i) { tone(f, i * .075, .32, 'triangle', .22); });
    tone(2093, .3, .5, 'sine', .07);
    if (big) [1046.5, 1318.5, 1568, 2093].forEach(function (f, i) { tone(f, .45 + i * .07, .35, 'triangle', .14); });
  }
  function sad() {        // "womp womp"
    tone(311, 0, .32, 'sawtooth', .09, 294); tone(233, .3, .6, 'sawtooth', .09, 196);
    tone(155, 0, .9, 'sine', .12, 123);
  }

  function Game(root, cfg) {
    this.root = root; this.cfg = cfg; this.items = cfg.items || []; this.base = cfg.audioBase || '../../audio/';
    this.n = 0; this.stars = 0; this.clean = 0; this.build(); this.round();
  }
  Game.prototype.play = function (clip) { if (!clip) return; try { if (this.au) this.au.pause(); this.au = new Audio(this.base + clip); this.au.play(); } catch (e) {} };
  Game.prototype.build = function () {
    var box = h('div', 'dg', null, this.root); this.box = box;
    var head = h('div', 'dg-head', null, box);
    h('div', 'dg-title', (this.cfg.title || '¿Dónde va el pronombre?') + '<small>Where does the pronoun go?</small>', head);
    this.scoreEl = h('div', 'dg-score', '', head);
    var m = h('button', 'dg-mute', muted ? '&#128263;' : '&#128264;', head); m.type = 'button'; m.title = 'Sound effects on/off';
    m.onclick = function () { muted = !muted; m.innerHTML = muted ? '&#128263;' : '&#128264;'; try { localStorage.setItem('dg-muted', muted ? '1' : '0'); } catch (e) {} };
    this.body = h('div', 'dg-body', null, box);
  };
  Game.prototype.score = function () {
    this.scoreEl.innerHTML = 'Sentence ' + Math.min(this.n + 1, this.items.length) + ' of ' + this.items.length + '<div class="dg-stars">' + new Array(this.stars + 1).join('★') + '</div>';
  };
  function sentence(it, spot) {
    var w = it.w.map(low), out = [];
    for (var j = 0; j <= w.length; j++) {
      if (spot.k === 'gap' && spot.at === j) out.push(it.pron);
      if (j < w.length) out.push(spot.k === 'glue' && spot.at === j ? w[j] + it.pron : w[j]);
    }
    return cap(out.join(' ')) + '.';
  }
  function right(it) { var r = [{ k: 'gap', at: it.c }]; if (it.i >= 0) r.push({ k: 'glue', at: it.i }); return r; }
  function key(s) { return s.k + s.at; }

  Game.prototype.round = function () {
    var self = this, it = this.items[this.n];
    this.score(); this.body.innerHTML = ''; this.sel = null;
    if (!it) return this.end();
    this.it = it; this.found = {}; this.misses = 0; this.helpShown = false; this.over = false; this.hadMiss = false;
    var cue = h('div', 'dg-cue', null, this.body);
    h('span', 'es', it.cue, cue); h('span', 'en', '(' + it.en + ')', cue);
    var tray = h('div', 'dg-tray', null, this.body);
    h('span', 'lbl', 'Drag a pronoun:', tray);
    this.toks = ['lo', 'la', 'los', 'las'].map(function (p) {
      var b = h('button', 'dg-tok', p, tray); b.type = 'button'; b.dataset.p = p; b.setAttribute('aria-label', 'pronoun ' + p);
      b.addEventListener('pointerdown', function (e) { self.grab(e, b); });
      b.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); self.pick(b); } });
      return b;
    });
    this.linesEl = h('div', 'dg-lines', null, this.body);
    this.addLine(null);
    var k = h('div', 'dg-key', null, this.body);
    h('span', 'k1', 'conjugated verb', k); if (it.i >= 0) h('span', 'k2', 'infinitive', k);
    h('span', null, '<b style="color:#b9a77c">+</b> = glue it onto the end of the word', k);
    this.msg = h('div', 'dg-msg', 'Which pronoun stands for <i>' + it.cue.replace(/[¿?]/g, '') + '</i>? <b>Drag it</b> into the sentence and drop it where it belongs.', this.body);
    this.nav = h('div', null, null, this.body);
  };
  // one sentence line with drop spots; 'skip' = a spot already used in an earlier line
  Game.prototype.addLine = function (skip, label) {
    var self = this, it = this.it, w = it.w;
    if (label) h('div', 'dg-lab', label, this.linesEl);
    var el = h('div', 'dg-line', null, this.linesEl), line = { el: el, slots: [], done: false };
    function slot(k, at, aria) {
      var s = h('button', 'dg-slot ' + k, null, el); s.type = 'button'; s.setAttribute('aria-label', aria);
      var sp = { k: k, at: at, el: s, line: line };
      if (skip && skip.k === k && skip.at === at) s.classList.add('off'); else line.slots.push(sp);
      s.onclick = function () { if (self.sel) self.tryDrop(self.sel.dataset.p, sp, null); else self.say('First choose a pronoun: drag it here, or click it and then click this spot.', ''); };
      return sp;
    }
    for (var j = 0; j < w.length; j++) {
      slot('gap', j, j === 0 ? 'before ' + w[0] : 'between ' + w[j - 1] + ' and ' + w[j]);
      h('span', 'dg-w' + (j === it.c ? ' verb' : '') + (j === it.i ? ' inf' : ''), j === 0 ? w[j] : low(w[j]), el).dataset.j = j;
      if (j === it.c || j === it.i) slot('glue', j, 'glued to the end of ' + w[j]);
    }
    slot('gap', w.length, 'at the end');
    h('span', 'dg-w dot', '.', el);
    this.line = line; return line;
  };
  Game.prototype.pick = function (b) {   // click / keyboard mode
    if (this.over) return;
    this.sel = this.sel === b ? null : b;
    this.toks.forEach(function (t) { t.classList.toggle('sel', t === this.sel); }, this);
    if (this.sel) this.say('Now click the spot where <b>' + b.dataset.p + '</b> goes.', '');
  };
  // drag: the tile follows the pointer and snaps to the nearest spot
  Game.prototype.grab = function (e, b) {
    var self = this; if (this.over || e.button > 0) return;
    e.preventDefault(); ctx();
    var sx = e.clientX, sy = e.clientY, ghost = null, hot = null, moved = false;
    try { b.setPointerCapture(e.pointerId); } catch (er) {}
    function nearest(x, y) {
      var best = null, bd = 70;
      self.line.slots.forEach(function (s) {
        var r = s.el.getBoundingClientRect(), d = Math.hypot(x - (r.left + r.width / 2), y - (r.top + r.height / 2));
        if (d < bd) { bd = d; best = s; }
      });
      return best;
    }
    function move(ev) {
      if (!moved && Math.abs(ev.clientX - sx) + Math.abs(ev.clientY - sy) < 5) return;
      if (!moved) { moved = true; ghost = h('div', 'dg-ghost', b.dataset.p, document.body); b.classList.add('lift'); self.toks.forEach(function (t) { t.classList.remove('sel'); }); self.sel = null; }
      var s = nearest(ev.clientX, ev.clientY);
      if (hot && hot !== s) hot.el.classList.remove('hot');
      hot = s;
      if (s) { s.el.classList.add('hot'); var r = s.el.getBoundingClientRect(); ghost.style.left = (s.k === 'glue' ? r.left + ghost.offsetWidth / 2 - 2 : r.left + r.width / 2) + 'px'; ghost.style.top = (r.top + r.height / 2) + 'px'; ghost.classList.add('snap'); }
      else { ghost.style.left = ev.clientX + 'px'; ghost.style.top = ev.clientY + 'px'; ghost.classList.remove('snap'); }
    }
    function up() {
      b.removeEventListener('pointermove', move); b.removeEventListener('pointerup', up); b.removeEventListener('pointercancel', up);
      b.classList.remove('lift');
      if (!moved) { self.pick(b); return; }
      if (hot) { hot.el.classList.remove('hot'); self.tryDrop(b.dataset.p, hot, ghost, b); }
      else self.flyBack(ghost, b);
    }
    b.addEventListener('pointermove', move); b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up);
  };
  Game.prototype.flyBack = function (ghost, b) {
    if (!ghost) return;
    var r = b.getBoundingClientRect(); ghost.classList.remove('snap'); ghost.classList.add('fly');
    ghost.style.left = (r.left + r.width / 2) + 'px'; ghost.style.top = (r.top + r.height / 2) + 'px'; ghost.style.opacity = '.2';
    setTimeout(function () { ghost.remove(); }, 380);
  };
  Game.prototype.say = function (html, cls) { this.msg.className = 'dg-msg' + (cls ? ' ' + cls : ''); this.msg.innerHTML = html; };
  Game.prototype.why = function (s) {
    var it = this.it, w = it.w, conj = low(w[it.c]), inf = it.i >= 0 ? low(w[it.i]) : null, p = it.pron, P = '<b>' + p + '</b>';
    if (s.k === 'glue' && s.at === it.c) return inf
      ? 'Only the <b>infinitive</b> (<i>' + inf + '</i>, ending in -r) can take the pronoun on its end. <i>' + conj + '</i> is conjugated.'
      : 'There is no infinitive in this sentence, so nothing can be glued on. With one verb, ' + P + ' goes right <b>before</b> the verb.';
    if (s.k === 'gap' && s.at < it.c) {
      if (/^no$/i.test(w[s.at])) return '<i>No</i> always comes first: <i>No</i> + ' + P + ' + verb.';
      return 'Closer! The pronoun goes <b>right before the conjugated verb</b> (<i>' + conj + '</i>), not before the person doing it.';
    }
    if (s.k === 'gap' && inf && s.at > it.c && s.at <= it.i) return 'Not between the two verbs. ' + cap(p) + ' goes <b>before</b> <i>' + conj + '</i>, or is <b>glued to the end</b> of <i>' + inf + '</i>.';
    return 'In Spanish, ' + P + ' doesn’t come after the verb as a separate word. ' + (inf ? 'Put it before <i>' + conj + '</i>, or glue it onto <i>' + inf + '</i>.' : 'Put it right before <i>' + conj + '</i>.');
  };
  Game.prototype.tryDrop = function (p, s, ghost, b) {
    var self = this, it = this.it;
    b = b || this.sel;
    var spotOK = right(it).some(function (r) { return key(r) === key(s); }), pronOK = p === it.pron;
    if (!pronOK || !spotOK) {
      sad(); this.misses++; this.hadMiss = true;
      s.el.classList.add('bad'); setTimeout(function () { s.el.classList.remove('bad'); }, 700);
      if (ghost && b) this.flyBack(ghost, b);
      var m = !pronOK ? (spotOK ? 'Right place, wrong pronoun! ' : 'Not <b>' + p + '</b>. ') + it.why + ', so <i>it/them</i> = <b>' + it.pron + '</b>.' : this.why(s);
      this.say('&#10007; ' + m, 'no');
      if (this.misses >= 3 && !this.helpShown) { this.helpShown = true; h('div', 'dg-help', '&#128161; Hint: drag <b>' + it.pron + '</b> to just before the verb with the gold line (<i>' + low(it.w[it.c]) + '</i>).' + (it.i >= 0 ? ' Or drop it on the <b>+</b> at the end of the blue-dashed infinitive.' : ''), this.nav); }
      return;
    }
    // right: the tile sticks in the sentence
    this.found[key(s)] = true; this.sel = null; this.toks.forEach(function (t) { t.classList.remove('sel'); });
    var line = this.line; line.done = true; line.el.classList.add('done');
    var chip;
    if (s.k === 'glue') { var word = line.el.querySelector('.dg-w[data-j="' + s.at + '"]'); chip = h('span', 'dg-chip glued', it.pron, null); word.appendChild(chip); }
    else { chip = h('span', 'dg-chip', s.at === 0 ? cap(it.pron) : it.pron, null); line.el.insertBefore(chip, s.el); if (s.at === 0) { var w0 = line.el.querySelector('.dg-w[data-j="0"]'); if (w0) w0.textContent = low(w0.textContent); } }
    if (ghost) ghost.remove();
    this.sparkle(chip);
    var clip = s.k === 'gap' ? it.a : it.b, sb = h('button', 'dg-say', '&#128266;', line.el); sb.type = 'button'; sb.setAttribute('aria-label', 'Escuchar ' + sentence(it, s)); sb.onclick = function () { self.play(clip); };
    var nRight = right(it).length, nFound = Object.keys(this.found).length, star = nRight === 2 && nFound === 2;
    happy(star); setTimeout(function () { self.play(clip); }, 650);
    if (nFound < nRight) {
      this.say('&#10003; ¡Correcto! This sentence has a conjugated verb <b>and</b> an infinitive, so ' + it.pron + ' has <b>one more place</b>. Drag it into the sentence below for a gold star!', 'gold');
      this.misses = 0; this.helpShown = false; this.nav.innerHTML = '';
      this.addLine(s, 'Now the other way:');
      return;
    }
    this.over = true;
    if (star) { this.stars++; this.score(); }
    if (!this.hadMiss) this.clean++;
    this.say(star
      ? '&#9733; ¡Excelente! Both are right and mean the same thing: before the conjugated verb, or glued to the end of the infinitive.'
      : '&#10003; ¡Muy bien! Only one verb here, so ' + it.pron + ' has only one place: right before it.', star ? 'gold' : 'ok');
    this.nav.innerHTML = '';
    var nb = h('button', 'dg-btn primary', this.n + 1 < this.items.length ? 'Next sentence &rarr;' : 'Finish &rarr;', this.nav); nb.type = 'button';
    nb.onclick = function () { self.n++; self.hadMiss = false; self.round(); };
  };
  Game.prototype.sparkle = function (el) {
    var r = el.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    for (var k = 0; k < 10; k++) {
      var a = k * Math.PI / 5, s = h('div', 'dg-spark', k % 2 ? '&#10022;' : '&#9733;', document.body);
      s.style.left = cx + 'px'; s.style.top = cy + 'px'; s.style.setProperty('--dx', Math.cos(a) * 60 + 'px'); s.style.setProperty('--dy', Math.sin(a) * 45 + 'px');
      (function (z) { setTimeout(function () { z.remove(); }, 850); })(s);
    }
  };
  Game.prototype.end = function () {
    var self = this, n = this.items.length, two = this.items.filter(function (x) { return x.i >= 0; }).length;
    this.scoreEl.innerHTML = 'Done!<div class="dg-stars">' + new Array(this.stars + 1).join('★') + '</div>';
    var e = h('div', 'dg-end', null, this.body);
    h('h4', null, '¡Muy bien!', e);
    h('p', null, 'You placed the pronoun in all ' + n + ' sentences and found both places in ' + this.stars + ' of ' + two + ' sentences with an infinitive. ' + this.clean + ' of ' + n + ' sentences had no mistakes at all.', e);
    h('p', null, '<b>Remember:</b> one verb &rarr; the pronoun goes before it (<i><b>Las</b> compro</i>). Conjugated verb + infinitive &rarr; before the conjugated verb (<i><b>Lo</b> quiero probar</i>) or glued to the infinitive (<i>Quiero probar<b>lo</b></i>).', e);
    var b = h('button', 'dg-btn', 'Play again', e); b.type = 'button';
    b.onclick = function () { self.n = 0; self.stars = 0; self.clean = 0; self.round(); };
    happy(true);
    try { window.dispatchEvent(new CustomEvent('mw-game', { detail: { name: this.cfg.title || '¿Dónde va el pronombre?', done: true, summary: 'Placed the pronoun in ' + n + ' sentences; found both places in ' + this.stars + ' of ' + two + '; ' + this.clean + ' with no mistakes' } })); } catch (er) {}
  };

  /* ================================================================== the movie: watch the pronoun move
     <div class="donde-movie" data-movie='{"audioBase","scenes":[{title, steps:[{rows:[[token,...],...], cap, say, ms}]}]}'></div>
     token = [id, text, classes]  classes: verb, inf, pron, target, float, glued, wrong, eq, dim.
     Words keep their id from step to step, so the same word glides to its new place; a token with "from:<id>" grows out
     of a word that disappears (el postre turns into lo). */
  var MCSS = [
    '.dm{border:3px solid #C7922C;border-radius:12px;background:#fffaf0;margin:16px 0;overflow:hidden;font-family:"Segoe UI",system-ui,sans-serif;user-select:none}',
    '.dm-head{display:flex;align-items:center;gap:10px;flex-wrap:wrap;padding:10px 16px;background:linear-gradient(#fbf5e4,#f1e5c4);border-bottom:2px solid #C7922C}',
    '.dm-title{font-family:"IM Fell English SC",Georgia,serif;font-size:26px;color:#9b1b1b;margin-right:auto}',
    '.dm-tab{font:600 15px "Segoe UI",sans-serif;border:2px solid #C7922C;background:#fff;color:#5b3d00;border-radius:18px;padding:5px 14px;cursor:pointer}',
    '.dm-tab.on{background:#C7922C;color:#fff}',
    '.dm-stage{position:relative;min-height:220px;padding:34px 20px 18px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px}',
    '.dm-row{display:flex;align-items:flex-end;justify-content:center;flex-wrap:nowrap;min-height:70px}',
    '.dm-tk{position:relative;display:inline-block;font-family:"IM Fell English",Georgia,serif;font-size:46px;line-height:1.2;color:#1a2340;margin:0 .14em;padding:0 2px;white-space:nowrap;transition:color .4s,background .4s,top .5s;top:0}',
    '.dm-tk.verb{border-bottom:4px solid #C7922C}',
    '.dm-tk.inf{border-bottom:4px dashed #2f68c2}',
    '.dm-tk.target{background:#fff1b8;border-radius:8px;box-shadow:0 0 0 3px #ffd24a}',
    '.dm-tk.pron{font:700 38px "Segoe UI",sans-serif;color:#fff;background:#9b1b1b;border-radius:24px;padding:2px 16px;align-self:center}',
    '.dm-tk.pron.done{background:#2e6b33}',
    '.dm-tk.float{top:-62px}',
    '.dm-tk.glued{margin-left:-.12em;border-radius:6px 24px 24px 6px;padding-left:8px}',
    '.dm-tk.wrong{background:#c0392b;animation:dmshake .5s 2}',
    '.dm-tk.x::after{content:"\\2717";position:absolute;right:-30px;top:-26px;font:700 34px "Segoe UI",sans-serif;color:#c0392b}',
    '.dm-tk.eq{font:700 40px "Segoe UI",sans-serif;color:#C7922C}',
    '.dm-tk.dim{opacity:.35}',
    // verb endings (6.02 movie): stem + ending chip; blue = present, red = preterite
    '.dm-tk.big{font-size:56px}',
    '.dm-tk.sm{font-size:38px}',
    '.dm-tk.tight{margin-left:-.14em;padding-left:0}',
    '.dm-tk.stemhl{background:#fff1b8;border-radius:8px;box-shadow:0 0 0 3px #ffd24a}',
    '.dm-tk.end{font:700 32px "Segoe UI",sans-serif;color:#fff;background:#2f68c2;border-radius:4px 20px 20px 4px;padding:2px 12px 3px 6px;margin-left:-.1em;align-self:center}',
    '.dm-tk.end.big{font-size:44px}',
    '.dm-tk.end.pret{background:#9b1b1b}',
    '.dm-tk.subj{font:600 22px "Segoe UI",sans-serif;color:#5b4a33;min-width:250px;text-align:right;margin-right:.5em;align-self:center}',
    '.dm-tk.time{color:#2e6b33;font-weight:700}',
    '.dm-stage.many{gap:6px}.dm-stage.many .dm-row{min-height:54px;align-self:stretch;justify-content:flex-start;padding-left:calc(50% - 280px)}',
    '.dm-tk[data-id="d"],.dm-tk[data-id="d2"]{margin-left:-.08em}',
    '@keyframes dmshake{0%,100%{transform:translateX(0)}25%{transform:translateX(-8px)}75%{transform:translateX(8px)}}',
    '.dm-cap{min-height:60px;margin:0 18px 12px;padding:10px 16px;border-radius:10px;background:#0E1C42;color:#fff;font-size:20px;line-height:1.45;text-align:center;transition:opacity .3s}',
    '.dm-cap b{color:#ffd24a}.dm-cap i{color:#cfe0ff}',
    '.dm-bar{display:flex;align-items:center;gap:12px;padding:0 18px 14px}',
    '.dm-btn{font:700 17px "Segoe UI",sans-serif;border:2px solid #7a1414;background:#9b1b1b;color:#fff;border-radius:22px;padding:7px 18px;cursor:pointer}',
    '.dm-btn.alt{background:#fff;color:#9b1b1b}',
    '.dm-dots{display:flex;gap:6px;margin-left:auto}',
    '.dm-dot{width:12px;height:12px;border-radius:50%;background:#e3d3a6;border:0;padding:0;cursor:pointer}',
    '.dm-dot.on{background:#9b1b1b}',
    '.dm-ghost{position:absolute;pointer-events:none;margin:0;transition:opacity .45s,transform .45s}'
  ].join('\n');
  function Movie(root, cfg) {
    this.cfg = cfg; this.base = cfg.audioBase || '../../audio/'; this.sc = 0; this.st = 0; this.els = {}; this.timer = null; this.playing = false;
    if (!document.getElementById('dm-css')) { var s = document.createElement('style'); s.id = 'dm-css'; s.textContent = MCSS; document.head.appendChild(s); }
    var self = this, box = h('div', 'dm', null, root), head = h('div', 'dm-head', null, box);
    h('div', 'dm-title', '&#127916; ' + (cfg.title || 'Watch the pronoun move'), head);
    this.tabs = cfg.scenes.map(function (sc, i) { var b = h('button', 'dm-tab', sc.title, head); b.type = 'button'; b.onclick = function () { self.scene(i, true); }; return b; });
    this.stage = h('div', 'dm-stage', null, box);
    this.cap = h('div', 'dm-cap', '', box);
    var bar = h('div', 'dm-bar', null, box);
    this.playBtn = h('button', 'dm-btn', '&#9654; Play', bar); this.playBtn.type = 'button'; this.playBtn.onclick = function () { self.toggle(); };
    var back = h('button', 'dm-btn alt', '&#9198; Start over', bar); back.type = 'button'; back.onclick = function () { self.scene(self.sc, true); };
    var nx = h('button', 'dm-btn alt', 'Next step &#9197;', bar); nx.type = 'button'; nx.onclick = function () { self.stop(); self.go(self.st + 1); };
    this.dots = h('div', 'dm-dots', null, bar);
    this.scene(0, false);
  }
  Movie.prototype.play1 = function (clip) { if (!clip) return null; try { if (this.au) this.au.pause(); this.au = new Audio(this.base + clip); this.au.play(); return this.au; } catch (e) { return null; } };
  Movie.prototype.scene = function (i, autoplay) {
    var self = this; this.stop(); this.sc = i; this.stage.innerHTML = ''; this.els = {};
    this.tabs.forEach(function (t, k) { t.classList.toggle('on', k === i); });
    this.dots.innerHTML = '';
    this.cfg.scenes[i].steps.forEach(function (s, k) { var d = h('button', 'dm-dot', null, self.dots); d.type = 'button'; d.setAttribute('aria-label', 'step ' + (k + 1)); d.onclick = function () { self.stop(); self.go(k); }; });
    this.st = -1; this.go(0, true);
    if (autoplay) this.toggle();
  };
  Movie.prototype.toggle = function () { if (this.playing) this.stop(); else { this.playing = true; this.playBtn.innerHTML = '&#10074;&#10074; Pause'; if (this.st >= this.cfg.scenes[this.sc].steps.length - 1) this.go(0); else this.go(this.st); this.next(); } };
  Movie.prototype.stop = function () { this.playing = false; clearTimeout(this.timer); this.playBtn.innerHTML = '&#9654; Play'; };
  Movie.prototype.next = function () {
    var self = this, steps = this.cfg.scenes[this.sc].steps;
    if (!this.playing) return;
    var cur = steps[this.st], wait = (cur && cur.ms) || 2600;
    function after() {
      if (!self.playing) return;
      if (self.st + 1 >= steps.length) { self.stop(); return; }
      self.go(self.st + 1); self.next();
    }
    this.timer = setTimeout(function () {   // the step's voice starts 650 ms in; wait for it to finish
      var a = cur && cur.say && self.au && !self.au.paused && !self.au.ended ? self.au : null;
      if (!a) { self.timer = setTimeout(after, Math.max(300, wait - 750)); return; }
      var done = false, fin = function () { if (done) return; done = true; self.timer = setTimeout(after, 1000); };
      a.addEventListener('ended', fin); a.addEventListener('error', fin); self.timer = setTimeout(fin, 25000);
    }, 750);
  };
  Movie.prototype.go = function (k, quiet) {
    var steps = this.cfg.scenes[this.sc].steps; if (k < 0 || k >= steps.length) return;
    var step = steps[k], self = this, stage = this.stage, srect = stage.getBoundingClientRect();
    [].forEach.call(this.dots.children, function (d, i) { d.classList.toggle('on', i === k); });
    // FIRST: where every word is now
    var old = {}; Object.keys(this.els).forEach(function (id) { var r = self.els[id].getBoundingClientRect(); old[id] = r; });
    // LAST: lay out the new rows, reusing elements by id
    var keep = {}, rows = [];
    step.rows.forEach(function (row) {
      var rd = h('div', 'dm-row', null, null); rows.push(rd);
      row.forEach(function (t) {
        var id = t[0], el = self.els[id];
        if (!el) { el = h('span', 'dm-tk', '', null); el.dataset.id = id; self.els[id] = el; el._new = true; el._from = t[3] || null; }
        el.className = 'dm-tk ' + (t[2] || ''); el.innerHTML = t[1]; keep[id] = 1; rd.appendChild(el);
      });
    });
    // words that leave fade out where they were
    Object.keys(this.els).forEach(function (id) {
      if (keep[id]) return;
      var el = self.els[id], r = old[id]; delete self.els[id];
      if (!r) return;
      var g = el.cloneNode(true); g.classList.add('dm-ghost'); g.style.left = (r.left - srect.left) + 'px'; g.style.top = (r.top - srect.top) + 'px'; g.style.width = r.width + 'px';
      stage.appendChild(g); requestAnimationFrame(function () { g.style.opacity = '0'; g.style.transform = 'scale(.4)'; }); setTimeout(function () { g.remove(); }, 500);
    });
    [].slice.call(stage.querySelectorAll('.dm-row')).forEach(function (r) { r.remove(); });
    stage.classList.toggle('many', step.rows.length > 3);
    rows.forEach(function (r) { stage.appendChild(r); });
    // INVERT + PLAY: slide every word from where it was to where it is
    Object.keys(this.els).forEach(function (id) {
      var el = self.els[id], now = el.getBoundingClientRect(), from = old[id] || (el._from && old[el._from]);
      el.style.transition = 'none';
      if (from) { el.style.transform = 'translate(' + (from.left + from.width / 2 - now.left - now.width / 2) + 'px,' + (from.top + from.height / 2 - now.top - now.height / 2) + 'px)' + (old[id] ? '' : ' scale(.6)'); }
      else if (el._new) { el.style.transform = 'scale(.2)'; el.style.opacity = '0'; }
      el._new = false; el._from = null;
    });
    stage.offsetWidth;   // apply the starting positions, then glide
    Object.keys(this.els).forEach(function (id) {
      var el = self.els[id];
      el.style.transition = 'transform .8s cubic-bezier(.45,.05,.25,1.15), opacity .5s, color .4s, background .4s, top .5s';
      el.style.transform = ''; el.style.opacity = '';
    });
    this.cap.innerHTML = step.cap || '';
    this.st = k;
    if (!quiet || this.playing) { if (step.say) setTimeout(function () { self.play1(step.say); }, 650); } else if (this.au) this.au.pause();
  };

  function init() {
    addCSS();
    [].forEach.call(document.querySelectorAll('.donde-game'), function (el) {
      if (el._dg) return;
      var cfg = {}; try { cfg = JSON.parse(el.getAttribute('data-donde') || '{}'); } catch (e) {}
      el._dg = new Game(el, cfg);
    });
    [].forEach.call(document.querySelectorAll('.donde-movie'), function (el) {
      if (el._dm) return;
      var cfg = {}; try { cfg = JSON.parse(el.getAttribute('data-movie') || '{}'); } catch (e) {}
      if (cfg.scenes) el._dm = new Movie(el, cfg);
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
