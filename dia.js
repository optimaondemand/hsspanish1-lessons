/* dia.js v1: "Un día en Madrid", a day-and-night game for Spanish 1 S2, Lesson 6.05 (David 2026-12-01).
   A sky over a Madrid skyline: the sun rises and crosses, the sky turns to sunset, the moon and stars come out.
   Under it, a strip with two days (ayer, hoy), each split into mañana / tarde / noche, and a green AHORA pin.
   Each round: the sky settles on NOW; then the narrator (the course voice) starts a sentence ("Hoy por la mañana yo…")
   and the sky winds back to WHEN the action happened (for "ayer" it spins back through a whole day). If the action is
   earlier than now it is over: preterite (red chip). If it is happening now: present (blue chip). The student drags the
   ending onto the verb, as in calendario.js (6.04). Regular verbs only; time words students know (ahora, hoy, ayer,
   por la mañana / tarde / noche); no clock times. Sounds are made in the browser (Web Audio).
   Markup: <div class="dia-game" data-dia='{"title","audioBase","items":[{now:[d,p], act:[d,p], pre, stem, pres, pret, post, tense, en, same, clip, cue}]}'></div>
     d = 0 hoy / -1 ayer;  p = "m" mañana | "t" tarde | "n" noche;  cue = clip of the sentence start, clip = the whole sentence.
   Practice only; reports to All Your Work with a 'mw-game' event at the end. */
