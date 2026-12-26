# Shehzad Studio — Photo & Document Tools
A fresh, responsive static website around the original Shehzad Edit Pics processing and document engines. No signup, build step, server database, or frontend API secret is required.

## Deploy to GitHub Pages
1. Extract this ZIP. Open the folder containing `index.html` (not just the folder above it).
2. Upload **all** files and folders to the root of your chosen GitHub repository. Keep `vendor/`, `fonts/`, images, icons, and `.nojekyll`. Do not upload only the HTML.
3. In repository **Settings → Pages**, select **Deploy from a branch**, select `main` and `/(root)` (or the appropriate branch/folder for your setup), then save.
4. Open the published URL over HTTPS. For a different domain or project path, replace `https://shehzadeditpics.github.io/` in the sitemap, robots.txt, remaining structured data, and social metadata with the final published base URL. The current sitemap defaults to the supplied reference domain.
5. Keep a backup of the current website. Run the browser acceptance checklist below before replacing an existing production site.

For local preview: run `python -m http.server 8765` from this folder and open `http://localhost:8765/`. Opening `index.html` directly as a file is useful for basic previews but HTTP(S) is needed for proper service-worker behavior and some model/worker loading.

## Main routes
- Photo: `ai-upscale.html`, `image-resizer.html`, `image-cropper.html`, `image-compressor.html`, `image-converter.html`, `passport-photo-maker.html`, `image-editor.html`, `signature-to-png.html`, `bulk-image-resizer.html`, `image-info.html`.
- Documents: `nikah-nama.html`, `birth-registration-form.html`, `marriage-registration-form.html`, `death-registration-form.html`, `divorce-form.html`, `cnic-merger.html`, `id-photo-160x200.html`, `petition-writer.html`.
- Additional document tools: `petition-writer.html#image-to-pdf` and `petition-writer.html#photo-exact-kb`.
- Supporting: `about.html`, `contact.html`, `faq.html`, `privacy.html`, `terms.html`, `404.html`, `test.html` (Botpress integration test, noindex).

The common photo workspace retains the working image in memory as you move between its photo tools. The dedicated CNIC, ID photo and civil document workspaces run in independent pages for privacy and use their own upload controls. No image is silently transferred to another page or external service.

## Local assets, offline, and external dependencies
| Component | Integration |
|---|---|
| Canvas resize, crop, compression, conversion, adjustment, ink, metadata, bulk ZIP/PDF | Browser-native; no server |
| Face detection, landmark detection and subject segmentation | Original embedded models, local Face-API 1.7.13 runtime; CPU fallback |
| Dedicated 160 × 200 model | Original `id-photo-model.js`, byte-for-byte unchanged |
| Document PDFs, 4K petition JPG | Original page rendering; vendored html2canvas 1.4.1 and jsPDF 2.5.1 |
| Nikah PDF attachments | Vendored PDF.js 3.11.174 + worker; eval disabled; first 10 pages as in original |
| Default Urdu typography | Bundled Noto Nastaliq Urdu, Naskh Arabic and Sans Arabic fonts; bundled Inter; optional additional font families may fetch Google Fonts |
| Real-ESRGAN general x4v3 | Original model URL at Hugging Face. ONNX Runtime Web 1.20.1 JS is local, WebAssembly binaries download from the original pinned jsDelivr runtime path; needs internet on first use. A successful model fetch is cached where storage permits. No photo is uploaded. |
| Fotor | Clearly marked external service, opens only when explicitly selected |
| Botpress | Original public configured webchat integration, loads after explicit user connection. Public embed ID is not a private API key. Availability depends on the owner's active Botpress configuration. No simulated assistant. |
| Analytics | Original GTM public container is loaded only after accepting optional homepage analytics. Reject prevents loading. |
| PWA | Manifest, service worker, original application icons, offline cache for local core assets. Install and offline navigation depend on browser support and successful initial cache installation. |

Licenses for bundled third-party code and fonts are in `vendor/` and `fonts/`. The remaining external links and the original contact phone/WhatsApp are intentionally preserved. If the new deployment uses different contact information or a Botpress/GTM account, update it in `studio-common.js` and `contact.html`. Do not publish service secrets. For a fully offline Real-ESRGAN runtime, the owner must obtain the licensed exact model and runtime WebAssembly files and configure local URLs; the current implementation deliberately retains the original public model/runtime integration.

## Privacy and document handling
The site is not an official government website and is not affiliated with NADRA or any government department. Verify layouts and legal/registration requirements with the relevant authority; the petition templates are drafts, not legal advice. Local image operations do not submit pictures. Nikah drafts/records are stored in browser localStorage when written/saved, including explicitly saved attachments; they are not encrypted by the site. Delete records on shared devices after use. The completed-form lock prevents editing in the UI but is not password protection. Do not enter personal details into third-party chat. AI enhancement may modify fine texture; review identity photos instead of assuming an AI result is acceptable.

## Testing
See `AUDIT_AND_QA.md` for exactly what was tested, the source discrepancy, known limitations, the feature inventory, and outstanding end-to-end checks.

Native tests (developer workstation):
```bash
npm install --no-save @napi-rs/canvas pdf-lib jszip
node tests/engine-test.cjs
node tests/cnic-test.cjs
node tests/model-test.cjs
python tests/source-check.py
```

Browser acceptance test (requires Chromium):
```bash
pip install playwright pillow
python -m playwright install chromium
python -m http.server 8765
# In a second terminal:
python tests/browser-smoke.py
```
For a published website, set `BASE_URL` to the HTTPS website URL. Set `RUN_NETWORK_AI=1` to include an internet-enabled Real-ESRGAN attempt. Test on actual Android, iOS and desktop browsers before production. The included browser smoke script is an acceptance test to run where Chromium is available; it was not executed successfully in the build environment.

## Source structure
`app.js` — retained and extended processing engines and shared navigation; `style.css` — original core styles; `studio.css` — distinct responsive Studio design; `studio-common.js` — themes, consent, contact and explicit assistant connection; individual HTML form engines — retained print layouts and data logic; `id-photo-model.js` — unchanged dedicated model payload; `nikah-menu.js` — preserved legacy helper with guard against replacing the marriage registration link. `vendor/` and `fonts/` contain locally packaged dependencies.
