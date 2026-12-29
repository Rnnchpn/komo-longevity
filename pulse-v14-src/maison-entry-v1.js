(function maisonEntryV4(){
  'use strict';
  // Entrée de PULSE (29/12/2026) : le client qui revient trouve d'abord son bilan. Prendre rendez-vous se fait sur le site,
  // et un bilan fait chez soi s'ouvre dans KŌMØ ØNE : une adresse par bilan, jamais mélangées.
  const reserver='https://komolongevity.com/fr/reserver/';
  const one='https://one.komolongevity.com/#entrer';
  const stateKey='komo_pulse_selected_consultation_v1';
  const save=choice=>{try{sessionStorage.setItem(stateKey,choice)}catch{}};
  const SIGNE='<svg viewBox="8 34 84 38" aria-hidden="true"><path d="M46 56A16 16 0 0 1 78 56Z" fill="#FF7A3D"/><path d="M12 56H88" stroke="currentColor" stroke-width="4" stroke-linecap="round"/><path d="M51 66H73" stroke="#FF7A3D" stroke-width="4" stroke-linecap="round"/></svg>';
  function render(){
    const page=document.querySelector('#app .login-page');
    if(!page||page.dataset.maisonEntryReady==='4')return;
    const story=page.querySelector('.login-story'),panel=page.querySelector('.login-panel');
    if(!story||!panel)return;
    const login=page.querySelector('#login'),old=page.querySelector('.pulse-entry-panel');
    page.dataset.maisonEntryReady='4';
    page.id='entree';
    page.classList.add('maison-entry');
    const accueil=Boolean(login&&old);
    story.innerHTML=`<i class="e-soleil" aria-hidden="true"></i><a class="e-nom" href="https://komolongevity.com/fr/" aria-label="KŌMØ PULSE, retour au site KŌMØ">${SIGNE}<span>KŌMØ <b>PULSE</b></span></a>
      <div class="e-titre"><h1>${accueil?'Votre bilan au centre.':'Votre mot de passe.'}</h1><p>${accueil?'À Cannes et à Monaco.':'Choisissez-en un nouveau, puis retrouvez votre bilan.'}</p></div>`;
    if(!accueil)return;
    page.querySelector('.pulse-mobile-booking-bar')?.remove();
    login.querySelector('.pulse-login-back')?.remove();
    login.classList.add('maison-login');login.hidden=false;
    const sur=login.querySelector('.overline'),titre=login.querySelector('h2'),sous=login.querySelector('h2 + p'),envoi=login.querySelector('.button.primary');
    sur?.remove();
    if(titre)titre.textContent='Retrouvez votre bilan.';
    if(sous)sous.textContent='Vos rendez-vous, vos résultats et votre rapport.';
    if(envoi)envoi.textContent='Ouvrir mon espace';
    const entry=document.createElement('section');
    entry.className='pulse-entry-panel maison-choice-panel';
    entry.setAttribute('aria-label','Autres accès');
    entry.innerHTML=`
      <div class="e-ligne"><h3>Un lien ou un code QR reçu en consultation ?</h3><p>Ouvrez-le directement. Il mène à votre bilan, sans compte ni mot de passe.</p></div>
      <div class="e-ligne"><h3>Pas encore de rendez-vous ?</h3><p>Une demande de créneau ne vaut pas réservation : nous vous répondons pour la confirmer.</p>
        <div class="e-lieux">
          <a class="maison-choice" data-maison-choice="cannes" href="${reserver}?lieu=cannes"><b>Cannes</b><span>Maison Epigenetic</span></a>
          <a class="maison-choice" data-maison-choice="hiro" href="${reserver}?lieu=monaco"><b>Monaco</b><span>Clinique HIRO</span></a>
        </div>
        <button type="button" class="e-lien" id="maisonChooseMotion" aria-expanded="false" aria-controls="maisonDeroule">Comment se passe la consultation ?</button>
        <div id="maisonDeroule" hidden><p>90 minutes avec votre praticien : bilan sanguin relu avec vous, tension, composition corporelle, peau, posture et équilibre, force de la main, levers de chaise et marche. Aucune vidéo n’est enregistrée dans PULSE. Vos résultats s’ouvrent ici une fois relus, puis un contrôle est proposé à 6 ou 12 semaines.</p></div>
      </div>
      <div class="e-ligne"><h3>Un bilan fait chez vous ?</h3><p>Il est à une autre adresse, avec vos programmes et votre Club.</p><a class="e-lien" data-vers-one href="${one}">Ouvrir <span aria-label="KOMO ONE">KŌMØ ØNE</span></a></div>
      <p class="e-pied"><a href="https://komolongevity.com/fr/privacy/">Confidentialité</a><a href="https://komolongevity.com/fr/legal/">Mentions légales</a><a href="mailto:contact@komolongevity.com">Besoin d’aide ?</a></p>`;
    old.remove();
    panel.append(entry);
    const plus=entry.querySelector('#maisonChooseMotion'),deroule=entry.querySelector('#maisonDeroule');
    plus.addEventListener('click',()=>{deroule.hidden=!deroule.hidden;plus.setAttribute('aria-expanded',String(!deroule.hidden));if(!deroule.hidden)save('motion')});
    if(new URLSearchParams(location.search).get('consultation')==='motion')plus.click();
    // Un clavier d'ordinateur : le curseur est déjà dans la case. Au doigt, le clavier ne saute pas à l'écran.
    if(location.hash==='#connexion'&&window.matchMedia?.('(hover:hover) and (pointer:fine)')?.matches)login.querySelector('input[name="email"]')?.focus({preventScroll:true});
  }
  const app=document.getElementById('app');
  if(!app)return;
  new MutationObserver(render).observe(app,{subtree:true,childList:true});
  render();
})();
