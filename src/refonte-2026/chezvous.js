/* Le test de réflexes de la page « Chez vous » (24/12/2026) : le soleil sort de l'eau, on touche. Trois essais, rien n'est envoyé ni gardé. */
(function () {
  'use strict';
  var b = document.querySelector('[data-reflexe]'); if (!b) return;
  var M = JSON.parse(document.getElementById('k-reflexe').textContent), dit = b.querySelector('[data-dit]'), val = b.querySelector('[data-val]'), unite = b.querySelector('[data-unite]'), points = b.querySelectorAll('[data-points] i'), suite = document.querySelector('[data-reflexe-suite]');
  var etat = 'pret', essais = [], leve = 0, minuteur = 0;
  function montrer(e, texte, chiffre, u) { etat = e; b.setAttribute('data-etat', e); dit.textContent = texte; val.textContent = chiffre || ''; unite.textContent = u || ''; for (var i = 0; i < points.length; i++) points[i].className = i < essais.length ? 'fait' : ''; }
  function lancer() {
    montrer('attend', M.attendre);
    minuteur = setTimeout(function () { // L'heure retenue est celle où l'image s'affiche, pas celle où on la demande.
      montrer('soleil', M.maintenant); requestAnimationFrame(function () { requestAnimationFrame(function (t) { leve = t; }); });
    }, 1500 + Math.random() * 2600);
  }
  function toucher(t) {
    if (etat === 'attend') { clearTimeout(minuteur); return montrer('tot', M.tot); }
    if (etat === 'soleil') {
      if (!leve) return; var ms = Math.round(t - leve); leve = 0;
      if (ms < 100) return montrer('tot', M.tot); // plus rapide qu'un humain : le doigt est parti avant le soleil
      essais.push(ms); if (essais.length < 3) return montrer('entre', M.encore, String(ms), 'ms');
      var moyenne = Math.round((essais[0] + essais[1] + essais[2]) / 3); montrer('fini', M.fini, String(moyenne), 'ms'); suite.hidden = false; return;
    }
    if (etat === 'fini') return;
    lancer();
  }
  // Le doigt compte dès qu'il se pose. Au clavier, le clic n'a pas de doigt : son « detail » vaut zéro.
  b.addEventListener('pointerdown', function (e) { if (!e.button) toucher(e.timeStamp > 1e12 ? performance.now() : e.timeStamp); });
  b.addEventListener('click', function (e) { if (!e.detail) toucher(performance.now()); });
  suite.querySelector('[data-reprendre]').addEventListener('click', function () { essais = []; suite.hidden = true; lancer(); b.focus({ preventScroll: true }); });
  addEventListener('visibilitychange', function () { if (document.hidden && (etat === 'attend' || etat === 'soleil')) { clearTimeout(minuteur); leve = 0; montrer('tot', M.pret); } });
})();
