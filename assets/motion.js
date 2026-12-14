/* NONSTOP PRIVATE : motion layer (sections, parallax, scroll, mouse, photos, micro animations) */
(function () {
  var d = document, w = window, root = d.documentElement;
  var mm = function (q) { return w.matchMedia && w.matchMedia(q).matches; };
  var reduce = mm('(prefers-reduced-motion: reduce)');
  var fine = mm('(hover: hover) and (pointer: fine)');
  var E = 'cubic-bezier(.7,0,.2,1)', O = 'cubic-bezier(.2,.7,.2,1)';

  /* micro: arrows that move on hover ("Discover →", "Read →") */
  d.querySelectorAll('.svc-go, a, button').forEach(function (el) {
    if (el.children.length || el.closest('.np-arr')) return;
    if (/→\s*$/.test(el.textContent)) el.innerHTML = el.innerHTML.replace(/→\s*$/, '<span class="np-arr" aria-hidden="true">→</span>');
  });

  if (reduce) return;

  var css = '' +
    /* 1. sections: a gold hairline draws at each section border, headings rise, labels breathe in */
    '.np-sline{position:absolute;left:0;right:0;top:-1px;height:1px;pointer-events:none;z-index:2;background:linear-gradient(90deg,rgba(205,176,122,0),#CDB07A 50%,rgba(205,176,122,0));transform:scaleX(0);transition:transform 1.6s ' + E + ',opacity 1.4s ease 1.3s}' +
    '.np-sline.np-in{transform:scaleX(1);opacity:0}' +
    '.np-hr{overflow:hidden}.np-hr>.np-mi{display:block;transform:translateY(105%);transition:transform 1.2s ' + O + '}' +
    '.np-hr.np-in>.np-mi{transform:none}' +
    '.np-eb{opacity:0;letter-spacing:.6em!important;transition:opacity 1.1s ease,letter-spacing 1.6s ' + O + '}' +
    '.np-eb.np-in{opacity:1;letter-spacing:.2em!important}' +
    /* 4. scroll: cards and quotes arrive one after the other */
    '.np-fu{opacity:0;transform:translateY(26px);transition:opacity .9s ease,transform 1.1s ' + O + '}' +
    '.np-fu.np-in{opacity:1;transform:none}' +
    '#np-prog{position:fixed;left:0;top:0;height:2px;width:100%;background:#CDB07A;transform-origin:0 50%;transform:scaleX(0);z-index:200;pointer-events:none}' +
    /* 6. photos: lazy images fade in, hero photo gets room for parallax */
    '.np-lz{opacity:0;transition:opacity 1s ease}.np-lz.np-ld{opacity:1}' +
    '.np-par{top:-12%!important;bottom:auto!important;left:-2%!important;right:auto!important;height:124%!important;width:104%!important;max-width:none!important}' +
    '.svc-media img{transition:transform 1s ' + O + ',filter .6s ease,translate 1.1s ' + O + '}' +
    /* 5. mouse: a gold ring follows the pointer */
    '#np-cur{position:fixed;left:0;top:0;width:34px;height:34px;margin:-17px 0 0 -17px;border:1px solid rgba(205,176,122,.8);border-radius:50%;pointer-events:none;z-index:300;opacity:0;transition:width .4s ' + O + ',height .4s ' + O + ',margin .4s ' + O + ',background-color .4s ease,border-color .4s ease,opacity .3s ease}' +
    '#np-cur.np-on{opacity:1}' +
    '#np-cur.np-big{width:66px;height:66px;margin:-33px 0 0 -33px;background-color:rgba(205,176,122,.1);border-color:rgba(205,176,122,.45)}' +
    '#np-cur.np-down{width:24px;height:24px;margin:-12px 0 0 -12px}' +
    '.np-mag{transition:translate .6s ' + O + ',box-shadow .5s ease}';
  var st = d.createElement('style'); st.textContent = css; d.head.appendChild(st);

  var vh = w.innerHeight || 800;
  var below = function (el) { var r = el.getBoundingClientRect(); return r.top > vh * 0.88; };
  var inHero = function (el) { return el.closest('.np-hero, .np-hero2, #top'); };

  if ('IntersectionObserver' in w) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        var t = e.target; io.unobserve(t);
        t.classList.add('np-in');
        setTimeout(function () {
          t.classList.remove('np-hr', 'np-eb', 'np-fu', 'np-in'); t.style.transitionDelay = '';
          if (t.classList.contains('np-sline')) t.remove();
        }, 2900);
      });
    }, { rootMargin: '0px 0px -12% 0px', threshold: 0 });

    /* section borders */
    d.querySelectorAll('section').forEach(function (s) {
      if (inHero(s) || !below(s)) return;
      var cs = getComputedStyle(s);
      if (parseFloat(cs.borderTopWidth) < 1) return;
      if (cs.position === 'static') s.style.position = 'relative';
      var l = d.createElement('span'); l.className = 'np-sline'; l.setAttribute('aria-hidden', 'true');
      s.insertBefore(l, s.firstChild); io.observe(l);
    });
    /* headings */
    d.querySelectorAll('main h2, section h2, article h2').forEach(function (h) {
      if (inHero(h) || !below(h) || h.closest('.np-rv-card, .svc-card, details, form')) return;
      var m = d.createElement('span'); m.className = 'np-mi';
      while (h.firstChild) m.appendChild(h.firstChild);
      h.appendChild(m); h.classList.add('np-hr'); io.observe(h);
    });
    /* gold labels above headings */
    d.querySelectorAll('span[style*="letter-spacing: 0.2em"]').forEach(function (s) {
      if (inHero(s) || !below(s) || !/CDB07A/i.test(s.getAttribute('style') || '')) return;
      s.classList.add('np-eb'); io.observe(s);
    });
    /* reviews and event cards, one after the other */
    var groups = {};
    d.querySelectorAll('.np-rv-card, .np-ev > a').forEach(function (c) {
      if (!below(c)) return;
      var p = c.parentNode, i = Array.prototype.indexOf.call(p.children, c);
      if (p.scrollWidth > p.clientWidth + 4) return; /* swipe carousel on mobile: leave it alone */
      c.classList.add('np-fu'); c.style.transitionDelay = ((i % 4) * 0.12) + 's'; io.observe(c);
    });
  }

  /* 6. lazy photos fade in once loaded */
  d.querySelectorAll('img[loading="lazy"]').forEach(function (im) {
    if (im.complete && im.naturalWidth) return;
    im.classList.add('np-lz');
    var done = function () { im.classList.add('np-ld'); setTimeout(function () { im.classList.remove('np-lz', 'np-ld'); }, 1200); };
    im.addEventListener('load', done, { once: true }); im.addEventListener('error', done, { once: true });
  });

  /* 4. reading progress on Journal articles */
  var prog = null;
  if (/\/journal-[^/]+\.html$/.test(location.pathname)) {
    prog = d.createElement('div'); prog.id = 'np-prog'; prog.setAttribute('aria-hidden', 'true'); d.body.appendChild(prog);
  }

  /* 3 + 5. hero parallax (scroll) and drift (mouse) */
  var hero = d.querySelector('.np-hero > img:first-child, .np-hero > picture:first-child > img, .np-hero2 > img:first-child');
  var sec = hero && hero.closest('section'), hh = sec ? sec.offsetHeight : 0;
  var hv = sec && sec.querySelector('video.np-hvid');
  /* the homepage film keeps its full frame: no enlargement, no parallax on it */
  var layers = hv ? [] : [hero].filter(Boolean);
  layers.forEach(function (l) { l.classList.add('np-par'); });

  /* 6. homepage film: loads after the page, skipped on data saver, paused when out of sight */
  if (hv) {
    var conn = navigator.connection || {};
    if (!conn.saveData && !/2g$/.test(conn.effectiveType || '')) {
      var start = function () {
        hv.src = mm('(max-aspect-ratio: 1/1)') ? hv.getAttribute('data-m') : hv.getAttribute('data-d');
        hv.muted = true;
        /* first play picks up exactly on the poster frame, later loops go through the soft black */
        hv.addEventListener('loadedmetadata', function () { try { hv.currentTime = 0.72; } catch (e) {} }, { once: true });
        var p = hv.play(); if (p && p.catch) p.catch(function () {});
      };
      hv.addEventListener('playing', function () {
        hv.style.opacity = '1';
        /* the film carries its own soft veil: lighten the photo's dark layer so colours stay rich */
        var ov = hv.nextElementSibling;
        if (ov && ov.tagName === 'DIV' && !ov.children.length) { ov.style.transition = 'background-color 1.6s ease'; ov.style.backgroundColor = 'rgba(0,0,0,.22)'; }
      }, { once: true });
      if (d.readyState === 'complete') setTimeout(start, 200); else w.addEventListener('load', function () { setTimeout(start, 200); }, { once: true });
      var vis = true;
      var sync = function () { if (!hv.currentSrc) return; if (vis && !d.hidden) { var q = hv.play(); if (q && q.catch) q.catch(function () {}); } else hv.pause(); };
      d.addEventListener('visibilitychange', sync);
      if ('IntersectionObserver' in w) new IntersectionObserver(function (es) { vis = es[0].isIntersecting; sync(); }).observe(sec);
    }
  }
  var mx = 0, my = 0, hx = 0, hy = 0;

  /* 5. cursor ring, magnetic buttons, photos that follow the pointer */
  var cur = null, cx = -100, cy = -100, rx = -100, ry = -100;
  if (fine) {
    cur = d.createElement('div'); cur.id = 'np-cur'; cur.setAttribute('aria-hidden', 'true'); d.body.appendChild(cur);
    var HOT = 'a, button, summary, label, input, textarea, select, .svc-card, [role="button"]';
    d.addEventListener('mousemove', function (e) {
      cx = e.clientX; cy = e.clientY; cur.classList.add('np-on');
      mx = (e.clientX / w.innerWidth) - 0.5; my = (e.clientY / w.innerHeight) - 0.5;
      kick();
    }, { passive: true });
    d.addEventListener('mouseover', function (e) { cur.classList.toggle('np-big', !!(e.target.closest && e.target.closest(HOT))); }, { passive: true });
    d.addEventListener('mouseout', function (e) { if (!e.relatedTarget) cur.classList.remove('np-on'); }, { passive: true });
    d.addEventListener('mousedown', function () { cur.classList.add('np-down'); }, { passive: true });
    d.addEventListener('mouseup', function () { cur.classList.remove('np-down'); }, { passive: true });

    d.querySelectorAll('a[style*="background: #CDB07A"], button[style*="background: #CDB07A"], .np-send').forEach(function (b) {
      b.classList.add('np-mag');
      b.addEventListener('mousemove', function (e) {
        var r = b.getBoundingClientRect(), x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2;
        b.style.translate = Math.max(-8, Math.min(8, x * 0.2)).toFixed(1) + 'px ' + Math.max(-6, Math.min(6, y * 0.3)).toFixed(1) + 'px';
      });
      b.addEventListener('mouseleave', function () { b.style.translate = ''; });
    });

    d.querySelectorAll('.svc-media').forEach(function (m) {
      var im = m.querySelector('img'); if (!im) return;
      m.addEventListener('mousemove', function (e) {
        var r = m.getBoundingClientRect(), cap = r.width * 0.03;
        var x = ((e.clientX - r.left) / r.width - 0.5) * -2 * cap, y = ((e.clientY - r.top) / r.height - 0.5) * -2 * cap;
        im.style.translate = x.toFixed(1) + 'px ' + y.toFixed(1) + 'px';
      });
      m.addEventListener('mouseleave', function () { im.style.translate = ''; });
    });
  }

  var raf = 0;
  function kick() { if (!raf) raf = w.requestAnimationFrame(frame); }
  function frame() {
    raf = 0; var again = false;
    var y = w.scrollY || w.pageYOffset || 0;
    if (hero && y < hh + 50) {
      hx += (mx - hx) * 0.06; hy += (my - hy) * 0.06;
      if (Math.abs(mx - hx) > 0.001 || Math.abs(my - hy) > 0.001) again = true;
      var px = fine ? hx * -18 : 0, py = Math.min(y, hh) * 0.12 + (fine ? hy * -12 : 0);
      var tr = px.toFixed(2) + 'px ' + py.toFixed(2) + 'px';
      layers.forEach(function (l) { l.style.translate = tr; });
    }
    if (prog) {
      var max = (d.documentElement.scrollHeight - w.innerHeight) || 1;
      prog.style.transform = 'scaleX(' + Math.min(1, y / max).toFixed(4) + ')';
    }
    if (cur) {
      rx += (cx - rx) * 0.2; ry += (cy - ry) * 0.2;
      cur.style.transform = 'translate(' + rx.toFixed(1) + 'px,' + ry.toFixed(1) + 'px)';
      if (Math.abs(cx - rx) > 0.2 || Math.abs(cy - ry) > 0.2) again = true;
    }
    if (again) kick();
  }
  w.addEventListener('scroll', kick, { passive: true });
  w.addEventListener('resize', function () { vh = w.innerHeight; if (sec) hh = sec.offsetHeight; kick(); }, { passive: true });
  kick();
})();
