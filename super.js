/* super.js v2: "Vamos al supermercado", a first-person 3D shopping trip for Spanish 1 S2 Módulo 5 (Lesson 5.04).
   David 2026-12-01: walk the aisles of a supermarket, fill the cart from a Spanish shopping list using the module's
   food words, then check out. v2 (same day): first person, high resolution, a shopping cart and clear aisles.
   At la caja the cashier holds up each item ("¿Compras el queso?") and the student answers with the right
   direct-object pronoun ("Sí, lo compro."), the grammar of 5.03; then pays: "Pago la cuenta."
   Round 1 · Lee y escucha: the list shows each word (with 🔊).  Round 2 · Solo escucha: the list is sound only.
   W / ↑ push the cart, S / ↓ back up, A D / ← → turn, drag the mouse to look. Click a food (or E / Space for the
   food in the middle of the screen) to put it in the cart. Shelves carry pictures and prices only, no Spanish labels.
   3D: three.js r158 (MIT), loaded from lib/three.min.js next to this file. Every model and texture is made here in code.
   Words: M5 vocab (la carne, el pescado, el queso, los huevos, la manzana, el tomate, el postre, comprar, pagar,
   la cuenta, el supermercado) + S1 foods (el arroz, el pollo, la leche, el pan, la fruta, las verduras).
   Markup: <div class="super-game" data-super='{"id","title","audioBase"}'></div>
   Practice only; reports to All Your Work with a 'mw-game' event when both rounds are finished. */
