import { spawnSync } from 'node:child_process';

// Production pipeline — Method score clarity V3 is applied after the scientific Method layer.
const scripts = [
  'scripts/build.mjs',
  'scripts/after-build.mjs',
  'scripts/mobile-nav-fix.mjs',
  'scripts/remove-masterclass-visual.mjs',
  'scripts/masterclass-review-optin.mjs',
  'scripts/seo-intent-articles.mjs',
  'scripts/media-seo.mjs',
  'scripts/library-intent-ui.mjs',
  'scripts/library-hero-fix.mjs',
  'scripts/seo-final-cluster.mjs',
  'scripts/library-i18n-v2.mjs',
  'scripts/seo-authority-cluster-v1.mjs',
  'scripts/media-webp.mjs',
  'scripts/homepage-v1.mjs',
  'scripts/homepage-case.mjs',
  'scripts/product-architecture-v2.mjs',
  'scripts/product-nav-sync-v2.mjs',
  'scripts/landing-mobile-v3.mjs',
  'scripts/network-v1.mjs',
  'scripts/network-mobile-fix.mjs',
  'scripts/network-nav-sync.mjs',
  'scripts/professional-case-v3.mjs',
  'scripts/professional-case-polish.mjs',
  'scripts/professional-case-fr-polish.mjs',
  'scripts/homepage-clarity-v4.mjs',
  'scripts/homepage-clarity-v4-polish.mjs',
  'scripts/homepage-seo-v6.mjs',
  'scripts/professional-pulse-v2.mjs',
  'scripts/pulse-professional-clarity-v1.mjs',
  'scripts/homepage-case-qa.mjs',
  'scripts/seo-growth-v1.mjs',
  'scripts/seo-subpages-v1.mjs',
  'scripts/fr-product-copy-polish-v2.mjs',
  'scripts/seo-growth-localize.mjs',
  'scripts/media-product-bridge-v1.mjs',
  'scripts/myocare-static-integration-v1.mjs',
  'scripts/static-architecture-polish-v1.mjs',
  'scripts/patient-vitrine-v1.mjs',
  'scripts/legal-hardening.mjs',
  'scripts/check-legal-links.mjs',
  'scripts/check-v2.mjs',
  'scripts/check-v2-legal-link.mjs',
  'scripts/check-seo-qa.mjs',
  'scripts/seo-sitemap-v2.mjs',
  'scripts/patient-vitrine-polish-v1.mjs',
  'scripts/homepage-minimal-patient-v1.mjs',
  'scripts/homepage-patient-final-v2.mjs',
  'scripts/homepage-care-modes-v1.mjs',
  'scripts/method-science-v2.mjs',
  'scripts/method-science-polish-v1.mjs',
  'scripts/method-score-clarity-v3.mjs',
  'scripts/seo-sitemap-v2.mjs',
  'scripts/seo-growth-qa.mjs',
  'scripts/ecosystem-public-v1.mjs',
  'scripts/ecosystem-qa-v1.mjs',
  'scripts/production-qa.mjs',
  'scripts/pulse-platform-bridge-v1.mjs',
  'scripts/pulse-beta-release-v1.mjs',
  'scripts/pulse-platform-qa.mjs',
  'scripts/homepage-hero-message-v1.mjs',
  'scripts/admin-route-fix-v1.mjs',
  'scripts/auth-gateway-inject-v2.mjs',
  'scripts/clinical-multicenter-v1.mjs',
  'scripts/global-patient-selector-v1.mjs',
  'scripts/patient-check-enhancements-v1.mjs',
  'scripts/pro-patient-directory-v2.mjs',
  'scripts/pulse-free-interpretation-v1.mjs',
  'scripts/pulse-experience-v5.mjs',
  'scripts/motion-sva-ui-inject-v1.mjs',
  'scripts/motion-poc-finalize-v1.mjs',
  'scripts/center-stability-v1.mjs',
  'scripts/pulse-performance-hardening-v1.mjs',
  'scripts/patient-pro-flow-qa-v1.mjs',
  'scripts/pulse-mobile-guided-v2.mjs',
  'scripts/pulse-tablet-patient-v1.mjs',
  'scripts/pulse-mobile-menu-v3.mjs',
  'scripts/pulse-adaptive-shell-v4.mjs',
  'scripts/pulse-my-komo-v1.mjs',
  'scripts/build-pulse-v12.mjs',
  'scripts/pulse-key-cycle-inject-v1.mjs',
  'scripts/build-life-v1.mjs',
  // Private CEO cockpit: isolated static surface for command.komolongevity.com.
  'scripts/build-command-v1.mjs',
  // Private Riviera intelligence surface: yacht radar, network, partners and events.
  'scripts/build-intelligence-v1.mjs',
  'scripts/muscle-analysis-ui-v1.mjs',
  'scripts/account-booking-privacy-v1.mjs',
  // Wire map assets before the CSS bundle is generated.
  'scripts/pulse-booking-directory-map-v1.mjs',
  'scripts/pulse-stability-audit-v1.mjs',
  'scripts/pulse-v12-qa.mjs',
  'scripts/pulse-performance-qa-v1.mjs',
  'scripts/auth-admin-entry-qa-v2.mjs',
  'scripts/multicenter-access-qa-v1.mjs',
  'scripts/professional-admin-qa-v1.mjs',
  'scripts/professional-scope-qa-v1.mjs',
  'scripts/intake-profile-qa-v1.mjs',
  'scripts/admin-console-qa-v2.mjs',
  'scripts/pulse-speed-navigation-v1.mjs',
  'scripts/pulse-flicker-normalize-v1.mjs',
  'scripts/pulse-flicker-stability-v1.mjs',
  'scripts/pulse-adaptive-shell-qa-v1.mjs',
  'scripts/pulse-speed-navigation-qa-v1.mjs',
  'scripts/pulse-my-komo-qa-v1.mjs',
  'scripts/pulse-flicker-stability-qa-v1.mjs',
  'scripts/pulse-navigation-freeze-v1.mjs',
  'scripts/pulse-navigation-freeze-qa-v1.mjs',
  // The navigation freeze rewrites booking markup; restore the reserved map shell after it.
  'scripts/pulse-booking-directory-map-v1.mjs',
  'scripts/pulse-booking-directory-map-qa-v1.mjs',
  'scripts/homepage-product-stepup-v1.mjs',
  'scripts/homepage-hero-image-v2.mjs',
  'scripts/pulse-account-rdv-recovery-v1.mjs',
  'scripts/pulse-account-rdv-recovery-qa-v1.mjs',
  'scripts/pulse-professional-stability-v1.mjs',
  'scripts/pulse-professional-stability-qa-v1.mjs',
  'scripts/pulse-center-directory-management-v1.mjs',
  'scripts/pulse-center-directory-management-qa-v1.mjs',
  'scripts/pulse-mobile-stability-final-v2.mjs',
  'scripts/pulse-mobile-stability-final-qa-v2.mjs',
  'scripts/pulse-daily-engagement-polish-v1.mjs',
  'scripts/pulse-daily-engagement-polish-qa-v1.mjs',
  'scripts/pulse-production-consolidation-v1.mjs',
  'scripts/pulse-production-consolidation-qa-v1.mjs',
  'scripts/homepage-whoop-stepup-v2.mjs',
  'scripts/homepage-whoop-polish-v3.mjs',
  'scripts/pulse-tests-status-cockpit-v1.mjs',
  'scripts/homepage-wow-v4.mjs',
  'scripts/homepage-brand-visual-v5.mjs',
  'scripts/komo-key-public-page-v1.mjs',
  'scripts/komo-key-polish-v2.mjs',
  'scripts/life-v1-qa.mjs',
  'scripts/pulse-account-tab-restore-v1.mjs',
  'scripts/pulse-account-logout-v1.mjs',
  'scripts/pulse-my-komo-dashboard-v2.mjs',
  'scripts/pulse-mobile-vertical-app-v1.mjs',
  'scripts/pulse-mobile-vertical-app-qa-v1.mjs',
  'scripts/pulse-key-hub-v1.mjs',
  'scripts/pulse-account-privacy-rights-v1.mjs',
  'scripts/pulse-admin-privacy-queue-v1.mjs',
  'scripts/pulse-account-closure-execution-v1.mjs',
  'scripts/pulse-privacy-export-v1.mjs',
  'scripts/pulse-report-visual-v2.mjs',
  // Finalise Motion Report before the imported home IA gate checks its payload.
  'scripts/pulse-key-results-v2.mjs',
  'scripts/pulse-runtime-consolidation-late-v1.mjs',
  'scripts/pulse-runtime-route-cleanup-v21.mjs',
  'scripts/pulse-runtime-debt-audit-v1.mjs',
  'scripts/pulse-runtime-architecture-audit-v37.mjs',
  'scripts/professional-header-sync-v1.mjs',
  // Release freeze: runs after every historical/public mutation and is re-audited.
  'scripts/pulse-freeze-runtime-v1.mjs',
  'scripts/pulse-freeze-final-manifest-v1.mjs',
  // Final Centre pass patches the existing Centre/questionnaire owners only.
  'scripts/pulse-center-self-motion-v1.mjs',
  'scripts/pulse-runtime-debt-audit-v1.mjs',
  'scripts/pulse-runtime-architecture-audit-v37.mjs',
  // Final public-surface pass: it runs after every historical rewrite so the
  // published home, professional landing and contact flow have one owner.
  'scripts/riviera-commercial-v1.mjs',
  // KŌMØ World is now the member map. The former fictional 3D runtime is archived and not shipped.
  'scripts/build-world-map-v1.mjs',
  // Physical/digital KŌMØ Card recognition surface.
  'scripts/build-card-v1.mjs',
  // Absolute last Pulse pass: prevent retired appointment/calendar/map owners
  // from reappearing after historical build layers.
  'scripts/pulse-consultation-runtime-prune-v1.mjs',
  // Build-time only: mutates the canonical patient consultation, Centre and My KŌMØ owners.
  // No extra browser runtime is introduced.
  'scripts/pulse-consultation-world-final-v2.mjs',
  'scripts/pulse-consultation-final-qa-v1.mjs',
  // Make the existing World destination explicit and cache-fresh.
  'scripts/pulse-world-entry-hotfix-v1.mjs',
  // Absolute final public-home pass: real KŌMØ product imagery + founder section.
  'scripts/komo-home-visuals-v1.mjs',
  // Copy the independent Riviera surface after every global KŌMØ mutation.
  'scripts/riviera-experience-copy.mjs',
  // Absolute last production pass: Safari/iPad auth hand-off must run after app-router-v2 is generated.
  'scripts/pulse-ipad-auth-hotfix-v1.mjs',
  // Remove the external esm.sh dependency from the Pulse auth/application path.
  'scripts/pulse-supabase-local-v1.mjs',
  // Final Pro Motion hand-off: patient-scoped PDF export after all audits/hotfixes.
  'scripts/pulse-pro-motion-final-v1.mjs',
  // Absolute last iPad Centre pass: keep assignment + consultation drawer directly connected.
  'scripts/pulse-ipad-center-connect-v1.mjs',
  'scripts/pulse-runtime-consolidation-final-v2.mjs',
  // Public home hand-off: keep KŌMØ World visible as the virtual-rehabilitation
  // and network layer after every historical home mutation.
  'scripts/world-public-home-v1.mjs',
  // Absolute last public-home pass: explain KŌMØ, its medical founder and World
  // to a first-time patient before the deeper product detail begins.
  'scripts/homepage-patient-clarity-v1.mjs',
  // Make KŌMØ Experience and the complete patient-facing continuum visible
  // before the technical product detail begins.
  'scripts/homepage-experience-clarity-v1.mjs',
  // Final home-only visual pass: add joyful Riviera colour while preserving
  // the premium, patient-first hierarchy.
  'scripts/homepage-colour-balance-v1.mjs',
  // French is the primary public entry point; keep a complete English route
  // available at /en/ and align language switchers across all homes.
  'scripts/homepage-french-default-v1.mjs',
  // Patient-facing offer cards: make consultation scope, reference pricing
  // and the next step explicit before the premium interaction layer runs.
  'scripts/homepage-consultation-offers-v1.mjs',
  // Final interaction layer: restrained motion, depth and tactile feedback
  // for the premium patient-facing home without changing the content flow.
  'scripts/homepage-premium-motion-v1.mjs',
  // Absolute final home clarity pass: put the patient narrative first and
  // keep transitions calm, legible and accessible across all home locales.
  'scripts/homepage-clarity-transition-v1.mjs',
  // Keep the commercial framework visible as a separate, clearly labelled
  // working draft instead of redirecting CGV visitors to site-use terms.
  'scripts/commercial-legal-v2.mjs',
  'scripts/commercial-legal-qa-v1.mjs',
  // Final Pulse presentation-only layer: bright, clear, modern visual system.
  'scripts/pulse-bright-modern-v1.mjs',
  // Dedicated authentication presentation owner: login only, no auth/session behavior.
  'scripts/pulse-auth-login-v2.mjs',
  // Final Pro access/workspace consolidation after all historical consultation passes.
  'scripts/pulse-pro-access-workspace-v2.mjs',
  // Absolute final production gate: desktop Pro layout, retired-asset pruning and page-owner audit.
  'scripts/pulse-final-production-audit-v1.mjs',
  'scripts/komo-commercial-trajectory-v2.mjs',
  'scripts/komo-yachting-v1.mjs',
  'scripts/komo-motion-conversion-v1.mjs',
  'scripts/komo-motion-clarity-v2.mjs',
  'scripts/komo-premium-visual-system-v1.mjs',
  'scripts/komo-medical-editorial-v1.mjs',
  'scripts/komo-public-editorial-qa-v1.mjs',
  'scripts/komo-longevity-tone-v1.mjs',
  'scripts/komo-luxury-clinic-v2.mjs',
  'scripts/komo-home-live-notes-v1.mjs',
  'scripts/komo-illustrations-v2.mjs',
  'scripts/komo-navigation-clean-v1.mjs',
  'scripts/komo-legacy-route-prune-v1.mjs',
  'scripts/komo-home-structure-v4.mjs',
  'scripts/komo-hd-editorial-v1.mjs',

  // Absolute last production pass: fixed Pulse viewport + unified visual language.
  'scripts/pulse-editorial-fixed-frame-v1.mjs',
  // Absolute last public homepage pass: user-approved KŌMØ hero image.
  'scripts/komo-home-hero-20260930-v1.mjs',
  // Keep the /en/ public surface internally coherent, including legal and CGV routes.
  'scripts/komo-en-legal-aliases-v1.mjs',
  // Final Friday demo hardening: auth recovery, deterministic validation and accessible consent controls.
  'scripts/pulse-friday-demo-hardening-v1.mjs',
  // Dedicated KŌMØ Experience destination surface — copied last so no legacy public pass can overwrite it.
  'scripts/build-experience-gstaad-v1.mjs',
  // Clean Pulse V13 is built last and isolated from all V12 legacy mutations.
  'scripts/build-pulse-v13.mjs',
  'scripts/pulse-v13-qa.mjs',
  // Patient-first V14 is isolated and built last. V13 remains available for rollback.
  'scripts/build-pulse-v14.mjs',
  // 21/11/2026 : protocole unique, version unique, aucun fichier orphelin, aucune trace Online.
  'scripts/pulse-v14-standard-qa.mjs',
  'scripts/reynald-locomotor-longevity-qa.mjs',
  'scripts/pulse-v14-qa.mjs',
  // Simplified Motion entry and protected operator dossier creation (no real health data until compliance clearance).
  'scripts/pulse-motion-direct-qa-20261109.mjs',
  // Patient-ready no-login consultation invitation, secure operator handoff, clinician camera.
  'scripts/pulse-simple-consultation-qa-20261110.mjs',
  // Desktop creates ONE synthetic consultation and the clinician iPhone joins it (never creates duplicate video room).
  'scripts/pulse-clean-consultation-qa-20261111.mjs',
  // No visible camera during test/questionnaire; actual decoded iPhone frames trigger pose and the complete PDF stays synchronized.
  'scripts/pulse-clean-screen-qa-20261111.mjs',
  // Supervised physical consultation: voice, questionnaire, video counters, PDF.
  'scripts/pulse-clinic-flow-qa-20261110.mjs',
  // Evidence-aware consultant passport, PDF renderer and 0/22 questionnaire regression.
  'scripts/pulse-clinic-passport-v2-qa-20261110.mjs',
  'scripts/pulse-passport-simulation-qa-20261110.mjs',
  'scripts/pulse-longevity-plan-qa-20261121.mjs',
  // 22/11/2026 : QR patient (questionnaire et résultats sur le téléphone du patient).
  'scripts/pulse-patient-link-qa-20261122.mjs',
  // Complete visual home plan and independent section PDFs.
  'scripts/pulse-category-export-qa-20261110.mjs',
  // Save/restore all questionnaire answers before export, 6-category passport and 30-second trials.
  'scripts/pulse-questionnaire-durable-qa-20261110.mjs',
  // Inline iPhone video, huge countdown and real-time STS count regression.
  'scripts/pulse-live-hud-qa-20261110.mjs',
  // Clinician-supervised single-leg stance: 30 seconds starts on foot lift.
  'scripts/pulse-balance-30-qa-20261110.mjs',
  // Video XXL and robust calibrated keypoint measurement regression.
  'scripts/pulse-measurement-xxl-qa-20261110.mjs',
  'scripts/pulse-physical-measures-qa-20261116.mjs',
  // Deterministic movement algorithm tests, independent of actual camera hardware.
  'scripts/pulse-pose-metrics-qa.mjs',
  // Check voice command interpretation and microphone lifecycle without hardware.
  'scripts/pulse-online-voice-qa.mjs',
  // Verify audible repetition cues and cautious 2D frontal posture extraction.
  'scripts/pulse-audio-posture-qa.mjs',
  // Lateral photo and single-leg start/stop tests with synthetic, non-patient landmarks.
  'scripts/pulse-profile-unipodal-qa.mjs',
  // 02/12/2026 : consultation iPad v3 (HumanTrak, préhension, parcours Longévité / Performance / Complet).
  'scripts/pulse-consultation-ipad-qa-20261202.mjs',
  // 03/12/2026 : consultation iPad v3.1, simulation 3D en direct (HumanTrak, DynaMo, ForceDecks), carte du corps 3D.
  'scripts/pulse-consultation-3d-qa-20261203.mjs',
  // Absolute final storefront pass: consistent online/on-site Motion offers for FR/EN/ES.
  'scripts/komo-offers-online-20261029.mjs',
  // Absolute final premium visual layer and regression checks. Business logic untouched.
  'scripts/komo-premium-storefront-20261029.mjs',
  'scripts/komo-premium-storefront-qa-20261029.mjs',
  // Last sizing reconciliation: legacy approved hero !important overrides, mobile proportions.
  'scripts/komo-premium-proportions-v3.mjs',
  'scripts/komo-premium-proportions-qa-v3.mjs',
  // Explain the Motion Online offer after all premium and commercial home owners.
  'scripts/komo-motion-online-explainer-20261029.mjs',
  // Standalone ELYSIUM /elysium/: Monaco private collection, no Pulse or homepage mutations.
  'scripts/build-elysium-v1.mjs',
  // Final public-home conversion layer: 39 € Stripe checkout + Möbius launch asset.
  'scripts/komo-motion-online-39-mobius-20261031.mjs',
  // French KŌMØ Motion Cannes 60-minute offer: public reservation request page.
  'scripts/build-motion-cannes-booking-20261107.mjs',
  // 21/11/2026 : une seule PULSE publiée (v14) ; v12 et v13 ne sont plus servies.
  'scripts/pulse-retire-legacy-generations.mjs',
  // 22/11/2026 : couches du site public (sélecteur flottant v1, pages Motion = protocole PULSE, scripts valides).
  'scripts/komo-site-layers-cleanup-20261122.mjs',
  // 20/11/2026 : retrait de l'offre Online et du Motion Age.
  'scripts/komo-retire-motion-online-20261120.mjs',
  // 08/12/2026 : page /dental KŌMØ Dental (EN/FR/ES), séquence dents → courbe de vie → ECG.
  // Avant la refonte : l'accueil et le pied de page renvoient vers /dental, que la refonte vérifie.
  'scripts/komo-dental-20261208.mjs',
  // 25/11/2026 : refonte du site public (accueil, réservation, Monaco, Cannes en FR/EN/ES).
  // Toute dernière passe : remplace les accueils générés par les couches historiques.
  'scripts/komo-refonte-riviera-20261125.mjs'
];

for (const script of scripts) {
  console.log(`[build-all] ${script}`);
  const run = spawnSync(process.execPath, [script], { stdio: 'inherit' });
  if (run.status !== 0) process.exit(run.status ?? 1);
}

console.log('[build-all] production build complete.');
