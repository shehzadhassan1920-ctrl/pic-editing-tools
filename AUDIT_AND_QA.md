# Source audit and QA handover
**Build:** Shehzad Studio v1  
**Delivery date:** 26 December 2026 (PKT)

## Baseline and scope
- The attached `website-source-code.zip` contained six files: `src/App.tsx`, `src/api.ts`, `src/index.css`, `src/server.ts`, and two SQL migrations. It was an unrelated marketing-site/account application, not the requested photo/document website. The named `shehzadeditpics.github.io-main.zip` was not available as an accessible attachment.
- The supplied public GitHub repository `shehzadeditpics/shehzadeditpics.github.io` was available for read-only source retrieval. The original HTML routes, `app.js`, `style.css`, `id-photo-model.js`, `nikah-menu.js`, PWA files, linked assets, and chatbot `test.html` were retrieved and audited from that repository. GitHub code search identified the chatbot test and relevant page inventory. A full repository clone was blocked by the environment; therefore this is a parity audit against all retrieved referenced files, not a guarantee about any undiscovered unreferenced files in the unavailable ZIP.
- Original form templates and generation logic were retained, rather than rewritten from recollection. The original `app.js` core algorithms and embedded model weights were retained. The source was modified to add missing requested behaviors, privacy controls, a new interface and local dependencies. No existing repository was modified or deployed.

## Functional inventory
| Area | Carried forward / implementation status |
|---|---|
| Home | New searchable cards and categories, three automatic slides, previous/next/pause, hover and focus pause, reduced-motion handling, comparison demonstration, quick access to photo and document tools, about/FAQ/footer |
| Shared image engine | Upload and drag-and-drop, original/current result, file size/dimensions, custom names, image and PDF exports, continuation with current image, last five operations, original restore, maximum dimension checks |
| Resize | Pixels, %, cm, inches; DPI conversion at 72/96/150/200/300; aspect lock; exact size presets (160×200, 200×200, 300×300, 300×400, 600×800, 1024×1024, 1920×1080) and user presets; high, bilinear and nearest-neighbor interpolation; format, quality and background controls |
| Crop | Free, 1:1, 3:2, 2:3, 4:3, 3:4, 16:9, 9:16 presets; coordinates, pointer resize/move, rotate left/right, flip horizontal/vertical, reset; new actual face and foreground AI bounding crop suggestions; quality/format and background |
| Compress | 20/30/50/100/200/500 KB presets, custom target, quality, JPG/WebP, optional dimension reduction, original/result comparison; explicit behavior when target cannot be achieved |
| Convert | JPG, PNG, WebP; quality; JPEG flatten white and PNG/WebP transparency; PDF continuation |
| Editor | Brightness, contrast, saturation, exposure, blur, sharpness, grayscale, rotations, flips, reset; added direct warmth and AI background selector while preserving existing transparent-area fill. Result correction panel retains all four adjustments. |
| AI Upscale | Real-ESRGAN x4v3 on-device WASM tiled inference; 2× and 4×, progress and errors; visible local tool instead of the source's automatic Fotor redirect; separate clearly labeled external Fotor link; JPG/PNG/WebP and PDF exports. Network inference was not tested. |
| Background | Original segmentation and edge-aware alpha refinement; original/white/blue/custom background, new transparent PNG/WebP mode, AI crop suggestion. Dedicated passport/ID retain original background options. The local face and segmentation models passed CPU inference tests. |
| Passport | Original 35×45 mm, 2×2 in, 160×200 px, 300×400 px and editable CNIC presets; eye positioning/straighten, manual position and head size, white/blue, 4/6/8/12/fill sheet, A4/Letter/4×6/5×7, orientations, cut guides, margins/gap, sheet JPG/PDF/print and single JPG. |
| Dedicated ID photo | 160×200 exact, original face and eye detection/blur rejection, original/white/blue, JPEG/PDF. Original model file unchanged. |
| Ink | Paper removal, sensitivity, speck removal, original/black/blue/custom ink, inversion, uneven light and trim; transparent PNG result. |
| Bulk | Multiple input files, maximum width/height/exact stretching, common formats/quality/target size, individual status/download, ZIP and multi-page PDF; added bulk drag/drop handling. |
| CNIC | Front/back with original detection/straightening, rotate and swap, vertical/horizontal, portrait/landscape, A4/A5/Letter/Legal/4×6/custom mm page, 85.6 mm size/fit width, gap, border and labels, 150/200/300 DPI, live canvas, JPG/PNG/PDF. Fixed threshold floor for simple contrasting card detection; native synthetic card crop and PDF tested. |
| Birth registration | Original static/dynamic fields, English/Urdu labels, tables, marks/signatures, PDF and clear retained; added print action. Original document content retained. |
| Death registration | Original static/dynamic fields, English/Urdu labels, tables, marks/signatures, PDF and clear retained; added print action. |
| Marriage registration | Original static/dynamic fields, English/Urdu labels, tables and PDF/clear retained; added print action. Independent route kept separate from Nikah Nama. |
| Divorce registration | Original Urdu/English fields, husband/wife, dates, children/custody and other form sections, clear, print and PDF retained. |
| Nikah Nama | Original Page 1/Page 2 Urdu questionnaire/clauses, dynamic CNIC fields, local save/open/delete/new, file attachments (PNG/JPG/JPEG/PDF), attachment lock, font options and separate label/input/numeric font settings, input size/reset and PDF. Added complete form read-only lock and saved lock flag; lock is not cryptographic security. |
| Petition writer | All 14 original registry entries and their original Urdu clauses: مختار نامہ، اقرار نامہ بیع، انتقال، رہن نامہ، قرض، ہبہ نامہ، اقرار نامہ، حلف نامہ، وصیت نامہ، کرایہ نامہ، صلح نامہ، وراثت، اعلان متعلقہ، سرپرستی; original dynamic fields and common fields, stamp blank area, generated RTL A4 preview, PDF/4K JPG/print/legal disclaimer. |
| Embedded petition tools | Image to PDF (one image per A4 page) and photo target KB compressor. New direct anchor URLs for both. |
| Info | Filename, file type, bytes, dimensions, aspect ratio, megapixels, average color, transparency, available DPI and last modified. |
| Theme/privacy | Five named themes, persistent selection, cookie accept/reject/settings; opt-in homepage GTM only, external assistant behind clear consent; original contact options and disclaimer. |
| Supporting/PWA/SEO | About and FAQ, contact, privacy, terms/disclaimer, 404, actual Botpress test, manifest and original icon sets, service worker, local shell/data assets, sitemap and robots.txt, separate routes, static GitHub Pages deployment. |

