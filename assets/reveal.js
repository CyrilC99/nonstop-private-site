/* NONSTOP PRIVATE — reveal on scroll (images and cards) */
(function () {
  if (!('IntersectionObserver' in window)) return;
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var css = '' +
    '.np-rv{opacity:0;transform:translateY(28px);transition:opacity 1s cubic-bezier(.2,.7,.2,1),transform 1.1s cubic-bezier(.2,.7,.2,1),background .4s ease,border-color .4s ease;will-change:opacity,transform}' +
    '.np-rv.np-in{opacity:1;transform:none}' +
    '.np-rvi{overflow:hidden}' +
    '.np-rvi>img{transform:scale(1.08);transition:transform 1.6s cubic-bezier(.2,.7,.2,1)}' +
    '.np-rvi.np-in>img{transform:scale(1)}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  var cards = document.querySelectorAll('.svc-card, .np-dcard, .np-item, main figure, article figure');
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      var t = e.target; t.classList.add('np-in'); io.unobserve(t);
      setTimeout(function () { t.style.transitionDelay = ''; }, 1800);
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
  var vh = window.innerHeight || 800;
  cards.forEach(function (el) {
    if (el.closest('.np-hero')) return;
    var r = el.getBoundingClientRect();
    if (r.top < vh * 0.9 && r.bottom > 0) return; /* already visible: no animation */
    var sibs = el.parentNode ? Array.prototype.indexOf.call(el.parentNode.children, el) : 0;
    el.style.transitionDelay = Math.min(sibs % 4, 3) * 0.12 + 's';
    el.classList.add('np-rv');
    if (el.tagName === 'FIGURE') el.classList.add('np-rvi');
    io.observe(el);
  });
})();
