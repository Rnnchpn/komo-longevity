# KŌMØ LOW BACK PERFORMANCE
## Protocol V1.0 — Dynamometry & Functional Spine Assessment

**Status:** protocol specification / pilot. Not a diagnostic instrument and not yet a validated composite score.  
**Parent product:** KŌMØ Motion  
**Protocol code:** `KOMO_LBP_V1`  
**Target duration:** 30–40 minutes, excluding extended clinical assessment  
**Follow-up:** T0 baseline, T1 approximately 6 weeks, T2 approximately 12 weeks

## 1. Purpose

A quantitative, multidimensional assessment of low-back-related pain and function. It must separately characterize:
1. Trunk force capacity.
2. Right/left force asymmetry.
3. Trunk endurance and lumbopelvic control.
4. Functional performance and movement strategy.
5. Change over time.

The protocol does not infer a diagnosis from an isolated force value or asymmetry. It does not replace medical assessment, imaging, neurological examination or clinical decision-making.

## 2. Assessment architecture

| Block | Instrument | Domain |
|---|---|---|
| A. Patient-reported outcomes | NPRS, ODI, PSFS | Pain, disability, patient-prioritized function |
| B. Trunk strength | VALD DynaMo Plus | Isometric force by direction |
| C. Trunk endurance | Stopwatch | Extensor, lateral and flexor endurance |
| D. Functional performance | VALD ForceDecks | Sit-to-Stand and force-time strategy |
| E. Movement analysis | VALD HumanTrak | Trunk/hip movement and lumbopelvic strategy |

## 3. Safety and eligibility

Before physical testing, record symptom duration, pain location/radiation, prior lumbar surgery, relevant comorbidities, current treatment, aggravating/easing factors and neurological symptoms.

A qualified clinician must screen for red flags and progressive neurological deficit. Stop testing and arrange appropriate medical assessment if serious pathology is suspected, including suspected cauda equina syndrome, progressive motor deficit, fracture, infection, malignancy or other urgent condition. Do not use this performance battery to clear a patient with concerning symptoms.

Record pain before testing and after each block. Stop an individual test for escalating or unfamiliar pain, neurological symptoms, loss of control, unsafe compensation or patient request. Record the reason for every omitted test.

## 4. Block A — Patient-reported outcomes

### A1. Numerical Pain Rating Scale (NPRS)
Record current pain, average pain over the previous 7 days and worst pain over the previous 7 days, each 0–10. Keep the time frame and wording identical at every follow-up.

### A2. Oswestry Disability Index (ODI)
Record the licensed/authorized ODI version and language, its version, completion date and percentage score (0–100%). Do not reproduce or deploy questionnaire item text unless the required license/permission is confirmed. Store missing or non-applicable items explicitly; do not silently impute them.

### A3. Patient-Specific Functional Scale (PSFS)
Patient nominates three activities limited by their back problem. Score each 0–10 using the same anchors at each visit. Retain the activity wording verbatim for longitudinal comparison.

### A4. Clinical context
Symptom duration; pain location and radiation; prior spine surgery; aggravating/easing factors; neurological symptoms; medication/treatment context; recent intervention; patient-reported activity level.

## 5. Block B — DynaMo trunk strength

Six directional tests form the core. Record force in newtons (N), body mass (kg), side, device, sensor/accessory, position, stabilization, contact point, lever arm, operator, trial values, best valid trial, mean of valid trials, pain response and quality-control status.

### B1. Trunk extension
Isometric extension against a standardized external resistance. The protocol must specify the exact body position, pelvic fixation, sensor contact point and direction of resistance before data collection. Record the distance from the relevant joint/rotation axis to the force application point where a moment is intended.

### B2. Trunk flexion
Isometric flexion in a standardized seated position. Fix the pelvis and document trunk angle, contact point and resistance direction.

### B3–B4. Lateral flexion right and left
Seated, pelvis stabilized, arms crossed if tolerated. Standardize the sensor contact point on the lateral thorax and the external stabilization. Record each side independently.

### B5–B6. Trunk rotation right and left
Seated, pelvis stabilized and trunk initially neutral. Use a reproducible external anchor/traction arrangement. Record the line of pull, attachment point and perpendicular moment arm. Do not compare force values between sessions if the setup or lever arm changes.

### Trial standardization (operational proposal)
- One familiarization effort at approximately 50% perceived maximum.
- Three measured isometric efforts per direction.
- 3–5 seconds per effort, progressive build-up, no ballistic effort.
- 30–45 seconds recovery between efforts; alternate sides for paired tests.
- Primary value: highest valid trial. Secondary value: mean of valid trials.
- Record all three trial values and any invalid trial with its reason.

This is a KŌMØ operational proposal, not a universal manufacturer norm. Before clinical deployment, confirm each setup and accessory against the current VALD DynaMo guidance and conduct pilot reliability testing. The operator must not be the limiting resistance if this would invalidate the measurement.

### Force versus moment
DynaMo reports force. If reporting torque, calculate:

`Moment (N·m) = Force (N) × perpendicular moment arm (m)`

