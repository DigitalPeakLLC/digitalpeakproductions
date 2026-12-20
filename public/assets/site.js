/* Digital Peak Productions — site interactions */
(function () {
  'use strict';
  var CFG = window.DP || {};
  var FORM_TO = CFG.formTo || 'info@digitalpeakproductions.com';
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* ---- tracking: one helper fans out to Meta Pixel + GA4 (+ Google Ads via GA4 import) ---- */
  function track(meta, ga, params, custom) {
    params = params || {};
    try { if (window.fbq) fbq(custom ? 'trackCustom' : 'track', meta, params); } catch (e) {}
    try { if (window.gtag) gtag('event', ga, params); } catch (e) {}
  }
  window.dpTrack = track;
  var PAGE = document.body.dataset.page || location.pathname;
  if (/\/(project|blog)\//.test(location.pathname) || /hospitality|transport|watersports|realestate|weddings|website|key-west-video-production/.test(location.pathname))
    track('ViewContent', 'view_item', { content_name: document.title.replace(/\s*\|.*$/, ''), content_category: PAGE });
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a,button'); if (!a) return;
    var href = a.getAttribute('href') || '', label = (a.getAttribute('aria-label') || a.textContent || '').trim().slice(0, 60);
    if (/^tel:/.test(href)) track('Contact', 'contact', { method: 'phone', label: label });
    else if (/^mailto:/.test(href)) track('Contact', 'contact', { method: 'email', label: label });
    else if (/^sms:/.test(href)) track('Contact', 'contact', { method: 'text', label: label });
    else if (/#contact$|#book$/.test(href) || a.classList.contains('shutter')) track('BookItClick', 'cta_click', { label: label || 'Book it', page: PAGE }, true);
    else if (a.hasAttribute('data-trust')) track('EasterEgg', 'easter_egg', { name: 'trust-wall' }, true);
    else if (/^https?:/.test(href) && href.indexOf(location.host) < 0) track('OutboundClick', 'click', { link_url: href, label: label }, true);
  }, true);

  /* ---- nav ---- */
  var nav = $('.nav');
  if (nav) window.addEventListener('scroll', function () { nav.classList.toggle('scrolled', window.scrollY > 10); }, { passive: true });
  var burger = $('.burger'), mnav = $('.mnav');
  if (burger && mnav) {
    var pageContent = $$('main, footer');
    function setMenu(open) {
      burger.setAttribute('aria-expanded', String(open));
      burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      if (!open) {
        var expanded = $('.drop.open > button', mnav);
        if (expanded) expanded.click();
      }
      mnav.inert = !open;
      pageContent.forEach(function (element) { element.inert = open; });
      mnav.classList.toggle('open', open);
      document.body.style.overflow = open ? 'hidden' : '';
    }
    burger.addEventListener('click', function () { setMenu(mnav.inert); });
    $$('a', mnav).forEach(function (link) {
      link.addEventListener('click', function () { setMenu(false); });
    });
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && !mnav.inert) {
        setMenu(false);
        burger.focus();
      }
    });
    matchMedia('(max-width: 900px)').addEventListener('change', function () { setMenu(false); });
    window.addEventListener('pageshow', function () { setMenu(false); });
  }
  $$('.drop > button').forEach(function (b) {
    var disclosure = b.parentNode;
    disclosure.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && disclosure.classList.contains('open')) {
        event.stopPropagation();
        b.click();
        b.focus();
      }
    });
    disclosure.addEventListener('focusout', function (event) {
      if (!disclosure.contains(event.relatedTarget) && disclosure.classList.contains('open')) b.click();
    });
    b.addEventListener('click', function () { var d = b.parentNode, o = !d.classList.contains('open'); d.classList.toggle('open', o); b.setAttribute('aria-expanded', o); });
  });
  document.addEventListener('click', function (e) { $$('.drop.open').forEach(function (d) { if (!d.contains(e.target)) { d.classList.remove('open'); $('button', d).setAttribute('aria-expanded', 'false'); } }); });

  /* ---- View the Proof: drag-to-scroll reel ---- */
  $$('.reel').forEach(function (reel) {
    var cards = $$('.cell', reel);
    if (cards.length < 2) return;
    function preview(card) {
      var copy = card.cloneNode(true);
      copy.tabIndex = -1;
      copy.setAttribute('aria-hidden', 'true');
      return copy;
    }
    reel.prepend(preview(cards[cards.length - 2]), preview(cards[cards.length - 1]));
    reel.append(preview(cards[0]), preview(cards[1]));
    var down = false, sx = 0, sl = 0, moved = 0;
    var glide = 0;
    var strip = $$('.cell', reel);
    function position(card) {
      var bounds = card.getBoundingClientRect();
      return reel.scrollLeft + bounds.left - reel.getBoundingClientRect().left
        - (reel.clientWidth - bounds.width) / 2;
    }
    function index() {
      var first = position(cards[0]);
      return Math.round((reel.scrollLeft - first) / (position(cards[1]) - first));
    }
    function center(i, behavior) {
      reel.scrollTo({ left: position(strip[i + 2]), behavior: behavior });
    }
    center(0, 'instant');
    function settle() {
      if (down || glide) return;
      var i = index();
      if (i < 0 || i >= cards.length) center((i + cards.length) % cards.length, 'instant');
    }
    function stopGlide() {
      cancelAnimationFrame(glide);
      glide = 0;
      reel.classList.remove('drag');
    }
    function release() {
      if (!down) return;
      down = false;
      if (!reel.classList.contains('drag')) return;
      var i = index();
      var start = reel.scrollLeft;
      var distance = position(strip[i + 2]) - start;
      var duration = Math.min(420, 180 + Math.abs(distance) * 0.45);
      var began = performance.now();
      function slide(now) {
        var progress = Math.min(1, (now - began) / duration);
        reel.scrollLeft = start + distance * (1 - Math.pow(1 - progress, 3));
        if (progress < 1) {
          glide = requestAnimationFrame(slide);
        } else {
          stopGlide();
          settle();
        }
      }
      if (reduce || Math.abs(distance) < 1) {
        center(i, 'instant');
        stopGlide();
        settle();
      } else {
        glide = requestAnimationFrame(slide);
      }
    }
    reel.addEventListener('scrollend', settle);
    reel.addEventListener('pointerdown', function (e) {
      moved = 0;
      if (e.pointerType !== 'mouse' || e.button !== 0) {
        stopGlide();
        return;
      }
      cancelAnimationFrame(glide);
      glide = 0;
      down = true;
      sx = e.clientX;
      sl = reel.scrollLeft;
    });
    window.addEventListener('pointermove', function (e) {
      if (!down) return;
      var dx = e.clientX - sx;
      moved = Math.max(moved, Math.abs(dx));
      if (moved <= 6) return;
      reel.classList.add('drag');
      reel.scrollLeft = sl - dx;
    });
    window.addEventListener('pointerup', release);
    window.addEventListener('pointercancel', release);
    window.addEventListener('blur', release);
    reel.addEventListener('wheel', function () { if (glide) stopGlide(); }, { passive: true });
    reel.addEventListener('click', function (e) { if (moved > 6 && e.detail) { e.preventDefault(); e.stopPropagation(); } }, true);
    $$('a,img', reel).forEach(function (a) { a.setAttribute('draggable', 'false'); });
    var nav = reel.closest('.reelstage').querySelector('.reelnav');
    if (nav) $$('button', nav).forEach(function (button) {
      button.addEventListener('click', function () {
        stopGlide();
        settle();
        center(index() + (button.dataset.dir === 'prev' ? -1 : 1), reduce ? 'instant' : 'smooth');
      });
    });
  });

  /* ---- media: swap placeholders for real files when they exist ---- */
  var conn = navigator.connection || {};
  var lite = reduce || conn.saveData || /(^|-)2g/.test(conn.effectiveType || '');
  function wake(el) {
    if (el.dataset.bg && !el.dataset.bgOn) { el.style.backgroundImage = 'url("' + el.dataset.bg + '")'; el.dataset.bgOn = '1'; }
    if (!lite && el.dataset.vbg && !el.dataset.vbgOn) {
      el.dataset.vbgOn = '1';
      var f = document.createElement('iframe');
      f.className = 'vbg'; f.allow = 'autoplay; fullscreen'; f.setAttribute('aria-hidden', 'true'); f.tabIndex = -1; f.title = '';
      f.src = 'https://player.vimeo.com/video/' + el.dataset.vbg + '?background=1&autoplay=1&loop=1&muted=1&dnt=1';
      var fit = function () { var r = el.getBoundingClientRect(), w = Math.max(r.width, r.height * 16 / 9); f.style.width = w + 'px'; f.style.height = (w * 9 / 16) + 'px'; };
      fit(); addEventListener('resize', fit); el.insertBefore(f, el.firstChild);
      f.addEventListener('load', function () { setTimeout(function () { el.classList.add('playing'); }, 900); });
    }
    if (lite || !el.dataset.video) return;
    var v = el.querySelector('video');
    if (!v) {
      v = document.createElement('video');
      v.muted = true; v.loop = true; v.playsInline = true; v.preload = 'auto';
      v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.setAttribute('aria-hidden', 'true');
      v.addEventListener('loadeddata', function () { el.classList.add('has-media', 'playing'); }, { once: true });
      v.addEventListener('error', function () { v.remove(); }, true);
      v.src = (innerWidth < 760 || /(^|-)3g/.test(conn.effectiveType || '')) ? el.dataset.video.replace(/\.mp4$/, '-m.mp4') : el.dataset.video; el.insertBefore(v, el.firstChild);
    }
    var pr = v.play(); if (pr && pr.catch) pr.catch(function () {});
  }
  function sleep(el) { var v = el.querySelector('video'); if (v && !v.paused) v.pause(); }
  var lazy = $$('[data-video],[data-bg]');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { e.isIntersecting ? wake(e.target) : sleep(e.target); }); }, { rootMargin: '250px 0px' });
    lazy.forEach(function (el) { io.observe(el); });
  } else lazy.forEach(wake);
  function photo(el) {
    if (el.dataset.done) return; el.dataset.done = '1';
    var i = new Image(); i.alt = el.dataset.alt || ''; i.decoding = 'async';
    i.onload = function () { el.insertBefore(i, el.firstChild); el.classList.add('has-media'); };
    i.src = el.dataset.img;
  }
  var phs = $$('.ph[data-img]');
  if ('IntersectionObserver' in window) {
    var pio = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { photo(e.target); pio.unobserve(e.target); } }); }, { rootMargin: '400px 0px' });
    phs.forEach(function (el) { pio.observe(el); });
  } else phs.forEach(photo);

  /* ---- bursts / flash ---- */
  var COLS = ['#02aab4', '#ff4800', '#ffffff', '#3d63d6', '#ffb347', '#5fe0a0'];
  function burst(x, y, n, spread) {
    if (reduce) return;
    n = n || 22; spread = spread || 120;
    var b = document.createElement('div'); b.className = 'burst'; b.style.left = x + 'px'; b.style.top = y + 'px'; b.setAttribute('aria-hidden', 'true');
    for (var k = 0; k < n; k++) {
      var i = document.createElement('i');
      i.style.setProperty('--a', (k * 360 / n + Math.random() * 12) + 'deg');
      i.style.setProperty('--d', (spread * (0.45 + Math.random() * 0.9)) + 'px');
      i.style.setProperty('--s', (4 + Math.random() * 9) + 'px');
      i.style.setProperty('--c', COLS[k % COLS.length]);
      b.appendChild(i);
    }
    document.body.appendChild(b); setTimeout(function () { b.remove(); }, 1000);
  }
  var flash = document.createElement('div'); flash.className = 'flash'; flash.setAttribute('aria-hidden', 'true'); document.body.appendChild(flash);
  function pop() { if (reduce) return; flash.classList.add('on'); setTimeout(function () { flash.classList.remove('on'); }, 70); }

  /* ---- shutter: flash, burst, then the contact form ---- */
  $$('a.shutter, .plan-shoot').forEach(function (s) {
    s.addEventListener('click', function (e) {
      var r = ($('.shutter', s) || s).getBoundingClientRect(); pop(); burst(r.left + r.width / 2, r.top + r.height / 2, 26, 150);
      var target = document.getElementById((s.getAttribute('href') || '#contact').slice(1));
      if (target) { e.preventDefault(); setTimeout(function () { target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }); var f = $('input:not(.hp)', target); if (f) setTimeout(function () { f.focus({ preventScroll: true }); }, 700); }, 220); }
    });
  });
  $$('.proof .pitem').forEach(function (p) {
    var last = 0; p.addEventListener('mouseenter', function (e) { var n = Date.now(); if (n - last < 900) return; last = n; burst(e.clientX, e.clientY, 14, 80); });
  });

  /* ---- hero: side curtains ---- */
  $$('.hero').forEach(function (h) {
    setTimeout(function () { h.classList.add('open'); }, reduce ? 0 : 50);
  });

  /* ---- easter egg: who trusts us ---- */
  var trust = document.getElementById('trust');
  if (trust && trust.showModal) {
    $$('[data-trust]').forEach(function (b) { b.addEventListener('click', function (e) { trust.showModal(); burst(e.clientX || innerWidth / 2, e.clientY || innerHeight / 2, 40, 260); }); });
    $$('.x,[data-close]', trust).forEach(function (b) { b.addEventListener('click', function () { trust.close(); }); });
    trust.addEventListener('click', function (e) { if (e.target === trust) trust.close(); });
  }

  /* ---- editing timeline: scrub ---- */
  $$('.tl').forEach(function (tl) {
    var lanes = $('.lanes', tl), steps = JSON.parse(tl.dataset.steps || '[]'), clips = $$('.lane.v1 .clip', tl);
    var big = $('.stepd .big', tl), wk = $('.stepd .wk', tl), h = $('.stepd h3', tl), p = $('.stepd p', tl), cur = -1;
    function set(pct) {
      pct = Math.max(0, Math.min(.995, pct)); tl.style.setProperty('--p', pct.toFixed(4));
      var i = Math.min(steps.length - 1, Math.floor(pct * steps.length)); if (i === cur) return; cur = i;
      clips.forEach(function (c, k) { c.classList.toggle('dim', k !== i); });
      var s = steps[i]; if (!s) return; big.textContent = s.n; wk.textContent = s.w; h.textContent = s.t; p.textContent = s.d;
    }
    set(.12);
    var bars = $$('.lane.audio i', tl), aud = $('.lane.audio', tl), mx = null, raf = 0, t0 = 0;
    var PAL = ['#ff4800', '#02aab4', '#3d63d6'];
    function peak(t) {
      raf = 0; if (mx === null) return;
      var r = aud.getBoundingClientRect(), live = false;
      bars.forEach(function (b, i) {
        var br = b.getBoundingClientRect(), dx = (br.left + br.width / 2 - mx) / 46;
        var k = Math.exp(-dx * dx);                                   /* taper: gaussian falloff from the cursor */
        if (k < .04) { if (b.style.transform) { b.style.transform = ''; b.style.background = ''; } return; }
        live = true;
        var wob = .72 + .28 * Math.sin(t / 95 + i * 1.7) * Math.sin(t / 61 + i * .9);  /* a little "playing" movement */
        b.style.transform = 'scaleY(' + (1 + k * 2.1 * wob).toFixed(3) + ')';
        b.style.background = k > .62 ? PAL[0] : k > .3 ? PAL[1] : PAL[2];
      });
      if (live && !reduce) raf = requestAnimationFrame(peak);
    }
    function aim(e) { mx = e.clientX; if (!raf) raf = requestAnimationFrame(peak); }
    if (lanes) {
      lanes.addEventListener('pointermove', aim);
      lanes.addEventListener('pointerleave', function () { mx = null; bars.forEach(function (b) { b.style.transform = ''; b.style.background = ''; }); });
    }
    if (lanes) {
      lanes.addEventListener('pointermove', function (e) { var r = lanes.getBoundingClientRect(); set((e.clientX - r.left - 64) / (r.width - 64)); });
      lanes.addEventListener('pointerdown', function (e) { var r = lanes.getBoundingClientRect(); set((e.clientX - r.left - 64) / (r.width - 64)); });
    }
  });

  /* ---- contact form: 4 fields → FormSubmit (AJAX), mailto fallback ---- */
  $$('form.dp-form').forEach(function (f) {
    var goal = $('input[name=goal]', f), err = $('.err', f);
    var inquiry = new URLSearchParams(location.search);
    var project = f.closest('#contact') && inquiry.get('project');
    var service = f.closest('#contact') && (f.dataset.service || inquiry.get('service'));
    $$('.chip', f).forEach(function (c) {
      c.addEventListener('click', function () {
        var group = c.closest('.chips'), input = group.dataset.for ? f.elements[group.dataset.for] : goal;
        $$('.chip', group).forEach(function (o) { o.setAttribute('aria-pressed', String(o === c)); });
        input.value = c.dataset.v; err.textContent = '';
      });
    });
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var data = {}, bad = null;
      ['name', 'contact', 'property'].forEach(function (k) { var i = f.elements[k]; var v = (i.value || '').trim(); data[k] = v; i.setAttribute('aria-invalid', v ? 'false' : 'true'); if (!v && !bad) bad = i; });
      data.goal = goal.value;
      var extras = $$('.chips[data-for]', f).map(function (g) { return { label: g.dataset.label, name: g.dataset.for, value: f.elements[g.dataset.for].value, group: g }; });
      var missing = extras.filter(function (x) { return !x.value; })[0];
      if (bad || !data.goal || missing) { err.textContent = extras.length ? 'Please answer each question so we can come back with something useful.' : 'Please fill in all four so we can come back with something useful.'; if (bad) bad.focus(); else if (data.goal && missing) $('.chip', missing.group).focus(); return; }
      if (f.elements._honey && f.elements._honey.value) return;
      var btn = $('button[type=submit]', f); btn.disabled = true; var label = btn.textContent; btn.textContent = 'Sending…';
      var page = document.title.replace(/\s*\|.*$/, '');
      var q = f.dataset.q || 'Details'; var payload = { 'Name': data.name, 'Email or phone': data.contact, 'Property / business & location': data.property }; payload[q] = data.goal; Object.assign(payload, { 'Page': page, '_subject': (f.dataset.subject ? f.dataset.subject + ': ' + data.name : 'New shoot-day request: ' + data.property), '_template': 'table', '_captcha': 'false' });
      extras.forEach(function (x) { payload[x.label] = x.value; });
      if (service) payload['Service'] = service;
      if (project) payload['Reference project'] = project;
      function done() {
        var r = f.getBoundingClientRect(); burst(r.left + r.width / 2, r.top + 80, 36, 220); pop();
        f.hidden = true; var ok = f.parentNode.querySelector('.ok'); if (ok) { ok.hidden = false; ok.focus(); }
        if (f.dataset.subject) track('SubmitApplication', 'crew_application', { role: data.goal });
        else track('Lead', 'generate_lead', { content_name: page, vision: data.goal, currency: 'USD', value: 1 });
        /* ads count this one: the budget fits and the person can sign off */
        if (extras.length && extras.every(function (x) { var c = $('.chip[aria-pressed=true]', x.group); return c && c.hasAttribute('data-qualified'); }))
          track('QualifiedLead', 'qualify_lead', { content_name: page, currency: 'USD', value: 1 }, true);
      }
      function fallback() {
        var body = 'Name: ' + data.name + '\nEmail or phone: ' + data.contact + '\nProperty / business: ' + data.property + '\n' + (f.dataset.q || 'Details') + ' ' + data.goal + '\nPage: ' + page;
        extras.forEach(function (x) { body += '\n' + x.label + ': ' + x.value; });
        if (service) body += '\nService: ' + service;
        if (project) body += '\nReference project: ' + project;
        btn.disabled = false; btn.textContent = label;
        err.innerHTML = 'Our form couldn’t connect. <a href="mailto:' + FORM_TO + '?subject=' + encodeURIComponent('Shoot day request: ' + data.property) + '&body=' + encodeURIComponent(body) + '">Send it by email instead</a> and it lands in the same inbox.';
      }
      fetch('https://formsubmit.co/ajax/' + FORM_TO, { method: 'POST', headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' }, body: JSON.stringify(payload) })
        .then(function (r) { return r.ok ? r.json() : Promise.reject(r); })
        .then(function (j) { if (j && (j.success === true || j.success === 'true')) done(); else fallback(); })
        .catch(fallback);
    });
  });

  var player = $('iframe[data-project-film]');
  if (player) {
    var origin = new URL(player.src).origin;
    function listenForPlay() {
      player.contentWindow.postMessage(JSON.stringify({ method: 'addEventListener', value: 'play' }), origin);
    }
    function onVideoMessage(event) {
      if (event.origin !== origin || event.source !== player.contentWindow) return;
      var data = event.data;
      if (typeof data === 'string') {
        try { data = JSON.parse(data); } catch (e) { return; }
      }
      if (data && data.event === 'play') {
        track('ViewContent', 'video_start', { content_name: player.title, content_type: 'video' });
        removeEventListener('message', onVideoMessage);
      }
    }
    addEventListener('message', onVideoMessage);
    player.addEventListener('load', listenForPlay);
    listenForPlay();
  }

  /* ---- Vimeo click-to-play (keeps pages light until someone hits play) ---- */
  $$('.vplay[data-src]').forEach(function (b) {
    b.addEventListener('click', function () {
      track('ViewContent', 'video_start', { content_name: b.dataset.track || 'film', content_type: 'video' });
      var f = document.createElement('iframe'); f.src = b.dataset.src; f.allow = 'autoplay; fullscreen; picture-in-picture'; f.allowFullscreen = true; f.title = b.getAttribute('aria-label') || 'Video';
      b.parentNode.appendChild(f); b.remove();
    });
  });

  $$('[data-shot]').forEach(function (el) {
    var im = new Image(); im.onload = function () { el.style.cssText += ";background:url(\"" + el.dataset.shot + "\") top center/cover"; el.classList.add('shot'); }; im.src = el.dataset.shot;
  });

  /* ---- film pop-up: watch a client film without leaving the site ---- */
  var box;
  function openFilm(src, label) {
    if (!box) {
      box = document.createElement('dialog'); box.className = 'filmbox';
      box.innerHTML = '<button type="button" class="x" aria-label="Close">×</button><div class="fb-frame"></div>';
      document.body.appendChild(box);
      box.querySelector('.x').addEventListener('click', function () { box.close(); });
      box.addEventListener('click', function (e) { if (e.target === box) box.close(); });
      box.addEventListener('close', function () { box.querySelector('.fb-frame').innerHTML = ''; });
    }
    var f = document.createElement('iframe'); f.src = src; f.allow = 'autoplay; fullscreen; picture-in-picture'; f.allowFullscreen = true; f.title = label || 'Film';
    box.querySelector('.fb-frame').appendChild(f);
    if (box.showModal) box.showModal(); else box.setAttribute('open', '');
    track('ViewContent', 'video_start', { content_name: label || 'film', content_type: 'video', placement: 'popup' });
  }
  $$('[data-film]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      if (e.defaultPrevented || e.metaKey || e.ctrlKey) return;
      e.preventDefault(); openFilm(a.dataset.film, ($('h3', a) || a).textContent);
    });
  });

  /* ---- hero: line the shutter button up with the last line of the headline ---- */
  function alignShot() {
    $$('.hin').forEach(function (h) {
      var col = $('.shotcol', h), s = $('.shutter', h), h1 = $('.h1', h);
      if (!col || !s || !h1) return;
      col.style.translate = '';
      if (innerWidth < 900) return;
      var r = document.createRange(); r.selectNodeContents(h1);
      var lines = r.getClientRects(); if (!lines.length) return;
      var last = lines[lines.length - 1], sr = s.getBoundingClientRect();
      col.style.translate = '0 ' + Math.round((last.top + last.height / 2) - (sr.top + sr.height / 2)) + 'px';
    });
  }
  alignShot(); addEventListener('resize', alignShot);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(alignShot);

  /* ---- footer year ---- */
  $$('[data-year]').forEach(function (y) { y.textContent = new Date().getFullYear(); });
})();
