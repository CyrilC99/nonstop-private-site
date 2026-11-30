/* NONSTOP PRIVATE — editorial reveal + airy offset grids */
(function () {
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var E = 'cubic-bezier(.7,0,.2,1)', O = 'cubic-bezier(.2,.7,.2,1)';
  var css = '' +
    /* airy, offset grids (desktop only): one regular offset, one portrait image per row */
    '@media (min-width:900px){' +
      '.np-stagger{gap:80px 48px!important;align-items:start}' +
      '.np-stagger>.svc-card{background:transparent!important;border-color:transparent!important}' +
      '.np-stagger>.svc-card>div:last-child{padding-left:0!important;padding-right:0!important}' +
      '.np-g3{grid-template-columns:repeat(3,minmax(0,1fr))!important}' +
      '.np-g3>:nth-child(3n+2){margin-top:120px}' +
      '.np-g3>:nth-child(3n+2) .svc-media img{aspect-ratio:4/5!important}' +
      '.np-g4{grid-template-columns:repeat(4,minmax(0,1fr))!important}' +
      '.np-g4>:nth-child(2n){margin-top:96px}' +
      '.np-g4>:nth-child(4n+3) .svc-media img{aspect-ratio:4/5!important}' +
    '}' +
    /* signature: a gold hairline draws, then the image opens from it (large images only) */
    '.np-rvw{position:relative;clip-path:inset(0 50% 0 50%);transition:clip-path .9s ' + E + ' .25s}' +
    '.np-rvw img{transform:scale(1.12);transition:transform 1.3s ' + O + ' .25s!important}' +
    '.np-rvw .np-hair{position:absolute;left:50%;top:0;bottom:0;width:1px;margin-left:-.5px;background:#CDB07A;transform:scaleY(0);transform-origin:top;transition:transform .3s ' + E + ',opacity .4s ease .75s;z-index:3;pointer-events:none}' +
    '.np-rvw.np-in{clip-path:inset(0 0 0 0)}' +
    '.np-rvw.np-in img{transform:scale(1)}' +
    '.np-rvw.np-in .np-hair{transform:scaleY(1);opacity:0}' +
    '.np-rvw.np-fig{clip-path:none!important}' +
    '.np-fig>img{clip-path:inset(0 50% 0 50%);transition:clip-path .9s ' + E + ' .25s,transform 1.3s ' + O + ' .25s!important}' +
    '.np-fig.np-in>img{clip-path:inset(0 0 0 0)}' +
    /* everything else: a quiet fade */
    '.np-rvf{opacity:0;transform:translateY(10px);transition:opacity .8s ease,transform .9s ' + O + '}' +
    '.np-rvf.np-in{opacity:1;transform:none}' +
    '.np-rvt{opacity:0;transition:opacity .6s ease .5s}' +
    '.np-rvt.np-in{opacity:1}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  /* offset grids of cards */
  document.querySelectorAll('div').forEach(function (g) {
    var k = g.children; if (k.length < 3) return;
    for (var i = 0; i < k.length; i++) if (!k[i].classList.contains('svc-card')) return;
    if (getComputedStyle(g).display !== 'grid') return;
    g.classList.add('np-stagger', (k.length % 3 !== 0 && k.length % 4 === 0) ? 'np-g4' : 'np-g3');
  });

  if (reduce || !('IntersectionObserver' in window)) return;
  var vh = window.innerHeight || 800, DEL = [0, 0.15, 0.08, 0.22];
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
        }, 2000);
      });
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.1 });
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
      if (delay) h.style.transitionDelay = delay + 's,' + (delay + 0.75) + 's';
      el.appendChild(h);
      var im = el.querySelector('img'); if (im && delay) im.style.transitionDelay = (delay + 0.25) + 's';
    }
    watch(el);
  }
  /* the signature is kept for large images: destination tiles, article figures, the first image of each grid */
  document.querySelectorAll('.np-dcard, main figure, article figure').forEach(function (el) {
    var par = el.parentNode, idx = par ? Array.prototype.indexOf.call(par.children, el) : 0;
    prep(el, 'np-rvw', DEL[idx % 4]);
  });
  document.querySelectorAll('.svc-card').forEach(function (card) {
    var par = card.parentNode, idx = par ? Array.prototype.indexOf.call(par.children, card) : 0;
    var media = card.querySelector('.svc-media');
    if (media && idx === 0) { prep(media, 'np-rvw', 0); var cap = media.nextElementSibling; if (cap) prep(cap, 'np-rvt', 0.6); }
    else prep(card, 'np-rvf', DEL[idx % 4]);
  });
  document.querySelectorAll('.np-item').forEach(function (el, i) { prep(el, 'np-rvf', (i % 3) * 0.1); });
})();