(function () {
  'use strict';
  var NS = 'http://www.w3.org/2000/svg';
  var CSS = [
    '.dz{font-family:"Segoe UI",system-ui,sans-serif;color:#1a2340;border:2px solid #C7922C;border-radius:8px;background:#fbf7ea;margin:18px 0;overflow:hidden;user-select:none}',
    '.dz-head{display:flex;align-items:center;gap:14px;padding:10px 16px;background:linear-gradient(#fbf5e4,#f1e5c4);border-bottom:2px solid #C7922C}',
    '.dz-title{font-family:"IM Fell English SC",Georgia,serif;font-size:27px;color:#9b1b1b;line-height:1.05}',
    '.dz-title small{display:block;font-family:"IM Fell English",Georgia,serif;font-style:italic;font-size:15px;color:#5b4a33}',
    '.dz-score{margin-left:auto;font-size:14px;font-weight:700;color:#9b1b1b}',
    '.dz-mute{border:1px solid #C7922C;background:#fff8e6;border-radius:6px;cursor:pointer;font-size:16px;padding:2px 8px}',
    '.dz-sky{position:relative;line-height:0}',
    '.dz-sky svg{display:block;width:100%;height:auto}',
    '.dz-in{transform-box:fill-box;transform-origin:50% 100%;animation:dzin .45s cubic-bezier(.3,1.6,.5,1) both}',
    '@keyframes dzin{from{transform:scale(0)}to{transform:scale(1)}}',
    '.dz-dance{transform-box:fill-box;transform-origin:50% 100%;animation:dzbob .42s ease-in-out infinite alternate}',
    '@keyframes dzbob{from{transform:translateY(0) rotate(-3deg)}to{transform:translateY(-5px) rotate(3deg)}}',
    '.dz-stamp{animation:dzstamp .3s ease-in-out infinite alternate}',
    '@keyframes dzstamp{from{transform:translateY(0)}to{transform:translateY(-3px) rotate(-2deg)}}',
    '.dz-skirt{transform-box:fill-box;transform-origin:50% 0;animation:dzswish .55s ease-in-out infinite alternate}',
    '@keyframes dzswish{from{transform:rotate(-10deg) scaleX(1.08)}to{transform:rotate(10deg) scaleX(.94)}}',
    '.dz-arm-l{transform-box:fill-box;transform-origin:100% 100%;animation:dzarm .6s ease-in-out infinite alternate}',
    '.dz-arm-r{transform-box:fill-box;transform-origin:0 100%;animation:dzarm .6s ease-in-out infinite alternate-reverse}',
    '@keyframes dzarm{from{transform:rotate(-14deg)}to{transform:rotate(14deg)}}',
    '.dz-ole{transform-box:fill-box;transform-origin:50% 50%;animation:dzole 1.2s ease-out both}',
    '@keyframes dzole{0%{transform:scale(0) rotate(-12deg);opacity:0}25%{transform:scale(1.3) rotate(4deg);opacity:1}45%{transform:scale(1)}100%{transform:scale(1) translateY(-10px);opacity:.9}}',
    '.dz-out{transition:opacity .5s;opacity:0}',
    '.dz-parade{animation:dzparade 10.5s linear forwards}',
    '@keyframes dzparade{from{transform:translateX(990px)}to{transform:translateX(-860px)}}',
    '.dz-petal{transform-box:fill-box;transform-origin:center;animation:dzpetal 5s linear infinite;opacity:0}',
    '@keyframes dzpetal{0%{transform:translate(0,0) rotate(0deg);opacity:0}8%{opacity:.95}100%{transform:translate(-60px,310px) rotate(540deg);opacity:.9}}',
    '.dz-clock{position:absolute;right:14px;top:12px;line-height:1;display:flex;align-items:baseline;gap:8px;background:#111317;border:3px solid #3a3f4a;border-radius:10px;padding:8px 14px;box-shadow:0 4px 12px rgba(0,0,0,.35)}',
    '.dz-clock .d{font:700 13px "Segoe UI";color:#f6dc8c;text-transform:uppercase;letter-spacing:.08em;align-self:center}',
    '.dz-clock .t{font:700 34px Consolas,"Courier New",monospace;color:#7dffb0;text-shadow:0 0 8px #2bff86,0 0 2px #fff;min-width:96px;text-align:right}',
    '.dz-clock .ap{font:700 16px Consolas,monospace;color:#7dffb0;text-shadow:0 0 6px #2bff86}',
    '.dz-tw{animation:dztw 2s ease-in-out infinite}',
    '@keyframes dztw{0%,100%{opacity:1}50%{opacity:.15}}',
    '.dz-sp{transform-box:fill-box;transform-origin:center;animation:dzsp 2.2s ease-in-out infinite}',
    '@keyframes dzsp{0%,100%{opacity:1;transform:scale(1.15) rotate(0deg)}50%{opacity:.35;transform:scale(.55) rotate(20deg)}}',
    '.dz-shoot{animation:dzshoot 8s ease-in infinite}',
    '@keyframes dzshoot{0%{transform:translate(1000px,6px);opacity:0}3%{opacity:1}28%{transform:translate(520px,186px);opacity:1}34%{transform:translate(470px,205px);opacity:0}100%{transform:translate(470px,205px);opacity:0}}',
    '.dz-shoot2{animation:dzshoot2 11s ease-in 4s infinite;opacity:0}',
    '@keyframes dzshoot2{0%{transform:translate(700px,-10px) scale(.75);opacity:0}3%{opacity:1}22%{transform:translate(330px,130px) scale(.75);opacity:1}27%{transform:translate(290px,145px) scale(.75);opacity:0}100%{transform:translate(290px,145px) scale(.75);opacity:0}}',
    '.dz-badge{position:absolute;left:14px;top:12px;line-height:1.2;font:700 16px "Segoe UI";color:#fff;background:rgba(14,28,66,.75);padding:6px 12px;border-radius:18px;transition:opacity .3s}',
    '.dz-badge.flash{background:rgba(155,27,27,.85)}',
    '.dz-strip{display:grid;grid-template-columns:repeat(6,1fr);gap:14px 4px;padding:10px 14px 4px;background:#14204a}',
    '.dz-day{grid-column:span 3;text-align:center;font:700 13px "Segoe UI";color:#f6dc8c;letter-spacing:.08em;text-transform:uppercase}',
    '.dz-seg{position:relative;text-align:center;padding:8px 2px 6px;border-radius:8px;background:rgba(255,255,255,.08);color:#e6ecff;font-size:14px;line-height:1.25;transition:background .3s}',
    '.dz-seg i{display:block;font-style:normal;font-size:20px}',
    '.dz-seg.act{background:#f6dc8c;color:#2a1f16}',
    '.dz-seg.now{box-shadow:0 0 0 3px #3fae6f inset}',
    '.dz-pin{position:absolute;left:50%;top:-12px;transform:translateX(-50%);background:#2f6b4f;color:#fff;font:700 11px "Segoe UI";padding:1px 8px;border-radius:10px;white-space:nowrap}',
    '.dz-legend{padding:4px 14px 10px;background:#14204a;color:#c9d3f0;font-size:13px}',
    '.dz-play{padding:16px 20px 20px}',
    '.dz-sent{font-family:"IM Fell English",Georgia,serif;font-size:32px;line-height:1.5;color:#1a2340;margin:2px 0 4px}',
    '.dz-sent .time{background:#fff1b8;border-bottom:3px solid #C7922C;padding:0 4px;border-radius:4px}',
    '.dz-sent{padding-bottom:24px}.dz-sent .stem{white-space:nowrap;position:relative}',
    '.dz-hint{position:absolute;left:0;top:100%;margin-top:4px;white-space:nowrap;font:700 13px "Segoe UI",sans-serif;color:#5b3d00;background:#fff1b8;border:1px solid #e0c56e;border-radius:10px;padding:1px 9px;line-height:1.5}',
    '.dz-slot{display:inline-block;min-width:64px;height:40px;vertical-align:middle;border:3px dashed #b9a77c;border-radius:4px 20px 20px 4px;margin-left:1px;transition:background .15s,border-color .15s}',
    '.dz-slot.hot{background:#fff1b8;border-color:#C7922C}.dz-slot.bad{background:#f6d4d4;border-color:#c0392b}',
    '.dz-end{display:inline-flex;flex-direction:column;align-items:center;justify-content:center;font:700 26px "Segoe UI",sans-serif;color:#fff;border-radius:4px 22px 22px 4px;padding:2px 14px 3px 8px;vertical-align:middle;margin-left:1px;line-height:1.05}',
    '.dz-end small{font:700 11px "Segoe UI";opacity:.9}',
    '.dz-end.pres{background:#2f68c2}.dz-end.pret{background:#9b1b1b}',
    '.dz-chips{display:flex;gap:16px;margin:12px 0 6px;flex-wrap:wrap}',
    '.dz-chip{border:0;cursor:grab;touch-action:none;box-shadow:0 4px 0 rgba(0,0,0,.18);transition:transform .12s}',
    '.dz-chip:hover{transform:translateY(-3px)}.dz-chip.lift{opacity:.35}',
    '.dz-chip.shake{animation:dzshake .45s}',
    '@keyframes dzshake{0%,100%{transform:translateX(0)}25%{transform:translateX(-7px)}75%{transform:translateX(7px)}}',
    '.dz-ghost{position:fixed;z-index:9999;pointer-events:none;transform:translate(-50%,-50%) rotate(-4deg) scale(1.08);box-shadow:0 10px 24px rgba(0,0,0,.35)}',
    '.dz-ghost.fly{transition:left .35s,top .35s,opacity .35s}',
    '.dz-stuck{animation:dzpop .45s}@keyframes dzpop{0%{transform:scale(.3)}60%{transform:scale(1.25)}100%{transform:scale(1)}}',
    '.dz-en{font-size:16px;color:#4a5570;font-style:italic;min-height:22px}',
    '.dz-msg{margin-top:10px;font-size:17px;line-height:1.5;border-radius:8px;padding:10px 14px;background:#eef2fb;border:2px solid #1f3f78}',
    '.dz-msg.ok{background:#e7f3e3;border-color:#2e6b33;color:#1d4a22}.dz-msg.no{background:#fbeaea;border-color:#9b1b1b;color:#6d1212}',
    '.dz-say{border:0;background:#0E1C42;color:#fff;border-radius:50%;width:36px;height:36px;cursor:pointer;font-size:15px;vertical-align:middle;margin-left:8px}',
    '.dz-btn{font:600 16px "Segoe UI",system-ui,sans-serif;border:2px solid #7a1414;background:#9b1b1b;color:#fff;border-radius:6px;cursor:pointer;padding:8px 16px;margin-top:12px}',
    '.dz-btn.alt{background:#fff8e6;color:#2b1d10;border-color:#C7922C}',
    '.dz-endscr h4{margin:0 0 8px;font-family:"IM Fell English SC",Georgia,serif;font-weight:400;font-size:34px;color:#9b1b1b}',
    '.dz-endscr p{font-size:17px;line-height:1.55;margin:0 0 8px}'
  ].join('\n');
  function addCSS() { if (document.getElementById('dz-css')) return; var s = document.createElement('style'); s.id = 'dz-css'; s.textContent = CSS; document.head.appendChild(s); }
  function h(tag, cls, html, p) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; if (p) p.appendChild(e); return e; }
  function sv(tag, a, p) { var e = document.createElementNS(NS, tag); for (var k in a) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e; }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function rnd(i, k) { var v = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v); }   // scattered, but the same every time
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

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

  /* the sky: p = time in days (0 = midnight starting today; -1 + … = ayer). mañana = 8:00 AM, tarde = 4:00 PM, noche = 9:00 PM */
  var PART = { m: 8 / 24, t: 16 / 24, n: 21 / 24 };
  var PNAME = { m: 'por la mañana', t: 'por la tarde', n: 'por la noche' };
  var KEYS = [ // [fraction of the day, sky top, sky bottom, star opacity, night (0..1) for the city]
    [0, '#050920', '#18204d', 1, 1], [.2, '#0f173f', '#2f3670', .8, .95], [.25, '#ef8d5b', '#fbd39a', .1, .5], [.3, '#5fb0ee', '#ffe3b0', 0, .1],
    [.4, '#3f9ef0', '#cdeafc', 0, 0], [.55, '#3a99ee', '#c6e6fb', 0, 0], [.68, '#5aa6ea', '#f8e4b8', 0, .05], [.75, '#e06a3a', '#f9c372', 0, .3],
    [.79, '#45357a', '#d4685a', .35, .6], [.84, '#0f173f', '#2f3670', .9, .95], [1, '#050920', '#18204d', 1, 1]];
  function mix(a, b, k) { var x = parseInt(a.slice(1), 16), y = parseInt(b.slice(1), 16); var r = Math.round((x >> 16) + (((y >> 16) - (x >> 16)) * k)), g = Math.round(((x >> 8) & 255) + ((((y >> 8) & 255) - ((x >> 8) & 255)) * k)), bl = Math.round((x & 255) + (((y & 255) - (x & 255)) * k)); return 'rgb(' + r + ',' + g + ',' + bl + ')'; }
  function skyAt(f) {
    for (var i = 0; i < KEYS.length - 1; i++) if (f >= KEYS[i][0] && f <= KEYS[i + 1][0]) {
      var A = KEYS[i], B = KEYS[i + 1], k = (f - A[0]) / (B[0] - A[0]);
      return [mix(A[1], B[1], k), mix(A[2], B[2], k), A[3] + (B[3] - A[3]) * k, A[4] + (B[4] - A[4]) * k];
    }
    return [KEYS[0][1], KEYS[0][2], 1, 1];
  }
  function clockText(f) {
    var mins = Math.round(f * 24 * 60 / 5) * 5 % 1440, hh = Math.floor(mins / 60), mm = mins % 60, ap = hh < 12 ? 'AM' : 'PM', h12 = hh % 12 || 12;
    return [h12 + ':' + (mm < 10 ? '0' : '') + mm, ap];
  }

  // Madrid skyline, drawn for this course: the Guadarrama mountains, the Cuatro Torres and the leaning Kío towers far
  // behind; the Almudena cathedral dome, the Palacio Real with the flag, the Metrópolis building with its gold statue,
  // Gran Vía façades, the Puerta de Alcalá, the Retiro trees, terracotta roofs.
  function skyline(svg) {
    var g = sv('g', {}, svg), lights = [];
    function R(x, y, w, hh, fill, extra) { var r = sv('rect', { x: x, y: y, width: w, height: hh, fill: fill }, g); if (extra) for (var k in extra) r.setAttribute(k, extra[k]); return r; }
    function P(d, fill, extra) { var p = sv('path', { d: d, fill: fill }, g); if (extra) for (var k in extra) p.setAttribute(k, extra[k]); return p; }
    function wins(x0, y0, cols, rows, dx, dy, w, hh, day) { for (var i = 0; i < cols; i++) for (var j = 0; j < rows; j++) { R(x0 + i * dx, y0 + j * dy, w, hh, day || '#7d93ad'); lights.push([x0 + i * dx, y0 + j * dy, w, hh]); } }
    // mountains
    P('M0,236 L60,214 L120,226 L190,196 L260,222 L330,204 L410,228 L480,208 L560,230 L640,212 L720,228 L800,206 L880,224 L960,210 L960,300 L0,300Z', '#8f97c9', { opacity: .55 });
    P('M190,196 L206,204 L198,206Z M330,204 L344,211 L334,212Z M800,206 L814,213 L804,214Z', '#ffffff', { opacity: .7 });
    // Cuatro Torres
    [[826, 128, 18, '#7aa7d6'], [850, 118, 20, '#5f8fc4'], [876, 126, 18, '#8bb5de'], [900, 112, 19, '#6c9ad0']].forEach(function (t) {
      R(t[0], t[1], t[2], 300 - t[1], t[3]); R(t[0] + t[2] - 5, t[1], 5, 300 - t[1], '#ffffff', { opacity: .25 });
      for (var y = t[1] + 8; y < 280; y += 9) lights.push([t[0] + 3, y, t[2] - 6, 3]);
    });
    P('M852,118 Q860,104 868,118Z', '#5f8fc4');
    // Kío towers (Puerta de Europa), leaning toward each other
    P('M736,300 L756,300 L778,186 L758,186Z', '#a9b7c8'); P('M814,300 L834,300 L812,186 L792,186Z', '#a9b7c8');
    P('M740,280 L756,280 M744,260 L760,260 M748,240 L764,240 M752,220 L768,220 M756,200 L772,200 M818,280 L834,280 M814,260 L830,260 M810,240 L826,240 M806,220 L822,220 M802,200 L818,200', 'none', { stroke: '#e03b2f', 'stroke-width': 2 });
    // Almudena cathedral: body, dome with lantern, two towers
    R(150, 214, 120, 86, '#ece6da'); R(184, 186, 52, 30, '#e2dbcd');
    P('M180,188 Q210,140 240,188Z', '#4f7896'); P('M196,188 Q210,150 224,188', 'none', { stroke: '#a9c3d6', 'stroke-width': 2 });
    R(206, 154, 8, 12, '#d9b24a'); R(209, 143, 2, 11, '#d9b24a'); R(205, 146, 10, 2, '#d9b24a');
    [156, 248].forEach(function (x) { R(x, 196, 16, 30, '#e2dbcd'); P('M' + x + ',198 Q' + (x + 8) + ',180 ' + (x + 16) + ',198Z', '#4f7896'); });
    // Palacio Real: long cream façade, granite base, balustrade, columns, the flag
    R(0, 236, 250, 64, '#f2e2bd'); R(0, 282, 250, 18, '#cbb894'); R(0, 230, 250, 7, '#e3cf9f');
    for (var x = 6; x < 250; x += 14) R(x, 224, 6, 7, '#e3cf9f');
    wins(10, 244, 17, 2, 14, 18, 7, 11, '#6f8aa5');
    for (var c = 100; c <= 150; c += 10) R(c, 238, 3, 44, '#ffffff', { opacity: .8 });
    R(124, 196, 2, 30, '#6b5a45'); R(126, 197, 22, 5, '#c60b1e'); R(126, 202, 22, 6, '#ffc400'); R(126, 208, 22, 5, '#c60b1e');
    // Gran Vía façades
    [[262, 226, 44, '#e9b35f'], [306, 214, 38, '#cf6b3f'], [344, 232, 40, '#f3dfb6'], [384, 220, 42, '#d98a4e'], [540, 222, 40, '#f0c27a'], [580, 236, 36, '#c9633a']].forEach(function (b) {
      R(b[0], b[1], b[2], 300 - b[1], b[3]); P('M' + (b[0] - 2) + ',' + b[1] + ' L' + (b[0] + b[2] / 2) + ',' + (b[1] - 10) + ' L' + (b[0] + b[2] + 2) + ',' + b[1] + 'Z', '#b5532f');
      wins(b[0] + 6, b[1] + 8, Math.floor((b[2] - 6) / 11), Math.floor((290 - b[1] - 8) / 15), 11, 15, 6, 9, '#7d93ad');
      for (var yy = b[1] + 18; yy < 290; yy += 15) R(b[0] + 3, yy, b[2] - 6, 2, '#5b4a3a', { opacity: .55 });
    });
    // Metrópolis: white rounded tower, dark slate dome with gold ribs, gold winged Victory on top
    R(428, 210, 110, 90, '#f6f1e8'); R(458, 196, 50, 104, '#fbf8f1');
    for (var cc = 462; cc < 506; cc += 9) R(cc, 200, 3, 60, '#d8cfbf');
    P('M454,198 Q483,146 512,198Z', '#2e3442'); P('M468,198 Q483,156 498,198 M483,154 L483,198', 'none', { stroke: '#e0b23a', 'stroke-width': 2 });
    R(478, 160, 10, 14, '#e0b23a'); P('M483,148 L470,160 L483,156 L496,160Z', '#f2c94c'); sv('circle', { cx: 483, cy: 146, r: 4, fill: '#f2c94c' }, g);
    wins(434, 222, 2, 5, 12, 14, 6, 9, '#7d93ad'); wins(514, 222, 2, 5, 12, 14, 6, 9, '#7d93ad');
    // Puerta de Alcalá: granite gate, three arches and two square doors, attic with sculpture
    R(626, 240, 110, 60, '#e6d9bc'); R(622, 236, 118, 6, '#d4c49f'); R(650, 222, 62, 16, '#e6d9bc'); P('M664,222 L681,206 L698,222Z', '#d4c49f');
    [646, 672, 698].forEach(function (x) { P('M' + x + ',300 L' + x + ',266 Q' + (x + 9) + ',252 ' + (x + 18) + ',266 L' + (x + 18) + ',300Z', '#5c4b3a'); });
    R(630, 270, 10, 30, '#5c4b3a'); R(722, 270, 10, 30, '#5c4b3a');
    for (var pc = 640; pc <= 720; pc += 13) R(pc, 244, 3, 20, '#cdbd98');
    // Retiro trees and the street
    [[600, 286, 22, '#3f8a3e'], [748, 284, 24, '#4f9a45'], [778, 288, 18, '#3f8a3e'], [592, 292, 14, '#5aa850'], [940, 288, 20, '#4f9a45'], [252, 290, 14, '#4f9a45']].forEach(function (t) { sv('ellipse', { cx: t[0], cy: t[1], rx: t[2], ry: t[2] * .75, fill: t[3] }, g); });
    R(0, 294, 960, 6, '#b7a88c');
    // night: the city darkens (a brightness filter on the whole group), windows light up
    var lit = sv('g', { fill: '#ffd98a', opacity: 0 }, svg);
    lights.forEach(function (q, i) { if ((i * 7) % 10 < 7) sv('rect', { x: q[0], y: q[1], width: q[2], height: q[3] }, lit); });
    return { city: g, lit: lit };
  }


  // flamenco dancers (drawn here): a woman in a red polka-dot ruffled dress with a flower in her hair, and a man in a
  // flat Córdoba hat, short jacket and red sash. Origin = their feet.
  function bailaora(parent, dress) {
    var g = sv('g', { 'class': 'dz-dance' }, parent);
    var sk = sv('g', { 'class': 'dz-skirt' }, g);
    sv('path', { d: 'M-6,-30 L6,-30 L18,-6 Q22,0 14,0 Q8,4 0,0 Q-8,4 -14,0 Q-22,0 -18,-6Z', fill: dress }, sk);
    sv('path', { d: 'M-15,-12 Q-8,-7 0,-12 Q8,-7 15,-12 M-18,-5 Q-9,1 0,-4 Q9,1 18,-5', fill: 'none', stroke: '#7a0a17', 'stroke-width': 1.4 }, sk);
    [[-8, -20], [3, -24], [9, -14], [-3, -10], [-12, -4], [6, -4], [0, -17]].forEach(function (d) { sv('circle', { cx: d[0], cy: d[1], r: 1.4, fill: '#ffffff' }, sk); });
    sv('path', { d: 'M-6,-30 L6,-30 L5,-43 L-5,-43Z', fill: dress }, g);
    sv('path', { d: 'M-5,-41 Q-11,-50 -15,-60', fill: 'none', stroke: '#e8b48a', 'stroke-width': 2.6, 'stroke-linecap': 'round', 'class': 'dz-arm-l' }, g);
    sv('path', { d: 'M5,-41 Q12,-48 13,-59', fill: 'none', stroke: '#e8b48a', 'stroke-width': 2.6, 'stroke-linecap': 'round', 'class': 'dz-arm-r' }, g);
    sv('circle', { cx: 0, cy: -48, r: 5, fill: '#e8b48a' }, g);
    sv('path', { d: 'M-5,-48 Q-5,-55 0,-54 Q5,-55 5,-48 Q3,-52 0,-52 Q-3,-52 -5,-48Z', fill: '#1b1210' }, g);
    sv('circle', { cx: 4, cy: -53, r: 3, fill: '#1b1210' }, g);
    sv('circle', { cx: -3, cy: -54, r: 2.4, fill: '#ff2d55' }, g);
    return g;
  }
  function bailaor(parent) {
    var g = sv('g', { 'class': 'dz-dance dz-stamp' }, parent);
    sv('rect', { x: -5, y: -24, width: 4, height: 24, fill: '#1a1a1a' }, g); sv('rect', { x: 1, y: -24, width: 4, height: 24, fill: '#1a1a1a' }, g);
    sv('rect', { x: -6, y: -27, width: 12, height: 4, fill: '#c4102a' }, g);
    sv('path', { d: 'M-6,-27 L6,-27 L5,-42 L-5,-42Z', fill: '#ffffff' }, g);
    sv('path', { d: 'M-6,-33 L-5,-42 L-1,-42 L-2,-33Z M6,-33 L5,-42 L1,-42 L2,-33Z', fill: '#1a1a1a' }, g);
    sv('path', { d: 'M-5,-40 Q-8,-52 -3,-62', fill: 'none', stroke: '#1a1a1a', 'stroke-width': 2.8, 'stroke-linecap': 'round', 'class': 'dz-arm-l' }, g);
    sv('path', { d: 'M5,-40 Q8,-52 3,-62', fill: 'none', stroke: '#1a1a1a', 'stroke-width': 2.8, 'stroke-linecap': 'round', 'class': 'dz-arm-r' }, g);
    sv('circle', { cx: 0, cy: -47, r: 5, fill: '#d9a07a' }, g);
    sv('ellipse', { cx: 0, cy: -52, rx: 9, ry: 1.8, fill: '#1a1a1a' }, g); sv('rect', { x: -5, y: -59, width: 10, height: 7, fill: '#1a1a1a' }, g);
    return g;
  }
  function castanets() { [0, .12, .18, .3, .42, .48, .6, .72, .78, .9, 1.02, 1.08, 1.3, 1.36, 1.42].forEach(function (t) { tone(2600, t, .035, 'square', .05); tone(1900, t + .01, .03, 'square', .04); }); }


  // Spanish guitar, made in the browser: each note is a plucked string (Karplus-Strong). The jingle walks down the
  // Andalusian cadence (A minor, G, F, E) with strums, a quick rasgueado on E, a Phrygian run, and a final E chord.
  var PLUCK = {}, GUITAR_VOL = .45;   // overall guitar + palmas volume (David 2026-12-01: "a bit loud")
  function pluck(f, t, vol) {
    var a = ctx(); if (!a || muted) return;
    var sr = a.sampleRate, key = Math.round(f * 10), buf = PLUCK[key];
    if (!buf) {
      var n = Math.floor(sr * 1.8), N = Math.max(2, Math.round(sr / f)), ring = new Float32Array(N), idx = 0;
      buf = a.createBuffer(1, n, sr); var d = buf.getChannelData(0);
      for (var i = 0; i < N; i++) ring[i] = Math.random() * 2 - 1;
      for (var j = 0; j < n; j++) { var v = ring[idx], nx = ring[(idx + 1) % N]; ring[idx] = .4985 * (v + nx); d[j] = v; idx = (idx + 1) % N; }
      PLUCK[key] = buf;
    }
    var src = a.createBufferSource(), g = a.createGain(), lp = a.createBiquadFilter();
    src.buffer = buf; lp.type = 'lowpass'; lp.frequency.value = 3200; g.gain.value = (vol || .22) * GUITAR_VOL;
    src.connect(lp); lp.connect(g); g.connect(a.destination); src.start(a.currentTime + t);
  }
  var CH = { Am: [110, 164.81, 220, 261.63, 329.63], G: [98, 123.47, 146.83, 196, 246.94, 392], F: [87.31, 130.81, 174.61, 220, 261.63, 349.23], E: [82.41, 123.47, 164.81, 207.65, 246.94, 329.63] };
  function strum(ch, t, up, vol) { var ns = CH[ch].slice(); if (up) ns.reverse(); ns.forEach(function (f, i) { pluck(f, t + i * .016, (vol || .2) * (up ? .8 : 1)); }); }
  function palmas(t) {   // hand claps: short bursts of noise
    var a = ctx(); if (!a || muted) return;
    var n = Math.floor(a.sampleRate * .06), b = a.createBuffer(1, n, a.sampleRate), d = b.getChannelData(0);
    for (var i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3);
    var src = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
    src.buffer = b; f.type = 'bandpass'; f.frequency.value = 1500; g.gain.value = .5 * GUITAR_VOL;
    src.connect(f); f.connect(g); g.connect(a.destination); src.start(a.currentTime + t);
  }
  function guitar(level) {
    var k = level === 2 ? .78 : level === 0 ? 1.25 : 1, v = level === 2 ? 1.25 : level === 0 ? .8 : 1;   // tempo and loudness
    function S(ch, t, up, vol) { strum(ch, t * k, up, (vol || .2) * v); }
    S('Am', 0); S('Am', .45, true); S('G', .9); S('G', 1.2, true); S('F', 1.5); S('F', 1.8, true);
    S('E', 2.1, false, .26); S('E', 2.2, true); S('E', 2.3); S('E', 2.4, true); S('E', 2.55, false, .26);
    var run = [659.26, 698.46, 659.26, 587.33, 523.25, 493.88, 440, 415.3];
    run.forEach(function (f, i) { pluck(f, (3.05 + i * .15) * k, .3 * v); });
    if (level === 0) { S('E', 4.35, false, .26); pluck(82.41, 4.35 * k, .3); return; }
    if (level === 1) { S('E', 4.35, false, .3); pluck(82.41, 4.35 * k, .35); S('E', 4.75, true, .22); return; }
    // fiesta: a second rasgueado burst, the run back UP, the cadence again, and a ringing high E with tremolo
    [4.3, 4.38, 4.46, 4.54, 4.62, 4.7].forEach(function (t, i) { S('E', t, i % 2 === 1, .26); });
    run.slice().reverse().forEach(function (f, i) { pluck(f, (4.9 + i * .11) * k, .32 * v); });
    S('Am', 5.9, false, .28); S('G', 6.2, false, .28); S('F', 6.5, false, .28); S('E', 6.8, false, .32);
    [6.8, 6.86, 6.92, 6.98, 7.04].forEach(function (t, i) { S('E', t, i % 2 === 1, .3); });
    for (var q = 0; q < 10; q++) pluck(1318.5, (7.2 + q * .06) * k, .16 * v);
    S('E', 7.9, false, .36); pluck(82.41, 7.9 * k, .45);
    for (var c = 0; c < 16; c++) palmas((.45 + c * .45) * k);
  }

  function Game(root, cfg) { this.root = root; this.cfg = cfg; this.base = cfg.audioBase || '../../audio/'; this.p = .88; this.build(); this.start(); }
  Game.prototype.play = function (clip) { if (!clip) return null; try { if (this.au) this.au.pause(); this.au = new Audio(this.base + clip); this.au.play(); return this.au; } catch (e) { return null; } };
  Game.prototype.build = function () {
    var self = this, box = h('div', 'dz', null, this.root);
    var head = h('div', 'dz-head', null, box);
    h('div', 'dz-title', (this.cfg.title || 'Un día en Madrid') + '<small>¿Ya pasó, o pasa ahora? · Is it over, or happening now?</small>', head);
    this.scoreEl = h('div', 'dz-score', '', head);
    var m = h('button', 'dz-mute', muted ? '&#128263;' : '&#128264;', head); m.type = 'button'; m.title = 'Sound effects on/off';
    m.onclick = function () { muted = !muted; m.innerHTML = muted ? '&#128263;' : '&#128264;'; try { localStorage.setItem('dg-muted', muted ? '1' : '0'); } catch (e) {} };
    var skyBox = h('div', 'dz-sky', null, box);
    var svg = sv('svg', { viewBox: '0 0 960 300', role: 'img', 'aria-label': 'The sky over Madrid, from morning to night' }, skyBox);
    var defs = sv('defs', {}, svg), lg = sv('linearGradient', { id: 'dzsky', x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
    this.s0 = sv('stop', { offset: 0, 'stop-color': '#5aa6e0' }, lg); this.s1 = sv('stop', { offset: 1, 'stop-color': '#cde7f8' }, lg);
    var rg = sv('radialGradient', { id: 'dzsun' }, defs);
    sv('stop', { offset: 0, 'stop-color': '#ffffff' }, rg); sv('stop', { offset: .18, 'stop-color': '#fff7c2' }, rg);
    sv('stop', { offset: .4, 'stop-color': '#ffe066', 'stop-opacity': .85 }, rg); sv('stop', { offset: 1, 'stop-color': '#ffb020', 'stop-opacity': 0 }, rg);
    var hg = sv('radialGradient', { id: 'dzhalo' }, defs); sv('stop', { offset: 0, 'stop-color': '#fffbe0', 'stop-opacity': .55 }, hg); sv('stop', { offset: 1, 'stop-color': '#fffbe0', 'stop-opacity': 0 }, hg);
    sv('rect', { width: 960, height: 300, fill: 'url(#dzsky)' }, svg);
    // stars: twinkling dots, bigger four-point sparkles with a soft halo, and now and then a shooting star
    this.stars = sv('g', {}, svg);
    for (var i = 0; i < 90; i++) {
      var st = sv('circle', { cx: (rnd(i, 1) * 960).toFixed(1), cy: (rnd(i, 2) * 215).toFixed(1), r: i % 5 ? 1.3 : 2.2, fill: '#ffffff', 'class': 'dz-tw' }, this.stars);
      st.style.animationDelay = ((i * .37) % 3).toFixed(2) + 's'; st.style.animationDuration = (1.6 + (i % 5) * .45).toFixed(2) + 's';
    }
    for (var j = 0; j < 14; j++) {
      var x = 20 + rnd(j + 300, 3) * 920, y = 14 + rnd(j + 300, 4) * 160, spk = sv('g', { transform: 'translate(' + x + ',' + y + ')' }, this.stars);
      sv('circle', { r: 9, fill: 'url(#dzhalo)' }, spk);
      var sh = sv('path', { d: 'M0,-8 L1.6,-1.6 L8,0 L1.6,1.6 L0,8 L-1.6,1.6 L-8,0 L-1.6,-1.6Z', fill: '#ffffff', 'class': 'dz-sp' }, spk);
      sh.style.animationDelay = ((j * .53) % 2.6).toFixed(2) + 's';
    }
    // shooting stars: a brilliant twinkling head with a long glowing tail that trails BEHIND it (up and to the right)
    var tg = sv('linearGradient', { id: 'dztail', gradientUnits: 'userSpaceOnUse', x1: 0, y1: 0, x2: 190, y2: -72 }, defs);
    sv('stop', { offset: 0, 'stop-color': '#ffffff', 'stop-opacity': 1 }, tg); sv('stop', { offset: .15, 'stop-color': '#fff6d0', 'stop-opacity': .95 }, tg);
    sv('stop', { offset: .45, 'stop-color': '#bcd8ff', 'stop-opacity': .55 }, tg); sv('stop', { offset: 1, 'stop-color': '#8ab4ff', 'stop-opacity': 0 }, tg);
    [['dz-shoot', 0], ['dz-shoot2', 0]].forEach(function (k) {
      var sh = sv('g', { 'class': k[0] }, self.stars);
      sv('path', { d: 'M3,-10 L200,-76 L-3,10 Z', fill: 'url(#dztail)', opacity: .35 }, sh);   // a soft wide glow
      sv('path', { d: 'M1,-4 L190,-72 L-1,4 Z', fill: 'url(#dztail)' }, sh);            // the tail, widest at the head
      sv('path', { d: 'M0,-1.5 L120,-46 L0,1.5 Z', fill: '#ffffff', opacity: .9 }, sh);   // a bright core streak
      sv('circle', { r: 14, fill: 'url(#dzhalo)' }, sh);
      sv('path', { d: 'M0,-11 L2,-2 L11,0 L2,2 L0,11 L-2,2 L-11,0 L-2,-2Z', fill: '#ffffff', 'class': 'dz-sp' }, sh);
      sv('circle', { r: 3.2, fill: '#ffffff' }, sh);
    });
    // the sun: a wide soft halo, slowly turning rays, a bright core
    this.halo = sv('circle', { r: 230, fill: 'url(#dzhalo)' }, svg);
    this.sun = sv('g', {}, svg);
    var rays = sv('g', {}, this.sun);
    for (var r = 0; r < 16; r++) sv('path', { d: 'M-4,-40 L0,-' + (r % 2 ? 66 : 82) + ' L4,-40Z', fill: '#ffe27a', opacity: .85, transform: 'rotate(' + (r * 22.5) + ')' }, rays);
    sv('animateTransform', { attributeName: 'transform', type: 'rotate', from: '0', to: '360', dur: '40s', repeatCount: 'indefinite' }, rays);
    sv('circle', { r: 60, fill: 'url(#dzsun)' }, this.sun);
    sv('circle', { r: 27, fill: '#fff6b0', stroke: '#ffd23a', 'stroke-width': 3 }, this.sun);
    this.moon = sv('g', {}, svg); sv('circle', { r: 30, fill: 'url(#dzhalo)' }, this.moon); sv('circle', { r: 20, fill: '#fff3c2' }, this.moon); sv('circle', { r: 18, cx: 9, cy: -6, fill: '#1b2350' }, this.moon);
    this.moonCut = this.moon.lastChild;
    var sk = skyline(svg); this.cityG = sk.city; this.lit = sk.lit;
    this.stage = sv('g', {}, svg);   // flamenco dancers appear here after a right answer
    // digital clock (AM / PM) that follows the sun and the moon
    this.clock = h('div', 'dz-clock', '<span class="d"></span><span class="t"></span><span class="ap"></span>', skyBox);
    this.badge = h('div', 'dz-badge', '', skyBox);
    var strip = h('div', 'dz-strip', null, box);
    h('div', 'dz-day', 'ayer', strip); h('div', 'dz-day', 'hoy', strip);
    this.segs = {};
    [-1, 0].forEach(function (d) {
      ['m', 't', 'n'].forEach(function (k) {
        var s = h('div', 'dz-seg', '<i>' + (k === 'm' ? '&#127749;' : k === 't' ? '&#9728;&#65039;' : '&#127769;') + '</i>' + PNAME[k], strip);
        self.segs[d + k] = s;
      });
    });
    h('div', 'dz-legend', '<b style="color:#3fae6f">AHORA</b> = now &nbsp;&middot;&nbsp; <b style="color:#f6dc8c">gold</b> = when it happens', box);
    this.play_ = h('div', 'dz-play', null, box);
    this.draw(this.p);
  };
  Game.prototype.draw = function (p) {
    var f = ((p % 1) + 1) % 1, c = skyAt(f);
    this.s0.setAttribute('stop-color', c[0]); this.s1.setAttribute('stop-color', c[1]);
    this.stars.setAttribute('opacity', c[2]);
    // the sun crosses from the left horizon (f = .24) to the right (f = .78); the moon from .80 to 1.30 (past midnight)
    function arc(k) { var a = Math.PI * (1 - k); return [480 + Math.cos(a) * 440, 280 - Math.sin(a) * 240]; }
    var ks = (f - .24) / .54, sp = arc(ks), sunUp = ks > -.06 && ks < 1.06;
    this.sun.setAttribute('transform', 'translate(' + sp[0].toFixed(1) + ',' + sp[1].toFixed(1) + ')');
    this.halo.setAttribute('cx', sp[0].toFixed(1)); this.halo.setAttribute('cy', sp[1].toFixed(1));
    this.sun.style.display = this.halo.style.display = sunUp ? '' : 'none';
    var fm = f < .35 ? f + 1 : f, km = (fm - .80) / .5, mp = arc(km);
    this.moon.setAttribute('transform', 'translate(' + mp[0].toFixed(1) + ',' + mp[1].toFixed(1) + ')');
    this.moon.style.display = km > -.06 && km < 1.06 ? '' : 'none';
    this.moonCut.setAttribute('fill', c[0]);
    this.cityG.style.filter = 'brightness(' + (1 - c[3] * .62).toFixed(2) + ') saturate(' + (1 - c[3] * .35).toFixed(2) + ')';
    this.lit.setAttribute('opacity', Math.max(0, Math.min(1, (c[3] - .3) * 1.6)).toFixed(2));
    var ct = clockText(f);
    this.clock.querySelector('.d').textContent = p < 0 ? 'ayer' : 'hoy';
    this.clock.querySelector('.t').textContent = ct[0]; this.clock.querySelector('.ap').textContent = ct[1];
    this.p = p;
  };
  // move the sky from where it is to p (seconds scale with distance; going back to "ayer" spins through a whole day)
  Game.prototype.goTo = function (p, done) {
    var self = this, a = this.p, d = Math.abs(p - a), ms = Math.max(700, Math.min(3600, d * 2600));
    if (reduce || window.DZ_TEST) { this.draw(p); if (done) done(); return; }
    var t0 = null;
    function f(t) { if (t0 == null) t0 = t; var k = Math.min(1, (t - t0) / ms), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; self.draw(a + (p - a) * e); if (k < 1) self.raf = requestAnimationFrame(f); else if (done) done(); }
    cancelAnimationFrame(this.raf); this.raf = requestAnimationFrame(f);
  };
  Game.prototype.start = function () { clearTimeout(this.celT); if (this.stage) { this.stage.innerHTML = ''; this.stage.classList.remove('dz-out'); } this.items = shuffle(this.cfg.items); this.n = 0; this.first = 0; this.round(); };
  Game.prototype.marks = function (it, showAct) {
    var self = this;
    Object.keys(this.segs).forEach(function (k) { var s = self.segs[k]; s.classList.remove('act', 'now'); var pin = s.querySelector('.dz-pin'); if (pin) pin.remove(); });
    var ns = this.segs[it.now[0] + it.now[1]]; ns.classList.add('now'); h('span', 'dz-pin', 'AHORA', ns);
    if (showAct) this.segs[it.act[0] + it.act[1]].classList.add('act');
  };
  Game.prototype.round = function () {
    var self = this, it = this.items[this.n], P = this.play_;
    P.innerHTML = '';
    if (!it) return this.end();
    this.scoreEl.textContent = 'Sentence ' + (this.n + 1) + ' of ' + this.items.length;
    this.it = it; this.tries = 0; this.done = false;
    var token = this.token = {};
    clearTimeout(this.celT); if (this.stage) { this.stage.innerHTML = ''; this.stage.classList.remove('dz-out'); }
    var nowP = it.now[0] + PART[it.now[1]], actP = it.act[0] + PART[it.act[1]], same = nowP === actP;
    this.marks(it, false);
    this.badge.className = 'dz-badge'; this.badge.innerHTML = 'AHORA: ' + (it.now[0] ? 'ayer ' : 'hoy ') + PNAME[it.now[1]];
    var tm = it.pre.match(/^(Hoy por la mañana|Hoy por la tarde|Hoy por la noche|Ayer por la mañana|Ayer por la tarde|Ayer por la noche|Ahora)/);
    var pre = tm ? '<span class="time">' + tm[0] + '</span>' + it.pre.slice(tm[0].length) : it.pre;
    var sent = h('div', 'dz-sent', pre + ' <span class="stem">' + it.stem + '<span class="dz-slot"></span>' + (it.inf ? '<span class="dz-hint">' + it.inf + ' &middot; -' + it.inf.slice(-2) + ' verb</span>' : '') + '</span> ' + it.post, P);
    this.slot = sent.querySelector('.dz-slot');
    var cue = sent.appendChild(h('button', 'dz-say', '&#128266;')); cue.type = 'button'; cue.setAttribute('aria-label', 'Escuchar'); cue.onclick = function () { self.play(it.cue); };
    this.enEl = h('div', 'dz-en', '', P);
    var chips = h('div', 'dz-chips', null, P);
    var opts = shuffle([{ t: 'pres', e: it.pres, lab: 'presente' }, { t: 'pret', e: it.pret, lab: 'pretérito' }]);
    this.chips = opts.map(function (o) {
      var b = h('button', 'dz-chip dz-end ' + o.t, '-' + o.e + '<small>' + o.lab + '</small>', chips); b.type = 'button'; b._o = o;
      b.addEventListener('pointerdown', function (e) { self.grab(e, b); });
      b.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); self.drop(b, null); } });
      return b;
    });
    this.msg = h('div', 'dz-msg', 'Watch the sky: first <b style="color:#2f6b4f">now</b>, then <b>when</b> it happens. Then drag the <b style="color:#2f68c2">blue</b> present ending or the <b style="color:#9b1b1b">red</b> preterite ending onto <i>' + it.stem + '-</i>.' + (it.same ? ' <b>Careful:</b> both chips say <i>-' + it.pres + '</i>!' : ''), P);
    this.nav = h('div', null, null, P);
    // 1) settle on NOW, 2) the narrator starts the sentence, 3) the sky winds to WHEN it happened
    this.goTo(nowP, function () {
      if (self.token !== token) return;
      setTimeout(function () {
        if (self.token !== token) return;
        self.play(it.cue);
        if (same) { self.marks(it, true); self.badge.innerHTML = '&#9654; ahora: it is happening now'; return; }
        self.badge.className = 'dz-badge flash'; self.badge.innerHTML = '&#9194; ' + (it.act[0] ? 'ayer ' : 'hoy ') + PNAME[it.act[1]];
        self.goTo(actP, function () { if (self.token === token) self.marks(it, true); });
      }, 500);
    });
  };
  Game.prototype.grab = function (e, b) {
    var self = this; if (this.done || e.button > 0) return;
    e.preventDefault(); ctx();
    var sx = e.clientX, sy = e.clientY, ghost = null, hot = false, moved = false;
    try { b.setPointerCapture(e.pointerId); } catch (er) {}
    function near(x, y) { var r = self.slot.getBoundingClientRect(); return Math.hypot(x - (r.left + r.width / 2), y - (r.top + r.height / 2)) < 90; }
    function move(ev) {
      if (!moved && Math.abs(ev.clientX - sx) + Math.abs(ev.clientY - sy) < 5) return;
      if (!moved) { moved = true; ghost = b.cloneNode(true); ghost.className = b.className.replace('dz-chip', '') + ' dz-ghost'; document.body.appendChild(ghost); b.classList.add('lift'); }
      hot = near(ev.clientX, ev.clientY); self.slot.classList.toggle('hot', hot);
      if (hot) { var r = self.slot.getBoundingClientRect(); ghost.style.left = (r.left + ghost.offsetWidth / 2) + 'px'; ghost.style.top = (r.top + r.height / 2) + 'px'; }
      else { ghost.style.left = ev.clientX + 'px'; ghost.style.top = ev.clientY + 'px'; }
    }
    function up() {
      b.removeEventListener('pointermove', move); b.removeEventListener('pointerup', up); b.removeEventListener('pointercancel', up);
      b.classList.remove('lift'); self.slot.classList.remove('hot');
      if (!moved) { self.drop(b, null); return; }
      if (hot) self.drop(b, ghost); else self.flyBack(ghost, b);
    }
    b.addEventListener('pointermove', move); b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up);
  };
  Game.prototype.flyBack = function (g, b) { if (!g) return; var r = b.getBoundingClientRect(); g.classList.add('fly'); g.style.left = (r.left + r.width / 2) + 'px'; g.style.top = (r.top + r.height / 2) + 'px'; g.style.opacity = '.2'; setTimeout(function () { g.remove(); }, 380); };
  Game.prototype.why = function () {
    var it = this.it, when = (it.act[0] ? 'ayer ' : 'hoy ') + PNAME[it.act[1]], now = (it.now[0] ? 'ayer ' : 'hoy ') + PNAME[it.now[1]];
    if (it.tense === 'pret') return 'It happened <b>' + when + '</b>, and now it is <b>' + now + '</b>: it is over &rarr; <b style="color:#9b1b1b">preterite</b>.';
    return '<i>Ahora</i>: it is happening right now &rarr; <b style="color:#2f68c2">present</b>.';
  };
  Game.prototype.drop = function (b, ghost) {
    var self = this, it = this.it, o = b._o; if (this.done) return;
    if (o.t !== it.tense) {
      this.tries++; sad();
      this.slot.classList.add('bad'); setTimeout(function () { self.slot.classList.remove('bad'); }, 700);
      b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake');
      if (ghost) this.flyBack(ghost, b);
      this.msg.className = 'dz-msg no';
      this.msg.innerHTML = '&#10007; Look at the sky and the strip again. ' + this.why() + (it.same ? ' (Both chips say <i>-' + it.pres + '</i>: for <i>nosotros</i> the -ar ending is the same in both tenses, so the time decides.)' : '');
      return;
    }
    this.done = true; if (ghost) ghost.remove();
    if (this.tries === 0) this.first++;
    var stuck = h('span', 'dz-end dz-stuck ' + o.t, o.e, null); this.slot.replaceWith(stuck);
    this.chips.forEach(function (c) { c.disabled = true; c.style.opacity = .5; });
    happy(); this.celebrate(); setTimeout(function () { self.play(it.clip); }, 600);
    this.enEl.innerHTML = it.en;
    this.msg.className = 'dz-msg ok'; this.msg.innerHTML = '&#10003; ' + this.why();
    var sb = h('button', 'dz-say', '&#128266;', this.msg); sb.type = 'button'; sb.setAttribute('aria-label', 'Escuchar'); sb.onclick = function () { self.play(it.clip); };
    var nb = h('button', 'dz-btn', this.n + 1 < this.items.length ? 'Next sentence &rarr;' : 'Finish &rarr;', this.nav); nb.type = 'button';
    nb.onclick = function () { self.n++; self.round(); };
  };
  // a right answer: flamenco dancers come out onto the street, castanets, ¡Olé!
  Game.prototype.celebrate = function () {
    var self = this, st = this.stage; clearTimeout(this.celT); st.innerHTML = ''; st.classList.remove('dz-out');   // never start hidden: a fade cut short by Next must not leave the street invisible
    var spots = shuffle([300, 392, 470, 570, 690, 790]).slice(0, 3).sort(function (a, b) { return a - b; });
    var dresses = ['#d4142a', '#e8442a', '#b5123a'];
    spots.forEach(function (x, i) {
      var wrap = sv('g', { transform: 'translate(' + x + ',296)' }, st), inner = sv('g', { 'class': 'dz-in' }, wrap);
      inner.style.animationDelay = (i * .15) + 's';
      if (i === 1) bailaor(inner); else bailaora(inner, dresses[(i + Math.floor(Math.random() * 3)) % 3]);
    });
    var ole = sv('text', { x: spots[1], y: 214, 'text-anchor': 'middle', 'font-size': 34, 'font-weight': 700, 'font-style': 'italic', fill: '#d4142a', stroke: '#fff6d6', 'stroke-width': 5, 'paint-order': 'stroke', 'font-family': 'Georgia, serif', 'class': 'dz-ole' }, st);
    ole.textContent = '¡Olé!';
    castanets();
    this.celT = setTimeout(function () { st.classList.add('dz-out'); self.celT = setTimeout(function () { st.innerHTML = ''; st.classList.remove('dz-out'); }, 600); }, 3600);
  };
  // ten out of ten on the first try: a whole parade of flamenco dancers, petals, a Spanish-guitar jingle
  Game.prototype.parade = function (level, first, n) {
    var self = this, st = this.stage; clearTimeout(this.celT); st.innerHTML = ''; st.classList.remove('dz-out');
    var petals = sv('g', {}, st);
    for (var i = 0; i < 46; i++) {
      var pe = sv('ellipse', { cx: (rnd(i, 7) * 960).toFixed(0), cy: -10, rx: 4, ry: 2.4, fill: i % 3 ? '#d4142a' : '#ffc400', 'class': 'dz-petal' }, petals);
      pe.style.animationDelay = (rnd(i, 8) * 5).toFixed(2) + 's'; pe.style.animationDuration = (3.5 + rnd(i, 9) * 3).toFixed(2) + 's';
    }
    var line = sv('g', { 'class': 'dz-parade' }, st);
    var dresses = ['#d4142a', '#e8442a', '#b5123a', '#d4142a', '#c2185b'];
    for (var k = 0; k < 11; k++) {
      var wrap = sv('g', { transform: 'translate(' + (k * 74) + ',296)' }, line), inner = sv('g', {}, wrap);
      if (k % 3 === 1) bailaor(inner); else bailaora(inner, dresses[k % dresses.length]);
      inner.firstChild.style.animationDelay = (k * .07) + 's';
    }
    var t1 = sv('text', { x: 480, y: 92, 'text-anchor': 'middle', 'font-size': 46, 'font-weight': 700, 'font-style': 'italic', fill: '#ffc400', stroke: '#9b1b1b', 'stroke-width': 6, 'paint-order': 'stroke', 'font-family': 'Georgia, serif', 'class': 'dz-ole' }, st);
    var NUM = ['cero', 'uno', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve', 'diez'];
    t1.textContent = level === 2 ? '¡Perfecto! ¡Diez de diez!' : level === 1 ? '¡Muy bien! ¡' + NUM[first].charAt(0).toUpperCase() + NUM[first].slice(1) + ' de ' + NUM[n] + '!' : '¡Buen trabajo!';
    var t2 = sv('text', { x: 480, y: 150, 'text-anchor': 'middle', 'font-size': 40, 'font-weight': 700, 'font-style': 'italic', fill: '#d4142a', stroke: '#fff6d6', 'stroke-width': 5, 'paint-order': 'stroke', 'font-family': 'Georgia, serif', 'class': 'dz-ole' }, st);
    t2.textContent = '¡Olé!'; t2.style.animationDelay = '.6s';
    guitar(level); castanets(); setTimeout(castanets, 2100); setTimeout(castanets, 4300);
    if (level === 2) { setTimeout(castanets, 5400); setTimeout(castanets, 6500); line.style.animationDuration = '8.5s'; }
    this.celT = setTimeout(function () { st.classList.add('dz-out'); self.celT = setTimeout(function () { st.innerHTML = ''; st.classList.remove('dz-out'); }, 600); }, 11500);
  };
  Game.prototype.end = function () {
    var self = this, n = this.items.length, P = this.play_;
    this.scoreEl.textContent = 'Done!'; this.token = {};
    Object.keys(this.segs).forEach(function (k) { self.segs[k].classList.remove('act', 'now'); var pin = self.segs[k].querySelector('.dz-pin'); if (pin) pin.remove(); });
    this.badge.innerHTML = '¡Buenas noches!'; this.goTo(.95);
    var e = h('div', 'dz-endscr', null, P);
    h('h4', null, this.first === n ? '¡Perfecto!' : this.first >= Math.ceil(n * .7) ? '¡Muy bien!' : '¡Buen trabajo!', e);
    h('p', null, 'You chose the right ending on the first try in <b>' + this.first + ' of ' + n + '</b> sentences.', e);
    h('p', null, '<b>Remember:</b> if it happened before now (earlier today, or <i>ayer</i>), it is over &rarr; <b style="color:#9b1b1b">preterite</b>. If it is happening <i>ahora</i> &rarr; <b style="color:#2f68c2">present</b>.', e);
    var b = h('button', 'dz-btn alt', 'Play again', e); b.type = 'button'; b.onclick = function () { self.start(); };
    var level = this.first === n ? 2 : this.first >= Math.ceil(n * .7) ? 1 : 0;
    h('p', null, level === 2 ? '<b style="color:#9b1b1b">¡Perfecto!</b> Ten out of ten on the first try. Watch the street: the whole city is dancing for you!'
      : level === 1 ? '<b style="color:#9b1b1b">Great work!</b> Watch the street: Madrid is celebrating with you. Can you get ten out of ten next time?'
      : '<b style="color:#9b1b1b">You finished every sentence, and that is what counts!</b> Choosing between the present and the preterite takes practice. Look at the sky and the time words first, then play again: you will beat your score.', e);
    this.parade(level, this.first, n);
    try { window.dispatchEvent(new CustomEvent('mw-game', { detail: { name: this.cfg.title || 'Un día en Madrid', done: true, summary: 'Right ending on the first try in ' + this.first + ' of ' + n + ' sentences' } })); } catch (er) {}
  };

  function init() {
    addCSS();
    [].forEach.call(document.querySelectorAll('.dia-game'), function (el) {
      if (el._dz) return;
      var cfg = {}; try { cfg = JSON.parse(el.getAttribute('data-dia') || '{}'); } catch (e) {}
      if (cfg.items) el._dz = new Game(el, cfg);
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
