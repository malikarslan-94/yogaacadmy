/* Pakistan Yoga Academy & Retreats, v2: motion, graphics and interactions (no dependencies) */
(function () {
  'use strict';

  var d = document;
  var root = d.documentElement;
  var body = d.body;
  root.classList.add('js');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = window.matchMedia('(pointer: fine)').matches;
  var WHATSAPP = '923106747777';

  /* Everything a visitor can register for. Keys match ?for= in "Book" links. */
  var OFFERINGS = {
    sukoon: {
      label: 'SUKOON · Yoga & Meditation',
      items: ['Hatha Flow', 'Ashtanga Yoga', 'Power Yoga', 'Aerial Yoga', 'Hatha Vinyasa', 'Yin Yoga', 'Yoga Nidra',
        'Meditation Classes', 'Private yoga', 'Drop-in class', '10-class pass', 'Monthly unlimited', 'Online monthly']
    },
    shams: {
      label: 'SHAMS · Energy & Healing',
      items: ['Dynamic Yoga', 'Kundalini Awakening', 'Reiki Healing', 'Sound Bath Therapy', 'Wellness Therapies',
        'No Mind Therapy', 'Chakra Healing', 'Reiki Series', 'Chakra Journey', 'Sound Bath Pass', 'SHAMS Complete',
        'Private group sound bath']
    },
    mehfil: {
      label: 'MEHFIL · Community Experiences',
      items: ['Sound Circle', 'Full Moon Circle', 'New Moon Meditation', 'Community Yoga in the Park', 'Sunrise Yoga & Hike (Margalla Hills)',
        'Yoga in the Park (F-9 Park)', 'International Day of Yoga celebration', 'Seasonal festivals & workshops',
        'NGO / foundation partnership', 'Sponsor a seat', 'Sponsor a scholarship', 'Corporate giving (CSR community day)',
        'Volunteering']
    },
    humaahang: {
      label: 'HUMAAHANG · Corporate Wellness',
      items: ['Desk-to-Zen (half day)', 'Full-day offsite', '2-day residential', 'Weekly in-office yoga']
    },
    safar: {
      label: 'SAFAR-E-DAROON · Retreats',
      items: ['One-day retreat', '2 days / 1 night, shared room', '2 days / 1 night, private room', '3 days / 2 nights, shared room',
        '3 days / 2 nights, private room', '5 days / 4 nights, shared room', '5 days / 4 nights, private room',
        'Nepal, 7 days', 'Sri Lanka, 7 days', 'Thailand, 7 days', 'Bali, 7 days']
    },
    aangan: {
      label: 'AANGAN · Teacher Training',
      items: ['200-Hour YTT, residential, shared room', '200-Hour YTT, residential, private room', '200-Hour YTT, part-time',
        '500-Hour YTT, residential, shared room', '500-Hour YTT, residential, private room', '500-Hour YTT, modular']
    }
  };

  function $(sel, ctx) { return (ctx || d).querySelector(sel); }
  function $$(sel, ctx) { return Array.prototype.slice.call((ctx || d).querySelectorAll(sel)); }
  function clamp(v, a, b) { return Math.min(b, Math.max(a, v)); }
  function fmt(n) { return Math.round(n).toLocaleString('en-US'); }
  var raf = window.requestAnimationFrame.bind(window);
  var hasIO = 'IntersectionObserver' in window;

  /* Run fn at most once per animation frame. */
  function onFrame(fn) {
    var queued = false;
    return function () {
      if (queued) return;
      queued = true;
      raf(function () { queued = false; fn(); });
    };
  }

  /* =====================================================================
     1. Curtain: intro breath on first visit, curtain wipe between pages
     ===================================================================== */
  var curtain = $('.curtain');
  var started = false;
  function liftCurtain() {
    if (curtain) curtain.classList.add('is-up');
    if (!started) { started = true; startReveals(); }
  }
  if (curtain) {
    curtain.style.animation = 'none';
    var isIntro = root.classList.contains('intro');
    var wait = reduce ? 0 : (isIntro ? 2300 : 380);
    var t0 = performance.now();
    var fontsReady = (d.fonts && d.fonts.ready) ? d.fonts.ready : Promise.resolve();
    Promise.race([fontsReady, new Promise(function (r) { setTimeout(r, 1200); })]).then(function () {
      setTimeout(liftCurtain, Math.max(0, wait - (performance.now() - t0)));
    });
    try { sessionStorage.setItem('pya-intro', '1'); } catch (e) { /* private mode */ }

    d.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('a');
      if (!a || reduce) return;
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      if ((a.target && a.target !== '_self') || a.hasAttribute('download')) return;
      var href = a.getAttribute('href') || '';
      if (!href || href.charAt(0) === '#' || /^(mailto:|tel:|https?:|javascript:)/i.test(href)) return;
      var url = new URL(a.href, window.location.href);
      if (url.pathname === window.location.pathname && url.search === window.location.search && url.hash) return;
      e.preventDefault();
      curtain.classList.remove('is-up');
      curtain.classList.add('is-below');
      void curtain.offsetWidth;
      curtain.classList.remove('is-below');
      setTimeout(function () { window.location.href = a.href; }, 650);
    });
    window.addEventListener('pageshow', function (e) { if (e.persisted) curtain.classList.add('is-up'); });
  } else {
    started = true;
    raf(startReveals);
  }

  /* =====================================================================
     2. Header: solid after scrolling, hides on the way down
     ===================================================================== */
  var header = $('.site-header');
  var lastY = window.scrollY;
  var onHeaderScroll = onFrame(function () {
    var y = window.scrollY;
    if (header) {
      header.classList.toggle('is-scrolled', y > 24);
      var goingDown = y > lastY + 4;
      var goingUp = y < lastY - 4;
      if (goingDown && y > 500 && !body.classList.contains('menu-open')) header.classList.add('is-hidden');
      else if (goingUp || y < 200) header.classList.remove('is-hidden');
    }
    lastY = y;
  });
  onHeaderScroll();
  window.addEventListener('scroll', onHeaderScroll, { passive: true });

  /* Scroll progress bar */
  var progress = d.createElement('div');
  progress.className = 'progress';
  progress.setAttribute('aria-hidden', 'true');
  progress.innerHTML = '<span></span>';
  body.appendChild(progress);
  var progressBar = progress.firstChild;
  var onProgress = onFrame(function () {
    var max = root.scrollHeight - window.innerHeight;
    progressBar.style.transform = 'scaleX(' + (max > 0 ? clamp(window.scrollY / max, 0, 1) : 0).toFixed(4) + ')';
  });
  onProgress();
  window.addEventListener('scroll', onProgress, { passive: true });
  window.addEventListener('resize', onProgress);

  /* =====================================================================
     3. Mobile menu
     ===================================================================== */
  var menuBtn = $('.menu-btn');
  var menu = d.getElementById('mmenu');
  if (menuBtn && menu) {
    var closeBtn = $('.mmenu__close', menu);
    var setMenu = function (open, restoreFocus) {
      menu.classList.toggle('is-open', open);
      menu.inert = !open;
      menu.setAttribute('aria-hidden', String(!open));
      menuBtn.setAttribute('aria-expanded', String(open));
      body.classList.toggle('menu-open', open);
      if (open) closeBtn.focus();
      else if (restoreFocus) menuBtn.focus();
    };
    menu.inert = true;
    menuBtn.addEventListener('click', function () { setMenu(true); });
    closeBtn.addEventListener('click', function () { setMenu(false, true); });
    menu.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
    d.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && menu.classList.contains('is-open')) setMenu(false, true);
    });
  }

  /* =====================================================================
     4. Text effects: rising words and scroll-lit words
     ===================================================================== */
  function wrapWords(el, className, withIndex) {
    var i = 0;
    var words = [];
    (function walk(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (child) {
        if (child.nodeType === 3) {
          var frag = d.createDocumentFragment();
          child.textContent.split(/(\s+)/).forEach(function (part) {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(d.createTextNode(part)); return; }
            var inner = d.createElement('span');
            inner.textContent = part;
            if (withIndex) {
              var outer = d.createElement('span');
              outer.className = className;
              inner.style.setProperty('--i', i++);
              outer.appendChild(inner);
              frag.appendChild(outer);
            } else {
              inner.className = className;
              frag.appendChild(inner);
            }
            words.push(inner);
          });
          node.replaceChild(frag, child);
        } else if (child.nodeType === 1 && child.tagName !== 'BR') {
          walk(child);
        }
      });
    })(el);
    return words;
  }

  var splitEls = $$('[data-split], .page-hero__title');
  if (!reduce) {
    splitEls.forEach(function (el) {
      el.setAttribute('data-split', '');
      var label = el.textContent.replace(/\s+/g, ' ').trim();
      var words = wrapWords(el, 'w', true);
      /* aria-label is only valid on headings; paragraphs keep their words readable */
      if (!/^H[1-6]$/.test(el.tagName)) return;
      el.setAttribute('aria-label', label);
      words.forEach(function (w) { w.setAttribute('aria-hidden', 'true'); });
    });
  }

  $$('[data-scrub]').forEach(function (el) {
    if (reduce) return;
    var words = wrapWords(el, 'sw', false);
    var lit = -1;
    var update = onFrame(function () {
      var r = el.getBoundingClientRect();
      var vh = window.innerHeight;
      var p = clamp((vh * 0.88 - r.top) / (vh * 0.55 + r.height * 0.4), 0, 1);
      var n = Math.round(p * words.length);
      if (n === lit) return;
      lit = n;
      words.forEach(function (w, i) { w.classList.toggle('is-lit', i < n); });
    });
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
  });

  /* =====================================================================
     5. Reveals (start after the curtain lifts so the first view animates)
     ===================================================================== */
  $$('.arch').forEach(function (a) { a.classList.add('reveal-arch'); });
  $$('.gallery .frame').forEach(function (f) { f.classList.add('reveal-frame'); });

  function countUp(el) {
    var to = parseFloat(el.getAttribute('data-count'));
    if (reduce || !to) { el.textContent = fmt(to); return; }
    var start = performance.now();
    var dur = 1600;
    (function step(now) {
      var t = clamp((now - start) / dur, 0, 1);
      el.textContent = fmt(to * (1 - Math.pow(1 - t, 3)));
      if (t < 1) raf(step);
    })(start);
  }

  function startReveals() {
    var targets = $$('[data-reveal], [data-split], [data-mandala]');
    // A fully clip-path-hidden element never "intersects", so watch its parent instead.
    var clipped = $$('.reveal-arch, .reveal-frame');
    var counters = $$('[data-count]');
    if (!hasIO || reduce) {
      targets.concat(clipped).forEach(function (el) { el.classList.add('is-in'); });
      counters.forEach(function (el) { el.textContent = fmt(parseFloat(el.getAttribute('data-count'))); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        en.target.classList.add('is-in');
        (en.target._revealKids || []).forEach(function (k) { k.classList.add('is-in'); });
        io.unobserve(en.target);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.06 });
    targets.forEach(function (el) { io.observe(el); });
    clipped.forEach(function (el) {
      var p = el.parentElement;
      (p._revealKids = p._revealKids || []).push(el);
      io.observe(p);
    });

    counters.forEach(function (el) { el.textContent = '0'; });
    var cio = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        countUp(en.target);
        cio.unobserve(en.target);
      });
    }, { threshold: 0.6 });
    counters.forEach(function (el) { cio.observe(el); });
  }

  /* =====================================================================
     6. Home hero: parallax layers, fireflies, pause when off screen
     ===================================================================== */
  var hero = $('[data-parallax]');
  var heroVisible = true;
  var flies = null;
  if (hero && !reduce) {
    var layers = $$('.layer', hero).map(function (el) { return { el: el, depth: parseFloat(el.getAttribute('data-depth')) || 0 }; });
    var mx = 0, my = 0, tx = 0, ty = 0;
    var renderHero = function () {
      tx += (mx - tx) * 0.08;
      ty += (my - ty) * 0.08;
      var sy = Math.min(window.scrollY, window.innerHeight * 1.2);
      layers.forEach(function (L) {
        var x = -tx * L.depth * 46;
        var y = sy * L.depth * 0.5 - ty * L.depth * 14;
        L.el.style.transform = 'translate3d(' + x.toFixed(2) + 'px,' + y.toFixed(2) + 'px,0)';
      });
      if (Math.abs(mx - tx) > 0.0005 || Math.abs(my - ty) > 0.0005) requestHero();
    };
    var heroQueued = false;
    var requestHero = function () {
      if (heroQueued || !heroVisible) return;
      heroQueued = true;
      raf(function () { heroQueued = false; renderHero(); });
    };
    if (finePointer) {
      hero.addEventListener('mousemove', function (e) {
        mx = e.clientX / window.innerWidth - 0.5;
        my = e.clientY / window.innerHeight - 0.5;
        requestHero();
      });
    }
    window.addEventListener('scroll', requestHero, { passive: true });
    renderHero();

    var canvas = $('.hero__particles', hero);
    if (canvas && canvas.getContext) {
      flies = (function () {
        var ctx = canvas.getContext('2d');
        var dotColor = window.getComputedStyle(canvas).color || '#E8C98A';
        var dpr = Math.min(window.devicePixelRatio || 1, 2);
        var W = 0, H = 0, dots = [], running = false;
        function size() {
          W = canvas.clientWidth; H = canvas.clientHeight;
          canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
          var n = Math.round(clamp(W / 32, 16, 46));
          dots = [];
          for (var i = 0; i < n; i++) {
            dots.push({
              x: Math.random() * W, y: H * 0.3 + Math.random() * H * 0.7,
              r: 0.8 + Math.random() * 1.7, vx: (Math.random() - 0.5) * 0.25, vy: -(0.08 + Math.random() * 0.3),
              ph: Math.random() * 6.283, sp: 0.01 + Math.random() * 0.025
            });
          }
        }
        function frame() {
          if (!running) return;
          ctx.clearRect(0, 0, W, H);
          ctx.fillStyle = dotColor;
          for (var i = 0; i < dots.length; i++) {
            var f = dots[i];
            f.ph += f.sp;
            f.x += f.vx + Math.sin(f.ph) * 0.22;
            f.y += f.vy;
            if (f.y < H * 0.18) { f.y = H + 4; f.x = Math.random() * W; }
            if (f.x < -6) f.x = W + 6; else if (f.x > W + 6) f.x = -6;
            ctx.globalAlpha = 0.2 + 0.6 * (0.5 + 0.5 * Math.sin(f.ph * 2.2));
            ctx.beginPath();
            ctx.arc(f.x, f.y, f.r, 0, 6.283);
            ctx.fill();
          }
          ctx.globalAlpha = 1;
          raf(frame);
        }
        size();
        window.addEventListener('resize', onFrame(size));
        return {
          play: function () { if (!running) { running = true; raf(frame); } },
          pause: function () { running = false; }
        };
      })();
      flies.play();
    }
  }

  /* Pause looping animations while off screen */
  if (hasIO) {
    var pauser = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        en.target.classList.toggle('is-paused', !en.isIntersecting);
        if (en.target === hero) {
          heroVisible = en.isIntersecting;
          if (flies) { if (heroVisible) flies.play(); else flies.pause(); }
        }
      });
    });
    $$('.hero, .marquee').forEach(function (el) { pauser.observe(el); });
  }

  /* Marquee leans with scroll speed */
  var marquee = $('.marquee');
  if (marquee && !reduce) {
    var mLastY = window.scrollY, mLastT = performance.now(), mIdle;
    window.addEventListener('scroll', onFrame(function () {
      if (marquee.classList.contains('is-paused')) return;
      var now = performance.now();
      var v = (window.scrollY - mLastY) / Math.max(16, now - mLastT);
      mLastY = window.scrollY; mLastT = now;
      marquee.style.setProperty('--skew', clamp(-v * 6, -10, 10).toFixed(2) + 'deg');
      clearTimeout(mIdle);
      mIdle = setTimeout(function () { marquee.style.setProperty('--skew', '0deg'); }, 140);
    }), { passive: true });
  }

  /* =====================================================================
     7. Six worlds: pinned horizontal journey (desktop) or swipe (mobile)
     ===================================================================== */
  var hz = $('[data-hz]');
  if (hz) {
    var track = $('.hz__track', hz);
    var pin = $('.hz__pin', hz);
    var hzCount = $('[data-hz-count]', hz);
    var hzBar = $('[data-hz-bar]', hz);
    var hzHint = $('[data-hz-hint]', hz);
    var wcards = $$('.wcard', hz);
    var pinned = false, maxX = 0;
    var setHz = function (p) {
      var idx = clamp(Math.round(p * (wcards.length - 1)) + 1, 1, wcards.length);
      if (hzCount) hzCount.textContent = String(idx).padStart(2, '0');
      if (hzBar) hzBar.style.transform = 'scaleX(' + Math.max(1 / wcards.length, p).toFixed(3) + ')';
    };
    var updateHz = function () {
      if (pinned) {
        var p = maxX > 0 ? clamp(-hz.getBoundingClientRect().top / maxX, 0, 1) : 0;
        track.style.transform = 'translate3d(' + (-p * maxX).toFixed(1) + 'px,0,0)';
        setHz(p);
      } else {
        var m = track.scrollWidth - track.clientWidth;
        setHz(m > 0 ? track.scrollLeft / m : 0);
      }
    };
    var layoutHz = function () {
      pinned = !reduce && window.innerWidth >= 1000 && window.innerHeight >= 640;
      hz.classList.toggle('is-pinned', pinned);
      track.style.transform = '';
      if (pinned) {
        maxX = Math.max(0, track.scrollWidth - window.innerWidth);
        hz.style.height = (window.innerHeight + maxX) + 'px';
      } else {
        hz.style.height = '';
      }
      if (hzHint) hzHint.textContent = pinned ? 'Scroll to explore' : 'Swipe to explore';
      updateHz();
    };
    window.addEventListener('scroll', onFrame(updateHz), { passive: true });
    track.addEventListener('scroll', onFrame(updateHz), { passive: true });
    window.addEventListener('resize', onFrame(layoutHz));
    window.addEventListener('load', layoutHz);
    layoutHz();
    // Keep keyboard focus visible inside the pinned track
    track.addEventListener('focusin', function (e) {
      if (!pinned) return;
      var card = e.target.closest('.wcard');
      if (!card) return;
      pin.scrollLeft = 0;
      var x = clamp(card.offsetLeft - window.innerWidth * 0.35, 0, maxX);
      window.scrollTo(0, hz.offsetTop + x);
    });
  }

  /* =====================================================================
     8. Breathing practice (one minute, three rhythms)
     ===================================================================== */
  var br = $('[data-breathe]');
  if (br) {
    var PATTERNS = {
      box: [['Breathe in', 4, 1], ['Hold', 4, 1], ['Breathe out', 4, 0.55], ['Hold', 4, 0.55]],
      calm: [['Breathe in', 4, 1], ['Hold', 7, 1], ['Breathe out', 8, 0.55]],
      even: [['Breathe in', 5, 1], ['Breathe out', 5, 0.55]]
    };
    var SESSION = 60;
    var orb = $('.breathe__orb', br);
    var cue = $('[data-breathe-cue]', br);
    var cnt = $('[data-breathe-count]', br);
    var ring = $('.breathe__ring .prog', br);
    var toggle = $('[data-breathe-toggle]', br);
    var radios = $$('[data-pattern]', br);
    var pattern = 'box', timer = null, bStart = 0, lastKey = -1;
    var setToggle = function (txt) { toggle.firstChild.nodeValue = txt + ' '; };
    var pick = function (r) {
      pattern = r.getAttribute('data-pattern');
      radios.forEach(function (x) {
        x.setAttribute('aria-checked', String(x === r));
        x.tabIndex = x === r ? 0 : -1;
      });
    };
    radios.forEach(function (r, i) {
      r.tabIndex = r.getAttribute('aria-checked') === 'true' ? 0 : -1;
      r.addEventListener('click', function () { if (!timer) pick(r); });
      r.addEventListener('keydown', function (e) {
        if (timer) return;
        var dir = (e.key === 'ArrowRight' || e.key === 'ArrowDown') ? 1 : (e.key === 'ArrowLeft' || e.key === 'ArrowUp') ? -1 : 0;
        if (!dir) return;
        e.preventDefault();
        var next = radios[(i + dir + radios.length) % radios.length];
        pick(next);
        next.focus();
      });
    });
    var stopBreath = function (msg, done) {
      clearInterval(timer);
      timer = null;
      lastKey = -1;
      orb.style.transitionDuration = '1.2s';
      orb.style.transform = 'scale(.55)';
      ring.style.strokeDashoffset = done ? '0' : '1';
      cnt.textContent = done ? '✓' : '1:00';
      cue.textContent = msg || 'Ready when you are.';
      setToggle(done ? 'Again' : 'Start');
      radios.forEach(function (x) { x.disabled = false; });
    };
    var tickBreath = function () {
      var el = (performance.now() - bStart) / 1000;
      if (el >= SESSION) { stopBreath('Well done. Notice how you feel.', true); return; }
      var phases = PATTERNS[pattern];
      var cycle = phases.reduce(function (s, p) { return s + p[1]; }, 0);
      var tc = el % cycle, acc = 0, idx = 0;
      for (; idx < phases.length; idx++) { if (tc < acc + phases[idx][1]) break; acc += phases[idx][1]; }
      var ph = phases[idx];
      var key = Math.floor(el / cycle) * 10 + idx;
      if (key !== lastKey) {
        lastKey = key;
        orb.style.transitionDuration = ph[1] + 's';
        orb.style.transform = 'scale(' + ph[2] + ')';
        cue.textContent = ph[0];
      }
      cnt.textContent = Math.max(1, Math.ceil(acc + ph[1] - tc));
      ring.style.strokeDashoffset = (1 - el / SESSION).toFixed(4);
    };
    toggle.addEventListener('click', function () {
      if (timer) { stopBreath(); return; }
      bStart = performance.now();
      radios.forEach(function (x) { x.disabled = true; });
      setToggle('Stop');
      tickBreath();
      timer = setInterval(tickBreath, 200);
    });
  }

  /* =====================================================================
     9. Cursor, magnetic buttons, tilting cards (mouse only)
     ===================================================================== */
  if (finePointer && !reduce) {
    var cur = d.createElement('div');
    cur.className = 'cursor is-hidden';
    cur.setAttribute('aria-hidden', 'true');
    cur.innerHTML = '<span class="cursor__ring"><span class="cursor__label"></span></span><span class="cursor__dot"></span>';
    body.appendChild(cur);
    var cRing = cur.firstChild, cDot = cur.lastChild, cLabel = cRing.firstChild;
    var cx = -100, cy = -100, rx = -100, ry = -100, cMoving = false;
    var cursorLoop = function () {
      rx += (cx - rx) * 0.2;
      ry += (cy - ry) * 0.2;
      cRing.style.transform = 'translate3d(' + rx.toFixed(1) + 'px,' + ry.toFixed(1) + 'px,0)';
      if (Math.abs(cx - rx) > 0.15 || Math.abs(cy - ry) > 0.15) raf(cursorLoop); else cMoving = false;
    };
    d.addEventListener('mousemove', function (e) {
      cx = e.clientX; cy = e.clientY;
      cur.classList.remove('is-hidden');
      cDot.style.transform = 'translate3d(' + cx + 'px,' + cy + 'px,0)';
      if (!cMoving) { cMoving = true; raf(cursorLoop); }
      var t = e.target;
      if (!t.closest) return;
      var lab = t.closest('[data-cursor]');
      var interactive = t.closest('a, button, input, select, textarea, label, [role="radio"]');
      cur.classList.toggle('has-label', !!lab);
      cur.classList.toggle('is-hover', !!interactive && !lab);
      if (lab) cLabel.textContent = lab.getAttribute('data-cursor');
      cur.classList.toggle('on-dark', !!t.closest('.on-ink, .band, .mmenu'));
    }, { passive: true });
    d.addEventListener('mouseout', function (e) { if (!e.relatedTarget) cur.classList.add('is-hidden'); });

    $$('.btn, .wa-float').forEach(function (b) {
      b.addEventListener('mousemove', function (e) {
        var r = b.getBoundingClientRect();
        var dx = e.clientX - (r.left + r.width / 2);
        var dy = e.clientY - (r.top + r.height / 2);
        b.style.translate = (dx * 0.18).toFixed(1) + 'px ' + (dy * 0.3).toFixed(1) + 'px';
      });
      b.addEventListener('mouseleave', function () { b.style.translate = ''; });
    });

    $$('.card, .dest, .voice, .dur').forEach(function (c) {
      c.setAttribute('data-tilt', '');
      c.addEventListener('mousemove', function (e) {
        var r = c.getBoundingClientRect();
        var px = (e.clientX - r.left) / r.width - 0.5;
        var py = (e.clientY - r.top) / r.height - 0.5;
        c.classList.add('is-tilting');
        c.style.setProperty('--ry', (px * 7).toFixed(2) + 'deg');
        c.style.setProperty('--rx', (-py * 7).toFixed(2) + 'deg');
      });
      c.addEventListener('mouseleave', function () {
        c.classList.remove('is-tilting');
        c.style.setProperty('--rx', '0deg');
        c.style.setProperty('--ry', '0deg');
      });
    });
  }

  /* =====================================================================
     10. Side index for long pages
     ===================================================================== */
  var secs = $$('[data-index]');
  if (secs.length > 2 && hasIO) {
    var nav = d.createElement('nav');
    nav.className = 'ticks-nav';
    nav.setAttribute('aria-label', 'On this page');
    var ol = d.createElement('ol');
    secs.forEach(function (s, i) {
      if (!s.id) s.id = 'section-' + (i + 1);
      var li = d.createElement('li');
      var a = d.createElement('a');
      a.href = '#' + s.id;
      var label = d.createElement('span');
      label.className = 'ticks-nav__label';
      label.textContent = s.getAttribute('data-index');
      var num = d.createElement('span');
      num.className = 'ticks-nav__num';
      num.textContent = String(i + 1).padStart(2, '0');
      a.appendChild(label);
      a.appendChild(num);
      li.appendChild(a);
      ol.appendChild(li);
    });
    nav.appendChild(ol);
    body.appendChild(nav);
    var links = $$('a', ol);
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        links.forEach(function (l) { l.classList.toggle('is-active', l.getAttribute('href') === '#' + en.target.id); });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    secs.forEach(function (s) { spy.observe(s); });
  }

  /* =====================================================================
     11. Corporate calculator with rolling numbers
     ===================================================================== */
  function tween(el, to, prefix) {
    var from = parseFloat((el.textContent || '0').replace(/[^0-9.]/g, '')) || 0;
    if (reduce || from === to) { el.textContent = (prefix || '') + fmt(to); return; }
    var start = performance.now();
    var id = (el._tweenId || 0) + 1;
    el._tweenId = id;
    (function step(now) {
      if (el._tweenId !== id) return;
      var t = clamp((now - start) / 450, 0, 1);
      el.textContent = (prefix || '') + fmt(from + (to - from) * (1 - Math.pow(1 - t, 3)));
      if (t < 1) raf(step);
    })(start);
  }
  var calc = $('[data-calc]');
  if (calc) {
    var range = $('input[type="range"]', calc);
    var count = $('[data-count-team]', calc) || $('[data-count]', calc);
    var table = $('[data-tier-table]');
    var tierOf = function (n) { return n >= 100 ? 3 : n >= 50 ? 2 : n >= 30 ? 1 : 0; };
    var updateCalc = function () {
      var n = Number(range.value);
      var t = tierOf(n);
      var max = Number(range.max);
      count.textContent = n >= max ? n + '+' : n;
      $$('[data-prices]', calc).forEach(function (p) {
        var per = Number(p.getAttribute('data-prices').split(',')[t]);
        tween($('[data-per]', p), per);
        tween($('[data-total]', p), per * n, 'PKR ');
      });
      $$('[data-tier]', calc).forEach(function (el) { el.classList.toggle('is-active', Number(el.getAttribute('data-tier')) === t); });
      if (table) $$('[data-col]', table).forEach(function (c) { c.classList.toggle('is-active', Number(c.getAttribute('data-col')) === t); });
      range.parentNode.style.setProperty('--p', ((n - Number(range.min)) / (max - Number(range.min)) * 100) + '%');
      range.setAttribute('aria-valuetext', n + ' people');
    };
    range.addEventListener('input', updateCalc);
    updateCalc();
  }

  /* =====================================================================
     12. Retreat room toggle with a soft swap
     ===================================================================== */
  $$('[data-room-toggle]').forEach(function (group) {
    var scope = $(group.getAttribute('data-room-toggle'));
    if (!scope) return;
    var buttons = $$('button', group);
    buttons.forEach(function (b) {
      b.addEventListener('click', function () {
        var room = b.getAttribute('data-room');
        var label = room === 'private' ? 'private room' : 'shared room';
        buttons.forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
        $$('[data-shared]', scope).forEach(function (el) {
          el.classList.add('is-swapping');
          setTimeout(function () { el.textContent = el.getAttribute('data-' + room); el.classList.remove('is-swapping'); }, reduce ? 0 : 200);
        });
        $$('[data-room-label]', scope).forEach(function (el) { el.textContent = label; });
        $$('[data-book]', scope).forEach(function (a) {
          var choice = a.getAttribute('data-book') + ', ' + label;
          a.href = 'contact.html?for=safar&choice=' + encodeURIComponent(choice) + '#register';
        });
      });
    });
  });

  /* =====================================================================
     13. Timetable: highlight today and what is on now (Islamabad time)
     ===================================================================== */
  var tt = $('.tt');
  if (tt && window.Intl && Intl.DateTimeFormat) {
    try {
      var parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Karachi', weekday: 'short', hour: 'numeric', hourCycle: 'h23' }).formatToParts(new Date());
      var get = function (type) { for (var i = 0; i < parts.length; i++) if (parts[i].type === type) return parts[i].value; return ''; };
      var wd = get('weekday');
      var hr = parseInt(get('hour'), 10) % 24;
      var col = wd === 'Sat' ? 2 : wd === 'Sun' ? 3 : 1;
      var row = (hr >= 5 && hr < 12) ? 0 : (hr >= 12 && hr < 16) ? 1 : (hr >= 16 && hr < 22) ? 2 : -1;
      var heads = $$('thead th', tt);
      if (heads[col]) heads[col].classList.add('is-today');
      $$('tbody tr', tt).forEach(function (tr, i) {
        var cell = tr.children[col];
        if (!cell) return;
        cell.classList.add('is-today');
        if (i === row) cell.classList.add('is-now');
      });
    } catch (e) { /* time zone data unavailable */ }
  }

  /* Singing bowl: a few slightly detuned partials that beat against each other and fade */
  var AC = window.AudioContext || window.webkitAudioContext, ac = null;
  function bowlTone() {
    if (!AC) return;
    try {
      ac = ac || new AC();
      if (ac.state === 'suspended') ac.resume();
      var t = ac.currentTime + 0.02, out = ac.createGain();
      out.gain.value = 0.5;
      out.connect(ac.destination);
      [[1, 0.3, 8], [1.006, 0.24, 8], [2.72, 0.16, 5.5], [2.735, 0.11, 5], [5.18, 0.06, 3], [8.3, 0.025, 1.4]].forEach(function (h) {
        var o = ac.createOscillator(), g = ac.createGain();
        o.frequency.value = 174 * h[0];
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(h[1], t + 0.03);
        g.gain.exponentialRampToValueAtTime(0.0001, t + h[2]);
        o.connect(g);
        g.connect(out);
        o.start(t);
        o.stop(t + h[2] + 0.1);
      });
    } catch (e) { /* no sound available: the rings still show */ }
  }

  /* Next true full moon after a moment (Meeus, Astronomical Algorithms, main terms; good to a few minutes) */
  function nextFullMoon(after) {
    var r = Math.PI / 180;
    var n = Math.floor((after / 864e5 + 2440587.5 - 2451550.1) / 29.530588861) - 1;
    for (;; n++) {
      var q = n + 0.5, T = q / 1236.85, E = 1 - 0.002516 * T;
      var M = (2.5534 + 29.1053567 * q) * r, L = (201.5643 + 385.81693528 * q) * r, F = (160.7108 + 390.67050284 * q) * r;
      var jd = 2451550.09766 + 29.530588861 * q + 0.00015437 * T * T - 0.40614 * Math.sin(L) + 0.17302 * E * Math.sin(M) +
        0.01614 * Math.sin(2 * L) + 0.01043 * Math.sin(2 * F) + 0.00734 * E * Math.sin(L - M) - 0.00515 * E * Math.sin(L + M) +
        0.00209 * E * E * Math.sin(2 * M) - 0.00111 * Math.sin(L - 2 * F);
      var ms = (jd - 2440587.5) * 864e5;
      if (ms > after) return new Date(ms);
    }
  }
  /* Day number in Pakistan (UTC+5, no daylight saving) */
  function pkDay(ms) { return Math.floor((ms + 5 * 36e5) / 864e5); }

  /* Event text that expires by itself */
  $$('[data-event-until]').forEach(function (el) { el.hidden = Date.now() > Date.parse(el.getAttribute('data-event-until')); });
  $$('[data-event-from]').forEach(function (el) { el.hidden = Date.now() <= Date.parse(el.getAttribute('data-event-from')); });

  /* =====================================================================
     14. Moon phase and next Full Moon Circle (mean lunar cycle)
     ===================================================================== */
  var moon = $('[data-moon]');
  if (moon) {
    var SYN = 29.530588853;
    var nowMs = Date.now();
    var age = ((nowMs - Date.UTC(2000, 0, 6, 18, 14)) / 864e5) % SYN;
    if (age < 0) age += SYN;
    var k = Math.cos(2 * Math.PI * age / SYN);
    var illum = (1 - k) / 2;
    var full = nextFullMoon(nowMs - 12 * 36e5);
    var days = pkDay(full.getTime()) - pkDay(nowMs);
    var dateEl = $('[data-moon-date]', moon);
    var daysEl = $('[data-moon-days]', moon);
    var illumEl = $('[data-moon-illum]', moon);
    try {
      dateEl.textContent = full.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'Asia/Karachi' });
    } catch (e) {
      dateEl.textContent = full.toDateString();
    }
    daysEl.textContent = days <= 0 ? 'Tonight' : days === 1 ? 'Tomorrow' : 'In ' + days + ' days';
    illumEl.textContent = Math.round(illum * 100) + '%';
    var waxing = age < SYN / 2;
    var s1 = waxing ? 1 : 0;
    var s2 = waxing ? (k > 0 ? 0 : 1) : (k > 0 ? 1 : 0);
    var lit = $('.moon-lit', moon);
    if (lit) lit.setAttribute('d', 'M0 -62A62 62 0 0 ' + s1 + ' 0 62A' + (62 * Math.abs(k)).toFixed(2) + ' 62 0 0 ' + s2 + ' 0 -62Z');
  }

  /* =====================================================================
     15. Training: a day at the academy. Scrolling moves the sun from
         dawn to night; sky, hills, lake, stars, moon and the yogini's
         pose follow it. On larger screens the scene is pinned while the
         day plays out.
     ===================================================================== */
  var dayFig = $('[data-day]');
  if (dayFig) {
    var dStage = $('.dayarc__stage', dayFig);
    var dTrack = $('.dayarc__track', dayFig);
    var arc = $('svg', dStage);
    var sunPath = $('#sunpath', arc);
    var sunGroup = $('#dz-sunwrap', arc);
    var moonG = $('.dz-moon', arc);
    var stops = $$('.stop', arc);
    var poses = $$('.dz-pose', arc);
    var timeEl = $('[data-day-time]', dStage);
    var phaseEl = $('[data-day-phase]', dStage);
    var nowEl = $('[data-day-now]', dStage);
    var pathLen = sunPath.getTotalLength();
    var SUN_END = 0.9; // the sun reaches 20:00 here; the rest of the scroll is nightfall

    /* Stars, scattered the same way on every visit */
    var starG = $('[data-day-stars]', arc);
    var seed = 7;
    var rnd = function () { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
    for (var si = 0; si < 64; si++) {
      var st = d.createElementNS('http://www.w3.org/2000/svg', 'circle');
      st.setAttribute('cx', (-130 + rnd() * 1460).toFixed(1));
      st.setAttribute('cy', (-118 + Math.pow(rnd(), 1.4) * 380).toFixed(1));
      st.setAttribute('r', (0.8 + rnd() * 1.4).toFixed(2));
      if (si % 2) st.setAttribute('class', 'tw');
      starG.appendChild(st);
    }

    /* Colours through the day: [progress, values] */
    var VARS = ['s1', 's2', 's3', 'l1', 'l2', 'm1', 'm2', 'snow', 'rock', 'fig', 'mat', 'sun', 'cloud', 'bird'];
    var NUMS = ['halo', 'night', 'day'];
    var KEYS = [
      [0.00, ['#9FAFCB', '#E6C3C0', '#F6D6AE', '#E3C7AE', '#A7AFC2', '#B9B1C6', '#8F8DA8', '#F4E6E0', '#6F6A84', '#34405A', '#A94F2D', '#F4B183', '#F7E1D7', '#5B5F78'], [0.55, 0.25, 0.6]],
      [0.10, ['#A6C6DC', '#D5E5E6', '#F4ECD8', '#D9E4DC', '#9EB9C6', '#BACCC6', '#93AFA3', '#F7F8F2', '#6F8E7E', '#24493F', '#A94F2D', '#F6CF7E', '#FFFFFF', '#3F5A55'], [0.5, 0, 1]],
      [0.32, ['#9CC3D8', '#CBE2EA', '#EAF2EA', '#CFE3E2', '#8FB6C4', '#B5CCC3', '#8CAE9D', '#FFFFFF', '#6A8C7A', '#24493F', '#A94F2D', '#F8E3A3', '#FFFFFF', '#3F5A55'], [0.45, 0, 1]],
      [0.58, ['#A2C2D4', '#D8E2D7', '#F3E3BF', '#E2E0C8', '#98B2B8', '#BCC8B4', '#93A890', '#FBF4E4', '#6E8670', '#24493F', '#A94F2D', '#F2C162', '#FFF8EA', '#3F5A55'], [0.5, 0, 1]],
      [0.74, ['#7E97B6', '#E4B98F', '#F2A15F', '#E7AE7A', '#7F8BA4', '#B4908F', '#87697A', '#F6D2B4', '#5E4C5E', '#3A2F3E', '#8E3F27', '#EF9A45', '#F7CBA8', '#4A3B48'], [0.65, 0, 0.8]],
      [0.86, ['#3F4C78', '#B5687A', '#EC8A55', '#D27B58', '#4B4A6E', '#77597A', '#4E3E5C', '#E7B0A0', '#3B3048', '#24202F', '#6E2E22', '#E4653A', '#E59A8C', '#2E2638'], [0.7, 0.15, 0.35]],
      [0.93, ['#1B2847', '#4A4B72', '#9A6C7E', '#6E5670', '#222A48', '#3C3D5E', '#262A44', '#9F9AB4', '#1E2135', '#151827', '#4A2620', '#D9553A', '#7C6A86', '#1E2135'], [0.5, 0.6, 0]],
      [1.00, ['#0A1424', '#13243A', '#22384C', '#1C3144', '#08111C', '#1E3446', '#112434', '#5C7384', '#0E1D29', '#0D1822', '#3A2420', '#D9553A', '#2A3A4E', '#0E1D29'], [0, 1, 0]]
    ];
    var hexRgb = function (h) { var n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
    KEYS.forEach(function (k) { k[1] = k[1].map(hexRgb); });
    var mixRgb = function (a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; };
    var css = function (c) { return 'rgb(' + Math.round(c[0]) + ',' + Math.round(c[1]) + ',' + Math.round(c[2]) + ')'; };
    var lum = function (c) {
      var ch = c.map(function (v) { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); });
      return 0.2126 * ch[0] + 0.7152 * ch[1] + 0.0722 * ch[2];
    };
    var DARK = 0.22; // below this background luminance, light text reads better than dark

    /* Each label's height, to pick a readable colour for the sky or lake behind it */
    var labels = $$('text', arc).map(function (el) { return { el: el, y: parseFloat(el.getAttribute('y')) - 7 }; });
    var bgAt = function (y, c) {
      if (y >= 400) return mixRgb(c.l1, c.l2, clamp((y - 400) / 120, 0, 1));
      if (y < 166) return mixRgb(c.s1, c.s2, clamp((y + 120) / 286, 0, 1));
      return mixRgb(c.s2, c.s3, (y - 166) / 234);
    };

    var PHASES = [[0.07, 'Dawn'], [0.3, 'Morning'], [0.48, 'Midday'], [0.7, 'Afternoon'], [0.84, 'Golden hour'], [0.95, 'Dusk'], [2, 'Night']];
    var pad = function (n) { return (n < 10 ? '0' : '') + n; };
    var lastP = -1, lastCur = null;

    var renderDay = function (p) {
      if (Math.abs(p - lastP) < 0.0004) return;
      lastP = p;
      var s = clamp(p / SUN_END, 0, 1);

      /* sun along its arc, then down behind the lake */
      var pt = sunPath.getPointAtLength(s * pathLen);
      var sink = p > SUN_END ? (p - SUN_END) / (1 - SUN_END) * 70 : 0;
      sunGroup.setAttribute('transform', 'translate(' + pt.x.toFixed(1) + ' ' + (pt.y + sink).toFixed(1) + ')');

      /* colours */
      var i = 0;
      while (i < KEYS.length - 2 && p > KEYS[i + 1][0]) i++;
      var A = KEYS[i], B = KEYS[i + 1];
      var t = clamp((p - A[0]) / (B[0] - A[0]), 0, 1);
      t = t * t * (3 - 2 * t);
      var c = {};
      VARS.forEach(function (v, j) {
        c[v] = mixRgb(A[1][j], B[1][j], t);
        dStage.style.setProperty('--' + v, css(c[v]));
      });
      NUMS.forEach(function (v, j) { c[v] = A[2][j] + (B[2][j] - A[2][j]) * t; dStage.style.setProperty('--' + v, c[v].toFixed(3)); });
      dStage.style.setProperty('--aura', Math.max(0.12, c.night).toFixed(3));
      moonG.setAttribute('transform', 'translate(290 ' + (-16 - c.night * 40).toFixed(1) + ')');

      /* readable text on whatever sky or water is behind it */
      labels.forEach(function (l) { l.el.classList.toggle('on-dark', lum(bgAt(l.y, c)) < DARK); });
      dStage.classList.toggle('head-dark', lum(c.s1) < DARK);
      dStage.classList.toggle('arc-dark', lum(c.s2) < DARK);

      /* timetable, pose and clock */
      var cur = stops[0];
      stops.forEach(function (st) {
        var past = s >= parseFloat(st.getAttribute('data-t')) - 0.001;
        st.classList.toggle('is-past', past);
        if (past) cur = st;
      });
      if (cur !== lastCur) {
        lastCur = cur;
        stops.forEach(function (st) { st.classList.toggle('is-current', st === cur); });
        var pose = cur.getAttribute('data-pose');
        poses.forEach(function (g) { g.classList.toggle('is-on', g.getAttribute('data-pose') === pose); });
        nowEl.textContent = $('.a', cur).textContent;
      }
      var mins = Math.round((6 * 60 + s * 14 * 60 + (p > SUN_END ? (p - SUN_END) / (1 - SUN_END) * 60 : 0)) / 5) * 5;
      timeEl.textContent = pad(Math.floor(mins / 60)) + ':' + pad(mins % 60);
      for (var k = 0; k < PHASES.length; k++) if (p < PHASES[k][0]) { phaseEl.textContent = PHASES[k][1]; break; }
    };

    var small = window.matchMedia('(max-width: 760px)');
    var pinned = false, stickyTop = 0;
    var layoutDay = function () {
      arc.setAttribute('viewBox', small.matches ? '150 -100 900 600' : '-130 -120 1460 620');
      pinned = !small.matches && !reduce;
      dayFig.classList.toggle('is-pinned', pinned);
      stickyTop = pinned ? parseFloat(getComputedStyle(dStage).top) || 0 : 0;
      lastP = -1;
    };
    var updateDay = onFrame(function () {
      var p;
      if (pinned) {
        var tr = dTrack.getBoundingClientRect();
        p = (stickyTop - tr.top) / Math.max(1, tr.height - dStage.offsetHeight);
      } else {
        /* from fully in view at the bottom of the screen to the top of the screen */
        var vh = window.innerHeight, r = dStage.getBoundingClientRect();
        var from = vh - r.height, to = Math.min(70, from - 1);
        p = (from - r.top) / (from - to);
      }
      renderDay(clamp(p, 0, 1));
    });
    layoutDay();
    updateDay();
    window.addEventListener('scroll', updateDay, { passive: true });
    window.addEventListener('resize', function () { layoutDay(); updateDay(); });
    if (hasIO) {
      new IntersectionObserver(function (entries) {
        dStage.classList.toggle('is-paused', !entries[0].isIntersecting);
      }).observe(dStage);
    }
  }

  /* =====================================================================
     16. Registration form → WhatsApp
     ===================================================================== */
  var form = d.getElementById('register-form');
  if (form) {
    var f = form.elements;
    var forSel = f['for'];
    var choiceSel = f['choice'];
    var errBox = $('.reg__msg--error', form);
    var okBox = $('.reg__msg--ok', form);

    var fillChoices = function (key, preset) {
      var group = OFFERINGS[key];
      choiceSel.innerHTML = '';
      choiceSel.add(new Option(group ? 'Select a class, package or course' : 'Choose what you are registering for first', ''));
      if (group) {
        group.items.forEach(function (item) { choiceSel.add(new Option(item, item)); });
        choiceSel.add(new Option('Not sure yet, please advise', 'Not sure yet, please advise'));
      }
      choiceSel.disabled = !group;
      if (preset && group && group.items.indexOf(preset) > -1) choiceSel.value = preset;
    };
    forSel.addEventListener('change', function () { fillChoices(forSel.value); });

    var q = new URLSearchParams(window.location.search);
    var preFor = q.get('for');
    if (preFor && OFFERINGS[preFor]) { forSel.value = preFor; fillChoices(preFor, q.get('choice')); }
    else fillChoices('');

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var required = [
        { el: f['name'], label: 'your full name' },
        { el: f['phone'], label: 'your phone or WhatsApp number' },
        { el: forSel, label: 'what you are registering for' }
      ];
      var missing = [];
      required.forEach(function (r) {
        var bad = !r.el.value.trim();
        r.el.closest('.field').classList.toggle('is-invalid', bad);
        r.el.setAttribute('aria-invalid', String(bad));
        if (bad) missing.push(r);
      });
      if (missing.length) {
        errBox.textContent = 'Please add ' + missing.map(function (m) { return m.label; }).join(', ') + '.';
        errBox.hidden = false;
        okBox.hidden = true;
        missing[0].el.focus();
        return;
      }
      errBox.hidden = true;
      var val = function (name) { return (f[name].value || '').trim(); };
      var lines = ['Assalam-o-Alaikum! I would like to register.', ''];
      lines.push('Full name: ' + val('name'));
      lines.push('Phone / WhatsApp: ' + val('phone'));
      if (val('city')) lines.push('City: ' + val('city'));
      lines.push('Register for: ' + OFFERINGS[forSel.value].label);
      if (val('choice')) lines.push('Choice: ' + val('choice'));
      if (val('mode')) lines.push('Location or mode: ' + val('mode'));
      lines.push('Participants: ' + (val('people') || '1'));
      if (val('date')) lines.push('Preferred date / batch: ' + val('date'));
      if (val('message')) lines.push('Message: ' + val('message'));
      if (typeof window.gtag === 'function') {
        window.gtag('event', 'whatsapp_click', { link_text: 'Registration form', page_path: window.location.pathname });
      }
      window.open('https://wa.me/' + WHATSAPP + '?text=' + encodeURIComponent(lines.join('\n')), '_blank', 'noopener');
      okBox.hidden = false;
    });
  }

  /* =====================================================================
     17. Founders: each portrait opens its story in a side panel
     ===================================================================== */
  var stories = $$('dialog.story');
  if (stories.length && typeof stories[0].showModal === 'function') {
    var openStory = null, storyTrigger = null;
    var showStory = function (dlg) {
      dlg.showModal();
      var sc = $('.story__scroll', dlg);
      sc.scrollTop = 0;
      dlg.classList.remove('is-scrolled');
      /* keep the top band clear of a desktop scrollbar */
      dlg.style.setProperty('--sbw', (sc.offsetWidth - sc.clientWidth) + 'px');
      body.classList.add('story-open');
      openStory = dlg;
      raf(function () { raf(function () { dlg.classList.add('is-open'); }); });
    };
    var closeStory = function (dlg, then) {
      if (!dlg.open) return;
      dlg.classList.remove('is-open');
      openStory = null;
      var finished = false;
      var onEnd = function (e) { if (e.target === dlg) finish(); };
      var finish = function () {
        if (finished) return;
        finished = true;
        dlg.removeEventListener('transitionend', onEnd);
        dlg.close();
        if (then) { then(); return; }
        body.classList.remove('story-open');
        if (storyTrigger) storyTrigger.focus();
      };
      dlg.addEventListener('transitionend', onEnd);
      setTimeout(finish, reduce ? 0 : 750);
    };
    $$('[data-story]').forEach(function (btn) {
      btn.addEventListener('click', function (e) {
        e.stopPropagation();
        var dlg = d.getElementById(btn.getAttribute('data-story'));
        if (!dlg) return;
        if (openStory && openStory !== dlg) { closeStory(openStory, function () { showStory(dlg); }); return; }
        storyTrigger = btn;
        showStory(dlg);
      });
    });
    $$('.duo__card').forEach(function (card) {
      card.addEventListener('click', function (e) {
        if (e.target.closest('a, button')) return;
        var b = $('[data-story]', card);
        if (b) b.click();
      });
    });
    stories.forEach(function (dlg) {
      $('.story__close', dlg).addEventListener('click', function () { closeStory(dlg); });
      /* once the reader scrolls, a soft band fades in behind the close button so text never runs under it */
      var sc = $('.story__scroll', dlg);
      sc.addEventListener('scroll', function () { dlg.classList.toggle('is-scrolled', sc.scrollTop > 24); }, { passive: true });
      dlg.addEventListener('cancel', function (e) { e.preventDefault(); closeStory(dlg); });
      dlg.addEventListener('click', function (e) {
        if (e.target !== dlg) return;
        var r = dlg.getBoundingClientRect();
        if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) closeStory(dlg);
      });
    });
  } else {
    /* very old browsers have no panel, so the story buttons are not offered */
    $$('.duo__btn').forEach(function (b) { b.hidden = true; });
  }

  /* =====================================================================
     Home: next full moon. The moon rises and fills when the section comes
     into view; the bowl rings (sound is made in the browser) when tapped.
     ===================================================================== */
  var fm = $('[data-fm]');
  if (fm) {
    var fmStart = Date.parse(fm.getAttribute('data-start')), fmEnd = Date.parse(fm.getAttribute('data-end'));
    var fmNow = $('[data-fm-now]', fm), fmNext = $('[data-fm-next]', fm), fmCount = $('[data-fm-count]', fm), fmLive = $('[data-fm-live]', fm);
    var fmClock = function () {
      var t = Date.now(), over = t > fmEnd;
      if (fmNow) fmNow.hidden = over;
      fmNext.hidden = !over;
      if (over) {
        fm.removeAttribute('aria-labelledby');
        fm.setAttribute('aria-label', 'Next full moon');
        $('[data-fm-date]', fm).textContent = nextFullMoon(t).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'Asia/Karachi' });
        return;
      }
      var left = Math.max(0, Math.ceil((fmStart - t) / 6e4));
      fmCount.hidden = left === 0;
      fmLive.hidden = left > 0;
      [['d', Math.floor(left / 1440), 'day'], ['h', Math.floor(left % 1440 / 60), 'hour'], ['m', left % 60, 'minute']].forEach(function (u) {
        var b = $('[data-' + u[0] + ']', fm);
        b.textContent = u[1];
        b.nextElementSibling.textContent = u[2] + (u[1] === 1 ? '' : 's');
      });
    };
    fmClock();
    setInterval(fmClock, 15000);

    var NS = 'http://www.w3.org/2000/svg';
    var fmStars = $('.fm-stars', fm), seed = 7;
    var rnd = function () { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    for (var si = 0; si < 90; si++) {
      var st = d.createElementNS(NS, 'circle');
      var sx = rnd() * 1600, sy = rnd() * 470;
      if (sx < 900) sy *= 0.12; /* keep the sky clear behind the text */
      st.setAttribute('cx', sx.toFixed(0));
      st.setAttribute('cy', sy.toFixed(0));
      st.setAttribute('r', (0.9 + rnd() * 1.5).toFixed(1));
      if (si % 3 === 0) { st.setAttribute('class', 'tw'); st.style.animationDelay = (-rnd() * 4).toFixed(1) + 's'; }
      else st.setAttribute('opacity', (0.35 + rnd() * 0.5).toFixed(2));
      fmStars.appendChild(st);
    }

    var fmMoon = $('.fm-moon', fm), fmShadow = $('.fm-shadow', fm), fmRings = $('.fm-rings', fm);
    var setMoon = function (p) {
      fm.style.setProperty('--p', p.toFixed(3));
      fmMoon.setAttribute('transform', 'translate(' + (1200 + (1 - p) * 90).toFixed(1) + ' ' + (270 + (1 - p) * 440).toFixed(1) + ')');
      /* the shadow slides off to the left: crescent to full */
      fmShadow.setAttribute('cx', (-24 - p * 210).toFixed(1));
    };

    /* Rings that spread over the water from the bowl */
    var ring = function (delay, power) {
      if (reduce) return;
      setTimeout(function () {
        var e = d.createElementNS(NS, 'ellipse');
        fmRings.appendChild(e);
        var t0 = performance.now(), dur = 4200;
        (function grow(t) {
          var x = clamp((t - t0) / dur, 0, 1), o = 1 - Math.pow(1 - x, 2.2);
          e.setAttribute('rx', (95 + o * 560 * power).toFixed(1));
          e.setAttribute('ry', (18 + o * 92 * power).toFixed(1));
          e.setAttribute('opacity', (0.75 * (1 - x)).toFixed(3));
          if (x < 1) raf(grow); else e.remove();
        })(t0);
      }, delay);
    };

    var fmStill = reduce;
    try { if (localStorage.getItem('pya-motion') === 'off') fmStill = true; } catch (e) { /* storage blocked */ }
    var fmSeen = false, fmRisen = false, fmVisible = false;
    var rise = function () {
      fmRisen = true;
      if (fmStill) { setMoon(1); fm.classList.add('is-risen'); return; }
      var t0 = performance.now();
      (function step(t) {
        var x = clamp((t - t0) / 3800, 0, 1);
        setMoon(1 - Math.pow(1 - x, 3));
        if (x < 1 && !fmStill) raf(step);
        else { setMoon(1); fm.classList.add('is-risen'); if (!fmStill) { ring(0, 1); ring(700, 1); } }
      })(t0);
    };
    if (hasIO && !fmStill) {
      setMoon(0);
      new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          fmVisible = en.isIntersecting;
          fm.classList.toggle('is-live', fmVisible);
          if (en.intersectionRatio > 0.3) fmSeen = true;
          if (fmSeen && !fmRisen) rise();
        });
      }, { threshold: [0, 0.35] }).observe($('[data-fm-scene]', fm));
      setInterval(function () { if (fmVisible && fmRisen && !fmStill && !d.hidden) ring(0, 0.8); }, 5200);
    } else { fm.classList.add('is-live'); rise(); }

    if (!reduce) {
      var fmPause = d.createElement('button');
      fmPause.type = 'button';
      fmPause.className = 'motion-btn';
      var drawPause = function () {
        fm.classList.toggle('is-still', fmStill);
        fmPause.setAttribute('aria-label', fmStill ? 'Play the night scene' : 'Pause the night scene');
        fmPause.innerHTML = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="' + (fmStill ? 'M4 2l10 6-10 6z' : 'M3 2h3.5v12H3zM9.5 2H13v12H9.5z') + '"/></svg>';
      };
      fmPause.addEventListener('click', function () { fmStill = !fmStill; drawPause(); });
      $('[data-fm-scene]', fm).appendChild(fmPause);
      drawPause();
    }

    var strike = function () {
      if (!fmStill) { ring(0, 1.25); ring(260, 1.1); ring(560, 0.95); }
      fm.classList.remove('is-struck');
      void fm.offsetWidth;
      if (!fmStill) fm.classList.add('is-struck');
      bowlTone();
    };
    $('[data-fm-play]', fm).addEventListener('click', strike);
    $('.fm-bowl', fm).addEventListener('click', strike);
  }

  /* =====================================================================
     Clips: each downloads and plays only while on screen. One pause button
     per section stops them all, and the choice is remembered.
     ===================================================================== */
  var clips = $$('video.clip');
  if (clips.length) {
    var still = reduce;
    try { var saved = localStorage.getItem('pya-motion'); if (saved) still = saved === 'off'; } catch (e) { /* storage blocked */ }
    var onScreen = [];
    var motionBtns = [];
    var syncClips = function () {
      clips.forEach(function (v) {
        if (!still && onScreen.indexOf(v) > -1) { var p = v.play(); if (p) p.catch(function () { /* autoplay refused: poster stays */ }); }
        else v.pause();
      });
      motionBtns.forEach(function (b) {
        b.setAttribute('aria-label', still ? 'Play moving pictures' : 'Pause moving pictures');
        b.innerHTML = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="' + (still ? 'M4 2l10 6-10 6z' : 'M3 2h3.5v12H3zM9.5 2H13v12H9.5z') + '"/></svg>';
      });
    };
    var seenSections = [];
    clips.forEach(function (v) {
      v.muted = true;
      var sec = v.closest('section');
      if (seenSections.indexOf(sec) > -1) return;
      seenSections.push(sec);
      var b = d.createElement('button');
      b.type = 'button';
      b.className = 'motion-btn';
      b.addEventListener('click', function () {
        still = !still;
        try { localStorage.setItem('pya-motion', still ? 'off' : 'on'); } catch (e) { /* storage blocked */ }
        syncClips();
      });
      v.parentElement.appendChild(b);
      motionBtns.push(b);
    });
    if (hasIO) {
      /* watch the frame, not the video: the reveal animation can hide the video itself */
      var clipIO = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          var v = $('video.clip', en.target);
          onScreen = onScreen.filter(function (x) { return x !== v; });
          if (en.isIntersecting) onScreen.push(v);
        });
        syncClips();
      }, { threshold: 0.2 });
      clips.forEach(function (v) { clipIO.observe(v.closest('figure, .page-hero__art') || v.parentElement); });
    }
    syncClips();
  }

  /* Healing gallery: open a picture larger */
  var shots = $$('.ed__item');
  if (shots.length) {
    var box = d.createElement('dialog');
    box.className = 'lightbox';
    box.setAttribute('aria-label', 'Larger picture');
    box.innerHTML = '<button type="button">Close</button><div></div>';
    body.appendChild(box);
    shots.forEach(function (s) {
      s.addEventListener('click', function () {
        if (!box.showModal) return;
        var i = $('img', s).cloneNode();
        i.loading = 'eager';
        i.sizes = '94vw';
        box.lastChild.textContent = '';
        box.lastChild.appendChild(i);
        box.showModal();
      });
    });
    box.addEventListener('click', function (e) { if (e.target.tagName !== 'IMG') box.close(); });
  }

  /* =====================================================================
     Topic pages. Each block runs only where its markup is present.
     ===================================================================== */

  /* Header menu groups: hover and keyboard focus are handled in CSS, the arrow is for touch */
  $$('.has-sub').forEach(function (li) {
    var b = $('.sub-btn', li);
    var set = function (open) { li.classList.toggle('is-open', open); b.setAttribute('aria-expanded', String(open)); };
    b.addEventListener('click', function () { li.classList.remove('is-shut'); set(!li.classList.contains('is-open')); });
    li.addEventListener('keydown', function (e) { if (e.key === 'Escape') { set(false); li.classList.add('is-shut'); b.focus(); } });
    li.addEventListener('focusout', function (e) { if (!li.contains(e.relatedTarget)) { set(false); li.classList.remove('is-shut'); } });
    d.addEventListener('click', function (e) { if (!li.contains(e.target)) set(false); });
  });

  /* Event data for Google is added only until the event ends, so it never goes out of date */
  $$('script[data-event-ld]').forEach(function (s) {
    if (Date.now() > Date.parse(s.getAttribute('data-event-ld'))) return;
    var ld = d.createElement('script');
    ld.type = 'application/ld+json';
    ld.textContent = s.textContent;
    d.head.appendChild(ld);
  });

  function waLink(lines) { return 'https://wa.me/' + WHATSAPP + '?text=' + encodeURIComponent(lines.join('\n')); }
  function picked(form, name) { var i = $('input[name="' + name + '"]:checked', form); return i ? i.value : ''; }

  /* Retreat planner: valley, month, length and room build a price and a WhatsApp message */
  var plan = $('[data-planner]');
  if (plan) {
    var SEASON = ['Usually snowbound or closed. Ask us about another month or valley.', 'Possible, with colder or wetter days. We check the road and the forecast with you first.', 'One of the best months for this valley.'];
    var updatePlan = function () {
      var v = $('input[name="valley"]:checked', plan), m = $('input[name="month"]:checked', plan), l = $('input[name="length"]:checked', plan);
      var states = v.getAttribute('data-season'), room = picked(plan, 'room');
      $$('input[name="month"]', plan).forEach(function (i, n) {
        i.parentNode.setAttribute('data-state', states.charAt(n));
        i.setAttribute('aria-label', i.value + ', ' + ['usually snowbound', 'possible', 'best season'][states.charAt(n)]);
      });
      var people = Math.max(1, parseInt($('input[name="people"]', plan).value, 10) || 1);
      var price = l.getAttribute('data-' + room);
      $('[data-plan-img]', plan).src = v.getAttribute('data-img');
      $('[data-plan-name]', plan).textContent = v.value;
      $('[data-plan-line]', plan).textContent = l.value + ' in ' + m.value + ', ' + room + ' room';
      $('[data-plan-price]', plan).textContent = 'PKR ' + price;
      $('[data-plan-season]', plan).textContent = SEASON[states.charAt(Number(m.getAttribute('data-n')))];
      $('[data-plan-wa]', plan).href = waLink(['Assalamualaikum! I would like to ask about a retreat.', '', 'Valley: ' + v.value, 'Month: ' + m.value,
        'Length: ' + l.value, 'Room: ' + room, 'People: ' + people, 'Listed price on the website: PKR ' + price, '', 'My name: ']);
    };
    plan.addEventListener('input', updatePlan);
    updatePlan();
  }

  /* Moon dial: drag through one lunar month */
  function litPath(age) {
    var c = Math.cos(2 * Math.PI * age / 29.530588853), wax = age < 14.765294;
    return 'M0 -62A62 62 0 0 ' + (wax ? 1 : 0) + ' 0 62A' + (62 * Math.abs(c)).toFixed(2) + ' 62 0 0 ' + (wax ? (c > 0 ? 0 : 1) : (c > 0 ? 1 : 0)) + ' 0 -62Z';
  }
  var dial = $('[data-dial]');
  if (dial) {
    var LUNE = 29.530588853;
    var dialIn = $('input', dial), dialNotes = $$('[data-phase]', dial);
    var NAMES = [[1, 'New moon'], [6.4, 'Waxing crescent'], [8.4, 'First quarter'], [13.7, 'Waxing gibbous'], [15.8, 'Full moon'], [21.1, 'Waning gibbous'], [23.1, 'Last quarter'], [28.5, 'Waning crescent'], [99, 'New moon']];
    var toFull = (nextFullMoon(Date.now()) - Date.now()) / 864e5;
    var today = ((LUNE / 2 - toFull) % LUNE + LUNE) % LUNE;
    var drawDial = function () {
      var a = Number(dialIn.value), name = '';
      for (var i = 0; i < NAMES.length; i++) if (a < NAMES[i][0]) { name = NAMES[i][1]; break; }
      var lit = Math.round((1 - Math.cos(2 * Math.PI * a / LUNE)) * 10) * 5; // average cycle, so rounded to the nearest 5%
      $('.d1', dial).setAttribute('d', litPath(a));
      $('[data-dial-name]', dial).textContent = name;
      $('[data-dial-lit]', dial).textContent = 'About ' + lit + '% lit' + (Math.abs(a - today) < 0.3 ? ', close to tonight’s moon' : '');
      dialIn.setAttribute('aria-valuetext', name + ', ' + lit + '% lit');
      dialIn.parentNode.style.setProperty('--p', (a / Number(dialIn.max) * 100) + '%');
      var stage = name === 'New moon' ? 'new' : name === 'Full moon' ? 'full' : a < LUNE / 2 ? 'waxing' : 'waning';
      dialNotes.forEach(function (n) { n.hidden = n.getAttribute('data-phase') !== stage; });
    };
    dialIn.addEventListener('input', drawDial);
    $('[data-dial-today]', dial).addEventListener('click', function () { dialIn.value = today.toFixed(1); drawDial(); });
    dialIn.value = today.toFixed(1);
    drawDial();
  }

  /* Moon calendar: mark the next dates and save any of them to a phone calendar */
  $$('[data-moons]').forEach(function (list) {
    var kind = list.getAttribute('data-moons'), found = false;
    $$('li', list).forEach(function (li) {
      var at = Date.parse($('time', li).getAttribute('datetime'));
      if (at < Date.now()) li.classList.add('is-past');
      else if (!found) { found = true; li.classList.add('is-next'); }
      $('button', li).addEventListener('click', function () {
        var stamp = function (ms) { return new Date(ms).toISOString().replace(/[-:]|\.\d{3}/g, ''); };
        var ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Pakistan Yoga Academy//Moon dates//EN', 'BEGIN:VEVENT',
          'UID:' + kind + '-' + stamp(at) + '@pakistanyogaacademy.com', 'DTSTAMP:' + stamp(Date.now()), 'DTSTART:' + stamp(at), 'DTEND:' + stamp(at + 36e5),
          'SUMMARY:' + (kind === 'full' ? 'Full moon' : 'New moon'), 'DESCRIPTION:The moment of the ' + kind + ' moon. For our circles see https://pakistanyogaacademy.com/full-moon-events.html',
          'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
        var a = d.createElement('a');
        a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }));
        a.download = kind + '-moon-' + new Date(at + 5 * 36e5).toISOString().slice(0, 10) + '.ics';
        body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000);
      });
    });
  });

  /* Countdown ring shared by the sitting timer and the desk break */
  function ringTimer(box, opts) {
    var btn = $('[data-timer-toggle]', box), count = $('[data-timer-count]', box), cue = $('[data-timer-cue]', box), prog = $('.prog', box);
    var idle = cue.textContent, tick = null, end = 0, total = 0, lock = null;
    var label = function (t) { btn.firstChild.nodeValue = t + ' '; };
    var clock = function (s) { return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
    var reset = function () { total = opts.length(); count.textContent = clock(total); prog.style.strokeDashoffset = '1'; };
    var stop = function (done) {
      clearInterval(tick);
      tick = null;
      box.classList.remove('is-running');
      if (lock) { lock.release().catch(function () {}); lock = null; }
      reset();
      if (done) prog.style.strokeDashoffset = '0';
      cue.textContent = done ? opts.done : idle;
      label(done ? 'Again' : 'Start');
      if (opts.onStop) opts.onStop();
    };
    var step = function () {
      var left = Math.max(0, Math.ceil((end - Date.now()) / 1000));
      count.textContent = clock(left);
      prog.style.strokeDashoffset = (left / total).toFixed(4);
      opts.onTick(total - left, cue);
      if (left === 0) { bowlTone(); if (opts.closing) setTimeout(bowlTone, 2600); stop(true); }
    };
    btn.addEventListener('click', function () {
      if (tick) { stop(false); return; }
      total = opts.length();
      end = Date.now() + total * 1000;
      box.classList.add('is-running');
      label('Stop');
      bowlTone();
      step();
      tick = setInterval(step, 250);
      /* keep the phone screen on while sitting, where the browser allows it */
      if (navigator.wakeLock) navigator.wakeLock.request('screen').then(function (w) { if (tick) lock = w; else w.release(); }).catch(function () {});
    });
    box.addEventListener('change', function () { if (tick) stop(false); else reset(); });
    reset();
  }
  var sit = $('[data-sit]');
  if (sit) ringTimer(sit, {
    length: function () { return Number(picked(sit, 'minutes')) * 60; },
    closing: true,
    done: 'Let the sound fade before you move.',
    onTick: function (t, cue) {
      var s = t < 20 ? 'Settle. Let the bowl fade.' : 'Notice the breath. When you wander, come back.';
      if (cue.textContent !== s) cue.textContent = s;
    }
  });
  var desk = $('[data-desk]');
  if (desk) {
    var moves = $$('.moves li', desk);
    ringTimer(desk, {
      length: function () { return moves.length * 30; },
      done: 'Done. Back to work, a little lighter.',
      onTick: function (t, cue) {
        var n = Math.min(moves.length - 1, Math.floor(t / 30));
        moves.forEach(function (m, i) { m.classList.toggle('is-on', i === n); });
        var name = $('b', moves[n]).textContent;
        if (cue.textContent !== name) cue.textContent = name;
      },
      onStop: function () { moves.forEach(function (m) { m.classList.remove('is-on'); }); }
    });
  }

  /* Message builder: choices become a WhatsApp message the visitor can read before sending */
  var builder = $('[data-builder]');
  if (builder) {
    var updateMsg = function () {
      var lines = [builder.getAttribute('data-builder'), ''];
      $$('fieldset', builder).forEach(function (fs) {
        var vals = $$('input:checked', fs).map(function (i) { return i.value; });
        if (vals.length) lines.push(fs.getAttribute('data-label') + ': ' + vals.join(', '));
      });
      lines.push('', 'My name: ');
      $('[data-builder-text]', builder).textContent = lines.join('\n');
      $('[data-builder-wa]', builder).href = waLink(lines);
    };
    builder.addEventListener('change', updateMsg);
    updateMsg();
  }

  /* Sunrise in Islamabad (33.74 N, 73.09 E) through the year, good to about a minute */
  function sunriseMinutes(day) {
    var g = 2 * Math.PI / 365 * (day - 1 + 0.02), r = Math.PI / 180;
    var eq = 229.18 * (0.000075 + 0.001868 * Math.cos(g) - 0.032077 * Math.sin(g) - 0.014615 * Math.cos(2 * g) - 0.040849 * Math.sin(2 * g));
    var dec = 0.006918 - 0.399912 * Math.cos(g) + 0.070257 * Math.sin(g) - 0.006758 * Math.cos(2 * g) + 0.000907 * Math.sin(2 * g) - 0.002697 * Math.cos(3 * g) + 0.00148 * Math.sin(3 * g);
    var ha = Math.acos(Math.cos(90.833 * r) / (Math.cos(33.74 * r) * Math.cos(dec)) - Math.tan(33.74 * r) * Math.tan(dec)) / r;
    return 720 - 4 * (73.09 + ha) - eq + 300;
  }
  var sr = $('[data-sunrise]');
  if (sr) {
    var srIn = $('input', sr), srSun = $('[data-sr-sun]', sr);
    var srX = function (day) { return 100 + (day - 1) / 364 * 1000; };
    var srY = function (min) { return 60 + (min - 295) / 145 * 230; };
    var pts = [];
    for (var sd = 1; sd <= 365; sd += 4) pts.push(srX(sd).toFixed(1) + ' ' + srY(sunriseMinutes(sd)).toFixed(1));
    $('[data-sr-hill]', sr).setAttribute('d', 'M0 ' + srY(sunriseMinutes(1)).toFixed(1) + 'L' + pts.join('L') + 'H1200V360H0Z');
    /* start from the coming Saturday, in Pakistan time */
    var pkNow = new Date(Date.now() + 5 * 36e5);
    var sat = Date.UTC(pkNow.getUTCFullYear(), pkNow.getUTCMonth(), pkNow.getUTCDate() + ((6 - pkNow.getUTCDay() + 7) % 7 || 7));
    var drawSr = function () {
      var when = new Date(sat + Number(srIn.value) * 7 * 864e5);
      var day = Math.min(365, Math.round((when - Date.UTC(when.getUTCFullYear(), 0, 1)) / 864e5) + 1);
      var min = Math.round(sunriseMinutes(day));
      var date = when.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' });
      $('[data-sr-day]', sr).textContent = date;
      $('[data-sr-time]', sr).firstChild.nodeValue = Math.floor(min / 60) + ':' + String(min % 60).padStart(2, '0') + ' ';
      srSun.setAttribute('transform', 'translate(' + srX(day).toFixed(1) + ' ' + (srY(min) - 4).toFixed(1) + ')');
      srIn.setAttribute('aria-valuetext', date + ', sunrise ' + Math.floor(min / 60) + ':' + String(min % 60).padStart(2, '0'));
      srIn.parentNode.style.setProperty('--p', (srIn.value / srIn.max * 100) + '%');
    };
    srIn.addEventListener('input', drawSr);
    drawSr();
  }

  /* Packing list: ticks are kept on the visitor's own device */
  var pack = $('[data-pack]');
  if (pack) {
    var boxes = $$('input', pack), packOut = $('[data-pack-count]'), kept = [];
    try { kept = JSON.parse(localStorage.getItem('pya-pack') || '[]'); } catch (e) { /* storage blocked */ }
    var countPack = function () {
      var n = boxes.filter(function (b) { return b.checked; }).length;
      packOut.textContent = n === boxes.length ? 'All packed. See you at sunrise.' : n + ' of ' + boxes.length + ' packed';
    };
    boxes.forEach(function (b) { b.checked = kept.indexOf(b.value) > -1; });
    pack.addEventListener('change', function () {
      try { localStorage.setItem('pya-pack', JSON.stringify(boxes.filter(function (b) { return b.checked; }).map(function (b) { return b.value; }))); } catch (e) { /* storage blocked */ }
      countPack();
    });
    countPack();
  }

  /* Footer year */
  $$('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });
})();
