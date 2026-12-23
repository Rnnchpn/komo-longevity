/* KŌMØ, site public (23/12/2026) : en-tête, menu, repère de section, apparitions. Aucune dépendance. */
(function () {
  'use strict';
  var d = document, root = d.documentElement, reduit = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches, io = 'IntersectionObserver' in window;
  var tous = function (s) { return Array.prototype.slice.call(d.querySelectorAll(s)); };

  /* En-tête : il se resserre dès que l'on descend. */
  var entete = d.querySelector('[data-header]'), attente = false;
  function etat() { attente = false; if (entete) entete.classList.toggle('is-solid', scrollY > 24); }
  addEventListener('scroll', function () { if (!attente) { attente = true; requestAnimationFrame(etat); } }, { passive: true }); etat();

  /* Menu du téléphone */
  var btn = d.querySelector('[data-menu]'), volet = d.querySelector('[data-sheet]'), reste = tous('main, footer');
  function menu(ouvert) {
    if (!btn || !volet) return;
    if (ouvert) { volet.hidden = false; void volet.offsetWidth; root.classList.add('k-menu-open'); var a = volet.querySelector('a'); if (a) setTimeout(function () { a.focus({ preventScroll: true }); }, 60); }
    else { root.classList.remove('k-menu-open'); setTimeout(function () { if (!root.classList.contains('k-menu-open')) volet.hidden = true; }, 460); }
    btn.setAttribute('aria-expanded', ouvert ? 'true' : 'false'); reste.forEach(function (e) { e.inert = ouvert; });
  }
  if (btn && volet) {
    btn.addEventListener('click', function () { menu(btn.getAttribute('aria-expanded') !== 'true'); });
    volet.addEventListener('click', function (e) { if (e.target.closest('a')) menu(false); });
    d.addEventListener('keydown', function (e) { if (e.key === 'Escape' && root.classList.contains('k-menu-open')) { menu(false); btn.focus(); } });
    addEventListener('resize', function () { if (innerWidth > 1040 && root.classList.contains('k-menu-open')) menu(false); });
  }

  /* Section en cours, soulignée dans le menu */
  var liens = tous('[data-nav]');
  if (io && liens.length) {
    var o = new IntersectionObserver(function (es) { es.forEach(function (e) { if (!e.isIntersecting) return; var id = e.target.getAttribute('data-section'); liens.forEach(function (a) { a.classList.toggle('is-here', a.getAttribute('data-nav') === id); }); }); }, { rootMargin: '-45% 0px -50% 0px' });
    tous('[data-section]').forEach(function (s) { o.observe(s); });
  }

  /* Apparitions */
  var r = tous('[data-reveal]');
  if (io && !reduit) { var vu = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-in'); vu.unobserve(e.target); } }); }, { threshold: .18, rootMargin: '0px 0px -6% 0px' }); r.forEach(function (e) { vu.observe(e); }); }
  else r.forEach(function (e) { e.classList.add('is-in'); });

  /* Un lien vers un volet repliable l'ouvre. */
  function volets() { var c = location.hash.length > 1 && d.getElementById(location.hash.slice(1)); if (c && c.tagName === 'DETAILS') c.open = true; }
  addEventListener('hashchange', volets); volets();
})();
