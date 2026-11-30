/* NONSTOP PRIVATE — editorial image reveal + airy staggered grids */
(function () {
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var css = '' +
    /* airy, offset grids (desktop only) */
    '@media (min-width:900px){' +
      '.np-stagger{gap:72px 44px!important;align-items:start}' +
      '.np-stagger>:nth-child(4n+2){margin-top:96px}' +
      '.np-stagger>:nth-child(4n+3){margin-top:32px}' +
      '.np-stagger>:nth-child(4n+4){margin-top:128px}' +
      '.np-stagger>.svc-card{background:transparent!important;border-color:transparent!important}' +
      '.np-stagger>.svc-card>div:last-child{padding-left:0!important;padding-right:0!important}' +
    '}' +
    /* curtain reveal: a gold hairline draws, then the image opens from it */
    '.np-rvw{position:relative;clip-path:inset(0 50% 0 50%);transition:clip-path 1.5s cubic-bezier(.77,0,.18,1) .45s}' +
    '.np-rvw img{transform:scale(1.22);transition:transform 2.2s cubic-bezier(.2,.7,.2,1) .45s!important}' +
    '.np-rvw .np-hair{position:absolute;left:50%;top:0;bottom:0;width:1px;margin-left:-.5px;background:#CDB07A;transform:scaleY(0);transform-origin:top;transition:transform .55s cubic-bezier(.6,0,.2,1),opacity .6s ease 1.2s;z-index:3;pointer-events:none}' +
    '.np-rvw.np-in{clip-path:inset(0 0 0 0)}' +
    '.np-rvw.np-fig{clip-path:none!important}' +
    '.np-fig>img{clip-path:inset(0 50% 0 50%);transition:clip-path 1.5s cubic-bezier(.77,0,.18,1) .45s,transform 2.2s cubic-bezier(.2,.7,.2,1) .45s!important}' +
    '.np-fig.np-in>img{clip-path:inset(0 0 0 0)}' +
    '.np-rvw.np-in img{transform:scale(1)}' +
    '.np-rvw.np-in .np-hair{transform:scaleY(1);opacity:0}' +
    /* captions arrive after their image */
    '.np-rvt{opacity:0;transform:translateY(14px);transition:opacity 1s ease 1.1s,transform 1.2s cubic-bezier(.2,.7,.2,1) 1.1s}' +
    '.np-rvt.np-in{opacity:1;transform:none}' +
    '.np-rvf{opacity:0;transition:opacity 1.4s ease}' +
    '.np-rvf.np-in{opacity:1}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  /* stagger grids of cards */
  document.querySelectorAll('div').forEach(function (g) {
    var k = g.children; if (k.length < 3) return;
    var cards = 0; for (var i = 0; i < k.length; i++) if (k[i].classList.contains('svc-card')) cards++;
    if (cards >= 3 && cards === k.length && getComputedStyle(g).display === 'grid') g.classList.add('np-stagger');
  });

  if (reduce || !('IntersectionObserver' in window)) return;
  var vh = window.innerHeight || 800, DEL = [0, 0.28, 0.12, 0.4];
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      var host = e.target; io.unobserve(host);
      (host._npRv || []).forEach(function (t) {
        t.classList.add('np-in');
        setTimeout(function () {
          t.classList.remove('np-rvw', 'np-rvt', 'np-rvf', 'np-in', 'np-fig'); t.style.transitionDelay = '';
          var h = t.querySelector(':scope > .np-hair'); if (h) h.remove();
          var im = t.querySelector('img'); if (im) im.style.transitionDelay = '';
        }, 3600);
      });
    });
  }, { rootMargin: '0px 0px -10% 0px', threshold: 0.1 });
  /* clipped elements are never "visible" to the observer, so we watch an unclipped host */
  function watch(el) {
    var host = el.closest('.svc-card') || (el.classList.contains('np-rvw') && el.tagName !== 'FIGURE' ? el.parentElement : el);
    if (!host._npRv) { host._npRv = []; io.observe(host); }
    host._npRv.push(el);
  }
  function prep(el, cls, delay) {
    if (el.closest('.np-hero')) return;
    var r = el.getBoundingClientRect();
    if (r.top < vh * 0.92 && r.bottom > 0) return;
    el.classList.add(cls);
    if (delay) el.style.transitionDelay = delay + 's';
    if (cls === 'np-rvw') {
      if (el.tagName === 'FIGURE') el.classList.add('np-fig');
      var h = document.createElement('span'); h.className = 'np-hair'; h.setAttribute('aria-hidden', 'true');
      if (delay) h.style.transitionDelay = delay + 's,' + (delay + 1.2) + 's';
      el.appendChild(h);
      var im = el.querySelector('img'); if (im && delay) im.style.transitionDelay = (delay + 0.45) + 's';
    }
    watch(el);
  }
  /* image wrappers: card media, destination tiles, article figures */
  document.querySelectorAll('.svc-media, .np-dcard, main figure, article figure').forEach(function (el) {
    var p = el.closest('.svc-card') || el, par = p.parentNode;
    var idx = par ? Array.prototype.indexOf.call(par.children, p) : 0;
    var d = DEL[idx % 4];
    prep(el, 'np-rvw', d);
    if (el.classList.contains('svc-media')) {
      var cap = el.nextElementSibling; if (cap) prep(cap, 'np-rvt', d);
    }
  });
  /* quiet fade for text blocks */
  document.querySelectorAll('.np-item').forEach(function (el, i) { prep(el, 'np-rvf', (i % 3) * 0.15); });
})();
