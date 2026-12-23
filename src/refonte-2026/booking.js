/* KŌMØ — demande de rendez-vous. La demande part au serveur du site, qui la range dans KŌMØ ONE.
   S'il ne répond pas, la même demande est prête dans un e-mail adressé à contact@komolongevity.com. */
(function () {
  'use strict';
  var d = document, form = d.querySelector('[data-book]');
  if (!form) return;
  var I = JSON.parse(d.getElementById('k-i18n').textContent);
  var done = d.querySelector('[data-done]'), pre = d.querySelector('[data-preview]'), mailA = d.querySelector('[data-mailto]');
  var copyBtn = d.querySelector('[data-copy]'), editBtn = d.querySelector('[data-edit]');
  var S = { place: d.querySelector('[data-s="place"]'), service: d.querySelector('[data-s="service"]'), duration: d.querySelector('[data-s="duration"]') };
  var prepared = '', submitBtn = form.querySelector('button[type="submit"]'), secours = d.querySelectorAll('[data-secours]');
  var titre = done.querySelector('h2'), corps = done.querySelector('p');

  function iso(dt) { return dt.getFullYear() + '-' + String(dt.getMonth() + 1).padStart(2, '0') + '-' + String(dt.getDate()).padStart(2, '0'); }
  var today = iso(new Date());
  form.date1.min = today; form.date2.min = today;

  function val(name) { var el = form.querySelector('input[name="' + name + '"]:checked'); return el ? el.value : ''; }
  function pick(name, value) { var el = form.querySelector('input[name="' + name + '"][value="' + value + '"]'); if (el) el.checked = true; }

  var q = new URLSearchParams(window.location.search);
  var qp = (q.get('lieu') || q.get('place') || '').toLowerCase();
  var qs = (q.get('prestation') || q.get('service') || '').toLowerCase();
  if (I.places[qp]) pick('lieu', qp);
  pick('prestation', I.services[qs] ? qs : 'bilan');

  function summary() {
    var p = I.places[val('lieu')], s = I.services[val('prestation')];
    S.place.textContent = p ? p.label : I.toChoose;
    S.service.textContent = s ? s.label : I.toChoose;
    S.duration.textContent = s ? s.minutes + ' min' : '—';
  }
  form.addEventListener('change', function (e) {
    summary();
    if (e.target.name === 'lieu') setError('lieu', '');
    if (e.target.name === 'prestation') setError('prestation', '');
    if (e.target.name === 'consent' && e.target.checked) setError('consent', '');
  });
  summary();

  function setError(key, msg) {
    var box = d.getElementById('err-' + key); if (box) box.textContent = msg;
    var field = { date1: form.date1, date2: form.date2, first: form.first, last: form.last, email: form.email }[key];
    if (field) field.setAttribute('aria-invalid', msg ? 'true' : 'false');
  }
  function longDate(v) {
    if (!v) return I.mail.none;
    var dt = new Date(v + 'T12:00:00');
    if (isNaN(dt.getTime())) return v;
    try { return new Intl.DateTimeFormat(I.dateLocale, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(dt); } catch (e) { return v; }
  }

  function validate() {
    var errors = [], E = I.errors;
    var place = val('lieu'), service = val('prestation');
    var date1 = form.date1.value, date2 = form.date2.value;
    var first = form.first.value.trim(), last = form.last.value.trim(), email = form.email.value.trim();
    var check = function (key, ok, msg, focusEl) { setError(key, ok ? '' : msg); if (!ok) errors.push(focusEl); };
    check('lieu', !!place, E.place, form.querySelector('input[name="lieu"]'));
    check('prestation', !!service, E.service, form.querySelector('input[name="prestation"]'));
    check('date1', !!date1 && date1 >= today, E.date, form.date1);
    check('date2', !date2 || date2 >= today, E.date2, form.date2);
    check('first', first.length > 0, E.first, form.first);
    check('last', last.length > 0, E.last, form.last);
    check('email', /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email), E.email, form.email);
    check('consent', form.consent.checked, E.consent, form.consent);
    if (errors.length) { errors[0].focus(); return false; }
    return true;
  }

  function compose() {
    var M = I.mail, p = I.places[val('lieu')], s = I.services[val('prestation')];
    var first = form.first.value.trim(), last = form.last.value.trim();
    var slot = I.slots[+form.slot.value] || I.slots[0];
    var subject = M.subject.replace('{service}', s.label).replace('{place}', p.label);
    var lines = [
      M.hello, '', M.intro, '',
      M.place + ' : ' + p.label + ' (' + p.venue + ')',
      M.service + ' : ' + s.label + ' (' + s.minutes + ' min)',
      M.date1 + ' : ' + longDate(form.date1.value),
      M.date2 + ' : ' + longDate(form.date2.value),
      M.slot + ' : ' + slot, '',
      M.name + ' : ' + first + ' ' + last,
      M.email + ' : ' + form.email.value.trim(),
      M.phone + ' : ' + (form.phone.value.trim() || M.none), '',
      M.outro, '', M.bye, first + ' ' + last
    ];
    if (I.lang !== 'fr') lines = lines.map(function (l) { return l.replace(' : ', ': '); });
    var body = lines.join('\n');
    return { subject: subject, body: body, uri: 'mailto:' + I.email + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body) };
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!validate()) return;
    var m = compose();
    prepared = (I.lang === 'fr' ? 'À : ' : I.lang === 'es' ? 'Para: ' : 'To: ') + I.email + '\n' + (I.lang === 'fr' ? 'Objet : ' : I.lang === 'es' ? 'Asunto: ' : 'Subject: ') + m.subject + '\n\n' + m.body;
    pre.textContent = prepared;
    mailA.href = m.uri;
    var label = submitBtn.textContent, q = new URLSearchParams(window.location.search), arret = window.AbortController ? new AbortController() : null;
    var delai = setTimeout(function () { if (arret) arret.abort(); }, 12000);
    submitBtn.disabled = true; submitBtn.textContent = I.sending; form.setAttribute('aria-busy', 'true');
    fetch('/api/professional-contact', { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, signal: arret ? arret.signal : undefined, body: JSON.stringify({
      kind: 'rdv', firstName: form.first.value.trim(), lastName: form.last.value.trim(), email: form.email.value.trim(), phone: form.phone.value.trim(), consent: true, locale: I.lang, companyUrl: form.companyUrl.value,
      details: { lieu: I.places[val('lieu')].label, prestation: I.services[val('prestation')].label, date1: longDate(form.date1.value), date2: form.date2.value ? longDate(form.date2.value) : '', moment: I.slots[+form.slot.value] || I.slots[0] },
      source: window.location.origin + window.location.pathname, utmSource: q.get('utm_source'), utmMedium: q.get('utm_medium'), utmCampaign: q.get('utm_campaign') }) })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (b) { return r.ok && b.ok === true; }); }).catch(function () { return false; })
      .then(function (ok) {
        clearTimeout(delai); submitBtn.disabled = false; submitBtn.textContent = label; form.removeAttribute('aria-busy');
        titre.textContent = ok ? I.done.okTitle : I.done.title; corps.textContent = ok ? I.done.okBody : I.done.body;
        Array.prototype.forEach.call(secours, function (x) { x.hidden = ok; });
        form.classList.add('is-hidden'); done.classList.add('is-on'); done.focus({ preventScroll: true }); done.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
  });

  copyBtn.addEventListener('click', function () {
    var ok = function () { copyBtn.textContent = I.copied; setTimeout(function () { copyBtn.textContent = I.copy; }, 2600); };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(prepared).then(ok, function () { selectPre(); });
    } else { selectPre(); }
  });
  function selectPre() { var r = d.createRange(); r.selectNodeContents(pre); var s = window.getSelection(); s.removeAllRanges(); s.addRange(r); }
  editBtn.addEventListener('click', function () {
    done.classList.remove('is-on');
    form.classList.remove('is-hidden');
    form.first.focus();
  });
})();