The moment arm must be measured and stored for each setup. Do not label force in N as torque or compare torque values when the geometry differs.

### Derived indicators
- Absolute force (N).
- Relative force (N/kg), clearly labelled as body-mass normalized.
- If moment arm is available: torque (N·m) and normalized torque (N·m/kg).
- Right/left asymmetry for paired tests:

`Asymmetry (%) = |Right − Left| / max(Right, Left) × 100`

Retain raw right and left values. State which side is stronger. An asymmetry is descriptive, not a diagnosis or automatic treatment target.

## 6. Block C — Trunk endurance

Use a consistent version and setup at every visit. Record duration in seconds, stopping reason, pain response and any modification. Avoid maximal-duration testing where symptoms, safety or clinical judgment make it inappropriate.

### C1. Biering–Sørensen
Record the exact table height, pelvic/thigh fixation, arm position and horizontal-trunk criterion. Stop at loss of standardized position, symptom-limited termination or patient request. Report termination reason alongside seconds.

### C2. Side Bridge
Test right and left separately. Record the exact standard or modified version (e.g. knees versus feet), support surface, alignment criterion and termination reason. Do not compare modified and standard versions as if interchangeable.

### C3. Trunk Flexor Endurance
Use a defined trunk angle and support arrangement, recorded in the protocol metadata. Record seconds and reason for termination. The angle and support must be identical at follow-up.

## 7. Block D — ForceDecks functional performance

### D1. Sit-to-Stand
Standardize chair height, foot placement, footwear, arm position, instruction, number of repetitions and timing method. Record:
- task completion and repetitions / time, as applicable;
- vertical force-time data and left/right loading where available;
- asymmetry and strategy variables only when the platform setup and algorithm support them;
- pain response, use of upper limbs and any compensation.

Do not infer a diagnosis from a force asymmetry. Store the ForceDecks export/reference and software/protocol version when available.

## 8. Block E — HumanTrak movement analysis

Capture standardized trunk flexion, extension, right/left lateral flexion, right/left rotation, hip hinge and squat. Record camera placement, calibration status, distance, footwear, clothing constraints, repetitions and any failed capture. Add single-leg balance only as a secondary global locomotor measure, not as a core low-back outcome.

HumanTrak angles are device-derived measures. Follow within-device change using the same capture conditions; do not present them as radiographic SVA, spinal imaging measurements or a diagnosis.

## 9. KŌMØ LBP Profile

Display six independent domains:
1. Pain & disability — NPRS, ODI, PSFS.
2. Trunk strength — flexion and extension.
3. Lateral strength — right and left force plus asymmetry.
4. Rotational capacity — right and left force / torque plus asymmetry.
5. Trunk endurance — Sørensen, side bridge, flexor endurance.
6. Functional performance — ForceDecks and HumanTrak.

No composite KŌMØ LBP score or normative "normal/abnormal" band is authorized in V1.0. Do not create reference percentiles until an appropriate reference cohort, measurement protocol and validation plan exist. Show raw values, units, missingness and quality flags.

## 10. Longitudinal follow-up

Target timepoints: T0 baseline, T1 approximately 6 weeks, T2 approximately 12 weeks. Repeat the same device, accessories, position, contact point, lever arm, operator instructions, trial count, endurance variant, chair height and capture setup.

Show absolute and percentage change only when mathematically meaningful. Distinguish:
- observed change;
- measurement error / smallest detectable change (once established for this exact setup);
- minimal clinically important change (only where supported for the relevant outcome and population).

Do not equate statistical change, measurement change and clinically meaningful improvement.

## 11. Data and reporting requirements

For every assessment, store protocol code/version, patient and organization references, operator, date/time, assessment phase (T0/T1/T2), body mass, pain at test, device/accessory, raw trial values, selected valid value, unit, side, lever arm, test variant, quality status, skipped reason and source export reference.

Report structure:
- patient-reported outcomes and clinical context;
- six DynaMo directional results;
- endurance results;
- ForceDecks and HumanTrak results;
- side-to-side comparisons;
- longitudinal comparison with prior sessions;
- limitations / missing tests / quality flags;
- clinician-authored interpretation and plan.

Keep measurements, derived calculations and clinical interpretation in separate fields. A generated report must not create treatment recommendations autonomously.

## 12. Validation plan before routine clinical use

1. Confirm DynaMo setups and accessories against current VALD instructions.
2. Freeze written setup sheets, contact points, stabilization and lever arms.
3. Train operators and assess inter-rater agreement.
4. Test intra-rater and test–retest reliability in an appropriate sample.
5. Estimate SEM and MDC/SDC for each measure and exact setup.
6. Assess responsiveness after intervention.
7. Validate the data pipeline, audit trail, role-based access and patient-level isolation.
8. Obtain review of ODI licensing, data protection, intended purpose and applicable regulatory status before release.

## 13. Version governance

V1.0 is a controlled pilot specification. Changes to setup, device, accessories, trial rules, test variant, calculations or questionnaire version require a version increment and must not silently overwrite prior assessments. Historical results retain the protocol version used at collection.
