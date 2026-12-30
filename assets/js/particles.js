/* ==========================================================================
   VBox Continuous Particle Projector (Digital Cinema / Cold Light)
   One unbroken particle field morphed across the entire page scroll:
   dust -> silver screen -> film columns -> galaxy spiral -> data grid -> halo ring
   ========================================================================== */
(function () {
  'use strict';

  var canvas = document.getElementById('particle-canvas');
  if (!canvas) return;
  var ctx = canvas.getContext('2d', { alpha: true });
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var pointer = { x: -9999, y: -9999, active: false };
  var state = { w: 0, h: 0, dpr: 1, scroll: 0, enabled: !reduce, running: false, raf: 0 };
  var particles = [];
  var sprites = [];

  // VBox logo green spectrum: sage #78A070 / highlight #98B890 / mint #7FE0C4
  var PALETTE = [
    { core: 'rgba(224, 248, 214, 1)', mid: 'rgba(152, 184, 144, 0.62)' },
    { core: 'rgba(244, 255, 240, 1)', mid: 'rgba(183, 228, 168, 0.55)' },
    { core: 'rgba(210, 255, 238, 1)', mid: 'rgba(127, 224, 196, 0.6)' },
    { core: 'rgba(183, 228, 168, 1)', mid: 'rgba(120, 160, 112, 0.5)' },
    { core: 'rgba(200, 240, 220, 1)', mid: 'rgba(168, 212, 154, 0.55)' }
  ];
  var STOPS = [0, 0.12, 0.34, 0.58, 0.78, 1];

  function makeSprite(color) {
    var s = document.createElement('canvas');
    s.width = s.height = 32;
    var c = s.getContext('2d');
    var g = c.createRadialGradient(16, 16, 0, 16, 16, 16);
    // Crisp solid core with only a tight halo — no wide soft fog
    g.addColorStop(0, color.core);
    g.addColorStop(0.3, color.core);
    g.addColorStop(0.46, color.mid);
    g.addColorStop(0.68, 'rgba(0,0,0,0)');
    c.fillStyle = g;
    c.fillRect(0, 0, 32, 32);
    return s;
  }
  function rand(a, b) { return a + Math.random() * (b - a); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(t) { return t * t * (3 - 2 * t); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function bell(p, c, w) { var d = (p - c) / w; return Math.exp(-d * d); }

  /* --- Six continuous formations ----------------------------------------- */

  function dustPoint(w, h) {
    return { x: rand(0, w), y: Math.pow(Math.random(), 1.4) * h * 0.95 };
  }

  function framePoint(w, h, i, total) {
    var fw = Math.min(w * 0.86, 1180), fh = fw / 2.35;
    var cx = w * 0.5, cy = h * 0.52;
    var x0 = cx - fw / 2, y0 = cy - fh / 2, x1 = cx + fw / 2, y1 = cy + fh / 2;
    var r = i / total;
    if (r < 0.7) {
      var edge = Math.floor((r / 0.7) * 4), t = ((r / 0.7) * 4) % 1;
      if (edge === 0) return { x: x0 + t * fw, y: y0 + rand(-2, 2) };
      if (edge === 1) return { x: x1 + rand(-2, 2), y: y0 + t * fh };
      if (edge === 2) return { x: x1 - t * fw, y: y1 + rand(-2, 2) };
      return { x: x0 + rand(-2, 2), y: y1 - t * fh };
    }
    var ang = rand(0, Math.PI * 2), rad = 0.85 + Math.random() * 0.55;
    return { x: cx + Math.cos(ang) * fw * 0.5 * rad, y: cy + Math.sin(ang) * fh * 0.5 * rad };
  }

  // Vertical film-strip light columns (capabilities / projection room)
  function columnsPoint(w, h, i) {
    var lanes = 7;
    var lane = Math.floor((i % lanes));
    var lx = w * (0.1 + (lane / (lanes - 1)) * 0.8);
    var y = rand(0, h);
    var jitter = Math.random() < 0.72 ? rand(-3, 3) : rand(-42, 42);
    return { x: lx + jitter, y: y };
  }

  // Galaxy spiral (plugin ecosystem)
  function spiralPoint(w, h, i, total) {
    var cx = w * 0.42, cy = h * 0.52;
    var arms = 3;
    var arm = i % arms;
    var u = Math.pow(Math.random(), 0.72);
    var r = 30 + u * Math.min(w * 0.36, h * 0.44);
    var a = arm * (Math.PI * 2 / arms) + u * 4.2 + rand(-0.24, 0.24);
    return { x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r * 0.78 };
  }

  // Perspective data grid (tech foundation)
  function gridPoint(w, h, i) {
    var cols = 16, rows = 10;
    var col = i % cols, row = Math.floor(i / cols) % rows;
    var gx = (col / (cols - 1) - 0.5) * 2;
    var gy = (row / (rows - 1) - 0.5) * 2;
    var persp = 1 + gy * 0.38;
    return {
      x: w * 0.5 + gx * w * 0.44 * persp + rand(-3, 3),
      y: h * 0.5 + gy * h * 0.42 + rand(-3, 3)
    };
  }

  // Converging halo ring (finale)
  function ringPoint(w, h, i, total) {
    var cx = w * 0.5, cy = h * 0.5;
    var a = (i / total) * Math.PI * 2 + rand(-0.06, 0.06);
    var r = Math.min(w, h) * (0.22 + Math.pow(Math.random(), 3) * 0.16);
    return { x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r * 0.66 };
  }

  function build() {
    var w = state.w, h = state.h;
    var count = w < 640 ? 320 : w < 1100 ? 620 : 950;
    particles = [];
    sprites = PALETTE.map(makeSprite);
    for (var i = 0; i < count; i++) {
      var kind = Math.random();
      particles.push({
        dust: dustPoint(w, h),
        frame: framePoint(w, h, i, count),
        columns: columnsPoint(w, h, i),
        spiral: spiralPoint(w, h, i, count),
        grid: gridPoint(w, h, i),
        ring: ringPoint(w, h, i, count),
        x: rand(0, w), y: rand(0, h), px: 0, py: 0,
        vx: rand(-0.2, 0.2), vy: rand(-0.2, 0.2),
        radius: kind < 0.08 ? rand(1.7, 2.5) : rand(0.75, 1.45),
        alpha: rand(0.7, 1),
        color: kind < 0.42 ? 0 : kind < 0.66 ? 1 : kind < 0.82 ? 2 : kind < 0.91 ? 4 : 3,
        phase: rand(0, Math.PI * 2),
        speed: rand(0.006, 0.02)
      });
    }
    particles.forEach(function (p) { p.px = p.x; p.py = p.y; });
  }

  function resize() {
    state.w = window.innerWidth;
    state.h = window.innerHeight;
    state.dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(state.w * state.dpr);
    canvas.height = Math.floor(state.h * state.dpr);
    ctx.setTransform(state.dpr, 0, 0, state.dpr, 0, 0);
    build();
  }

  function targetFor(p, t) {
    var s = clamp(state.scroll, 0, 1);
    var seg = STOPS.length - 2;
    for (var i = 0; i < STOPS.length - 1; i++) {
      if (s <= STOPS[i + 1]) { seg = i; break; }
    }
    var local = ease(clamp((s - STOPS[seg]) / (STOPS[seg + 1] - STOPS[seg]), 0, 1));
    var forms = ['dust', 'frame', 'columns', 'spiral', 'grid', 'ring'];
    var a = p[forms[seg]], b = p[forms[seg + 1]];
    var tx = lerp(a.x, b.x, local);
    var ty = lerp(a.y, b.y, local);
    // continuous drift + scroll-coupled flow
    tx += Math.sin(t * 0.00055 + p.phase + s * 8) * 5;
    ty += Math.cos(t * 0.00048 + p.phase + s * 6) * 5 - s * 12;
    return { x: tx, y: ty };
  }

  function render(t) {
    if (!state.enabled || !state.running) return;
    var w = state.w, h = state.h, s = clamp(state.scroll, 0, 1);
    ctx.clearRect(0, 0, w, h);

    var violetBoost = 0.35 + 0.65 * bell(s, 0.55, 0.3);
    var sageBoost = 0.3 + 0.7 * bell(s, 0.92, 0.24);
    var cyanBoost = 0.75 + 0.25 * bell(s, 0.18, 0.3);

    for (var i = 0; i < particles.length; i++) {
      var p = particles[i];
      var target = targetFor(p, t);
      p.vx += (target.x - p.x) * 0.012;
      p.vy += (target.y - p.y) * 0.012;

      if (pointer.active) {
        var dx = p.x - pointer.x, dy = p.y - pointer.y;
        var d2 = dx * dx + dy * dy;
        if (d2 < 34000 && d2 > 1) {
          var d = Math.sqrt(d2), force = (1 - d / 184) * 1.9;
          p.vx += (dx / d) * force - (dy / d) * force * 0.35;
          p.vy += (dy / d) * force + (dx / d) * force * 0.35;
        }
      }
      p.vx *= 0.9;
      p.vy *= 0.9;
      p.px = p.x;
      p.py = p.y;
      p.x += p.vx;
      p.y += p.vy;

      var tint = p.color === 2 ? violetBoost : p.color === 3 ? sageBoost : cyanBoost;
      var twinkle = 0.86 + 0.14 * Math.sin(t * p.speed + p.phase);
      var alpha = clamp(p.alpha * twinkle * tint, 0, 1);
      var sprite = sprites[p.color];
      var sz = p.radius * 5.4;
      ctx.globalAlpha = alpha * 0.24;
      ctx.drawImage(sprite, p.x - sz / 2, p.y - sz / 2, sz, sz);

      ctx.globalAlpha = alpha;
      ctx.fillStyle = PALETTE[p.color].core;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Subtle projector light cone that travels across the whole film
    var lx = w * (0.28 + 0.44 * (0.5 + 0.5 * Math.sin(s * Math.PI * 2.2)));
    var coneAlpha = 0.055 + 0.02 * Math.sin(t * 0.0004);
    var grad = ctx.createLinearGradient(lx, 0, lx, h * 0.9);
    grad.addColorStop(0, 'rgba(152,184,144,' + coneAlpha + ')');
    grad.addColorStop(0.6, 'rgba(127,224,196,' + (coneAlpha * 0.4) + ')');
    grad.addColorStop(1, 'rgba(152,184,144,0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(lx - 14, 0);
    ctx.lineTo(lx + 14, 0);
    ctx.lineTo(lx + w * 0.18, h * 0.9);
    ctx.lineTo(lx - w * 0.18, h * 0.9);
    ctx.closePath();
    ctx.fill();

    state.raf = window.requestAnimationFrame(render);
  }

  function start() {
    if (state.running || !state.enabled) return;
    state.running = true;
    state.raf = window.requestAnimationFrame(render);
  }
  function stop() {
    state.running = false;
    if (state.raf) window.cancelAnimationFrame(state.raf);
    state.raf = 0;
    ctx.clearRect(0, 0, state.w, state.h);
  }

  window.VBoxParticles = {
    start: start,
    stop: stop,
    setEnabled: function (v) { state.enabled = !!v && !reduce; if (state.enabled) start(); else stop(); },
    setScroll: function (v) { state.scroll = clamp(v, 0, 1); },
    setPointer: function (x, y, active) { pointer.x = x; pointer.y = y; pointer.active = active; },
    isReduced: reduce
  };

  var resizeTimer;
  window.addEventListener('resize', function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(resize, 180);
  });
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) stop(); else start();
  });
  window.addEventListener('pointermove', function (e) {
    pointer.x = e.clientX; pointer.y = e.clientY; pointer.active = true;
  }, { passive: true });
  window.addEventListener('pointerleave', function () { pointer.active = false; });

  resize();
  if (state.enabled && !document.hidden) start();
})();
