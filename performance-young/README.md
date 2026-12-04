# KŌMØ Performance Young

Independent module for a structured functional, strength and postural assessment.

## Scope

This module is developed independently from Consultation Flash and the existing KŌMØ Pulse / World experiences. Do not modify or replace existing flows.

## Assessment sequence

1. **ForceDecks** — lower-limb force and power, countermovement jump where appropriate, squat/functional force tasks, balance and inter-limb asymmetry. Select tests according to age, training status, symptoms and equipment configuration.
2. **VALD DynaMo** — standardized segmental strength testing, including hip, knee, ankle and trunk-related muscle groups as appropriate.
3. **Postural photography** — standardized anterior, posterior, right and left lateral views, with manual anatomical landmark annotation and repeatable measurements.

## Product principles

- Record raw measurements, units, side, protocol, test conditions and timestamps.
- Distinguish measured variables from visual observations and interpretations.
- Support longitudinal comparison with consistent camera positioning and test protocols.
- Generate an individual report with findings, limitations and recommendations for further assessment when indicated.
- Do not infer radiographic parameters (e.g. SVA, PI-LL) from ordinary photographs.
- Do not present an automated photographic observation as a diagnosis or as proof of the cause of back pain.
- Handle identifiable photographs and participant data as sensitive personal data, with explicit consent, access controls and retention rules.

## Initial implementation boundary

This branch establishes the dedicated module boundary and product specification. UI, data model, image workflow, scoring and report generation will be implemented after reviewing the current application architecture and the reference Consultation Flash flow.

## Deployment

The branch is `feat/performance-young` in the existing `Rnnchpn/komo-longevity` repository, connected to the existing Vercel project `komo-longevity`. Preview deployment availability depends on the project's Git integration and deployment settings. Do not promote to production without explicit review.
