# NW Visuals — Signature Edition

Design standard: editorial type, restrained colors, purposeful imagery, no AI-generated product screenshots or lifestyle illustrations presented as real; use verified authentic captures with date/build/device and clearly label archived layout previews. No private chat contents, addresses, tokens or test invitations. Preserve photo credits and rights. Avoid generic gradients, excessive cards, decorative badges and marketing filler. Use local assets, preserve German and English, native accessibility and responsive layouts.

## Maintenance
The app catalogue is the source for build, status, current news and screenshot gallery. When changing it, also update the static HTML fallbacks and verified app-specific privacy disclosures. Distinguish source, tested build, TestFlight, review and release. A new source package is not a public release. Review privacy changes against source and actual server configuration; do not infer backup retention or deletion intervals. The website update never changes server configuration or deletes backups. Keep existing legal and product URLs and image attribution. Social images live in social/ and use verified captures. Refresh them when a new appropriate original is supplied. Git history retains versioned website revisions; the separate server/NAS backup is not verified by this repository.

Validation: python3 scripts/check_signature.py; node --check signature-v6.js. The read-only CI runs on changes and daily. Do not publish a candidate that fails validation. Check public deployment after pushing.



## 6.1 Signature — live design
Preserve signature-v61.css and signature-v61.js alongside the base assets. The two home pages include the selectable product showcase and a Duo presentation mode using authentic original captures; the frame is illustrative unless a verified Duo capture is available. Preserve the editorial photo section and photo credits: local images/editorial assets are authentic Wikimedia Commons photographs, not app captures; retain author, source, license and crop/scale disclosures. Check node --check signature-v61.js in addition to the base script. Keep the 6.1 edition in the catalogue and validation.

## 7.0 Experience Edition
Preserve the 6.1 foundations, editorial photography and product switching. Maintain experience-v7.css/js, accessible keyboard-operable gallery with original and preview labels, product navigation, related app links and per-app world colors. Keep dynamic catalogue as the source for gallery data, and maintain verified device metadata, captions, and static fallbacks. Update structured data when app descriptions change; never imply an unconfirmed public release. Preserve all legal text unless source evidence warrants updates. Do not invent video or device captures. Validate the new JS with node --check experience-v7.js.

## 7.1 Intelligence Edition
Preserve Experience 7.0 design and public app URLs. The scheduled public health workflow checks pages, catalogue, screenshots and assets; status pages show browser reachability, not internal server uptime. Keep analytics disabled until the separate authenticated monitor, collector, opt-in and actual privacy notice are verified. No personal data collection, internal backup details, metrics, or credentials in this public repository. Do not equate aggregate pageviews with unique visitors. On changes run all JS syntax checks and the public health check after publication.
