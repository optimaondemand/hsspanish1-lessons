/* ¡Arma la frase! · present progressive builder (Sp1 S2 Módulo 8, lesson 8.02 Part III).
 * Each round shows an English sentence and a Spanish frame: subject + [estar] + [stem + ending] + rest.
 * Step 1: choose the right form of estar (estoy / estás / está / estamos / están).
 * Step 2: choose the ending: -ando (for -ar verbs) or -iendo (for -er / -ir verbs).
 * Two misses on a step show the answer with the reason.  When the sentence is built, a Colombian
 * voice (ElevenLabs, 2026-12-02) reads it.  Score = first-try steps (out of 20).  Ungraded practice.
 * Usage: <div class="progresivo" data-pg='{"audioBase":"../../audio/"}'></div>                         */
(function () {
  'use strict';
  var ESTAR = ['estoy', 'est&aacute;s', 'est&aacute;', 'estamos', 'est&aacute;n'];
  var WHO = ['yo (I)', 't&uacute; (you)', '&eacute;l / ella / one person (he, she)', 'nosotros (we)', 'ellos / ellas / two or more people (they)'];
  // s = subject, e = index into ESTAR, inf = infinitive, stem, ar = true for -ar, rest, en, clip
  var R = [
    { s: 'Yo', e: 0, inf: 'bailar', stem: 'bail', ar: true, rest: 'la cumbia.', en: 'I am dancing cumbia.', clip: '01', why: 'Yo = I' },
    { s: 'T&uacute;', e: 1, inf: 'cantar', stem: 'cant', ar: true, rest: 'una canci&oacute;n.', en: 'You are singing a song.', clip: '02', why: 'T&uacute; = you' },
    { s: 'El cantante', e: 2, inf: 'tocar', stem: 'toc', ar: true, rest: 'la guitarra.', en: 'The singer is playing the guitar.', clip: '03', why: 'El cantante is one person (he)' },
    { s: 'Nosotros', e: 3, inf: 'comer', stem: 'com', ar: false, rest: 'en la fiesta.', en: 'We are eating at the party.', clip: '04', why: 'Nosotros = we' },
    { s: 'Ellos', e: 4, inf: 'escuchar', stem: 'escuch', ar: true, rest: 'el concierto.', en: 'They are listening to the concert.', clip: '05', why: 'Ellos = they' },
    { s: 'Ella', e: 2, inf: 'escribir', stem: 'escrib', ar: false, rest: 'una canci&oacute;n.', en: 'She is writing a song.', clip: '06', why: 'Ella = she' },
    { s: 'Mis amigos', e: 4, inf: 'celebrar', stem: 'celebr', ar: true, rest: 'el festival.', en: 'My friends are celebrating the festival.', clip: '07', why: 'Mis amigos = they (more than one person)' },
    { s: 'Yo', e: 0, inf: 'compartir', stem: 'compart', ar: false, rest: 'la comida.', en: 'I am sharing the food.', clip: '08', why: 'Yo = I' },
    { s: 'T&uacute;', e: 1, inf: 'correr', stem: 'corr', ar: false, rest: 'en la plaza.', en: 'You are running in the plaza.', clip: '09', why: 'T&uacute; = you' },
    { s: 'Mi amiga y yo', e: 3, inf: 'tocar', stem: 'toc', ar: true, rest: 'el tambor.', en: 'My friend and I are playing the drum.', clip: '10', why: 'Mi amiga y yo = we' }
  ];

  var CSS = '.pg{border:3px solid #C7922C;border-radius:12px;background:#fffdf7;font-family:Lato,"Helvetica Neue",Arial,sans-serif;margin:14px 0;overflow:hidden;color:#1a2340}' +
    '.pg-top{display:flex;align-items:center;gap:10px;padding:10px 14px;background:#0e1c42;color:#fff}' +
    '.pg-title{font-size:19px;font-weight:bold;margin-right:auto}.pg-score{font-size:16px;color:#f3dfae}' +
    '.pg-steps{display:flex;gap:6px;padding:8px 14px;background:#f3ead6;border-bottom:1px solid #e2d3b0;flex-wrap:wrap}' +
    '.pg-dot{width:26px;height:8px;border-radius:4px;background:#d9ccad}.pg-dot.done{background:#2f6b4f}.pg-dot.now{background:#C7922C}' +
    '.pg-body{padding:16px 18px 18px}' +
    '.pg-en{font-size:20px;font-weight:600;color:#1a2340;margin:0 0 4px}.pg-inf{font-size:16px;color:#5f554a;margin:0 0 14px}' +
    '.pg-inf b{color:#8e1b2c}' +
    '.pg-frase{display:flex;flex-wrap:wrap;align-items:center;gap:8px;font-size:26px;margin:0 0 16px;min-height:52px}' +
    '.pg-w{padding:6px 12px;border-radius:8px;background:#eef1f7;border:2px solid #cfd6e6}' +
    '.pg-slot{padding:6px 12px;border-radius:8px;border:2px dashed #9aa6b2;min-width:96px;text-align:center;color:#9aa6b2;background:#fff}' +
    '.pg-slot.now{border-color:#C7922C;background:#fff7e3;color:#C7922C;animation:pgp 1.2s infinite}@keyframes pgp{50%{box-shadow:0 0 0 4px rgba(199,146,44,.25)}}' +
    '.pg-slot.ok{border:2px solid #2f6b4f;background:#e6f3ec;color:#1d4a35;font-weight:bold}' +
    '.pg-stem{font-weight:bold;color:#1a2340}.pg-end{color:#2f6b4f}' +
    '.pg-ask{font-size:17px;font-weight:bold;color:#0e1c42;margin:0 0 8px}' +
    '.pg-opts{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 10px}' +
    '.pg-o{font-size:21px;padding:8px 18px;border-radius:10px;border:2px solid #1d4e8f;background:#fff;color:#1d4e8f;font-weight:bold;cursor:pointer;font-family:inherit}' +
    '.pg-o:hover{background:#eaf1fb}.pg-o.no{border-color:#b3261e;color:#b3261e;background:#fdecea;cursor:default}.pg-o.yes{border-color:#2f6b4f;background:#2f6b4f;color:#fff}' +
    '.pg-o[disabled]{cursor:default}.pg-o{touch-action:none;cursor:grab}.pg-o.lift{opacity:.3}' +
    '.pg-ghost{position:fixed;z-index:99999;pointer-events:none;transform:translate(-50%,-50%) scale(1.08);box-shadow:0 8px 20px rgba(0,0,0,.3);cursor:grabbing;background:#fff}' +
    '.pg-slot.hot{border-style:solid;border-color:#2f6b4f;background:#e6f3ec;color:#2f6b4f}' +
    '.pg-fb{font-size:17px;line-height:1.5;min-height:26px;margin:4px 0 0}.pg-fb.bad{color:#b3261e}.pg-fb.good{color:#1d4a35;font-weight:bold}' +
    '.pg-row{display:flex;gap:10px;flex-wrap:wrap;margin-top:12px}' +
    '.pg-btn{font-size:17px;padding:8px 18px;border-radius:8px;border:2px solid #1d4e8f;background:#fff;color:#1d4e8f;font-weight:bold;cursor:pointer;font-family:inherit}' +
    '.pg-btn.main{background:#1d4e8f;color:#fff}' +
    '.pg-end-card{text-align:center;padding:10px 0}.pg-big{font-size:30px;font-weight:bold;color:#8e1b2c;margin:4px 0}';

  function h(tag, cls, html, parent) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; if (parent) parent.appendChild(e); return e; }
  // click OR drag a tile onto its slot; either one calls pick()
  function tile(btn, slot, pick) {
    var dragged = false;
    btn.onclick = function () { if (!dragged && !btn.disabled) pick(); };
    btn.addEventListener('pointerdown', function (ev) {
      if (btn.disabled || ev.button > 0) return;
      var sx = ev.clientX, sy = ev.clientY, ghost = null;
      function over(x, y) { var r = slot.getBoundingClientRect(), p = 16; return x >= r.left - p && x <= r.right + p && y >= r.top - p && y <= r.bottom + p; }
      function mv(e) {
        if (!ghost) { if (Math.abs(e.clientX - sx) + Math.abs(e.clientY - sy) < 6) return; ghost = btn.cloneNode(true); ghost.className = 'pg-o pg-ghost'; document.body.appendChild(ghost); btn.classList.add('lift'); }
        ghost.style.left = e.clientX + 'px'; ghost.style.top = e.clientY + 'px';
        slot.classList.toggle('hot', over(e.clientX, e.clientY)); e.preventDefault();
      }
      function up(e) {
        document.removeEventListener('pointermove', mv); document.removeEventListener('pointerup', up); document.removeEventListener('pointercancel', up);
        if (!ghost) return;
        ghost.parentNode.removeChild(ghost); btn.classList.remove('lift'); slot.classList.remove('hot');
        dragged = true; setTimeout(function () { dragged = false; }, 0);
        if (e.type === 'pointerup' && over(e.clientX, e.clientY)) pick();
      }
      document.addEventListener('pointermove', mv, { passive: false }); document.addEventListener('pointerup', up); document.addEventListener('pointercancel', up);
    });
  }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

  function PG(root) {
    var cfg = {}; try { cfg = JSON.parse(root.getAttribute('data-pg') || '{}'); } catch (e) {}
    this.base = cfg.audioBase || '../../audio/';
    this.root = root; this.audio = null; this.start();
  }
  PG.prototype.play = function (clip) {
    try { if (this.audio) this.audio.pause(); this.audio = new Audio(this.base + 'grammar/s2m8-prog-' + clip + '.mp3'); this.audio.play()['catch'](function () {}); } catch (e) {}
  };
  PG.prototype.start = function () {
    this.order = shuffle(R); this.i = 0; this.pts = 0; this.render();
  };
  PG.prototype.render = function () {
    var self = this, root = this.root; root.innerHTML = '';
    var box = h('div', 'pg', null, root);
    var top = h('div', 'pg-top', null, box);
    h('div', 'pg-title', '&iexcl;Arma la frase! &middot; build it in two steps', top);
    this.scoreEl = h('div', 'pg-score', '', top);
    var steps = h('div', 'pg-steps', null, box); this.dots = [];
    for (var k = 0; k < this.order.length; k++) this.dots.push(h('span', 'pg-dot', null, steps));
    this.body = h('div', 'pg-body', null, box);
    this.round();
  };
  PG.prototype.updTop = function () {
    this.scoreEl.innerHTML = 'Sentence ' + Math.min(this.i + 1, this.order.length) + ' / ' + this.order.length + ' &middot; ' + this.pts + ' pts';
    for (var k = 0; k < this.dots.length; k++) this.dots[k].className = 'pg-dot' + (k < this.i ? ' done' : k === this.i ? ' now' : '');
  };
  PG.prototype.round = function () {
    var self = this, r = this.order[this.i], b = this.body; b.innerHTML = '';
    this.updTop();
    h('p', 'pg-en', '&ldquo;' + r.en + '&rdquo;', b);
    h('p', 'pg-inf', 'Verb: <b>' + r.inf + '</b> &middot; ' + (r.ar ? 'an <b>-ar</b> verb' : 'an <b>-' + r.inf.slice(-2) + '</b> verb'), b);
    var f = h('div', 'pg-frase', null, b);
    h('span', 'pg-w', r.s, f);
    var s1 = h('span', 'pg-slot now', 'estar?', f);
    var s2 = h('span', 'pg-slot', '<span class="pg-stem">' + r.stem + '</span>___', f);
    h('span', 'pg-w', r.rest, f);
    var ask = h('p', 'pg-ask', 'Step 1 &middot; Who is doing it? Drag the right form of <em>estar</em> into the gold box (or click it).', b);
    var opts = h('div', 'pg-opts', null, b);
    var fb = h('p', 'pg-fb', '', b);
    var row = h('div', 'pg-row', null, b);

    function stepTwo(firstTry1) {
      s1.className = 'pg-slot ok'; s1.innerHTML = ESTAR[r.e];
      s2.className = 'pg-slot now';
      ask.innerHTML = 'Step 2 &middot; Drag the right ending for <em>' + r.inf + '</em> into the gold box (or click it).';
      opts.innerHTML = '';
      var miss = 0;
      ['ando', 'iendo'].forEach(function (end) {
        var btn = h('button', 'pg-o', '-' + end, opts); btn.type = 'button';
        tile(btn, s2, function () {
          var right = (end === 'ando') === r.ar;
          if (right) {
            btn.className = 'pg-o yes';
            if (!miss) self.pts++;
            finish(miss === 0 && firstTry1);
          } else {
            miss++; btn.className = 'pg-o no'; btn.disabled = true;
            fb.className = 'pg-fb bad';
            fb.innerHTML = r.ar ? '<em>' + r.inf + '</em> ends in <b>-ar</b>, so it takes <b>-ando</b>.' : '<em>' + r.inf + '</em> ends in <b>-' + r.inf.slice(-2) + '</b>, so it takes <b>-iendo</b>.';
          }
        });
      });
    }
    function finish(perfect) {
      var end = r.ar ? 'ando' : 'iendo';
      s2.className = 'pg-slot ok'; s2.innerHTML = r.stem + '<span class="pg-end">' + end + '</span>';
      opts.innerHTML = ''; ask.innerHTML = '';
      fb.className = 'pg-fb good';
      fb.innerHTML = (perfect ? '&iexcl;Perfecto! ' : '&iexcl;Bien! ') + '&#128266; ' + r.s + ' ' + ESTAR[r.e] + ' ' + r.stem + end + ' ' + r.rest;
      self.updTop(); self.play(r.clip);
      var again = h('button', 'pg-btn', '&#128266; Listen again', row); again.type = 'button';
      again.onclick = function () { self.play(r.clip); };
      var next = h('button', 'pg-btn main', self.i + 1 < self.order.length ? 'Next &rarr;' : 'See my score', row); next.type = 'button';
      next.onclick = function () { self.i++; if (self.i < self.order.length) self.round(); else self.end(); };
      next.focus({ preventScroll: true });
    }
    var miss1 = 0;
    ESTAR.forEach(function (form, idx) {
      var btn = h('button', 'pg-o', form, opts); btn.type = 'button';
      tile(btn, s1, function () {
        if (idx === r.e) {
          btn.className = 'pg-o yes';
          if (!miss1) self.pts++;
          fb.className = 'pg-fb'; fb.innerHTML = '';
          self.updTop();
          setTimeout(function () { stepTwo(miss1 === 0); }, 350);
        } else {
          miss1++; btn.className = 'pg-o no'; btn.disabled = true;
          fb.className = 'pg-fb bad';
          var hint = r.why + ' &rarr; <b>' + ESTAR[r.e] + '</b>.';
          fb.innerHTML = miss1 >= 2 ? 'Here it is: ' + hint : 'Not quite. <em>' + form + '</em> goes with ' + WHO[idx] + '. Try again.';
          if (miss1 >= 2) {
            [].forEach.call(opts.children, function (o, j) { if (j === r.e) o.className = 'pg-o yes'; else o.disabled = true; });
            setTimeout(function () { stepTwo(false); }, 1400);
          }
        }
      });
    });
  };
  PG.prototype.end = function () {
    var self = this, b = this.body, n = this.order.length * 2; b.innerHTML = '';
    this.i = this.order.length; this.updTop();
    var c = h('div', 'pg-end-card', null, b);
    h('div', 'pg-big', this.pts + ' / ' + n, c);
    h('p', 'pg-fb good', this.pts >= n - 2 ? '&iexcl;Excelente! You build the present progressive like a native speaker.' : this.pts >= n - 6 ? '&iexcl;Muy bien! Play once more to make it automatic.' : 'Good start. Look back at the recipe table above, then play again.', c);
    var row = h('div', 'pg-row', null, c); row.style.justifyContent = 'center';
    var again = h('button', 'pg-btn main', 'Play again (new order)', row); again.type = 'button';
    again.onclick = function () { self.start(); };
  };

  function init() {
    if (!document.getElementById('pg-css')) { var st = document.createElement('style'); st.id = 'pg-css'; st.textContent = CSS; document.head.appendChild(st); }
    [].forEach.call(document.querySelectorAll('.progresivo'), function (el) { if (!el._pg) el._pg = new PG(el); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
