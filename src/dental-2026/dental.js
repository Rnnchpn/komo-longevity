// KŌMØ Dental — en-tête, apparitions, liste d'attente. La 3D de l'ouverture est dans dental-scene.js (module).
(function (w, d) {
  'use strict';
  var header = d.querySelector('[data-header]'), seq = d.querySelector('[data-seq]');

  // Mode statique : mouvement réduit, pas de WebGL ou pas d'import map → une image fixe, sans épinglage.
  function canRun3D() {
    if (w.matchMedia && w.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
    if (!(w.HTMLScriptElement && HTMLScriptElement.supports && HTMLScriptElement.supports('importmap'))) return false;
    try { var c = d.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch (e) { return false; }
  }
  if (seq && !canRun3D()) seq.classList.add('is-static');
  // Si le module ne démarre pas (réseau, erreur), on bascule en image fixe tant que l'on est en haut de page.
  if (seq) w.setTimeout(function () { if (!seq.classList.contains('is-3d') && w.scrollY < 80) seq.classList.add('is-static'); }, 9000);

  function updateHeader() {
    if (!header) return;
    var limit = seq && !seq.classList.contains('is-static') ? seq.offsetTop + seq.offsetHeight - w.innerHeight * 1.05 : w.innerHeight * 0.6;
    header.classList.toggle('is-solid', w.scrollY > Math.max(40, limit));
  }
  w.addEventListener('scroll', updateHeader, { passive: true });
  w.addEventListener('resize', updateHeader, { passive: true });
  updateHeader();

  // Apparitions au défilement.
  var reveal = d.querySelectorAll('[data-reveal]');
  if ('IntersectionObserver' in w) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    Array.prototype.forEach.call(reveal, function (el) { io.observe(el); });
  } else {
    Array.prototype.forEach.call(reveal, function (el) { el.classList.add('is-in'); });
  }

  // Mesures : onglets (clic, flèches, Début/Fin). Défilement automatique tant que l'on n'a pas choisi
  // un test, en pause hors de l'écran ou au survol. Sur mobile, les onglets sont masqués et tous les tests empilés.
  var mx = d.querySelector('[data-mx]');
  if (mx) (function () {
    var tabs = Array.prototype.slice.call(mx.querySelectorAll('[role="tab"]')), vis = false, hov = false;
    var still = w.matchMedia && w.matchMedia('(prefers-reduced-motion: reduce)').matches;
    function select(i, focus) {
      tabs.forEach(function (t, j) {
        var on = j === i, p = d.getElementById(t.getAttribute('aria-controls'));
        t.setAttribute('aria-selected', on ? 'true' : 'false');
        t.tabIndex = on ? 0 : -1;
        t.classList.toggle('is-active', on);
        if (!p) return;
        // Fondu d'entrée joué une seule fois, au changement de test (pas à chaque rendu).
        if (on && !p.classList.contains('is-active') && p.animate && !still) p.animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 650, easing: 'cubic-bezier(.16,1,.3,1)' });
        p.classList.toggle('is-active', on);
      });
      if (focus) tabs[i].focus();
    }
    function stop() { mx.classList.remove('is-auto'); }
    function hold() { mx.classList.toggle('is-hold', !vis || hov); }
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { stop(); select(i); });
      t.addEventListener('keydown', function (e) {
        var k = e.key, n = tabs.length;
        var j = k === 'ArrowDown' || k === 'ArrowRight' ? (i + 1) % n : k === 'ArrowUp' || k === 'ArrowLeft' ? (i + n - 1) % n : k === 'Home' ? 0 : k === 'End' ? n - 1 : -1;
        if (j < 0) return;
        e.preventDefault(); stop(); select(j, true);
      });
      t.addEventListener('animationend', function (e) {
        if (e.animationName === 'dx-mx-prog' && mx.classList.contains('is-auto')) select((i + 1) % tabs.length);
      });
    });
    if (still || !('IntersectionObserver' in w)) return;
    mx.classList.add('is-auto', 'is-hold');
    new IntersectionObserver(function (es) { vis = es[0].isIntersecting; hold(); }, { threshold: 0.3 }).observe(mx);
    var panels = mx.querySelector('.dx-mx__panels');
    panels.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') { hov = true; hold(); } });
    panels.addEventListener('pointerleave', function () { hov = false; hold(); });
  })();

  // Liste d'attente.
  var form = d.querySelector('[data-waitlist]');
  if (!form) return;
  var M = JSON.parse(form.querySelector('[data-msg]').textContent), status = form.querySelector('[data-status]'), btn = form.querySelector('button[type="submit"]');
  function err(name, msg) {
    var s = form.querySelector('[data-err-for="' + name + '"]'), input = form.elements[name];
    if (s) s.textContent = msg || '';
    if (input && input.setAttribute) { if (msg) input.setAttribute('aria-invalid', 'true'); else input.removeAttribute('aria-invalid'); }
    return !!msg;
  }
  function validate() {
    var bad = false, first = form.elements.firstName.value.trim(), email = form.elements.email.value.trim();
    bad = err('firstName', first ? '' : M.required) || bad;
    bad = err('email', !email ? M.required : (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? '' : M.invalidEmail)) || bad;
    bad = err('consent', form.elements.consent.checked ? '' : M.consentReq) || bad;
    return !bad;
  }
  // Envoi direct indisponible (service d'e-mail non configuré, erreur, hors ligne) : e-mail prérempli à envoyer soi-même.
  function mailFallback(body) {
    var vals = { firstName: body.firstName.trim(), email: body.email.trim(), postcode: body.postcode.trim() || '—', where: M.where[body.where] || '' };
    var text = M.mailLines.map(function (l) { return l.replace(/\{(\w+)\}/g, function (_, k) { return vals[k] || ''; }); }).join('\n');
    var a = d.createElement('a'), s = d.createElement('strong');
    a.className = 'dx-btn dx-btn--light'; a.href = M.mail + '&body=' + encodeURIComponent(text); a.textContent = M.mailCta;
    status.textContent = ''; status.classList.add('is-mail');
    s.textContent = M.mailTitle; status.appendChild(s);
    status.appendChild(d.createTextNode(M.mailLead));
    status.appendChild(a);
    a.focus();
  }
  function failMsg() {
    status.textContent = '';
    status.appendChild(d.createTextNode(M.err + ' '));
    var a = d.createElement('a'); a.href = M.mail; a.textContent = M.email; status.appendChild(a);
  }
  form.addEventListener('input', function (e) { if (e.target.name && e.target.getAttribute('aria-invalid')) err(e.target.name, ''); });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!validate()) { var inv = form.querySelector('[aria-invalid="true"]'); if (inv) inv.focus(); return; }
    var where = form.querySelector('input[name="where"]:checked');
    var body = {
      firstName: form.elements.firstName.value, email: form.elements.email.value, postcode: form.elements.postcode.value,
      where: where ? where.value : 'any', consent: true, website: form.elements.website.value,
      lang: form.getAttribute('data-lang'), page: w.location.pathname
    };
    btn.disabled = true; btn.textContent = btn.getAttribute('data-sending'); status.textContent = ''; status.classList.remove('is-mail');
    fetch('/api/dental-waitlist', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { if (!r.ok || !j.ok) throw new Error(j.error || 'send_failed'); }); })
      .then(function () {
        form.classList.add('is-done');
        status.innerHTML = '';
        var s = d.createElement('strong'); s.textContent = M.ok; status.appendChild(s);
        status.appendChild(d.createTextNode(M.okLead));
        status.setAttribute('tabindex', '-1'); status.focus();
      })
      .catch(function (e) { if (e && e.message === 'invalid_payload') failMsg(); else mailFallback(body); })
      .then(function () { btn.disabled = false; btn.textContent = btn.getAttribute('data-label'); });
  });
})(window, document);
