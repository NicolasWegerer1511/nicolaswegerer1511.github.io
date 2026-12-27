# NW Visuals — Signature Edition

Design standard: editorial type, restrained colors, purposeful imagery, no AI-generated product screenshots or lifestyle illustrations presented as real; use verified authentic captures with date/build/device and clearly label archived layout previews. No private chat contents, addresses, tokens or test invitations. Preserve photo credits and rights. Avoid generic gradients, excessive cards, decorative badges and marketing filler. Use local assets, preserve German and English, native accessibility and responsive layouts.

## Maintenance
The app catalogue is the source for build, status, current news and screenshot gallery. When changing it, also update the static HTML fallbacks and verified app-specific privacy disclosures. Distinguish source, tested build, TestFlight, review and release. A new source package is not a public release. Review privacy changes against source and actual server configuration; do not infer backup retention or deletion intervals. The website update never changes server configuration or deletes backups. Keep existing legal and product URLs and image attribution. Social images live in social/ and use verified captures. Refresh them when a new appropriate original is supplied. Git history retains versioned website revisions; the separate server/NAS backup is not verified by this repository.

Validation: python3 scripts/check_signature.py; node --check signature-v6.js. The read-only CI runs on changes and daily. Do not publish a candidate that fails validation. Check public deployment after pushing.
