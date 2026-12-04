# KŌMØ Performance Young

Dedicated, independent patient-intake and functional assessment module. This work does not modify Consultation Flash or existing KŌMØ Pulse flows.

## Routes

- Patient intake: `/performance-young/`
- Operator QR display and print: `/performance-young/qr.html`

On the Pulse subdomain, Vercel rewrites these routes into `/pulse-v14/performance-young/` because the `pulse-v14-src` directory is copied by `scripts/build-pulse-v14.mjs`.

## Patient intake

- French, English and Russian language selection.
- Participant context, activity profile, back/neck symptom history, safety screening and assessment goals.
- Separate consent for assessment information and postural photography.
- On-screen operator summary and print/save.
- No form answers are sent to a server or persisted by this static page. Data currently remains in the browser session only; transfer into the operator workflow / secure record system is a separate implementation step.

## Assessment sequence

1. ForceDecks — selected force, power, balance and functional tests according to age, symptoms and equipment.
2. VALD DynaMo — standardized segmental strength assessment.
3. Postural photography — standardized anterior, posterior and bilateral lateral views.

## Clinical and privacy safeguards

- New progressive weakness, saddle sensory loss or new bladder/bowel control disturbance must stop testing and prompt urgent medical assessment.
- Distinguish measured variables from visual observations and interpretations.
- Do not infer radiographic parameters such as SVA or PI-LL from ordinary photographs.
- Photographic observations are not diagnoses and do not establish the cause of back pain.
- Identifiable photographs and health information require appropriate lawful basis, explicit information, access controls and retention rules before server-side storage or sharing.

## Deployment

Branch: `feat/performance-young`. The branch is connected to the existing Vercel project `komo-longevity`. Preview deployment must be validated before using the QR code with participants. Do not promote to production without explicit review.
