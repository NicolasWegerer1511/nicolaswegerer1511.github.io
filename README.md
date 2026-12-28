# NW Visuals Website

Produktionswebsite von NW Visuals unter www.nwvisuals.de.

## Struktur
- `/` Unternehmenswebsite
- `/projects/visuals-studio/` vollständige Produktseite für NW Visuals Studio

Die Produktseite wurde aus dem bisherigen Live-Stand erhalten und als eigenes kommendes Projekt in die Unternehmenswebsite integriert.

## Website-Statistik

Die öffentliche Website lädt die Einwilligung über `signature-v6.js`. Die deutsche Datenschutzerklärung lädt `nw-analytics.js` direkt. Bei einem Relaunch diese Einbindung und beide Datenschutzhinweise beibehalten. Die Statistik beginnt erst nach aktiver Einwilligung. Produktlinks auf https://apps.apple.com werden automatisch erkannt. Account- und Aboverwaltung zählen nicht. Keinen weiteren Umami-Tracker einbauen.

Neue Seiten benötigen die Freigabe im Tracker und in der serverseitigen Pfadliste. Bei Änderungen `python3 scripts/check_signature.py` und `node --check nw-analytics.js` ausführen. Die vorhandene GitHub-Prüfung meldet fehlende Integrationen bei Push, Pull Request und täglich.

## 7.2 Studio Connect

The public catalogue is the source for documented app builds and image captions. Keep static German/English fallbacks in sync; source build, device testing, TestFlight and public availability are distinct. Original capture provenance is required; a preview is not a screenshot. Use a demo profile or mask private names, addresses, messages and account identifiers before adding approved images. Verify on Mac/Xcode or actual devices; the public repo does not have private Xcode source or simulator access.

Before any release: run `python3 scripts/check_signature.py`, `python3 scripts/check_studio.py`, and the JavaScript syntax checks in the website check workflow. The new validation checks image header, label and device, canonical/alternate links and bilingual catalogue fallbacks. The public health workflow checks the deployed website hourly.

For a reviewed automated catalogue-only commit, opt in to guarded rollback by including `[studio-sync]` in the commit subject. A failed push-triggered website validation can trigger a revert only if that exact single-parent commit is still main HEAD. No force pushes, rollback on network outages, or rollback of unmarked commits. Requires repository Actions write permission; GitHub token-generated pushes may require separate Pages deployment verification. If the workflow is blocked, review and revert manually. Do not mark unrelated changes or workflow changes as automated catalogue commits.
