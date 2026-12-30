/* ==========================================================================
   VBox Plugin Galaxy — interactive orbit map
   ========================================================================== */
(function () {
  'use strict';

  var host = document.getElementById('galaxy-canvas');
  if (!host) return;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var state = { w: 0, h: 0, dpr: 1, cx: 0, cy: 0, radius: 150, visible: true, enabled: !reduce, raf: 0, active: -1, hover: -1, t: 0, scrollSpin: 0 };
  var userCallbacks = [];
  function notifyUser() { userCallbacks.forEach(function (fn) { fn(); }); }

  var NODES = [
    {
      name: '红果短剧', sub: 'vbox-hongguo', color: '#98B890', glow: 'rgba(183,228,168,.72)',
      angle: -138, ring: 1,
      kicker: 'PLUGIN · vbox-hongguo',
      desc: '竖屏短剧与上下滑切剧；频道、榜单、找剧、新剧日历；登录、评论弹幕、选集、CENC 解密播放与下载，历史收藏与主应用互通。',
      tags: ['竖屏短剧', 'CENC 解密', '弹幕评论', '历史收藏互通'],
      link: 'https://github.com/q310550690/VBox-plugins', linkText: '查看插件仓库 ↗',
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="6" y="2.5" width="12" height="19" rx="2"/><path d="M10 18h4"/></svg>'
    },
    {
      name: '抖音', sub: 'vbox-douyin', color: '#7FE0C4', glow: 'rgba(127,224,196,.72)',
      angle: 178, ring: 1,
      kicker: 'PLUGIN · vbox-douyin',
      desc: '竖屏信息流，直接接入宿主播放器与控制条；共享宿主登录态、收藏历史与播放缓存，无需重复搭建播放能力。',
      tags: ['竖屏信息流', '宿主控制条', '内嵌播放器', '会话保活'],
      link: 'https://github.com/q310550690/VBox-plugins', linkText: '查看插件仓库 ↗',
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M15 3v11.5a4 4 0 1 1-4-4"/><path d="M15 3c.7 3 2.6 4.6 5.5 4.8"/></svg>'
    },
    {
      name: '哔哩哔哩', sub: 'vbox-bilibili', color: '#B7E4A8', glow: 'rgba(216,248,200,.72)',
      angle: 128, ring: 1,
      kicker: 'PLUGIN · BILIBILI',
      desc: '基于同一套 window.vbox SDK 接入宿主控制条、弹幕层、画质滤镜、登录容器与下载队列；弹幕可转 ASS 字幕参与放映。',
      tags: ['弹幕层', '画质滤镜', '登录容器', '下载队列'],
      link: 'https://github.com/q310550690/VBox-plugins', linkText: '查看插件仓库 ↗',
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="3" y="6" width="18" height="13" rx="3"/><path d="M8 2.5 11 6m5-3.5L13 6M8.5 11v3m7-3v3"/></svg>'
    },
    {
      name: '.vboxpkg', sub: 'YOUR PLUGIN', color: 'rgba(240,248,238,.5)', glow: 'rgba(240,248,238,.18)', slot: true,
      angle: -76, ring: 1.52,
      kicker: 'EXTENSION SLOT · .VBOXPKG',
      desc: '插件是打包为 .vboxpkg 的普通 HTML 应用，Vue / React / 原生 JS 均可。安装后出现在侧栏，可拖拽排序、固定置顶或单独开浮窗。',
      tags: ['HTML 应用', '沙箱 iframe', 'permissions', '热更新'],
      link: 'https://github.com/q310550690/VBox/blob/main/src/docs/plugins/README.md', linkText: '阅读开发文档 ↗',
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M12 5v14M5 12h14"/></svg>'
    },
    {
      name: '.vboxpkg', sub: 'OPEN SLOT', color: 'rgba(240,248,238,.5)', glow: 'rgba(240,248,238,.18)', slot: true,
      angle: -172, ring: 1.52,
      kicker: 'EXTENSION SLOT · PERMISSIONS',
      desc: '宿主按 permissions 逐项校验插件能力：网络请求、播放、下载、存储、独立登录 Cookie 等；切换插件只隐藏并暂停，不卸载会话。',
      tags: ['权限校验', '会话保活', '独立 Cookie', '插件播放缓存'],
      link: 'https://github.com/q310550690/VBox/blob/main/src/docs/plugins/README.md', linkText: '阅读开发文档 ↗',
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M12 5v14M5 12h14"/></svg>'
    },
    {
      name: '.vboxpkg', sub: 'OPEN SLOT', color: 'rgba(240,248,238,.5)', glow: 'rgba(240,248,238,.18)', slot: true,
      angle: 92, ring: 1.52,
      kicker: 'EXTENSION SLOT · DEVELOPER MODE',
      desc: '开发者模式支持加载本地目录或连接 Vite dev server 热更新；完整规范、开发手册、AI 开发规范与 d.ts 类型声明均已开放。',
      tags: ['Vite 热更新', 'SDK 1.13.0', 'AI 开发规范', 'vbox-api.d.ts'],
      link: 'https://github.com/q310550690/VBox-plugins', linkText: '逛插件仓库 ↗',
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M12 5v14M5 12h14"/></svg>'
    }
  ];

  var canvas = document.createElement('canvas');
  host.appendChild(canvas);
  var ctx = canvas.getContext('2d');
  var stars = [];
  var buttons = [];

  var panel = {
    kicker: document.getElementById('gp-kicker'),
    title: document.getElementById('gp-title'),
    desc: document.getElementById('gp-desc'),
    tags: document.getElementById('gp-tags'),
    link: document.getElementById('gp-link')
  };

  function layout() {
    var rect = host.getBoundingClientRect();
    state.w = rect.width;
    state.h = rect.height;
    state.dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(state.w * state.dpr);
    canvas.height = Math.floor(state.h * state.dpr);
    ctx.setTransform(state.dpr, 0, 0, state.dpr, 0, 0);

    var narrow = window.innerWidth <= 860;
    state.cx = narrow ? state.w * 0.5 : Math.max(220, (state.w - 340) * 0.52);
    state.cy = state.h * 0.5;
    state.radius = narrow ? Math.min(state.w * 0.31, 132) : Math.min((state.w - 340) * 0.36, 202);
    if (state.radius < 92) state.radius = 92;

    stars = [];
    var count = narrow ? 70 : 130;
    for (var i = 0; i < count; i++) {
      stars.push({
        a: Math.random() * Math.PI * 2,
        r: Math.random() * Math.max(state.w, state.h) * 0.5,
        s: Math.random() * 1.4 + 0.3,
        o: Math.random() * 0.45 + 0.1,
        sp: (Math.random() * 0.00008 + 0.00002) * (Math.random() > 0.5 ? 1 : -1)
      });
    }
    positionNodes();
  }

  function nodePos(node) {
    var a = (node.angle * Math.PI) / 180 + state.t * 0.000045 + state.scrollSpin * 1.1;
    var r = state.radius * node.ring;
    return { x: state.cx + Math.cos(a) * r, y: state.cy + Math.sin(a) * r };
  }

  function createNodes() {
    NODES.forEach(function (node, idx) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'galaxy-node' + (node.slot ? ' is-slot' : '');
      btn.style.setProperty('--node-color', node.color);
      btn.style.setProperty('--node-glow', node.glow);
      btn.setAttribute('aria-label', node.slot ? '扩展插件插槽：' + node.kicker : '查看插件：' + node.name);
      btn.innerHTML = '<span class="node-orb">' + node.icon + '</span>' +
        '<span class="node-label">' + node.name + '</span>' +
        '<span class="node-sub">' + node.sub + '</span>';
      btn.addEventListener('click', function () { notifyUser(); select(idx); });
      btn.addEventListener('mouseenter', function () { state.hover = idx; });
      btn.addEventListener('mouseleave', function () { state.hover = -1; });
      btn.addEventListener('focus', function () { state.hover = idx; });
      btn.addEventListener('blur', function () { state.hover = -1; });
      host.appendChild(btn);
      buttons.push(btn);
    });
  }

  function positionNodes() {
    buttons.forEach(function (btn, i) {
      var p = nodePos(NODES[i]);
      btn.style.left = p.x + 'px';
      btn.style.top = p.y + 'px';
    });
  }

  function select(idx) {
    if (idx === state.active) return;
    var n = NODES[idx];
    state.active = idx;
    buttons.forEach(function (b, i) { b.classList.toggle('is-active', i === idx); });
    panel.kicker.textContent = n.kicker;
    panel.title.textContent = n.slot ? '等你装入新宇宙' : n.name;
    panel.desc.textContent = n.desc;
    panel.tags.innerHTML = n.tags.map(function (t) { return '<span>' + t + '</span>'; }).join('');
    panel.link.href = n.link;
    panel.link.textContent = n.linkText;
  }

  function draw(t) {
    state.t = t;
    var w = state.w, h = state.h, cx = state.cx, cy = state.cy;
    ctx.clearRect(0, 0, w, h);

    // drifting star dust
    for (var i = 0; i < stars.length; i++) {
      var s = stars[i];
      var a = s.a + t * s.sp;
      var sx = cx + Math.cos(a) * s.r;
      var sy = cy + Math.sin(a) * s.r * 0.72;
      if (sx < 0 || sx > w || sy < 0 || sy > h) continue;
      ctx.fillStyle = 'rgba(240,248,238,' + s.o + ')';
      ctx.fillRect(sx, sy, s.s, s.s);
    }

    // orbit rings
    ctx.save();
    ctx.translate(cx, cy);
    [0.55, 1, 1.52].forEach(function (mult, k) {
      ctx.beginPath();
      ctx.setLineDash(k === 1 ? [3, 8] : [1, 11]);
      ctx.lineDashOffset = -t * 0.008 * (k + 1) - state.scrollSpin * 90;
      ctx.strokeStyle = k === 1 ? 'rgba(120,160,112,0.26)' : 'rgba(240,248,238,0.12)';
      ctx.lineWidth = 1;
      ctx.arc(0, 0, state.radius * mult, 0, Math.PI * 2);
      ctx.stroke();
    });
    ctx.setLineDash([]);
    // rotating calibration ticks
    ctx.rotate(t * 0.00008 + state.scrollSpin * 0.6);
    for (var j = 0; j < 24; j++) {
      var ang = (j / 24) * Math.PI * 2;
      var r0 = state.radius * 1.62;
      var len = j % 6 === 0 ? 9 : 4;
      ctx.beginPath();
      ctx.moveTo(Math.cos(ang) * r0, Math.sin(ang) * r0);
      ctx.lineTo(Math.cos(ang) * (r0 + len), Math.sin(ang) * (r0 + len));
      ctx.strokeStyle = j % 6 === 0 ? 'rgba(120,160,112,.38)' : 'rgba(240,248,238,.12)';
      ctx.stroke();
    }
    ctx.restore();

    // links + travelling pulses
    NODES.forEach(function (n, idx) {
      var p = nodePos(n);
      var highlight = state.hover === idx || state.active === idx;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(p.x, p.y);
      ctx.strokeStyle = highlight ? n.color : (n.slot ? 'rgba(240,248,238,.10)' : 'rgba(120,160,112,.16)');
      ctx.lineWidth = highlight ? 1.6 : 1;
      ctx.stroke();

      if (!n.slot || highlight) {
        var prog = ((t * 0.00028 + idx * 0.17) % 1);
        var px = cx + (p.x - cx) * prog;
        var py = cy + (p.y - cy) * prog;
        ctx.beginPath();
        ctx.arc(px, py, highlight ? 3 : 2, 0, Math.PI * 2);
        ctx.fillStyle = n.color;
        ctx.shadowColor = n.color;
        ctx.shadowBlur = 10;
        ctx.fill();
        ctx.shadowBlur = 0;
      }
      // keep DOM node glued to its orbiting coordinate
      buttons[idx].style.left = p.x + 'px';
      buttons[idx].style.top = p.y + 'px';
    });

    // central VBox core
    var pulse = 1 + Math.sin(t * 0.0022) * 0.06;
    var g = ctx.createRadialGradient(cx, cy, 4, cx, cy, 62 * pulse);
    g.addColorStop(0, 'rgba(183,228,168,.55)');
    g.addColorStop(0.45, 'rgba(127,224,196,.42)');
    g.addColorStop(1, 'rgba(4,8,6,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(cx, cy, 62 * pulse, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.arc(cx, cy, 34, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(4,8,6,.92)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(168,212,154,.82)';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    ctx.fillStyle = '#F1F8EE';
    ctx.font = '600 12px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('VBOX', cx, cy - 5);
    ctx.fillStyle = 'rgba(168,212,154,.9)';
    ctx.font = '400 8px "JetBrains Mono", monospace';
    ctx.fillText('CORE · SDK', cx, cy + 10);
  }

  function loop(t) {
    if (!state.running) return;
    draw(t);
    state.raf = window.requestAnimationFrame(loop);
  }
  function start() {
    if (state.running || !state.enabled || !state.visible) return;
    state.running = true;
    state.raf = window.requestAnimationFrame(loop);
  }
  function stop() {
    state.running = false;
    if (state.raf) window.cancelAnimationFrame(state.raf);
    state.raf = 0;
  }

  createNodes();
  layout();
  select(0);
  draw(0);
  if (state.enabled) start();

  var rz;
  window.addEventListener('resize', function () { clearTimeout(rz); rz = setTimeout(function () { layout(); draw(state.t); }, 150); });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) {
      state.visible = entries[0].isIntersecting;
      if (state.visible) start(); else stop();
    }, { threshold: 0.02 }).observe(host);
  }
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) stop(); else start();
  });

  window.VBoxGalaxy = {
    setEnabled: function (v) { state.enabled = !!v && !reduce; if (state.enabled) start(); else { stop(); ctx.clearRect(0, 0, state.w, state.h); } },
    onUserSelect: function (fn) { if (typeof fn === 'function') userCallbacks.push(fn); },
    setScrollSpin: function (p) { state.scrollSpin = p; if (state.visible) draw(state.t); },
    selectByScroll: function (p) {
      var idx = Math.min(NODES.length - 1, Math.max(0, Math.floor(p * NODES.length)));
      select(idx);
    }
  };
})();
