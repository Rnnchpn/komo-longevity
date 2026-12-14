# KŌMØ Skin Intelligence — V1

## Product placement

KŌMØ Skin Intelligence is an optional module inside the existing Pulse V14 iPad consultation console. It is attached to the existing `visia_skin` step and does not replace Canfield VISIA or alter the existing VISIA measurement fields.

The Pulse/Supabase project remains the system of record. V1 creates no new database tables and uploads no facial images. The operator may append a short, explicitly labelled exploratory image-analysis summary to the existing VISIA step note.

## V1 implementation

- Three guided image slots: frontal, left profile, right profile.
- Explicit, per-consultation consent gate before opening the capture flow.
- JPEG/PNG/WebP input, maximum 12 MB per image.
- Images held in browser memory only using object URLs; no localStorage, IndexedDB, Supabase Storage, or image upload.
- MediaPipe Face Landmarker loaded on demand to detect facial landmarks and estimate a frontal face bounding box.
- Local image-quality checks: resolution, average luminance, clipping, approximate sharpness, and possible colour cast.
- Exploratory regional image descriptors: approximate CIELAB L*/a*/b*, chromatic dispersion, and high-frequency energy.
- Face-region overlay for forehead, cheeks, nose, and chin.
- Explicit warning that these descriptors are not calibrated clinical measurements, skin scores, hydration measurements, or validated wrinkle/pore quantification.
- Images and model state are cleared on successful save, skip, or page exit.

The MediaPipe model provides facial geometry only. It is not a skin-condition classifier. The local descriptors are deliberately not converted into an overall Skin Score.

## Benchmark and technology choices

### Perfect Corp / YouCam

Perfect Corp's AI Skin Analysis V2.1 documentation describes deep-learning analysis, facial-region segmentation, detection masks/heatmaps, and image-based indicators for concerns such as wrinkles, pores, texture, acne, spots, redness, and skin type. Its server API accepts an image file or URL and returns a task result. This is the most immediately integrable commercial AI candidate for a future KŌMØ provider adapter.

Official sources:
- https://docs.perfectcorp.com/reference/ai_skin_analysis/standard-analysis/endpoint-overview
- https://docs.perfectcorp.com/reference/ai_skin_analysis/standard-analysis
- https://www.perfectcorp.com/fr/business/products/ai-skin-diagnostic/

Important integration condition: the documented server API processes an image on the provider's infrastructure. It must not be enabled until KŌMØ has reviewed the provider's DPA, data location, retention/deletion terms, subprocessors, security documentation, and pricing, and has obtained explicit informed consent for external image processing. API credentials must live in Supabase Edge Function secrets, never in browser code.

### Canfield VISIA

VISIA remains the reference device already embedded in the KŌMØ consultation protocol. Its multi-illumination capture and age/skin-type peer comparisons are not reproduced by an ordinary iPad RGB camera. Existing VISIA scores and provenance must remain separate from KŌMØ's exploratory iPad descriptors.

Reference:
- https://www.canfieldconnect.com/software/

### Qoves

Qoves appears to be a broader facial-aesthetics and grooming analysis experience (skin, hair, facial proportions, symmetry, and routines), rather than a direct VISIA-equivalent skin-imaging system. It is useful as a reference for longitudinal coaching and presentation, not as a source of validated skin measurements.

Reference:
- https://apps.apple.com/fr/app/qoves-facial-analysis/id6791538114

### Research supporting cautious iPad use

- Cook et al. (2022), *Initial validation of a new device for facial skin analysis*, compared an iPad-based facial analysis system with dermatologist assessments. Overall agreement was 69%; agreement varied by parameter, demonstrating both potential and limits. https://pubmed.ncbi.nlm.nih.gov/36126096/
- A 2022 comparison of an iPad/iPhone application with VISIA describes the key difference: VISIA uses standard, UV, and polarized illumination, while the tablet app used room lighting and a frontal image. https://doi.org/10.1111/jocd.15434
- Hashimoto & Kaneda (2024), *A smartphone application for personalized facial aesthetic monitoring*, used facial landmark alignment to improve repeatability. Their colorimetric findings underline the importance of calibration and controlled acquisition. https://pubmed.ncbi.nlm.nih.gov/38978223/
- A 2024 review of computer-assisted facial imaging systems notes that environmental lighting and head position can materially alter results. https://doi.org/10.1002/ski2.320

## V2 — commercial AI provider adapter

Preferred next step: evaluate Perfect Corp's licensed API/SDK against a small, consented, de-identified technical test set. The adapter should:

1. Capture the three views with standardized distance, pose, neutral expression, lighting, and image-quality gates.
2. Upload only through an authenticated Supabase Edge Function after separate external-processing consent.
3. Keep the provider API key in Supabase secrets.
4. Store provider task ID, model/version, requested metrics, quality flags, and structured scores in a dedicated versioned assessment record after schema and RLS review.
5. Keep original images in a defined retention/deletion workflow; never put image URLs or provider tokens in client-visible logs.
6. Return scores, region masks, confidence/quality indicators, and source provenance to Pulse.
7. Make cosmetic recommendations from a curated KŌMØ ingredient/product catalogue, not directly from an unreviewed generative response.

## Validation plan before commercial scoring

- Test-retest and intra-session repeatability.
- Inter-operator and inter-device reproducibility.
- Standardized capture protocol and colour-reference calibration.
- Stratified performance assessment across Fitzpatrick phototypes I–VI, age groups, and sex.
- Comparison against VISIA and appropriate expert/clinical reference assessments.
- Report ICC, SEM/MDC, Bland–Altman agreement, sensitivity to lighting, and failure rates by subgroup.
- Do not display a composite Skin Score until the construct, directionality, reference population, and validity are specified and tested.

## Open benchmark naming

The term “CAVS” was not unambiguously identifiable as a specific skin-analysis vendor or product in the available search. Confirm the exact name before adding it to the benchmark. “Q-A-S-E-S” may refer to Qoves, but that identification should also be confirmed.
