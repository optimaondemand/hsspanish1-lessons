/* lectura.js · read-along player (Sp1 S2, Módulo 8, 2026-12-02).
 * Shows a recorded passage as text; while the narrator reads, the word being spoken lights up.
 * Click any word to hear the passage from that word.  Play / Pause / Again.
 * Timings come from the speech service (ElevenLabs word times for the same recording).
 * Usage: <div class="lectura" data-lec='{"audio":"../../audio/passage/x.mp3",
 *          "words":[["En",0,0.16],["el",0.2,0.24],...], "bold":[i, j, ...]}'></div>
 * "target" (optional) = selector of a paragraph already on the page: its words light up in place (no click-to-jump,
 *   so games that use that paragraph keep working).  Its word count must match "words".
 * "bold" (optional) = indexes of words to show in bold (e.g. the grammar the lesson points at). */
(function () {
  'use strict';
  var CSS = '.lec{border:2px solid #d8c9a8;border-radius:10px;background:#fffdf7;margin:10px 0;overflow:hidden;font-family:Lato,"Helvetica Neue",Arial,sans-serif}' +
    '.lec-bar{display:flex;align-items:center;gap:8px;flex-wrap:wrap;padding:8px 12px;background:#f3ead6;border-bottom:1px solid #e2d3b0}' +
    '.lec-b{font:bold 16px Lato,Arial,sans-serif;padding:6px 16px;border-radius:999px;border:2px solid #1d4e8f;background:#1d4e8f;color:#fff;cursor:pointer}' +
    '.lec-b.alt{background:#fff;color:#1d4e8f}.lec-tip{font-size:14px;color:#5f554a;margin-left:auto}' +
    '.lec-txt{padding:12px 16px 14px;font-size:19px;line-height:1.9;color:#1a2340}' +
    '.lec-w{cursor:pointer;border-radius:4px;padding:1px 2px;transition:background .1s,color .1s}.lec-w:hover{background:#f3e2b3}' +
    '.lec-w.bold{font-weight:bold}.lec-w.now{background:#1d4e8f;color:#fff}.lec-w.lec-nc{cursor:inherit}.lec-w.lec-nc:hover{background:none}.lec-w.lec-nc.now{background:#1d4e8f;color:#fff}.lec.lec-only{display:inline-block;border:0;background:none;margin:0 0 8px}.lec.lec-only .lec-bar{border:1px solid #e2d3b0;border-radius:999px}';
  function h(t, c, html, p) { var e = document.createElement(t); if (c) e.className = c; if (html != null) e.innerHTML = html; if (p) p.appendChild(e); return e; }

  function Lec(root) {
    var cfg = {}; try { cfg = JSON.parse(root.getAttribute('data-lec') || '{}'); } catch (e) {}
    var W = cfg.words || [], bold = {}; (cfg.bold || []).forEach(function (i) { bold[i] = 1; });
    var box = h('div', 'lec', null, root), bar = h('div', 'lec-bar', null, box);
    var play = h('button', 'lec-b', '&#9654; Play', bar); play.type = 'button';
    var again = h('button', 'lec-b alt', '&#8634; From the start', bar); again.type = 'button';
    var tgt = cfg.target ? document.querySelector(cfg.target) : null, spans;
    if (tgt) {
      // light up the words of a paragraph already on the page (its own markup and games stay as they are)
      box.classList.add('lec-only');
      var nodes = [], tw = document.createTreeWalker(tgt, NodeFilter.SHOW_TEXT, null, false), n;
      while ((n = tw.nextNode())) nodes.push(n);
      spans = [];
      nodes.forEach(function (tn) {
        var parts = tn.nodeValue.split(/(\s+)/), frag = document.createDocumentFragment();
        parts.forEach(function (pt) { if (!pt) return; if (/^\s+$/.test(pt) || !/[0-9A-Za-z\u00C0-\u024F]/.test(pt)) frag.appendChild(document.createTextNode(pt)); else { var sp = h('span', 'lec-w lec-nc', pt); frag.appendChild(sp); spans.push(sp); } });
        tn.parentNode.replaceChild(frag, tn);
      });
      if (spans.length !== W.length && window.console) console.warn('lectura: word count differs', spans.length, W.length);
    } else {
      h('span', 'lec-tip', 'Click any word to start from there.', bar);
      var txt = h('div', 'lec-txt', null, box); txt.lang = 'es';
      spans = W.map(function (w, i) {
        var s = h('span', 'lec-w' + (bold[i] ? ' bold' : ''), w[0], txt);
        txt.appendChild(document.createTextNode(' '));
        s.onclick = function () { go(w[1]); };
        return s;
      });
    }
    var au = new Audio(cfg.audio), cur = -1, raf = 0;
    function mark() {
      var t = au.currentTime + 0.04, k = -1;
      for (var i = 0; i < W.length; i++) { if (t >= W[i][1] && t < (W[i + 1] ? W[i + 1][1] : W[i][2] + 0.3)) { k = i; break; } }
      if (au.paused || au.ended || k >= spans.length) k = -1;
      if (k !== cur) { if (cur >= 0) spans[cur].classList.remove('now'); if (k >= 0) spans[k].classList.add('now'); cur = k; }
      if (!au.paused && !au.ended) raf = requestAnimationFrame(mark);
    }
    function ui() { play.innerHTML = au.paused ? '&#9654; Play' : '&#10074;&#10074; Pause'; }
    function go(t) { try { au.currentTime = Math.max(0, t - 0.05); } catch (e) {} au.play()['catch'](function () {}); }
    au.addEventListener('play', function () { ui(); cancelAnimationFrame(raf); raf = requestAnimationFrame(mark); });
    au.addEventListener('pause', function () { ui(); mark(); });
    au.addEventListener('ended', function () { ui(); mark(); try { au.currentTime = 0; } catch (e) {} });
    play.onclick = function () { if (au.paused) au.play()['catch'](function () {}); else au.pause(); };
    again.onclick = function () { go(0); };
  }
  function init() {
    if (!document.getElementById('lec-css')) { var st = document.createElement('style'); st.id = 'lec-css'; st.textContent = CSS; document.head.appendChild(st); }
    [].forEach.call(document.querySelectorAll('.lectura'), function (el) { if (!el._lec) { el._lec = 1; new Lec(el); } });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