(function () {
  'use strict';
  var SRC = (document.currentScript && document.currentScript.src) || '';
  var LIB = SRC ? SRC.replace(/[^\/]*$/, '') + 'lib/three.min.js' : '../../lib/three.min.js';
  var THREE;

  // key: es (with article), pron (lo/la/los/las), clip (vocab audio)
  var FOODS = [
    { id: 'manzanas', es: 'las manzanas', pron: 'las', clip: 'grammar/s2m5-sp-las-manzanas.mp3' },
    { id: 'tomates', es: 'los tomates', pron: 'los', clip: 'grammar/s2m5-sp-los-tomates.mp3' },
    { id: 'fruta', es: 'la fruta', pron: 'la', clip: 'vocab/la-fruta.mp3' },
    { id: 'verduras', es: 'las verduras', pron: 'las', clip: 'vocab/las-verduras.mp3' },
    { id: 'pan', es: 'el pan', pron: 'lo', clip: 'vocab/el-pan.mp3' },
    { id: 'postre', es: 'el postre', pron: 'lo', clip: 'vocab/s2-el-postre.mp3' },
    { id: 'leche', es: 'la leche', pron: 'la', clip: 'vocab/la-leche.mp3' },
    { id: 'queso', es: 'el queso', pron: 'lo', clip: 'vocab/s2-el-queso.mp3' },
    { id: 'huevos', es: 'los huevos', pron: 'los', clip: 'vocab/s2-los-huevos.mp3' },
    { id: 'arroz', es: 'el arroz', pron: 'lo', clip: 'vocab/el-arroz.mp3' },
    { id: 'carne', es: 'la carne', pron: 'la', clip: 'vocab/s2-la-carne.mp3' },
    { id: 'pollo', es: 'el pollo', pron: 'lo', clip: 'vocab/el-pollo.mp3' },
    { id: 'pescado', es: 'el pescado', pron: 'lo', clip: 'vocab/s2-el-pescado.mp3' }
  ];
  var PRICE = { manzanas: 2, tomates: 2, fruta: 3, verduras: 2, pan: 1, postre: 4, leche: 1, queso: 5, huevos: 2, arroz: 1, carne: 8, pollo: 6, pescado: 9 };
  var byId = {}; FOODS.forEach(function (f) { byId[f.id] = f; });

  // the store, in metres: x 0..22 (left to right), z 0..16 (back wall to the front wall with the doors)
  var SW = 22, SD = 16, WALL_H = 4.8, EYE = 1.62, REACH = 4.2;
  var START = { x: 16.6, z: 14.6, yaw: 0.12 };
  var TILLS = [3.2, 6.6, 10.0];            // x of each checkout counter (counters run from z 12.0 to 14.4)
  var TILL_SPOT = function (cx) { return { x: cx + 1.05, z: 12.6 }; };

  /* ------------------------------------------------------------------ food pictures (2D, for the checkout card and the aisle signs) */
  function food(ctx, id, x, y, s) {   // centre x,y; size s (~30)
    ctx.save(); ctx.translate(x, y); ctx.scale(s / 30, s / 30); ctx.lineWidth = 1.2; ctx.strokeStyle = '#3a2410';
    function circ(cx, cy, r, f) { ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fillStyle = f; ctx.fill(); ctx.stroke(); }
    if (id === 'manzanas') {
      [[-6, 3], [6, 3], [0, -4]].forEach(function (p) {
        circ(p[0], p[1], 6.5, '#c8262b');
        ctx.beginPath(); ctx.moveTo(p[0], p[1] - 6); ctx.lineTo(p[0] + 1, p[1] - 9); ctx.strokeStyle = '#5a3a1a'; ctx.lineWidth = 1.6; ctx.stroke();
        ctx.beginPath(); ctx.ellipse(p[0] + 3, p[1] - 8.5, 2.6, 1.2, -.5, 0, 7); ctx.fillStyle = '#3d8b2f'; ctx.fill(); ctx.strokeStyle = '#3a2410'; ctx.lineWidth = 1.2;
      });
    } else if (id === 'tomates') {
      [[-6, 4], [6, 4], [0, -4]].forEach(function (p) {
        ctx.beginPath(); ctx.ellipse(p[0], p[1], 7, 5.6, 0, 0, 7); ctx.fillStyle = '#e2401f'; ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#2f7a28'; ctx.beginPath();
        for (var k = 0; k < 5; k++) { var a = k * Math.PI * 2 / 5 - Math.PI / 2; ctx.lineTo(p[0] + Math.cos(a) * 3.6, p[1] - 4 + Math.sin(a) * 2.2); ctx.lineTo(p[0] + Math.cos(a + .6) * 1.2, p[1] - 4 + Math.sin(a + .6) * .8); }
        ctx.closePath(); ctx.fill();
      });
    } else if (id === 'fruta') {
      ctx.beginPath(); ctx.moveTo(-12, 0); ctx.quadraticCurveTo(0, 16, 12, 0); ctx.closePath(); ctx.fillStyle = '#a7743a'; ctx.fill(); ctx.stroke();
      circ(-5, -3, 5.5, '#f0902a'); circ(5, -3, 5.5, '#7bbf3a');
      ctx.beginPath(); ctx.moveTo(-10, -6); ctx.quadraticCurveTo(0, -18, 11, -9); ctx.quadraticCurveTo(0, -12, -10, -6); ctx.fillStyle = '#f3d23a'; ctx.fill(); ctx.stroke();
    } else if (id === 'verduras') {
      ctx.beginPath(); ctx.moveTo(-2, 12); ctx.lineTo(-12, -6); ctx.quadraticCurveTo(-9, -10, -6, -7); ctx.closePath(); ctx.fillStyle = '#f07c1e'; ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#3d8b2f'; ctx.fillRect(-11, -11, 2, 5);
      circ(5, -3, 5, '#3f8f3a'); circ(9, 1, 4.5, '#3f8f3a'); circ(2, 2, 4.5, '#4ea047');
      ctx.fillStyle = '#7fae4c'; ctx.fillRect(4, 4, 3, 9); ctx.strokeRect(4, 4, 3, 9);
    } else if (id === 'pan') {
      ctx.save(); ctx.rotate(-.35); ctx.beginPath(); ctx.ellipse(0, 0, 14, 5.5, 0, 0, 7); ctx.fillStyle = '#d99a4e'; ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#8a5320'; for (var i = -8; i <= 8; i += 6) { ctx.beginPath(); ctx.moveTo(i - 2, -3); ctx.lineTo(i + 2, 3); ctx.stroke(); } ctx.restore();
    } else if (id === 'postre') {
      ctx.beginPath(); ctx.moveTo(-12, 8); ctx.lineTo(12, 8); ctx.lineTo(12, -2); ctx.lineTo(-12, -9); ctx.closePath(); ctx.fillStyle = '#f6e7c8'; ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#7a3e1d'; ctx.fillRect(-12, 1, 24, 2.5);
      ctx.beginPath(); ctx.moveTo(-12, -9); ctx.lineTo(12, -2); ctx.lineTo(12, -4.5); ctx.lineTo(-12, -11.5); ctx.closePath(); ctx.fillStyle = '#f2a7c1'; ctx.fill(); ctx.stroke();
      circ(6, -8, 3, '#c8262b');
    } else if (id === 'leche') {
      ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.moveTo(-7, 13); ctx.lineTo(-7, -6); ctx.lineTo(0, -13); ctx.lineTo(7, -6); ctx.lineTo(7, 13); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#3a6fc4'; ctx.fillRect(-7, 0, 14, 6); ctx.strokeRect(-7, 0, 14, 6);
      ctx.beginPath(); ctx.moveTo(-7, -6); ctx.lineTo(7, -6); ctx.stroke();
    } else if (id === 'queso') {
      ctx.beginPath(); ctx.moveTo(-13, 8); ctx.lineTo(13, 8); ctx.lineTo(13, -1); ctx.lineTo(-13, -8); ctx.closePath(); ctx.fillStyle = '#f5c842'; ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#d9a520'; [[-6, 2, 2.2], [3, 4, 1.8], [6, -1, 1.5], [-1, -1, 1.4]].forEach(function (h) { ctx.beginPath(); ctx.arc(h[0], h[1], h[2], 0, 7); ctx.fill(); });
    } else if (id === 'huevos') {
      ctx.fillStyle = '#b99c76'; ctx.fillRect(-14, -2, 28, 11); ctx.strokeRect(-14, -2, 28, 11);
      [-9, -3, 3, 9].forEach(function (x) { ctx.beginPath(); ctx.ellipse(x, -3, 3, 4, 0, 0, 7); ctx.fillStyle = '#fbf3e4'; ctx.fill(); ctx.stroke(); });
    } else if (id === 'arroz') {
      // a bowl heaped with white rice
      ctx.beginPath(); ctx.ellipse(0, 0, 12.5, 10, 0, Math.PI, 0); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#cfc6b0'; for (var j = 0; j < 22; j++) { var ga = Math.PI + (j * 2.399) % Math.PI, gr = 3 + (j * 3.7) % 8; ctx.beginPath(); ctx.ellipse(Math.cos(ga) * gr, -1 + Math.sin(ga) * gr * .8, 1.3, .6, ga, 0, 7); ctx.fill(); }
      ctx.beginPath(); ctx.moveTo(-15, 0); ctx.lineTo(15, 0); ctx.quadraticCurveTo(14, 13, 0, 13); ctx.quadraticCurveTo(-14, 13, -15, 0); ctx.closePath(); ctx.fillStyle = '#2f68c2'; ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(-13.6, 4); ctx.quadraticCurveTo(0, 6, 13.6, 4); ctx.stroke();
      ctx.strokeStyle = '#3a2410'; ctx.lineWidth = 1.2; ctx.fillStyle = '#2f68c2'; ctx.fillRect(-5, 12.5, 10, 2.5); ctx.strokeRect(-5, 12.5, 10, 2.5);
    } else if (id === 'carne') {
      ctx.beginPath(); ctx.moveTo(-12, -2); ctx.bezierCurveTo(-12, -12, 8, -12, 12, -4); ctx.bezierCurveTo(14, 6, 2, 12, -6, 8); ctx.bezierCurveTo(-12, 6, -12, 2, -12, -2); ctx.fillStyle = '#b8323a'; ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-8, -2); ctx.bezierCurveTo(-6, -8, 5, -8, 7, -3); ctx.strokeStyle = '#f2d6c8'; ctx.lineWidth = 2; ctx.stroke();
      circ(4, 3, 2.6, '#f6eadf');
    } else if (id === 'pollo') {
      ctx.beginPath(); ctx.ellipse(-3, -2, 9, 7, -.6, 0, 7); ctx.fillStyle = '#d98b3a'; ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#f6eadf'; ctx.beginPath(); ctx.moveTo(3, 3); ctx.lineTo(10, 10); ctx.lineTo(8, 12); ctx.lineTo(1, 5); ctx.closePath(); ctx.fill(); ctx.stroke();
      circ(11, 9, 2.2, '#f6eadf'); circ(9, 12, 2.2, '#f6eadf');
    } else if (id === 'pescado') {
      ctx.beginPath(); ctx.moveTo(-12, 0); ctx.quadraticCurveTo(0, -10, 9, 0); ctx.quadraticCurveTo(0, 10, -12, 0); ctx.fillStyle = '#8fb2c9'; ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(8, 0); ctx.lineTo(15, -6); ctx.lineTo(15, 6); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#1b1b1b'; ctx.beginPath(); ctx.arc(-6, -2, 1.4, 0, 7); ctx.fill();
    }
    ctx.restore();
  }

  /* ------------------------------------------------------------------ CSS */
  var CSS = [
    '.sp{font-family:"Segoe UI",system-ui,sans-serif;color:#1a2340;border:2px solid #b8862b;border-radius:6px;background:#f7f0de;margin:18px 0;overflow:hidden;box-shadow:0 2px 0 #e3d3a6}',
    '.sp-head{display:flex;align-items:center;gap:14px;padding:10px 16px;background:linear-gradient(#fbf5e4,#f1e5c4);border-bottom:2px solid #b8862b}',
    '.sp-title{font-family:"IM Fell English SC",Georgia,serif;font-size:28px;color:#9b1b1b;line-height:1.05}',
    '.sp-title small{display:block;font-family:"IM Fell English",Georgia,serif;font-style:italic;font-size:16px;color:#5b4a33}',
    '.sp-round{margin-left:auto;font-size:14px;font-weight:700;color:#9b1b1b;letter-spacing:.05em;text-transform:uppercase}',
    '.sp-body{display:grid;grid-template-columns:minmax(0,1fr) 270px;background:#fbf7ea}',
    '.sp-stage{position:relative;background:#ece6d8;min-height:300px;overflow:hidden}',
    '.sp-stage canvas.sp-3d{position:absolute;left:0;top:0;display:block;width:100%;height:100%;outline:none;cursor:grab;touch-action:none}',
    '.sp-stage canvas.sp-3d.hot{cursor:pointer}.sp-stage canvas.sp-3d.drag{cursor:grabbing}',
    '.sp-stage canvas.sp-3d:focus-visible{box-shadow:inset 0 0 0 3px #b8862b}',
    '.sp-confetti{position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none;z-index:6}',
    '.sp-sub{position:absolute;left:50%;top:7%;transform:translateX(-50%);z-index:7;pointer-events:none;text-align:center;background:rgba(26,20,12,.82);color:#fff;border-radius:12px;padding:12px 28px;box-shadow:0 6px 24px rgba(0,0,0,.35);transition:opacity .5s;max-width:90%;width:max-content}',
    '.sp-sub .es{font-family:"IM Fell English",Georgia,serif;font-size:40px;line-height:1.15;color:#ffd24a}',
    '.sp-sub .en{font-size:19px;margin-top:4px;color:#f7f0de}',
    '.sp-sub.big{top:38%}.sp-sub.big .es{font-size:54px}',
    '.sp-fs{margin-left:12px;font:600 14px "Segoe UI",system-ui,sans-serif;border:2px solid #b8862b;background:#fff8e6;color:#2b1d10;border-radius:6px;padding:5px 10px;cursor:pointer}',
    '.sp:fullscreen{display:flex;flex-direction:column;margin:0;border:0;border-radius:0;width:100vw;height:100vh}',
    '.sp:fullscreen .sp-body{flex:1;min-height:0}.sp:fullscreen .sp-side{align-self:stretch;overflow:auto}',
    '.sp-cross{position:absolute;left:50%;top:50%;width:10px;height:10px;margin:-5px 0 0 -5px;border-radius:50%;border:2px solid rgba(255,255,255,.85);box-shadow:0 0 0 1px rgba(0,0,0,.35);pointer-events:none}',
    '.sp-cross.hot{border-color:#ffd24a;width:16px;height:16px;margin:-8px 0 0 -8px}',
    '.sp-hint{position:absolute;left:50%;bottom:12px;transform:translateX(-50%);background:rgba(26,20,12,.72);color:#fff;font-size:15px;padding:6px 14px;border-radius:20px;pointer-events:none;white-space:nowrap}',
    '.sp-hint b{color:#ffd24a}',
    '.sp-load{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;color:#f7f0de;font-size:18px}',
    '.sp-side{padding:14px 16px;border-left:2px solid #d9c592;background:#fbf7ea;display:flex;flex-direction:column;gap:10px;align-self:start}',
    '.sp-side h5{margin:0;font-size:13px;letter-spacing:.06em;text-transform:uppercase;color:#9b1b1b}',
    '.sp-list{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:6px}',
    '.sp-list li{display:flex;align-items:center;gap:8px;font-family:"IM Fell English",Georgia,serif;font-size:21px;color:#2b1d10;background:#fff;border:1px solid #e3d3a6;border-radius:5px;padding:3px 8px}',
    '.sp-list li.got{background:#e7f3e3;border-color:#2e6b33;color:#1d4a22}',
    '.sp-list li.got .w{text-decoration:line-through;text-decoration-thickness:2px}',
    '.sp-list li .ck{margin-left:auto;font-family:"Segoe UI",sans-serif;font-weight:700;color:#2e6b33}',
    '.sp-say{border:0;background:none;cursor:pointer;font-size:19px;padding:0 2px}',
    '.sp-msg{font-size:16px;line-height:1.45;border-radius:6px;padding:8px 10px;background:#eef2fb;border:2px solid #1f3f78;min-height:24px}',
    '.sp-msg.ok{background:#e7f3e3;border-color:#2e6b33;color:#1d4a22}.sp-msg.no{background:#fbeaea;border-color:#9b1b1b;color:#6d1212}',
    '.sp-pad{display:grid;grid-template-columns:repeat(3,52px);grid-template-rows:repeat(2,42px);gap:4px;justify-content:center;margin-top:6px}',
    '.sp-pad button,.sp-btn{font:600 16px "Segoe UI",system-ui,sans-serif;border:2px solid #b8862b;background:#fff8e6;color:#2b1d10;border-radius:6px;cursor:pointer}',
    '.sp-pad button:hover,.sp-btn:hover{background:#f6e6b8}',
    '.sp-btn{padding:8px 14px}.sp-btn.primary{background:#9b1b1b;border-color:#7a1414;color:#fff}.sp-btn.primary:hover{background:#b02222}',
    '.sp-card > .sp-btn{align-self:flex-start}',
    '.sp-keys{font-size:13px;color:#5b4a33;text-align:center;line-height:1.45}',
    '.sp-card{position:absolute;z-index:4;inset:6% 8%;background:#fbf5e4;border:3px solid #b8862b;border-radius:8px;box-shadow:0 8px 28px rgba(0,0,0,.55);padding:18px 22px;display:flex;flex-direction:column;gap:12px;overflow:auto}',
    '.sp-card h4{margin:0;font-family:"IM Fell English SC",Georgia,serif;font-weight:400;font-size:32px;color:#9b1b1b}',
    '.sp-card p{margin:0;font-size:17px;line-height:1.5}',
    '.sp-es{font-family:"IM Fell English",Georgia,serif;font-size:26px;color:#2b1d10}',
    '.sp-opts{display:flex;flex-wrap:wrap;gap:8px}',
    '.sp-item{display:flex;align-items:center;gap:14px}',
    '.sp-item canvas{width:72px;height:72px;background:#fff;border:2px solid #e3d3a6;border-radius:8px}',
    '.sp-receipt{font-family:Consolas,"Courier New",monospace;font-size:16px;background:#fff;border:1px dashed #9a8a6a;padding:10px 14px;max-width:320px}',
    '.sp-receipt div{display:flex;justify-content:space-between;gap:20px}',
    '@media (max-width:900px){.sp-body{grid-template-columns:1fr}.sp-side{border-left:0;border-top:2px solid #d9c592}}'
  ].join('\n');
  function addCSS() { if (document.getElementById('sp-css')) return; var s = document.createElement('style'); s.id = 'sp-css'; s.textContent = CSS; document.head.appendChild(s); }
  function h(tag, cls, html, p) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; if (p) p.appendChild(e); return e; }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  // seeded random, so the store looks the same every time
  var seed = 7; function rnd() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }
  function jit(a) { return (rnd() - .5) * 2 * a; }

  /* ------------------------------------------------------------------ 3D helpers */
  var G = {}, MATS = {};
  function geos() {
    G.box = new THREE.BoxGeometry(1, 1, 1);
    G.sph = new THREE.SphereGeometry(1, 22, 16);
    G.lsph = new THREE.SphereGeometry(1, 12, 9);
    G.cyl = new THREE.CylinderGeometry(1, 1, 1, 24);
    G.can = new THREE.CylinderGeometry(1, 1, 1, 14);
    G.cone = new THREE.ConeGeometry(1, 1, 14);
    G.lettuce = new THREE.IcosahedronGeometry(1, 1);
    G.cap = new THREE.CapsuleGeometry(1, 2, 6, 14);
    G.banana = new THREE.TorusGeometry(1, .2, 8, 18, 2.1);
    G.wedge = new THREE.CylinderGeometry(1, 1, 1, 18, 1, false, 0, Math.PI / 3);
    G.plane = new THREE.PlaneGeometry(1, 1);
    // apple: a lathe profile with a dimple at the stem and a narrower base (so it never reads as a tomato)
    G.apple = new THREE.LatheGeometry([[0, .07], [.32, 0], [.62, .04], [.88, .2], [1, .46], [.96, .72], [.8, .92], [.5, 1.02], [.22, .98], [0, .86]].map(function (p) { return new THREE.Vector2(p[0], p[1]); }), 28);
    // milk carton: a box with a gable top, in one geometry (base 1x1, height 1.25)
    var s = new THREE.Shape(); s.moveTo(-.5, 0); s.lineTo(.5, 0); s.lineTo(.5, 1); s.lineTo(0, 1.25); s.lineTo(-.5, 1); s.closePath();
    G.carton = new THREE.ExtrudeGeometry(s, { depth: 1, bevelEnabled: false }); G.carton.translate(0, 0, -.5);
  }
  function mat(hex, rough, metal, extra) {
    var k = hex + '|' + rough + '|' + metal + '|' + (extra ? JSON.stringify(extra) : '');
    if (MATS[k]) return MATS[k];
    var o = { color: hex, roughness: rough == null ? .6 : rough, metalness: metal || 0 };
    if (extra) for (var e in extra) o[e] = extra[e];
    return (MATS[k] = new THREE.MeshStandardMaterial(o));
  }
  function texMat(tex, rough, extra) { var o = { map: tex, roughness: rough == null ? .6 : rough }; if (extra) for (var e in extra) o[e] = extra[e]; return new THREE.MeshStandardMaterial(o); }
  function M(geo, mt, sx, sy, sz, x, y, z, rx, ry, rz, parent) {
    var m = new THREE.Mesh(geo, mt); m.scale.set(sx, sy, sz); m.position.set(x || 0, y || 0, z || 0);
    m.rotation.set(rx || 0, ry || 0, rz || 0); if (parent) parent.add(m); return m;
  }
  function canvasTex(w, hh, draw, rep) {
    var c = document.createElement('canvas'); c.width = w; c.height = hh; draw(c.getContext('2d'), w, hh);
    var t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]); }
    return t;
  }

  /* ---- textures */
  var TX = {};
  function textures() {
    TX.floor = canvasTex(512, 512, function (x, w) {
      x.fillStyle = '#b9b1a1'; x.fillRect(0, 0, w, w);
      for (var i = 0; i < 2; i++) for (var j = 0; j < 2; j++) {
        x.fillStyle = (i + j) % 2 ? '#eee8dc' : '#e6dfd0'; x.fillRect(i * 256 + 3, j * 256 + 3, 250, 250);
        for (var k = 0; k < 160; k++) { x.fillStyle = 'rgba(120,105,85,' + (rnd() * .08) + ')'; x.fillRect(i * 256 + 3 + rnd() * 248, j * 256 + 3 + rnd() * 248, 2 + rnd() * 3, 2 + rnd() * 3); }
      }
    }, [SW / 1.2, SD / 1.2]);
    TX.azulejo = canvasTex(256, 256, function (x, w) {
      x.fillStyle = '#f7f1e1'; x.fillRect(0, 0, w, w);
      for (var i = 0; i < 2; i++) for (var j = 0; j < 2; j++) {
        var cx = i * 128 + 64, cy = j * 128 + 64;
        x.strokeStyle = '#1f4f9a'; x.lineWidth = 7; x.strokeRect(i * 128 + 4, j * 128 + 4, 120, 120);
        x.fillStyle = '#1f4f9a'; x.beginPath();
        for (var k = 0; k < 8; k++) { var a = k * Math.PI / 4; x.lineTo(cx + Math.cos(a) * 40, cy + Math.sin(a) * 40); x.lineTo(cx + Math.cos(a + Math.PI / 8) * 18, cy + Math.sin(a + Math.PI / 8) * 18); }
        x.closePath(); x.fill();
        x.fillStyle = '#e3a72f'; x.beginPath(); x.arc(cx, cy, 11, 0, 7); x.fill();
        x.fillStyle = '#e3a72f'; [[4, 4], [124, 4], [4, 124], [124, 124]].forEach(function (p) { x.beginPath(); x.arc(i * 128 + p[0], j * 128 + p[1], 14, 0, 7); x.fill(); });
      }
      x.strokeStyle = '#cfc6b0'; x.lineWidth = 2; x.strokeRect(0, 0, w, w);
    }, [1, 1]);
    TX.wire = canvasTex(256, 256, function (x, w) {
      x.clearRect(0, 0, w, w); x.strokeStyle = '#e8eef3'; x.lineWidth = 7;
      for (var i = 0; i <= 8; i++) { x.beginPath(); x.moveTo(i * 32, 0); x.lineTo(i * 32, w); x.stroke(); x.beginPath(); x.moveTo(0, i * 32); x.lineTo(w, i * 32); x.stroke(); }
    });
    TX.milk = canvasTex(256, 320, function (x, w, hh) {   // carton faces use shape coordinates: u -0.5..0.5, v 0..1.25
      x.fillStyle = '#ffffff'; x.fillRect(0, 0, w, hh);
      x.fillStyle = '#2f68c2'; x.fillRect(0, hh * .5, w, hh * .5);
      x.fillStyle = '#ffffff'; x.beginPath(); x.moveTo(0, hh * .55); for (var i = 0; i <= 8; i++) x.quadraticCurveTo(i * 32 + 16, hh * .5 + (i % 2 ? 18 : -10), i * 32 + 32, hh * .55); x.lineTo(w, hh * .5); x.lineTo(0, hh * .5); x.fill();
      x.fillStyle = '#2f68c2'; x.beginPath(); x.moveTo(128, 60); x.quadraticCurveTo(170, 120, 128, 140); x.quadraticCurveTo(86, 120, 128, 60); x.fill();
    });
    TX.milk.wrapS = THREE.RepeatWrapping; TX.milk.offset.x = .5; TX.milk.repeat.y = .8;
    TX.rice = canvasTex(256, 320, function (x, w, hh) {
      x.fillStyle = '#b0302a'; x.fillRect(0, 0, w, hh);
      x.fillStyle = '#f6f1e4'; x.fillRect(10, 34, w - 20, 132);
      food(x, 'arroz', w / 2, 100, 150);                                   // a bowl of rice on the front
      x.fillStyle = '#e3a72f'; x.fillRect(0, 172, w, 8);
      x.fillStyle = '#dfe6ea'; x.fillRect(22, 190, w - 44, 116);           // clear window full of grains
      for (var k = 0; k < 900; k++) { x.fillStyle = rnd() < .85 ? '#ffffff' : '#d9d2c0'; x.beginPath(); x.ellipse(26 + rnd() * (w - 52), 194 + rnd() * 108, 5, 2.2, rnd() * 3.1, 0, 7); x.fill(); }
      x.strokeStyle = '#ffffff'; x.lineWidth = 3; x.strokeRect(22, 190, w - 44, 116);
    });
    TX.grains = canvasTex(256, 256, function (x, w) {
      x.fillStyle = '#f4efe2'; x.fillRect(0, 0, w, w);
      for (var k = 0; k < 1400; k++) { x.fillStyle = rnd() < .8 ? '#ffffff' : '#d6cdb6'; x.beginPath(); x.ellipse(rnd() * w, rnd() * w, 6, 2.6, rnd() * 3.1, 0, 7); x.fill(); }
    });
    TX.steak = canvasTex(256, 256, function (x, w) {
      x.fillStyle = '#a92b35'; x.fillRect(0, 0, w, w);
      for (var k = 0; k < 40; k++) { x.strokeStyle = 'rgba(245,215,205,' + (.25 + rnd() * .4) + ')'; x.lineWidth = 1 + rnd() * 3; x.beginPath(); var a = rnd() * w, b = rnd() * w; x.moveTo(a, b); x.quadraticCurveTo(a + jit(40), b + jit(40), a + jit(60), b + jit(60)); x.stroke(); }
    });
    TX.ice = canvasTex(256, 256, function (x, w) {
      x.fillStyle = '#e4eef3'; x.fillRect(0, 0, w, w);
      for (var k = 0; k < 500; k++) { x.fillStyle = rnd() < .5 ? 'rgba(255,255,255,.9)' : 'rgba(160,190,205,.5)'; x.beginPath(); x.arc(rnd() * w, rnd() * w, 1 + rnd() * 4, 0, 7); x.fill(); }
    }, [3, 1]);
    TX.belt = canvasTex(64, 256, function (x, w, hh) { x.fillStyle = '#2b2b2e'; x.fillRect(0, 0, w, hh); x.fillStyle = '#3a3a3f'; for (var i = 0; i < hh; i += 16) x.fillRect(0, i, w, 4); }, [1, 6]);
    TX.wood = canvasTex(256, 256, function (x, w) {
      x.fillStyle = '#b5834e'; x.fillRect(0, 0, w, w);
      for (var k = 0; k < 60; k++) { x.strokeStyle = 'rgba(110,70,35,' + (.1 + rnd() * .2) + ')'; x.lineWidth = 1 + rnd() * 2; var y = rnd() * w; x.beginPath(); x.moveTo(0, y); x.bezierCurveTo(80, y + jit(6), 170, y + jit(6), w, y + jit(4)); x.stroke(); }
    }, [2, 1]);
  }
  function signTex(draw, w, hh) { return canvasTex(w || 768, hh || 220, draw); }
  function iconSign(ids) {
    return signTex(function (x, w, hh) {
      x.fillStyle = '#fbf5e4'; x.fillRect(0, 0, w, hh); x.strokeStyle = '#9b1b1b'; x.lineWidth = 14; x.strokeRect(7, 7, w - 14, hh - 14);
      var n = ids.length, step = (w - 40) / n;
      ids.forEach(function (id, i) { food(x, id, 20 + step * (i + .5), hh / 2 + 4, Math.min(150, step * .9)); });
    });
  }
  function wordSign(text, sub) {
    return signTex(function (x, w, hh) {
      x.fillStyle = '#9b1b1b'; x.fillRect(0, 0, w, hh); x.strokeStyle = '#e3a72f'; x.lineWidth = 10; x.strokeRect(10, 10, w - 20, hh - 20);
      x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = 'italic 112px Georgia, "Times New Roman", serif';
      x.fillText(text, w / 2 - (sub ? 50 : 0), hh / 2 + 6);
      if (sub) { x.fillStyle = '#e3a72f'; x.beginPath(); x.arc(w - 110, hh / 2, 56, 0, 7); x.fill(); x.fillStyle = '#9b1b1b'; x.font = 'bold 84px "Segoe UI", sans-serif'; x.fillText(sub, w - 110, hh / 2 + 4); }
    });
  }
  function priceTex(n) {
    return signTex(function (x, w, hh) {
      x.fillStyle = '#ffe14d'; x.fillRect(0, 0, w, hh); x.strokeStyle = '#c99a00'; x.lineWidth = 6; x.strokeRect(3, 3, w - 6, hh - 6);
      x.fillStyle = '#1a1a1a'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = 'bold 82px "Segoe UI", sans-serif'; x.fillText(n + ',00 €', w / 2, hh / 2 + 4);
    }, 256, 128);
  }

  /* ---- one food item (base on y = 0, centred). Sizes are a little larger than life so they read from the aisle. */
  var FOOT = { manzanas: [.14, .14], tomates: [.14, .14], fruta: [.2, .2], verduras: [.24, .22], pan: [.36, .18], postre: [.34, .34], leche: [.11, .11],
    queso: [.36, .34], huevos: [.36, .17], arroz: [.17, .09], carne: [.27, .2], pollo: [.32, .25], pescado: [.48, .17] };
  function item(id) {
    var g = new THREE.Group(), r;
    if (id === 'manzanas') {
      // a crate of red apples and a crate of green apples; matte skin, brown stem, green leaf
      var tone = item.tone === 1 ? ['#8fc23a', '#a3cc45', '#7fb532'] : ['#a8121b', '#b8202a', '#8f1418', '#c0392b'];
      r = .068; M(G.apple, mat(tone[Math.floor(rnd() * tone.length)], .62), r, r * 1.05, r, 0, 0, 0, jit(.15), rnd() * 6, jit(.15), g);
      M(G.can, mat('#5a3a1a', .8), .006, .045, .006, .004, r * 1.05, 0, 0, 0, .3, g);
      M(G.sph, mat('#3d8b2f', .6), .028, .006, .013, .022, r * 1.1, 0, 0, 0, -.35, g);
    } else if (id === 'tomates') {
      // tomatoes: bright orange-red, shiny, squat, with a big green star on top
      r = .066; M(G.sph, mat('#f2361b', .14), r, r * .72, r, 0, r * .72, 0, 0, 0, 0, g);
      for (var k = 0; k < 6; k++) { var a = k * 1.0472; M(G.sph, mat('#2f8a2a', .6), .036, .006, .011, Math.cos(a) * .026, r * 1.42, Math.sin(a) * .026, 0, -a, -.25, g); }
      M(G.can, mat('#2f8a2a', .6), .007, .025, .007, 0, r * 1.5, 0, 0, 0, 0, g);
    } else if (id === 'fruta') {
      var t = rnd();
      if (t < .4) M(G.sph, mat('#f08a1c', .75), .068, .066, .068, 0, .066, 0, 0, 0, 0, g);                 // naranja
      else if (t < .7) { var b = M(G.banana, mat('#f2d23a', .55), .11, .11, .16, 0, .03, 0, Math.PI / 2, rnd() * 6, 0, g); b.position.y = .03; } // plátanos
      else { M(G.sph, mat('#9cc23a', .5), .055, .055, .055, 0, .055, 0, 0, 0, 0, g); M(G.sph, mat('#9cc23a', .5), .037, .045, .037, 0, .125, 0, 0, 0, 0, g); } // pera
    } else if (id === 'verduras') {
      var v = rnd();
      if (v < .35) { M(G.lettuce, mat('#5fa83e', .7, 0, { flatShading: true }), .1, .085, .1, 0, .085, 0, 0, rnd() * 6, 0, g); M(G.lettuce, mat('#8cc45a', .7, 0, { flatShading: true }), .07, .07, .07, 0, .12, 0, 0, 0, 0, g); }
      else if (v < .7) { var cg = new THREE.Group(); cg.rotation.y = rnd() * 6; g.add(cg); for (var c = 0; c < 3; c++) { M(G.cone, mat('#f07c1e', .6), .026, .22, .026, (c - 1) * .05, .03, 0, 0, 0, Math.PI / 2, cg); M(G.cone, mat('#3d8b2f', .7), .02, .08, .02, (c - 1) * .05 - .14, .03, 0, 0, 0, -Math.PI / 2, cg); } }
      else { M(G.can, mat('#7fae4c', .7), .025, .1, .025, 0, .05, 0, 0, 0, 0, g); [[0, .13, 0, .06], [.05, .11, .02, .045], [-.05, .11, -.01, .045], [.01, .11, .05, .045], [-.01, .11, -.05, .045]].forEach(function (p) { M(G.sph, mat('#2f6e2e', .9), p[3], p[3] * .8, p[3], p[0], p[1], p[2], 0, 0, 0, g); }); }
    } else if (id === 'pan') {
      if (rnd() < .55) M(G.cap, mat('#cf8c44', .85), .07, .14, .06, 0, .06, 0, 0, 0, Math.PI / 2, g);   // loaf, lying down
      else M(G.cap, mat('#d9a258', .85), .035, .16, .035, 0, .035, 0, 0, 0, Math.PI / 2, g);            // baguette
      for (var s = -1; s <= 1; s++) M(G.box, mat('#f1d29a', .9), .012, .006, .05, s * .06, .1, 0, 0, .5, 0, g).visible = g.children[0].scale.x > .05;
    } else if (id === 'postre') {
      M(G.cyl, mat('#ffffff', .3), .16, .01, .16, 0, .005, 0, 0, 0, 0, g);
      M(G.cyl, mat('#f4e0bb', .7), .13, .1, .13, 0, .06, 0, 0, 0, 0, g);
      M(G.cyl, mat('#7a3e1d', .8), .131, .018, .131, 0, .06, 0, 0, 0, 0, g);
      M(G.cyl, mat('#f3a3bf', .4), .133, .025, .133, 0, .12, 0, 0, 0, 0, g);
      for (var q = 0; q < 7; q++) { var aa = q * Math.PI * 2 / 7; M(G.sph, mat('#c3121d', .25), .016, .016, .016, Math.cos(aa) * .095, .145, Math.sin(aa) * .095, 0, 0, 0, g); }
    } else if (id === 'leche') {
      var mm = item.milkMat || (item.milkMat = [texMat(TX.milk, .5), mat('#ffffff', .5)]);
      M(G.carton, mm, .09, .2, .09, 0, 0, 0, 0, 0, 0, g);
    } else if (id === 'queso') {
      if (rnd() < .5) { M(G.cyl, mat('#f2c23a', .55), .16, .11, .16, 0, .055, 0, 0, 0, 0, g); M(G.cyl, mat('#c98f16', .6), .161, .025, .161, 0, .1, 0, 0, 0, 0, g); }
      else { var w = M(G.wedge, mat('#f5c842', .55), .17, .11, .17, 0, .055, 0, 0, rnd() * 6, 0, g); w.material.side = THREE.DoubleSide; }
    } else if (id === 'huevos') {
      M(G.box, mat('#b99c76', .95), .34, .05, .15, 0, .025, 0, 0, 0, 0, g);
      M(G.box, mat('#a88b66', .95), .34, .1, .01, 0, .1, -.08, -.35, 0, 0, g);
      for (var ex = 0; ex < 6; ex++) for (var ez = 0; ez < 2; ez++) M(G.lsph, mat(rnd() < .5 ? '#fbf3e4' : '#ead2b0', .45), .022, .03, .022, -.135 + ex * .054, .06, -.033 + ez * .066, 0, 0, 0, g);
    } else if (id === 'arroz') {
      var rm = item.riceMat || (item.riceMat = texMat(TX.rice, .8));
      if (item.sack) {   // an open sack, rolled down, heaped with rice
        M(G.cyl, mat('#b89a64', 1), .11, .26, .11, 0, .13, 0, 0, 0, 0, g);
        M(G.cyl, mat('#a3854f', 1), .118, .04, .118, 0, .25, 0, 0, 0, 0, g);
        var gm = item.grainMat || (item.grainMat = texMat(TX.grains, .7));
        M(G.sph, gm, .105, .06, .105, 0, .26, 0, 0, 0, 0, g);
      } else {
        M(G.box, rm, .16, .24, .07, 0, .12, 0, 0, 0, 0, g);
        M(G.box, mat('#8f2620', .8), .16, .02, .05, 0, .245, 0, 0, 0, 0, g);
      }
    } else if (id === 'carne') {
      M(G.box, mat('#f4f4f2', .35), .25, .015, .18, 0, .0075, 0, 0, 0, 0, g);
      var sm = item.steakMat || (item.steakMat = texMat(TX.steak, .45));
      M(G.cyl, sm, .1, .025, .07, 0, .028, 0, 0, rnd() * .6, 0, g);
      M(G.cyl, mat('#f3e0d0', .5), .101, .02, .071, 0, .026, 0, 0, g.children[1].rotation.y, 0, g).scale.set(.104, .02, .074);
    } else if (id === 'pollo') {
      M(G.box, mat('#f4f4f2', .35), .3, .015, .22, 0, .0075, 0, 0, 0, 0, g);
      M(G.sph, mat('#cf7f2f', .4), .1, .075, .12, 0, .08, 0, 0, 0, 0, g);
      M(G.cap, mat('#c4722a', .45), .03, .05, .03, .08, .07, .08, .9, 0, -.5, g);
      M(G.cap, mat('#c4722a', .45), .03, .05, .03, -.08, .07, .08, .9, 0, .5, g);
    } else if (id === 'pescado') {
      var fm = mat('#9fb9cb', .28, .45);
      M(G.sph, fm, .2, .045, .065, 0, .045, 0, 0, 0, 0, g);
      M(G.cone, fm, .06, .09, .015, .23, .045, 0, 0, 0, Math.PI / 2, g).scale.set(.06, .09, .012);
      M(G.sph, mat('#58748a', .4, .3), .17, .02, .045, 0, .07, 0, 0, 0, 0, g);
      M(G.sph, mat('#111111', .2), .012, .012, .012, -.15, .055, .04, 0, 0, 0, g);
    }
    return g;
  }

  /* ---- bake: identical meshes become one InstancedMesh (thousands of apples, one draw call) */
  function bake(root) {
    root.updateMatrixWorld(true);
    var buckets = {}, order = [];
    root.traverse(function (o) {
      if (!o.isMesh || o.isInstancedMesh || o.userData.keep || !o.visible) return;
      var k = o.geometry.uuid + '|' + (Array.isArray(o.material) ? o.material.map(function (m) { return m.uuid; }).join(',') : o.material.uuid);
      if (!buckets[k]) { buckets[k] = []; order.push(k); }
      buckets[k].push(o);
    });
    order.forEach(function (k) {
      var list = buckets[k]; if (list.length < 3) return;
      var im = new THREE.InstancedMesh(list[0].geometry, list[0].material, list.length);
      list.forEach(function (o, i) { im.setMatrixAt(i, o.matrixWorld); o.parent.remove(o); });
      im.instanceMatrix.needsUpdate = true; im.computeBoundingSphere(); root.add(im);
    });
  }

  /* ---- fill a rectangle (local coords, on y) with copies of a food */
  function fill(grp, id, x0, x1, z0, z1, y, layers, yaw) {
    var f = FOOT[id], nx = Math.max(1, Math.floor((x1 - x0) / f[0])), nz = Math.max(1, Math.floor((z1 - z0) / f[1]));
    var dx = (x1 - x0) / nx, dz = (z1 - z0) / nz;
    for (var L = 0; L < (layers || 1); L++) {
      var off = L ? .5 : 0, mx = L ? nx - 1 : nx, mz = L ? nz - 1 : nz;
      for (var i = 0; i < mx; i++) for (var j = 0; j < mz; j++) {
        var it = item(id); it.position.set(x0 + dx * (i + .5 + off) + jit(dx * .08), y + L * f[0] * .55, z0 + dz * (j + .5 + off) + jit(dz * .08));
        if (yaw != null) it.rotation.y = yaw + jit(.12); else it.rotation.y = jit(.25);
        grp.add(it);
      }
    }
  }

  /* ------------------------------------------------------------------ the store */
  function Store(game) {
    var scene = new THREE.Scene(), self = this;
    scene.background = new THREE.Color('#ece6d8');
    this.scene = scene; this.boxes = []; this.proxies = []; this.blockers = [];
    seed = 7;
    // light
    scene.add(new THREE.HemisphereLight('#fffaf0', '#a89880', 1.9));
    var sun = new THREE.DirectionalLight('#ffffff', 1.3); sun.position.set(6, 10, 9); scene.add(sun);
    var fill2 = new THREE.DirectionalLight('#fff4e0', .55); fill2.position.set(-8, 6, -4); scene.add(fill2);
    // floor, ceiling, walls
    M(G.plane, texMat(TX.floor, .35), SW, SD, 1, SW / 2, 0, SD / 2, -Math.PI / 2, 0, 0, scene);
    M(G.plane, mat('#f4f1e8', .9, 0, { emissive: '#e9e4d8', emissiveIntensity: .75 }), SW, SD, 1, SW / 2, WALL_H, SD / 2, Math.PI / 2, 0, 0, scene);
    for (var lx = 2.5; lx < SW; lx += 3.4) for (var lz = 2; lz < SD; lz += 3) M(G.box, mat('#ffffff', 1, 0, { emissive: '#fffbef', emissiveIntensity: 1 }), 1.3, .03, .5, lx, WALL_H - .02, lz, 0, 0, 0, scene);
    var wallM = mat('#f2e6cc', .9), az = TX.azulejo.clone(); az.needsUpdate = true;
    function wall(x, z, len, ry) {
      M(G.plane, wallM, len, WALL_H, 1, x, WALL_H / 2, z, 0, ry, 0, scene);
      var t = TX.azulejo.clone(); t.needsUpdate = true; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(len / .6, 1);
      M(G.plane, texMat(t, .3), len, .6, 1, x, 2.55, z, 0, ry, 0, scene).position.add(new THREE.Vector3(Math.sin(ry) * .01, 0, Math.cos(ry) * .01));
      M(G.plane, mat('#9b1b1b', .6), len, .12, 1, x, 2.19, z, 0, ry, 0, scene).position.add(new THREE.Vector3(Math.sin(ry) * .01, 0, Math.cos(ry) * .01));
    }
    wall(SW / 2, 0, SW, 0); wall(SW / 2, SD, SW, Math.PI); wall(0, SD / 2, SD, Math.PI / 2); wall(SW, SD / 2, SD, -Math.PI / 2);
    // front doors (glass, daylight behind)
    M(G.plane, mat('#cfe6f2', .1, 0, { emissive: '#dff0fa', emissiveIntensity: .9 }), 4.2, 2.6, 1, 17.2, 1.3, SD - .02, 0, Math.PI, 0, scene);
    for (var d = 0; d < 3; d++) M(G.box, mat('#8a8f96', .3, .8), .08, 2.7, .08, 15.1 + d * 2.1, 1.35, SD - .05, 0, 0, 0, scene);
    M(G.box, mat('#8a8f96', .3, .8), 4.3, .1, .1, 17.2, 2.65, SD - .05, 0, 0, 0, scene);
    // big sign on the back wall (a module word)
    var bs = signTex(function (x, w, hh) { x.fillStyle = '#fbf5e4'; x.fillRect(0, 0, w, hh); x.fillStyle = '#9b1b1b'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = 'bold 150px Georgia, serif'; x.fillText('SUPERMERCADO', w / 2, hh / 2 + 8); x.strokeStyle = '#e3a72f'; x.lineWidth = 12; x.strokeRect(14, 14, w - 28, hh - 28); }, 1400, 240);
    M(G.plane, texMat(bs, .7), 6.4, 1.1, 1, 10.5, 4.08, .03, 0, 0, 0, scene);

    // ---- fixtures. Each is built facing +z in its own space, then placed and turned.
    function place(grp, x, z, ry, w, dpt) {
      grp.position.set(x, 0, z); grp.rotation.y = ry; scene.add(grp);
      var sw = Math.abs(Math.round(Math.sin(ry))) ? dpt : w, sd = Math.abs(Math.round(Math.sin(ry))) ? w : dpt;
      self.boxes.push({ x0: x - sw / 2, x1: x + sw / 2, z0: z - sd / 2, z1: z + sd / 2 });
    }
    function proxy(grp, id, x, y, z, w, hh, dd) {
      var p = M(G.box, new THREE.MeshBasicMaterial({ visible: false }), w, hh, dd, x, y, z, 0, 0, 0, grp);
      p.userData.food = id; p.userData.keep = true; self.proxies.push(p); return p;
    }
    function hangSign(tex, x, y, z, ry, w) {
      var g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; scene.add(g);
      var hh = w * tex.image.height / tex.image.width;
      M(G.box, texMat(tex, .7), w, hh, .03, 0, 0, 0, 0, 0, 0, g);
      M(G.can, mat('#777777', .4, .8), .008, WALL_H - y - hh / 2, .008, -w * .4, (WALL_H - y + hh / 2) / 2, 0, 0, 0, 0, g);
      M(G.can, mat('#777777', .4, .8), .008, WALL_H - y - hh / 2, .008, w * .4, (WALL_H - y + hh / 2) / 2, 0, 0, 0, 0, g);
      return g;
    }
    function priceTag(grp, id, x, y, z) { M(G.plane, texMat(priceTex(PRICE[id]), .5), .16, .08, 1, x, y, z, -.2, 0, 0, grp).userData.keep = true; }

    // produce stands (left wall)
    function produce(id, x, z) {
      var g = new THREE.Group(), W = 2.3, D = 1.15, wood = texMat(TX.wood, .8);
      M(G.box, mat('#6b4a24', .8), W, .6, D, 0, .3, 0, 0, 0, 0, g);
      M(G.box, mat('#2f6b3a', .7), W, 1.25, .08, 0, 1.2, -D / 2 + .04, 0, 0, 0, g);       // green back board
      var tilt = new THREE.Group(); tilt.position.set(0, .78, .02); tilt.rotation.x = .3; g.add(tilt);
      [-W / 4, W / 4].forEach(function (cx, ci) {
        item.tone = ci;
        var cw = W / 2 - .06, cd = D - .14;
        M(G.box, wood, cw, .03, cd, cx, 0, 0, 0, 0, 0, tilt);
        M(G.box, wood, cw, .14, .03, cx, .07, cd / 2, 0, 0, 0, tilt); M(G.box, wood, cw, .14, .03, cx, .07, -cd / 2, 0, 0, 0, tilt);
        M(G.box, wood, .03, .14, cd, cx - cw / 2, .07, 0, 0, 0, 0, tilt); M(G.box, wood, .03, .14, cd, cx + cw / 2, .07, 0, 0, 0, 0, tilt);
        fill(tilt, id, cx - cw / 2 + .03, cx + cw / 2 - .03, -cd / 2 + .03, cd / 2 - .03, .015, 2);
      });
      item.tone = 0;
      M(G.box, mat('#ffffff', .5), W, .05, .02, 0, .64, D / 2 + .01, 0, 0, 0, g);
      priceTag(g, id, 0, .64, D / 2 + .03);
      proxy(g, id, 0, .95, .05, W, .55, D);
      place(g, x, z, Math.PI / 2, W, D);
      hangSign(iconSign([id]), x + 1.0, 2.5, z, Math.PI / 2, 1.6);
    }
    produce('manzanas', .62, 3.2); produce('tomates', .62, 5.7); produce('fruta', .62, 8.2); produce('verduras', .62, 10.7);

    // dairy chillers (back wall)
    function chiller(id, x) {
      var g = new THREE.Group(), W = 2.7, D = .85, white = mat('#f6f7f8', .35, .1), ys = [.32, .72, 1.12, 1.52];
      M(G.box, white, W, 2.15, .06, 0, 1.075, -D / 2 + .03, 0, 0, 0, g);
      M(G.box, white, .06, 2.15, D, -W / 2 + .03, 1.075, 0, 0, 0, 0, g); M(G.box, white, .06, 2.15, D, W / 2 - .03, 1.075, 0, 0, 0, 0, g);
      M(G.box, white, W, .22, D, 0, 2.06, 0, 0, 0, 0, g);
      M(G.box, mat('#ffffff', 1, 0, { emissive: '#e8f4ff', emissiveIntensity: 1.2 }), W - .1, .03, .06, 0, 1.94, D / 2 - .12, 0, 0, 0, g);
      M(G.box, mat('#2f68c2', .4), W, .2, .04, 0, .1, D / 2 - .02, 0, 0, 0, g);
      M(G.box, mat('#dfeaf2', .6), W - .12, 2.0, .01, 0, 1.0, -D / 2 + .065, 0, 0, 0, g);
      ys.forEach(function (y) {
        M(G.box, mat('#cfd6dc', .3, .5), W - .12, .025, D - .12, 0, y, -.02, 0, 0, 0, g);
        M(G.box, mat('#ffffff', .5), W - .12, .05, .015, 0, y + .01, D / 2 - .07, 0, 0, 0, g);
        fill(g, id, -W / 2 + .1, W / 2 - .1, -D / 2 + .12, D / 2 - .14, y + .013, 1, id === 'queso' ? null : 0);
      });
      priceTag(g, id, 0, ys[1] + .01, D / 2 - .06);
      proxy(g, id, 0, 1.0, 0, W, 1.6, D);
      place(g, x, D / 2, 0, W, D);
      hangSign(iconSign([id]), x, 2.5, D + .5, 0, 1.6);
    }
    chiller('leche', 4.8); chiller('queso', 7.7); chiller('huevos', 10.6);

    // bakery shelves (back wall, right)
    function bakery(id, x) {
      var g = new THREE.Group(), W = 2.7, D = .7, wood = texMat(TX.wood, .75), ys = [.35, .8, 1.25, 1.7];
      M(G.box, mat('#7a5530', .8), W, 2.1, .05, 0, 1.05, -D / 2 + .025, 0, 0, 0, g);
      M(G.box, wood, .06, 2.1, D, -W / 2 + .03, 1.05, 0, 0, 0, 0, g); M(G.box, wood, .06, 2.1, D, W / 2 - .03, 1.05, 0, 0, 0, 0, g);
      M(G.box, mat('#6b4a24', .8), W, .3, D, 0, .15, 0, 0, 0, 0, g);
      ys.forEach(function (y) {
        M(G.box, wood, W - .12, .03, D - .06, 0, y, 0, 0, 0, 0, g);
        fill(g, id, -W / 2 + .1, W / 2 - .1, -D / 2 + .1, D / 2 - .06, y + .015, 1, 0);
      });
      priceTag(g, id, 0, ys[1] - .01, D / 2 + .01);
      proxy(g, id, 0, 1.05, 0, W, 1.6, D);
      place(g, x, D / 2, 0, W, D);
      hangSign(iconSign([id]), x, 2.5, D + .5, 0, 1.6);
    }
    bakery('pan', 14.3); bakery('postre', 17.2);

    // cold counters (right wall): meat, chicken, fish on ice behind glass
    function counter(id, z) {
      var g = new THREE.Group(), W = 3.0, D = 1.1;
      M(G.box, mat('#f4f4f2', .4), W, .82, D, 0, .41, 0, 0, 0, 0, g);
      M(G.box, mat('#9a9fa6', .3, .8), W, .06, D + .02, 0, .1, 0, 0, 0, 0, g);
      M(G.box, mat('#9b1b1b', .5), W, .14, .02, 0, .65, D / 2 + .005, 0, 0, 0, g);
      var bed = M(G.box, texMat(TX.ice, .3), W - .1, .04, D - .25, 0, .84, -.08, 0, 0, 0, g);
      fill(g, id, -W / 2 + .12, W / 2 - .12, -D / 2 + .12, D / 2 - .3, .86, 1, id === 'pescado' ? 0 : null);
      var glass = M(G.box, new THREE.MeshPhysicalMaterial({ color: '#dff3ff', roughness: .05, transmission: 0, transparent: true, opacity: .16, depthWrite: false }), W, .5, .01, 0, 1.1, D / 2 - .14, -.45, 0, 0, g);
      glass.userData.keep = true;
      M(G.box, mat('#9a9fa6', .3, .8), W, .03, .35, 0, 1.34, -.15, 0, 0, 0, g);
      M(G.box, mat('#f4f4f2', .4), W, 1.5, .08, 0, 1.6, -D / 2 + .04, 0, 0, 0, g);
      priceTag(g, id, 0, .74, D / 2 + .02);
      proxy(g, id, 0, 1.0, -.1, W, .45, D - .2);
      place(g, SW - D / 2, z, -Math.PI / 2, W, D);
      hangSign(iconSign([id]), SW - D - .5, 2.5, z, -Math.PI / 2, 1.6);
    }
    counter('carne', 3.4); counter('pollo', 6.7); counter('pescado', 10.0);

    // gondolas (two double-sided runs of shelves in the middle; rice on one face, plain boxes and tins elsewhere)
    var PAL = ['#c9472f', '#2f68c2', '#e3a72f', '#3c8d5a', '#7a4e9e', '#d7743a', '#2c9aa0', '#b7323f', '#efe2c0', '#5a6b7c'];
    var decor = { box: [], can: [], label: [] };
    function gondola(x, z0, z1, special) {
      var L = z1 - z0, g = new THREE.Group(), D = 1.1, ys = [.14, .54, .94, 1.34, 1.74];
      M(G.box, mat('#d9d6cf', .5, .3), L, 1.95, .06, 0, .975, 0, 0, 0, 0, g);
      M(G.box, mat('#3b3f46', .5, .4), L, .12, D, 0, .06, 0, 0, 0, 0, g);
      M(G.box, mat('#9b1b1b', .5), .06, 2.1, D, -L / 2, 1.05, 0, 0, 0, 0, g); M(G.box, mat('#9b1b1b', .5), .06, 2.1, D, L / 2, 1.05, 0, 0, 0, 0, g);
      [-1, 1].forEach(function (side) {
        ys.forEach(function (y, si) {
          M(G.box, mat('#c8c5be', .4, .4), L - .08, .025, D / 2 - .05, 0, y, side * D / 4, 0, 0, 0, g);
          M(G.box, mat('#ffffff', .5), L - .08, .05, .015, 0, y + .005, side * (D / 2 - .02), 0, 0, 0, g);
          var x = -L / 2 + .1;
          while (x < L / 2 - .15) {
            var sp = special && special.side === side && x > special.a && x < special.b;
            if (sp && si === 0) {   // bottom shelf: open sacks of rice
              item.sack = true; var sk = item(special.id); item.sack = false;
              sk.position.set(x + .13, y + .013, side * .25); g.add(sk); x += .26; continue;
            }
            if (sp) {
              var it = item(special.id); it.position.set(x + .09, y + .013, side * .3); it.rotation.y = side < 0 ? Math.PI : 0; g.add(it);
              var it2 = item(special.id); it2.position.set(x + .09, y + .013, side * .16); it2.rotation.y = it.rotation.y; g.add(it2);
              x += .19; continue; }
            var col = PAL[Math.floor(rnd() * PAL.length)], n = 2 + Math.floor(rnd() * 4), tall = rnd();
            for (var k = 0; k < n && x < L / 2 - .15; k++) {
              if (tall < .6) { var bw = .12 + (tall * .1), bh = .2 + tall * .2; decor.box.push([g, x + bw / 2, y + .013 + bh / 2, side * .3, bw, bh, .14, col]); x += bw + .01; }
              else { decor.can.push([g, x + .045, y + .013 + .06, side * .3, col]); x += .1; }
            }
            x += .04;
          }
        });
      });
      place(g, x, (z0 + z1) / 2, Math.PI / 2, L, D);
      g.children[0].userData.keep = true; self.blockers.push(g.children[0]);
      if (special) {
        var p = proxy(g, special.id, (special.a + special.b) / 2, .95, special.side * .3, special.b - special.a, 1.8, .45);
        for (var t = 0; t < 2; t++) priceTag(g, special.id, (special.a + special.b) / 2 + (t ? .5 : -.5), ys[2] + .01, special.side * (D / 2 - .005));
      }
      return g;
    }
    gondola(7.0, 3.6, 10.2, null);
    gondola(13.6, 3.6, 10.2, { id: 'arroz', side: -1, a: -.4, b: 1.6 });
    hangSign(iconSign(['arroz']), 12.4, 2.5, 6.3, Math.PI / 2, 1.6);
    // decor boxes and tins as instanced meshes with their own colours
    function decorBuild() {
      var dummy = new THREE.Object3D(), col = new THREE.Color();
      var ib = new THREE.InstancedMesh(G.box, mat('#ffffff', .55), decor.box.length);
      decor.box.forEach(function (b, i) {
        b[0].updateMatrixWorld(true); dummy.position.set(b[1], b[2], b[3]); dummy.scale.set(b[4], b[5], b[6]); dummy.rotation.set(0, 0, 0); dummy.updateMatrix();
        ib.setMatrixAt(i, new THREE.Matrix4().multiplyMatrices(b[0].matrixWorld, dummy.matrix)); ib.setColorAt(i, col.set(b[7]));
      });
      var ic = new THREE.InstancedMesh(G.can, mat('#ffffff', .35, .3), decor.can.length), il = new THREE.InstancedMesh(G.can, mat('#b9bec4', .25, .9), decor.can.length * 2);
      decor.can.forEach(function (c, i) {
        dummy.position.set(c[1], c[2], c[3]); dummy.scale.set(.042, .08, .042); dummy.updateMatrix();
        ic.setMatrixAt(i, new THREE.Matrix4().multiplyMatrices(c[0].matrixWorld, dummy.matrix)); ic.setColorAt(i, col.set(c[4]));
        [-1, 1].forEach(function (s, k) { dummy.position.set(c[1], c[2] + s * .05, c[3]); dummy.scale.set(.043, .02, .043); dummy.updateMatrix(); il.setMatrixAt(i * 2 + k, new THREE.Matrix4().multiplyMatrices(c[0].matrixWorld, dummy.matrix)); });
      });
      [ib, ic, il].forEach(function (m) { m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; m.computeBoundingSphere(); scene.add(m); });
    }
    scene.updateMatrixWorld(true); decorBuild();

    // checkouts (front left): counter with a belt, a register, a cashier, and a "la caja" sign
    TILLS.forEach(function (cx, n) {
      var g = new THREE.Group(), L = 2.4;
      M(G.box, mat('#6b4a24', .7), .8, .86, L, 0, .43, 0, 0, 0, 0, g);
      M(G.box, texMat(TX.belt, .6), .55, .02, L - .5, .05, .87, .2, 0, 0, 0, g);
      M(G.box, mat('#d9d6cf', .4, .4), .8, .03, .45, 0, .875, -L / 2 + .25, 0, 0, 0, g);
      M(G.box, mat('#30343a', .5), .35, .18, .3, -.2, .97, -.65, 0, 0, 0, g);
      M(G.box, mat('#1a1d22', .3), .3, .2, .02, -.12, 1.15, -.65, 0, -1.2, -.2, g);
      M(G.box, mat('#9fdcff', .2, 0, { emissive: '#5fb6e8', emissiveIntensity: .6 }), .26, .16, .005, -.11, 1.15, -.65, 0, -1.2, -.2, g);
      place(g, cx, 13.2, 0, .8, L);
      // cashier (behind the counter, facing the lane)
      var p = new THREE.Group(); p.position.set(cx - .75, 0, 12.9); p.rotation.y = Math.PI / 2; scene.add(p);
      var shirt = mat(['#2f6b3a', '#2f68c2', '#9b1b1b'][n], .7);
      M(G.cyl, mat('#2b2d33', .8), .17, .85, .15, 0, .43, 0, 0, 0, 0, p);
      M(G.cap, shirt, .2, .2, .16, 0, 1.18, 0, 0, 0, 0, p);
      M(G.box, mat('#f2e6cc', .7), .34, .4, .02, 0, 1.12, .16, 0, 0, 0, p);   // apron
      M(G.cyl, mat(['#d9a37a', '#8d5a3b', '#f1c9a5'][n], .6), .05, .1, .05, 0, 1.6, 0, 0, 0, 0, p);
      M(G.sph, mat(['#d9a37a', '#8d5a3b', '#f1c9a5'][n], .6), .12, .14, .12, 0, 1.76, 0, 0, 0, 0, p);
      M(G.sph, mat(['#3a2410', '#1b1b1b', '#7a4a1d'][n], .8), .125, .1, .125, 0, 1.84, -.02, 0, 0, 0, p);
      M(G.sph, mat('#1b1b1b', .3), .015, .015, .015, -.04, 1.78, .11, 0, 0, 0, p); M(G.sph, mat('#1b1b1b', .3), .015, .015, .015, .04, 1.78, .11, 0, 0, 0, p);
      M(G.cap, shirt, .055, .1, .055, -.22, 1.3, .06, .25, 0, .12, p); M(G.cap, shirt, .055, .1, .055, .22, 1.3, .06, .25, 0, -.12, p);
      M(G.sph, mat(['#d9a37a', '#8d5a3b', '#f1c9a5'][n], .6), .045, .045, .045, -.25, 1.04, .13, 0, 0, 0, p); M(G.sph, mat(['#d9a37a', '#8d5a3b', '#f1c9a5'][n], .6), .045, .045, .045, .25, 1.04, .13, 0, 0, 0, p);
      self.boxes.push({ x0: cx - 1.05, x1: cx - .45, z0: 12.6, z1: 13.25 });
      var ar = new THREE.Group(), am = mat('#ffc21a', .4, 0, { emissive: '#ffb000', emissiveIntensity: .7 });
      M(G.cone, am, .2, .34, .2, 0, 0, 0, Math.PI, 0, 0, ar); M(G.can, am, .065, .36, .065, 0, .34, 0, 0, 0, 0, ar);
      ar.position.set(cx - .75, 2.45, 12.9); ar.visible = false; ar.traverse(function (o) { o.userData.keep = true; });
      scene.add(ar); (self.arrows = self.arrows || []).push(ar);
      hangSign(wordSign('la caja', String(n + 1)), cx + .3, 2.75, 13.2, 0, 1.4);
    });
    // walls as boxes, so the cart stays in the store
    this.boxes.push({ x0: -1, x1: 0, z0: -1, z1: SD + 1 }, { x0: SW, x1: SW + 1, z0: -1, z1: SD + 1 }, { x0: -1, x1: SW + 1, z0: -1, z1: 0 }, { x0: -1, x1: SW + 1, z0: SD, z1: SD + 1 });
    bake(scene);

    // highlight for the food you are pointing at
    this.hlBox = new THREE.Box3(); this.hl = new THREE.Box3Helper(this.hlBox, new THREE.Color('#ffc21a')); this.hl.visible = false; scene.add(this.hl);
    this.glow = M(G.box, new THREE.MeshBasicMaterial({ color: '#ffd24a', transparent: true, opacity: .16, depthWrite: false }), 1, 1, 1, 0, 0, 0, 0, 0, 0, scene); this.glow.visible = false;
  }

  /* ---- the shopper: a body that turns, a camera that looks up and down, and the cart in front */
  function Shopper(scene) {
    this.body = new THREE.Group(); scene.add(this.body);
    this.cam = new THREE.PerspectiveCamera(68, 16 / 9, .05, 60); this.cam.position.set(0, EYE, 0); this.body.add(this.cam);
    var cart = new THREE.Group(); cart.position.set(0, 0, -.65); this.body.add(cart); this.cart = cart;
    var chrome = mat('#c9d0d6', .25, .9), wireM = new THREE.MeshStandardMaterial({ map: TX.wire, alphaTest: .5, side: THREE.DoubleSide, roughness: .3, metalness: .8, color: '#dfe5ea' });
    var W = .58, L = .82, H = .42, y0 = .58, zb = -.18;   // basket from z = zb to zb - L
    M(G.plane, wireM, W, L, 1, 0, y0, zb - L / 2, -Math.PI / 2, 0, 0, cart);
    M(G.plane, wireM, L, H, 1, -W / 2, y0 + H / 2, zb - L / 2, 0, Math.PI / 2, 0, cart);
    M(G.plane, wireM, L, H, 1, W / 2, y0 + H / 2, zb - L / 2, 0, Math.PI / 2, 0, cart);
    M(G.plane, wireM, W, H, 1, 0, y0 + H / 2, zb - L, 0, 0, 0, cart);
    M(G.plane, wireM, W, H, 1, 0, y0 + H / 2, zb, 0, 0, 0, cart);
    // top rim
    M(G.can, chrome, .012, W, .012, 0, y0 + H, zb, 0, 0, Math.PI / 2, cart); M(G.can, chrome, .012, W, .012, 0, y0 + H, zb - L, 0, 0, Math.PI / 2, cart);
    M(G.can, chrome, .012, L, .012, -W / 2, y0 + H, zb - L / 2, Math.PI / 2, 0, 0, cart); M(G.can, chrome, .012, L, .012, W / 2, y0 + H, zb - L / 2, Math.PI / 2, 0, 0, cart);
    // handle: red grip on two arms
    M(G.can, mat('#c3121d', .35), .026, W + .08, .026, 0, y0 + H + .08, zb + .23, 0, 0, Math.PI / 2, cart);
    [-1, 1].forEach(function (s) { M(G.can, chrome, .013, .245, .013, s * (W / 2 - .02), y0 + H + .04, zb + .115, 1.23, 0, 0, cart); });
    // lower frame
    M(G.can, chrome, .014, L, .014, -W / 2 + .05, .2, zb - L / 2, Math.PI / 2, 0, 0, cart); M(G.can, chrome, .014, L, .014, W / 2 - .05, .2, zb - L / 2, Math.PI / 2, 0, 0, cart);
    this.inCart = new THREE.Group(); this.inCart.position.set(0, y0 + .01, zb - L / 2); cart.add(this.inCart);
    this.slots = 0; this.pops = [];
  }
  Shopper.prototype.add = function (id) {
    var it = item(id), n = this.slots++, col = n % 3, row = Math.floor(n / 3) % 2, layer = Math.floor(n / 6);
    it.position.set((col - 1) * .18, layer * .12, (row ? -.02 : -.3)); it.rotation.y = jit(.5);
    it.scale.setScalar(.01); this.inCart.add(it); this.pops.push({ o: it, t: 0 });
  };
  Shopper.prototype.empty = function () { while (this.inCart.children.length) this.inCart.remove(this.inCart.children[0]); this.slots = 0; this.pops = []; };

  /* ------------------------------------------------------------------ game */
  function Game(root, cfg) {
    this.root = root; this.cfg = cfg; this.base = cfg.audioBase || '../../audio/';
    this.keys = {}; this.round = 0; this.firstTry = 0; this.total = 0;
    this.build();
  }
  Game.prototype.play = function (clip) { if (!clip) return; try { if (this.au) this.au.pause(); this.au = new Audio(this.base + clip); this.au.play(); } catch (e) {} };
  // play a clip after the one that is playing now
  Game.prototype.queue = function (clip) {
    var self = this, a = this.au;
    if (a && !a.ended && !a.paused) { var go = function () { a.removeEventListener('ended', go); a.removeEventListener('error', go); if (self.au === a) self.play(clip); }; a.addEventListener('ended', go); a.addEventListener('error', go); }
    else this.play(clip);
  };
  // a Spanish line with an English subtitle, over the store
  Game.prototype.subtitle = function (es, en, ms, big) {
    var self = this; if (this.subEl) this.subEl.remove();
    var d = h('div', 'sp-sub' + (big ? ' big' : ''), '<div class="es">' + es + '</div><div class="en">' + en + '</div>', this.stage); this.subEl = d;
    setTimeout(function () { d.style.opacity = '0'; setTimeout(function () { d.remove(); if (self.subEl === d) self.subEl = null; }, 600); }, ms || 4000);
  };
  // confetti showering down over the store
  Game.prototype.confetti = function () {
    var st = this.stage, cv = h('canvas', 'sp-confetti', null, st), x = cv.getContext('2d'), W = cv.width = st.clientWidth, H = cv.height = st.clientHeight;
    var cols = ['#9b1b1b', '#ffc21a', '#2f68c2', '#2e8b57', '#ffffff', '#f3a3bf', '#f08a1c'], ps = [], t0 = performance.now(), last = t0;
    for (var i = 0; i < 220; i++) ps.push({ x: Math.random() * W, y: -Math.random() * H * .8, vx: (Math.random() - .5) * 60, vy: 120 + Math.random() * 160, r: Math.random() * 6, vr: (Math.random() - .5) * 10, w: 7 + Math.random() * 7, hh: 4 + Math.random() * 6, c: cols[i % cols.length], sw: Math.random() * 6 });
    (function frame(t) {
      var dt = Math.min(.05, Math.max(0, (t - last) / 1000)), age = (t - t0) / 1000; last = t; x.clearRect(0, 0, W, H);
      x.globalAlpha = age > 3.6 ? Math.max(0, 1 - (age - 3.6) / .8) : 1;
      ps.forEach(function (p) {
        p.x += (p.vx + Math.sin(age * 3 + p.sw) * 40) * dt; p.y += p.vy * dt; p.r += p.vr * dt;
        x.save(); x.translate(p.x, p.y); x.rotate(p.r); x.scale(1, Math.abs(Math.cos(age * 6 + p.sw)) + .15); x.fillStyle = p.c; x.fillRect(-p.w / 2, -p.hh / 2, p.w, p.hh); x.restore();
      });
      if (age < 4.4) requestAnimationFrame(frame); else cv.remove();
    })(t0);
  };
  Game.prototype.build = function () {
    var self = this, box = h('div', 'sp', null, this.root);
    var head = h('div', 'sp-head', null, box);
    h('div', 'sp-title', (this.cfg.title || 'Vamos al supermercado') + '<small>Módulo 5 · la comida y las compras</small>', head);
    this.roundEl = h('div', 'sp-round', '', head); this.box = box;
    if (document.fullscreenEnabled && box.requestFullscreen) {
      var fs = h('button', 'sp-fs', '&#x26F6; Full screen', head); fs.type = 'button';
      fs.onclick = function () { if (document.fullscreenElement) document.exitFullscreen(); else box.requestFullscreen().catch(function () {}); };
      document.addEventListener('fullscreenchange', function () { fs.innerHTML = document.fullscreenElement === box ? '&#x2715; Exit full screen' : '&#x26F6; Full screen'; if (self.cv) self.cv.focus(); });
    }
    var body = h('div', 'sp-body', null, box);
    this.stage = h('div', 'sp-stage', null, body);
    this.loadEl = h('div', 'sp-load', 'Opening the supermarket…', this.stage);
    var side = h('div', 'sp-side', null, body); this.side = side;
    h('h5', null, 'Mi lista', side);
    this.listEl = h('ul', 'sp-list', null, side);
    this.msg = h('div', 'sp-msg', 'Push the cart with the arrow keys (or W A S D).', side);
    var pad = h('div', 'sp-pad', null, side);
    [['', null], ['&uarr;', 'up'], ['', null], ['&#8630;', 'left'], ['&darr;', 'down'], ['&#8631;', 'right']].forEach(function (b) {
      var x = h('button', null, b[0], pad); x.type = 'button'; if (!b[1]) { x.style.visibility = 'hidden'; return; }
      x.setAttribute('aria-label', { up: 'forward', down: 'back', left: 'turn left', right: 'turn right' }[b[1]]);
      var on = function (e) { e.preventDefault(); self.keys[b[1]] = true; }, off = function () { self.keys[b[1]] = false; };
      x.addEventListener('pointerdown', on); x.addEventListener('pointerup', off); x.addEventListener('pointerleave', off);
    });
    var pk = h('button', 'sp-btn', 'Pick up the food in the middle (E)', side); pk.type = 'button'; pk.onclick = function () { self.pickCenter(); if (self.cv) self.cv.focus(); };
    h('div', 'sp-keys', '<b>W / &uarr;</b> push the cart · <b>S / &darr;</b> back up<br><b>A D / &larr; &rarr;</b> turn · drag the mouse to look<br><b>Click a food</b> (or press <b>E</b>) to put it in the cart', side);
    load(function (ok) {
      self.loadEl.remove();
      if (!ok) { h('div', 'sp-load', 'This game needs 3D graphics (WebGL), which this browser has turned off.', self.stage); return; }
      try { self.start3d(); } catch (e) { h('div', 'sp-load', 'This game needs 3D graphics (WebGL), which this browser has turned off.', self.stage); if (window.console) console.error(e); return; }
      self.intro();
    });
  };
  Game.prototype.start3d = function () {
    var self = this;
    if (!G.box) { geos(); textures(); }
    var r = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: /[?&]shot=/.test(location.search) });
    r.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    r.outputColorSpace = THREE.SRGBColorSpace; r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.05;
    this.r = r; var cv = r.domElement; this.cv = cv; cv.tabIndex = 0; cv.className = 'sp-3d';
    cv.setAttribute('aria-label', 'A supermarket, seen from behind your shopping cart. Arrow keys push and turn the cart; click a food or press E to pick it up.');
    this.stage.insertBefore(cv, this.stage.firstChild);
    this.cross = h('div', 'sp-cross', null, this.stage);
    this.hint = h('div', 'sp-hint', '', this.stage); this.hint.style.display = 'none';
    this.store = new Store(this); this.me = new Shopper(this.store.scene);
    this.reset();
    this.ray = new THREE.Raycaster(); this.ptr = null;
    // the 3D view fills the whole stage: at least 16:9, and as tall as the list beside it (no empty band)
    function size() {
      var st = self.stage, w = st.clientWidth || 900, hh;
      if (document.fullscreenElement === self.box) { st.style.height = ''; hh = st.clientHeight; }
      else {
        var beside = self.side.offsetTop < st.offsetTop + 20;
        hh = Math.max(Math.round(w * 9 / 16), beside ? self.side.offsetHeight : 0);
        if (st.style.height !== hh + 'px') st.style.height = hh + 'px';
      }
      if (!w || !hh) return;
      r.setSize(w, hh, false); self.me.cam.aspect = w / hh; self.me.cam.updateProjectionMatrix();
    }
    size(); window.addEventListener('resize', size); document.addEventListener('fullscreenchange', function () { setTimeout(size, 50); });
    if (window.ResizeObserver) { var ro = new ResizeObserver(function () { size(); }); ro.observe(this.side); ro.observe(this.box); }
    var map = { ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down', ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right' };
    cv.addEventListener('keydown', function (e) {
      if (map[e.code]) { e.preventDefault(); self.keys[map[e.code]] = true; }
      else if (e.code === 'KeyE' || e.code === 'Space' || e.code === 'Enter') { e.preventDefault(); self.pickCenter(); }
    });
    cv.addEventListener('keyup', function (e) { if (map[e.code]) self.keys[map[e.code]] = false; });
    cv.addEventListener('blur', function () { self.keys = {}; });
    var down = null;
    cv.addEventListener('pointerdown', function (e) { cv.focus(); down = { x: e.clientX, y: e.clientY, moved: 0 }; try { cv.setPointerCapture(e.pointerId); } catch (er) {} });
    cv.addEventListener('pointermove', function (e) {
      var b = cv.getBoundingClientRect(); self.ptr = { x: (e.clientX - b.left) / b.width * 2 - 1, y: -(e.clientY - b.top) / b.height * 2 + 1 };
      if (down) {
        var dx = e.clientX - down.x, dy = e.clientY - down.y; down.moved += Math.abs(dx) + Math.abs(dy); down.x = e.clientX; down.y = e.clientY;
        if (down.moved > 6) { cv.classList.add('drag'); self.yaw -= dx * .005; self.pitch = Math.max(-.75, Math.min(.35, self.pitch - dy * .004)); }
      }
    });
    cv.addEventListener('pointerup', function () { if (down && down.moved <= 6 && self.target) self.pickFood(self.target.id, self.target.dist); down = null; cv.classList.remove('drag'); });
    cv.addEventListener('pointerleave', function () { if (!down) self.ptr = null; });
    // draw only while the game is on screen
    this.onScreen = true;
    if (window.IntersectionObserver) new IntersectionObserver(function (es) { self.onScreen = es[0].isIntersecting; }).observe(this.stage);
    var last = null;
    function loop(t) { if (last == null) last = t; var dt = Math.min(.05, (t - last) / 1000); last = t; if (self.onScreen) { self.step(dt); self.render(); } requestAnimationFrame(loop); }
    requestAnimationFrame(loop);
  };
  Game.prototype.reset = function () { this.pos = { x: START.x, z: START.z }; this.yaw = START.yaw; this.pitch = -.24; if (this.me) this.me.empty(); };
  Game.prototype.card = function (html) { this.closeCard(); this.cardEl = h('div', 'sp-card', html, this.stage); return this.cardEl; };
  Game.prototype.closeCard = function () { if (this.cardEl) { this.cardEl.remove(); this.cardEl = null; } };
  Game.prototype.intro = function () {
    var self = this, c = this.card('<h4>Vamos al supermercado</h4>' +
      '<p>Marta is cooking for her family on Sunday, and you are doing the shopping. Push your cart through the aisles and pick up every food on <b>your list</b> (on the right). The shelves have pictures and prices only: you have to know the words!</p>' +
      '<p><b>Round 1 · Lee y escucha:</b> the list shows each word; press 🔊 to hear it.<br><b>Round 2 · Solo escucha:</b> the list only speaks. Listen, then find the food.</p>' +
      '<p>Push with <b>W</b> or <b>&uarr;</b>, turn with <b>A D</b> or <b>&larr; &rarr;</b>, and drag the mouse to look around. <b>Click a food</b> to put it in your cart. When the cart is full, go to <b>la caja</b> (the checkouts by the doors) and pay.</p>');
    var b = h('button', 'sp-btn primary', '¡Vamos! (Let’s go!)', c); b.type = 'button';
    b.onclick = function () { self.closeCard(); self.startRound(1); self.cv.focus(); };
  };
  Game.prototype.startRound = function (n) {
    this.round = n; this.basket = []; this.paid = false;
    var pool = shuffle(FOODS);
    if (n === 1) this.list = pool.slice(0, 5);
    else { var used = {}; (this.prev || []).forEach(function (f) { used[f.id] = 1; }); this.list = pool.filter(function (f) { return !used[f.id]; }).slice(0, 5); }
    this.prev = this.list;
    this.roundEl.textContent = 'Round ' + n + ' of 2 · ' + (n === 1 ? 'Lee y escucha' : 'Solo escucha');
    this.reset();
    this.renderList(); this.say('Find the five foods on your list. Push the cart up to a shelf and <b>click the food</b>.', '');
  };
  Game.prototype.renderList = function () {
    var self = this; this.listEl.innerHTML = '';
    this.list.forEach(function (f, i) {
      var got = self.basket.indexOf(f.id) >= 0, li = h('li', got ? 'got' : '', null, self.listEl);
      var sb = h('button', 'sp-say', '&#128266;', li); sb.type = 'button'; sb.setAttribute('aria-label', 'Escuchar'); sb.onclick = function () { self.play(f.clip); if (self.cv) self.cv.focus(); };
      h('span', 'w', (self.round === 1 || got) ? f.es : (i + 1) + '. ?', li);
      if (got) h('span', 'ck', '&#10003;', li);
    });
  };
  Game.prototype.say = function (html, cls) { this.msg.className = 'sp-msg' + (cls ? ' ' + cls : ''); this.msg.innerHTML = html; };
  Game.prototype.blocked = function (x, z) {
    var fx = x - Math.sin(this.yaw) * 1.5, fz = z - Math.cos(this.yaw) * 1.5;   // front of the cart
    var mx = x - Math.sin(this.yaw) * .9, mz = z - Math.cos(this.yaw) * .9;
    return this.store.boxes.some(function (b) {
      return hit(b, x, z, .3) || hit(b, fx, fz, .3) || hit(b, mx, mz, .33);
    });
    function hit(b, px, pz, r) { var cx = Math.max(b.x0, Math.min(px, b.x1)), cz = Math.max(b.z0, Math.min(pz, b.z1)); return (px - cx) * (px - cx) + (pz - cz) * (pz - cz) < r * r; }
  };
  Game.prototype.step = function (dt) {
    var me = this.me; if (!me) return;
    // the cart's new items pop in
    me.pops = me.pops.filter(function (p) { p.t += dt * 4; var s = p.t < 1 ? 1.25 * Math.sin(p.t * Math.PI / 2) + (p.t > .8 ? 0 : 0) : 1; p.o.scale.setScalar(Math.max(.01, Math.min(1, s))); return p.t < 1; });
    var full = this.round && this.basket && this.basket.length === this.list.length && !this.paid, tt = performance.now() / 1000;
    (this.store.arrows || []).forEach(function (a, i) { a.visible = !!full; a.position.y = 2.45 + Math.sin(tt * 3 + i) * .12; a.rotation.y = tt * 1.5; });
    if (this.cardEl || !this.round) { this.place(); return; }
    var k = this.keys, mv = ((k.up ? 1 : 0) - (k.down ? 1 : 0)) * (k.down && !k.up ? 1.4 : 2.6) * dt, tn = ((k.left ? 1 : 0) - (k.right ? 1 : 0)) * 1.9 * dt;
    if (tn) { var oy = this.yaw; this.yaw += tn; if (this.blocked(this.pos.x, this.pos.z)) this.yaw = oy; }
    if (mv) {
      var nx = this.pos.x - Math.sin(this.yaw) * mv, nz = this.pos.z - Math.cos(this.yaw) * mv;
      if (!this.blocked(nx, nz)) { this.pos.x = nx; this.pos.z = nz; }
      else if (!this.blocked(nx, this.pos.z)) this.pos.x = nx;
      else if (!this.blocked(this.pos.x, nz)) this.pos.z = nz;
    }
    this.place();
    // at a checkout?
    var p = this.pos, atTill = TILLS.some(function (cx) { var s = TILL_SPOT(cx); return Math.abs(p.x - s.x) < .75 && Math.abs(p.z - s.z) < 1.1; });
    if (atTill && !this.paid) {
      if (this.basket.length === this.list.length) this.checkout();
      else if (!this.tillWarned) { this.tillWarned = true; this.say('This is <b>la caja</b>. Your cart is not full yet: find the rest of the foods on your list first.', 'no'); }
    } else this.tillWarned = false;
  };
  Game.prototype.place = function () {
    this.me.body.position.set(this.pos.x, 0, this.pos.z); this.me.body.rotation.y = this.yaw;
    this.me.cam.rotation.x = this.pitch;
    var bob = this.keys.up || this.keys.down ? Math.sin(performance.now() / 140) * .006 : 0; this.me.cam.position.y = EYE + bob;
  };
  // what food is under the mouse (or the middle of the screen)?
  Game.prototype.aim = function (ndc) {
    var st = this.store; this.ray.setFromCamera(new THREE.Vector2(ndc.x, ndc.y), this.me.cam);
    var hits = this.ray.intersectObjects(st.proxies.concat(st.blockers), false);
    if (!hits.length || !hits[0].object.userData.food) return null;
    return { id: hits[0].object.userData.food, obj: hits[0].object, dist: hits[0].distance };
  };
  Game.prototype.render = function () {
    var st = this.store, me = this.me;
    me.body.updateMatrixWorld(true);
    var t = null;
    if (this.round && !this.cardEl) t = (this.ptr && this.aim(this.ptr)) || this.aim({ x: 0, y: 0 });
    this.target = t;
    var near = t && t.dist <= REACH;
    st.hl.visible = st.glow.visible = !!t;
    if (t) {
      st.hlBox.setFromObject(t.obj); st.hlBox.expandByScalar(.02);
      var c = st.hlBox.getCenter(new THREE.Vector3()), s = st.hlBox.getSize(new THREE.Vector3());
      st.glow.position.copy(c); st.glow.scale.copy(s);
      st.glow.material.opacity = near ? .12 + .06 * Math.sin(performance.now() / 180) : .05;
      st.hl.material.color.set(near ? '#ffc21a' : '#c9c2b0');
    }
    this.cv.classList.toggle('hot', !!near);
    this.cross.classList.toggle('hot', !!near && !this.ptr);
    this.hint.style.display = this.round && !this.cardEl ? '' : 'none';
    this.hint.innerHTML = !t ? 'Push the cart to a shelf' : near ? '<b>Click</b> (or press <b>E</b>) to put it in your cart' : 'Get closer to pick it up';
    this.r.render(st.scene, me.cam);
  };
  Game.prototype.pickCenter = function () {
    if (this.cardEl || !this.round || !this.store) return;
    var t = this.aim({ x: 0, y: 0 });
    if (!t) { this.say('Turn so the food is in the middle of the screen, then press <b>E</b>. Or just click the food.', ''); return; }
    this.pickFood(t.id, t.dist);
  };
  Game.prototype.pickFood = function (id, dist) {
    if (this.cardEl || !this.round) return;
    if (dist > REACH) { this.say('Push the cart closer to that shelf first.', ''); return; }
    var f = byId[id]; this.play(f.clip);
    if (this.basket.indexOf(f.id) >= 0) { this.say('<b>' + cap(f.es) + '</b>: it is already in your cart.', ''); return; }
    var on = this.list.some(function (x) { return x.id === f.id; });
    if (!on) { this.say('That is <b>' + f.es + '</b>. It is not on your list. ' + (this.round === 2 ? 'Press 🔊 on the list and listen again.' : 'Look at your list again.'), 'no'); this.miss = (this.miss || 0) + 1; return; }
    this.basket.push(f.id); this.renderList(); this.me.add(f.id);
    var left = this.list.length - this.basket.length;
    this.say('<b>' + cap(f.es) + '</b>. ¡Muy bien! ' + (left ? left + ' more to find.' : 'Your cart is full! Follow the gold arrows to <b>la caja</b> (the checkouts by the doors) and pay.'), 'ok');
    if (!left) { this.queue('grammar/s2m5-sp-vamos-caja.mp3'); this.subtitle('¡Vamos a la caja!', 'Let’s go to the checkout!', 5500); }
  };
  Game.prototype.checkout = function () {
    var self = this; this.paid = true; this.keys = {};
    var items = this.list.slice(), i = 0;
    var c = this.card('');
    function next() {
      c.innerHTML = '';
      if (i >= items.length) return bill();
      var f = items[i];
      h('h4', null, 'La caja', c);
      h('p', null, 'The cashier holds up each food from your cart and asks if you are buying it. Answer with the right word for <i>it</i> or <i>them</i>: <b>lo, la, los</b> or <b>las</b>.', c);
      var it = h('div', 'sp-item', null, c), pc = h('canvas', null, null, it); pc.width = 144; pc.height = 144;
      var x = pc.getContext('2d'); food(x, f.id, 72, 72, 104);
      var q = h('div', 'sp-es', '¿Compras ' + f.es + '?', it);
      var sb = h('button', 'sp-say', '&#128266;', q); sb.type = 'button'; sb.onclick = function () { self.play('grammar/s2m5-sp-q-' + f.id + '.mp3'); };
      self.play('grammar/s2m5-sp-q-' + f.id + '.mp3');
      var row = h('div', 'sp-opts', null, c), fb = h('div', 'sp-msg', 'Sí, ___ compro.', c), tries = 0;
      ['lo', 'la', 'los', 'las'].forEach(function (pr) {
        var b = h('button', 'sp-btn', 'Sí, ' + pr + ' compro.', row); b.type = 'button';
        b.onclick = function () {
          tries++;
          if (pr === f.pron) {
            if (tries === 1) self.firstTry++; self.total++;
            fb.className = 'sp-msg ok'; fb.innerHTML = '&#10003; <b>Sí, ' + pr + ' compro.</b> ' + why(f);
            self.play('grammar/s2m5-sp-a-' + pr + '.mp3');
            row.querySelectorAll('button').forEach(function (z) { z.disabled = true; });
            var n = h('button', 'sp-btn primary', i + 1 < items.length ? 'Next food &rarr;' : 'La cuenta &rarr;', c); n.type = 'button';
            n.onclick = function () { i++; next(); }; n.focus();
          } else { fb.className = 'sp-msg no'; fb.innerHTML = 'Not <b>' + pr + '</b>. ' + why(f); }
        };
      });
    }
    function why(f) {
      var art = f.es.split(' ')[0], m = { el: 'masculine singular', la: 'feminine singular', los: 'masculine plural', las: 'feminine plural' }[art];
      return '<i>' + cap(f.es) + '</i> is ' + m + ', so <i>it/them</i> = <b>' + f.pron + '</b>.';
    }
    function bill() {
      h('h4', null, 'La cuenta', c);
      var line = h('div', 'sp-es', 'Aquí tienes la cuenta.', c);
      var sb = h('button', 'sp-say', '&#128266;', line); sb.type = 'button'; sb.onclick = function () { self.play('grammar/s2m5-sp-cuenta.mp3'); };
      self.play('grammar/s2m5-sp-cuenta.mp3');
      h('p', null, '<i>Aquí tienes la cuenta</i> = Here is the bill.', c);
      var rc = h('div', 'sp-receipt', null, c), tot = 0;
      h('div', null, '<b>SUPERMERCADO</b><span>Sevilla</span>', rc);
      items.forEach(function (f) { tot += PRICE[f.id]; h('div', null, '<span>' + f.es + '</span><span>' + PRICE[f.id] + ',00 €</span>', rc); });
      h('div', null, '<b>TOTAL</b><b>' + tot + ',00 €</b>', rc);
      var row = h('div', 'sp-opts', null, c), fb = h('div', 'sp-msg', 'What do you say to pay the bill?', c);
      [['Pago la cuenta.', true], ['Pruebo la cuenta.', false], ['Compro el supermercado.', false]].forEach(function (o) {
        var b = h('button', 'sp-btn', o[0], row); b.type = 'button';
        b.onclick = function () {
          if (!o[1]) { fb.className = 'sp-msg no'; fb.innerHTML = o[0] === 'Pruebo la cuenta.' ? '<i>Probar</i> means to taste or try. You don’t taste the bill!' : 'You are buying food, not the whole supermarket!'; return; }
          self.play('grammar/s2m5-sp-pago.mp3'); self.queue('grammar/s2m5-sp-gracias.mp3');
          fb.className = 'sp-msg ok'; fb.innerHTML = '&#10003; <b>Pago la cuenta.</b> I pay the bill.';
          self.subtitle('¡Gracias y bien hecho!', 'Thank you, and well done!', 4200, true); self.confetti();
          row.querySelectorAll('button').forEach(function (z) { z.disabled = true; });
          var n = h('button', 'sp-btn primary', self.round === 1 ? 'Round 2: Solo escucha &rarr;' : 'Finish &rarr;', c); n.type = 'button';
          n.onclick = function () { if (self.round === 1) { self.closeCard(); self.startRound(2); self.cv.focus(); } else end(); };
          n.focus();
        };
      });
    }
    function end() {
      c.innerHTML = '';
      h('h4', null, '¡Muy bien!', c);
      h('p', null, 'You shopped from two lists, found all ten foods, and paid twice. At la caja you chose <b>lo, la, los</b> or <b>las</b> correctly on the first try <b>' + self.firstTry + ' of ' + self.total + '</b> times.', c);
      h('div', 'sp-es', 'Compro la comida para Marta.', c);
      var b = h('button', 'sp-btn primary', 'Play again', c); b.type = 'button';
      b.onclick = function () { self.firstTry = 0; self.total = 0; self.closeCard(); self.startRound(1); self.cv.focus(); };
      try { window.dispatchEvent(new CustomEvent('mw-game', { detail: { name: self.cfg.title || 'Vamos al supermercado', done: true, summary: 'Shopped both lists; pronoun right on the first try ' + self.firstTry + ' of ' + self.total } })); } catch (e) {}
    }
    next();
  };

  /* ------------------------------------------------------------------ start */
  var waiting = null;
  function load(cb) {
    if (window.THREE) { THREE = window.THREE; return cb(true); }
    if (waiting) { waiting.push(cb); return; }
    waiting = [cb];
    var s = document.createElement('script'); s.src = LIB;
    s.onload = function () { THREE = window.THREE; var w = waiting; waiting = null; w.forEach(function (f) { f(!!THREE); }); };
    s.onerror = function () { var w = waiting; waiting = null; w.forEach(function (f) { f(false); }); };
    document.head.appendChild(s);
  }
  function init() {
    addCSS();
    [].forEach.call(document.querySelectorAll('.super-game'), function (el) {
      if (el._sp) return;
      var cfg = {}; try { cfg = JSON.parse(el.getAttribute('data-super') || '{}'); } catch (e) {}
      el._sp = new Game(el, cfg);
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