## Verified checks (executed)
- Source check: **26 HTML pages**, **26 inline scripts**, **60 offline core paths**; local internal HTML links/assets, CSS assets, manifest icons and core cache paths resolved; page/engine JS syntax passed.
- All static input/select/textarea declarations matched the source for birth (20), death (31), marriage (32), divorce (23), Nikah (8 toolbar/config declarations) and petition writer (4). These counts are **static declarations only**; dynamic questionnaire/clauses were checked separately by comparing the preserved source sections.
- All 14 petition template declarations, per-template fields, clauses and shared fields were byte-identical in the registry. Nikah form-builder, record and attachment logic matched the original after only normalizing PDF library path and security flag.
- Original dedicated `id-photo-model.js` SHA-256 was preserved: `0e9bc636cb61be2f369b00de89291c860926478a437710b34decaa9ec84e4a25`.
- Native image-engine checks executed actual `app.js` functions with a real canvas implementation: exact 160×200 resize, crop, JPEG/PNG/WebP encoding/decoding, 20 KB target (5,802 bytes), rotated editor pipeline, transparent ink extraction, transparency alpha compositing, PDF structure and A4 media box, ZIP entries and CRC32, image-size guards, embedded model payload decoding.
- Actual locally bundled Face-API and original model payload: CPU weights loaded, face plus landmark inference found one face in the source portrait demo crop, and subject segmentation model returned 65,536 mask values in shape 1×256×256×1. This demonstrates model inference, not complete browser accuracy across devices.
- Synthetic card detection returned 399×249 from a sample card on a 600×400 background. Original CNIC PDF engine generated a valid one-page A4 PDF.
- Bundled jsPDF generated a PDF containing a 160×200 sample image, and its page size and structure were independently parsed.
- Third-party library JavaScript and all application JavaScript passed syntax checks. ZIP integrity is checked after packaging.

## Remaining acceptance checks — not falsely marked passed
**Browser end-to-end testing is outstanding.** A Playwright/Chromium launch was attempted but the available Chromium wrapper pointed to an absent browser binary. Native tests are not a substitute for interactive browser verification. The included browser smoke script can be run after installing Chromium and may need environment-specific wait/selector adjustments.

Before public go-live, verify:
- Desktop/tablet/mobile render, navigation, all links, theme persistence, slideshow pause/play, search, reduced-motion and keyboard focus.
- All image upload/drop and tool UI paths; every JPG/PNG/WebP/PDF/ZIP download, continue-edit result, and manual crop/rotate/flip.
- Face detection and automatic/manual passport/ID positioning on real clear portraits; failure prompts; segmentation edges and background colors. Check any identity output visually. AI does not guarantee identity consistency or official acceptance.
- Real-ESRGAN runtime + model fetch, 2×/4× tiled inference, progress, memory/error handling and downloaded result, on modern Android and desktop. No remote model or WASM inference was performed in this environment.
- Both CNIC sides, original-size and fit-to-page across all paper/DPI options; print measurements and downloads.
- Populate every civil form with fictional sample data; verify Urdu text shaping, printable page fit, all fields visible, PDF downloads, clear/reset, and print on both desktop and mobile.
- Nikah record create, save/reload/delete, attachment resizing, PDF attachment rendering, independent fonts, full form lock/unlock, and two-page PDF; try additional fonts and shared-device storage behavior.
- Each of the 14 petition templates, stamp paper blank section, long Urdu content, PDF/JPG 4K, print, image-to-PDF and exact KB output.
- Service worker installation, refresh and offline tools after the first cache load.
- Botpress readiness on the new domain and real assistant responses; this depends on the existing owner configuration. Verify optional GTM policy/settings and contact links.
- Deploy to a staging GitHub Pages URL first, update host-specific SEO metadata, then verify in production.

**Release recommendation:** ready for static deployment as a source package and staging/UAT. Do not treat it as fully production-certified until the real browser and print/AI tests above are complete.
