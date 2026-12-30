/* ==========================================================================
   VBox Official Site — Continuous Scroll Cinema Controller
   Every section reacts to scroll position; nothing waits for a click.
   ========================================================================== */
(function () {
  'use strict';

  document.documentElement.classList.add('js');

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = window.matchMedia('(pointer: fine)').matches;
  var body = document.body;
  if (finePointer) body.classList.add('has-pointer');

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pad(n) { return n < 10 ? '0' + n : '' + n; }

  /* ---------- 1. Opening loader ------------------------------------------ */
  var loader = document.getElementById('loader');
  var bar = document.getElementById('loader-bar-fill');
  var skip = document.getElementById('loader-skip');
  var loaderDone = false;
  function finishLoader() {
    if (loaderDone) return;
    loaderDone = true;
    if (loader) loader.classList.add('is-done');
  }
  if (reduce || !loader || location.hash.length > 1) {
    finishLoader();
  } else {
    var startAt = performance.now();
    (function tick(now) {
      var p = Math.min(1, (now - startAt) / 1050);
      if (bar) bar.style.width = (p * 100).toFixed(1) + '%';
      if (p < 1) requestAnimationFrame(tick);
      else setTimeout(finishLoader, 160);
    })(startAt);
    if (skip) skip.addEventListener('click', finishLoader);
    setTimeout(finishLoader, 1600);
  }

  /* ---------- 2. Cinematic split-text headlines --------------------------- */
  document.querySelectorAll('[data-split]').forEach(function (el) {
    var text = el.textContent;
    el.setAttribute('aria-label', text);
    el.textContent = '';
    Array.from(text).forEach(function (ch, i) {
      var span = document.createElement('span');
      span.className = 'split-char';
      span.setAttribute('aria-hidden', 'true');
      span.textContent = ch;
      span.style.transitionDelay = (i * 0.055 + 0.12).toFixed(3) + 's';
      el.appendChild(span);
    });
  });

  /* ---------- 3. Scroll reveals ------------------------------------------ */
  var reveals = Array.prototype.slice.call(document.querySelectorAll('.reveal'));
  var pendingReveals = reveals.slice();
  function revealInView() {
    if (!pendingReveals.length) return;
    var vh = window.innerHeight;
    pendingReveals = pendingReveals.filter(function (el) {
      var r = el.getBoundingClientRect();
      if (r.top < vh * 0.98 && r.bottom > -80) {
        el.classList.add('is-visible');
        return false;
      }
      return true;
    });
  }
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.02, rootMargin: '0px' });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('is-visible'); });
  }

  if (window.gsap && window.ScrollTrigger && !reduce) {
    window.gsap.registerPlugin(window.ScrollTrigger);
    window.gsap.to('.hero-grid', {
      yPercent: 12, ease: 'none',
      scrollTrigger: { trigger: '#hero', start: 'top top', end: 'bottom top', scrub: 1 }
    });
    window.gsap.fromTo('.cinema-stage',
      { y: 18 },
      { y: -18, ease: 'none', scrollTrigger: { trigger: '#picture', start: 'top bottom', end: 'bottom top', scrub: 1 } }
    );
  }

  /* ---------- 4. Core scroll-driven cinema engine ------------------------ */
  var header = document.getElementById('site-header');
  var progFill = document.getElementById('scroll-progress-fill');
  var hudTc = document.getElementById('hud-tc');
  var hudReel = document.getElementById('hud-reel');
  var trackFill = document.getElementById('track-fill');
  var sections = Array.prototype.slice.call(document.querySelectorAll('section[data-reel]'));
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.main-nav a'));
  var trackDots = Array.prototype.slice.call(document.querySelectorAll('.track-dot'));
  var ticking = false;

  // Capability scroll reel
  var capSection = document.getElementById('capabilities');
  var capItems = Array.prototype.slice.call(document.querySelectorAll('.cap-item'));
  var capShots = Array.prototype.slice.call(document.querySelectorAll('.cap-shot'));
  var capLabel = document.getElementById('cap-screen-label');
  var capIndex = document.getElementById('cap-screen-index');
  var capFrameFill = document.getElementById('cap-progress-fill');
  var capFrameText = document.getElementById('cap-progress-text');
  var capScreen = document.getElementById('cap-screen');
  var capActive = -1;

  function setCapFrame(idx) {
    if (idx === capActive || idx < 0 || idx >= capItems.length) return;
    capActive = idx;
    capItems.forEach(function (it, i) {
      it.classList.toggle('is-active', i === idx);
      it.setAttribute('aria-selected', String(i === idx));
    });
    if (capLabel) capLabel.textContent = capItems[idx].getAttribute('data-label');
    if (capIndex) capIndex.textContent = pad(idx + 1) + ' / ' + pad(capItems.length);
    if (capFrameText) capFrameText.textContent = 'FRAME ' + pad(idx + 1) + ' / ' + pad(capItems.length) + ' · 自动放映';
  }

  // Clicking an item jumps the scroll to that frame (scroll remains the source of truth)
  capItems.forEach(function (item, idx) {
    item.addEventListener('click', function () {
      if (!capSection) return;
      var vh = window.innerHeight;
      var travel = Math.max(1, capSection.offsetHeight - vh);
      // On mobile there is no pinned stage; simply preview directly
      if (window.innerWidth <= 860) {
        setCapFrame(idx);
        capShots.forEach(function (img, i) { img.classList.toggle('is-current', i === idx); });
        return;
      }
      var target = capSection.offsetTop + ((idx + 0.12) / capItems.length) * travel;
      window.scrollTo({ top: target, behavior: 'smooth' });
    });
  });

  function updateCapScroll() {
    if (!capSection) return;
    var vh = window.innerHeight;
    var rect = capSection.getBoundingClientRect();
    if (window.innerWidth <= 860) {
      // Mobile: pick the item nearest viewport center
      var best = 0, bestDist = Infinity;
      capItems.forEach(function (item, i) {
        var r = item.getBoundingClientRect();
        var d = Math.abs(r.top + r.height / 2 - vh * 0.42);
        if (d < bestDist) { bestDist = d; best = i; }
      });
      setCapFrame(best);
      return;
    }
    var travel = Math.max(1, rect.height - vh);
    var p = clamp(-rect.top / travel, 0, 1);
    var frameF = clamp(p * capItems.length, 0, capItems.length - 0.0001);
    var idx = Math.floor(frameF);
    var local = frameF - idx;
    var cross = clamp((local - 0.72) / 0.28, 0, 1);

    setCapFrame(idx);
    capShots.forEach(function (img, i) {
      var op = i === idx ? 1 - cross : i === idx + 1 ? cross : 0;
      img.style.opacity = op.toFixed(3);
      img.style.transform = 'scale(' + (1 + (1 - op) * 0.035).toFixed(4) + ') translateX(' + ((1 - op) * -18).toFixed(1) + 'px)';
      img.classList.toggle('is-current', op > 0.55);
    });
    if (capScreen) capScreen.style.setProperty('--scan-y', (-12 + local * 118).toFixed(1) + '%');
    if (capFrameFill) capFrameFill.style.width = ((p * 100)).toFixed(2) + '%';
  }

  // Quality compare slider: scroll auto-demo until the visitor takes control
  var picture = document.getElementById('picture');
  var compare = document.getElementById('compare');
  var compareRange = document.getElementById('compare-range');
  var shaderCards = Array.prototype.slice.call(document.querySelectorAll('.shader-card'));
  var manualCompare = false;
  if (compare && compareRange) {
    compareRange.addEventListener('input', function () {
      manualCompare = true;
      compare.style.setProperty('--pos', compareRange.value + '%');
    });
  }

  // Plugin galaxy: scroll steps through nodes until visitor clicks one
  var plugins = document.getElementById('plugins');
  var galaxyManualLock = false;
  if (window.VBoxGalaxy && window.VBoxGalaxy.onUserSelect) {
    window.VBoxGalaxy.onUserSelect(function () { galaxyManualLock = true; });
  }

  // Tech & finale continuous accents
  var techSection = document.getElementById('tech');
  var techItems = Array.prototype.slice.call(document.querySelectorAll('.tech-item'));
  var showcase = document.getElementById('plugin-showcase');
  var shotCards = Array.prototype.slice.call(document.querySelectorAll('.plugin-shot'));
  var download = document.getElementById('download');

  function sectionProgress(el) {
    if (!el) return 0;
    var r = el.getBoundingClientRect();
    var vh = window.innerHeight;
    return clamp((vh * 0.65 - r.top) / Math.max(1, r.height + vh * 0.35), 0, 1);
  }

  function updateScroll() {
    ticking = false;
    var y = window.scrollY || window.pageYOffset;
    var docH = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    var ratio = clamp(y / docH, 0, 1);

    // Globally continuous indicators & atmosphere
    body.style.setProperty('--track-p', ratio.toFixed(4));
    body.style.setProperty('--beam-y', (-46 + ratio * 152).toFixed(2) + 'vh');
    body.style.setProperty('--glow-y', (18 + ratio * 62).toFixed(1) + '%');
    body.style.setProperty('--glow-y2', (82 - ratio * 54).toFixed(1) + '%');
    if (progFill) progFill.style.width = (ratio * 100).toFixed(2) + '%';
    if (trackFill) trackFill.style.height = (ratio * 100).toFixed(2) + '%';
    if (header) header.classList.toggle('is-scrolled', y > 40);
    if (window.VBoxParticles) window.VBoxParticles.setScroll(ratio);

    // 120s film timeline @ 24fps
    var totalFrames = Math.floor(ratio * 120 * 24);
    var frames = totalFrames % 24;
    var totalSec = Math.floor(totalFrames / 24);
    if (hudTc) hudTc.textContent = '00:' + pad(Math.floor(totalSec / 60) % 60) + ':' + pad(totalSec % 60) + ':' + pad(frames);

    var mid = y + window.innerHeight * 0.45;
    var current = sections[0];
    for (var i = 0; i < sections.length; i++) {
      if (sections[i].offsetTop <= mid) current = sections[i];
    }
    if (current) {
      var id = current.id;
      body.dataset.chapter = id;
      if (hudReel) hudReel.textContent = 'REEL ' + current.getAttribute('data-reel') + ' / 05 · ' + current.getAttribute('data-title');
      navLinks.forEach(function (a) { a.classList.toggle('is-current', a.getAttribute('href') === '#' + id); });
      trackDots.forEach(function (a) { a.classList.toggle('is-current', a.getAttribute('data-target') === id); });
    }

    // 1) Capabilities: continuous scroll-driven reel
    updateCapScroll();

    // 2) Picture: scroll pushes the before/after divider
    if (picture) {
      var picP = sectionProgress(picture);
      var inPicture = picture.getBoundingClientRect().top < window.innerHeight * 0.75 &&
                      picture.getBoundingClientRect().bottom > window.innerHeight * 0.2;
      if (!inPicture) manualCompare = false;
      if (compare && compareRange && !manualCompare) {
        var pos = 14 + 72 * picP;
        compare.style.setProperty('--pos', pos.toFixed(1) + '%');
        compareRange.value = String(Math.round(pos));
      }
      shaderCards.forEach(function (card, i) {
        card.classList.toggle('is-lit', picP > (i + 0.4) / (shaderCards.length + 0.5));
      });
    }

    // 3) Plugins: scroll lights up each orbit node automatically
    if (plugins && window.VBoxGalaxy) {
      var plP = sectionProgress(plugins);
      var inPlugins = plugins.getBoundingClientRect().top < window.innerHeight * 0.8 &&
                      plugins.getBoundingClientRect().bottom > window.innerHeight * 0.15;
      if (!inPlugins) galaxyManualLock = false;
      if (window.VBoxGalaxy.setScrollSpin) window.VBoxGalaxy.setScrollSpin(plP);
      if (!galaxyManualLock && window.VBoxGalaxy.selectByScroll) {
        window.VBoxGalaxy.selectByScroll(plP);
      }
    }
    if (showcase && shotCards.length) {
      var shP = sectionProgress(showcase);
      shotCards.forEach(function (card, i) {
        card.classList.toggle('is-lit', shP > (i + 0.1) / (shotCards.length + 0.35));
      });
    }

    // 4) Tech: items light up one by one with scroll
    if (techSection) {
      var techP = sectionProgress(techSection);
      var lit = Math.round(techP * (techItems.length + 1));
      techItems.forEach(function (item, i) { item.classList.toggle('is-lit', i < lit); });
    }

    // 5) Finale: glow intensifies as you approach
    if (download) {
      body.style.setProperty('--finale-glow', sectionProgress(download).toFixed(3));
    }

    revealInView();
  }

  window.addEventListener('scroll', function () {
    if (!ticking) { ticking = true; requestAnimationFrame(updateScroll); }
  }, { passive: true });
  window.addEventListener('resize', updateScroll);
  updateScroll();

  /* ---------- 5. Pointer-driven light, tilt & particle repulsion ---------- */
  if (finePointer && !reduce) {
    var tilt = document.getElementById('hero-tilt');
    window.addEventListener('pointermove', function (e) {
      var x = e.clientX, y = e.clientY;
      var px = (x / window.innerWidth) * 100;
      var py = (y / window.innerHeight) * 100;
      body.style.setProperty('--light-x', px.toFixed(2) + '%');
      body.style.setProperty('--light-y', (py - 18).toFixed(2) + '%');
      body.style.setProperty('--light-rot', ((px - 50) * 0.12).toFixed(2) + 'deg');
      body.style.setProperty('--cx', x + 'px');
      body.style.setProperty('--cy', y + 'px');
      if (tilt) {
        var r = tilt.getBoundingClientRect();
        var nx = (x - (r.left + r.width / 2)) / (r.width / 2);
        var ny = (y - (r.top + r.height / 2)) / (r.height / 2);
        tilt.style.setProperty('--ry', clamp(nx * 8, -11, 11).toFixed(2) + 'deg');
        tilt.style.setProperty('--rx', clamp(-ny * 6 + 3, -9, 9).toFixed(2) + 'deg');
        tilt.style.setProperty('--gx', ((nx + 1) * 50).toFixed(1) + '%');
        tilt.style.setProperty('--gy', ((ny + 1) * 50).toFixed(1) + '%');
      }
    }, { passive: true });
  }

  /* ---------- 6. Copy buttons --------------------------------------------- */
  document.querySelectorAll('.copy-code').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var text = btn.getAttribute('data-code') || '';
      var done = function () {
        var old = btn.textContent;
        btn.textContent = '已复制 ✓';
        setTimeout(function () { btn.textContent = old; }, 1600);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done).catch(fallback);
      } else fallback();
      function fallback() {
        var ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        body.appendChild(ta);
        ta.select();
        try { document.execCommand('copy'); done(); } catch (e) { /* ignore */ }
        body.removeChild(ta);
      }
    });
  });

  /* ---------- 7. GitHub star count (graceful fallback) -------------------- */
  var starEl = document.getElementById('github-stars');
  if (starEl) {
    fetch('https://api.github.com/repos/q310550690/VBox', { headers: { Accept: 'application/vnd.github+json' } })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (data) {
        if (data && typeof data.stargazers_count === 'number') starEl.textContent = data.stargazers_count.toLocaleString('en-US');
        else starEl.textContent = '★';
      })
      .catch(function () { starEl.textContent = '★'; });
  }

  /* ---------- 8. Effects toggle ------------------------------------------ */
  var fxToggle = document.getElementById('fx-toggle');
  var fxOn = true;
  if (fxToggle) {
    if (reduce) {
      fxOn = false;
      body.classList.add('fx-off');
      fxToggle.setAttribute('aria-pressed', 'true');
    }
    fxToggle.addEventListener('click', function () {
      fxOn = !fxOn;
      body.classList.toggle('fx-off', !fxOn);
      fxToggle.setAttribute('aria-pressed', String(!fxOn));
      fxToggle.title = fxOn ? '关闭特效' : '开启特效';
      if (window.VBoxParticles) window.VBoxParticles.setEnabled(fxOn);
      if (window.VBoxGalaxy) window.VBoxGalaxy.setEnabled(fxOn);
    });
  }

  /* ---------- 9. Deep-link landing --------------------------------------- */
  if (location.hash.length > 1) {
    try {
      var deepTarget = document.querySelector(location.hash);
      if (deepTarget) {
        requestAnimationFrame(function () {
          document.documentElement.style.scrollBehavior = 'auto';
          window.scrollTo(0, deepTarget.offsetTop);
          updateScroll();
        });
      }
    } catch (e) { /* invalid hash */ }
  }
})();
