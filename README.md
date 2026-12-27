# NW Visuals Website

Produktionswebsite von NW Visuals unter www.nwvisuals.de.

## Struktur
- `/` Unternehmenswebsite
- `/projects/visuals-studio/` vollständige Produktseite für NW Visuals Studio

Die Produktseite wurde aus dem bisherigen Live-Stand erhalten und als eigenes kommendes Projekt in die Unternehmenswebsite integriert.

## Website-Statistik

Die öffentliche Website lädt die Einwilligung über `signature-v6.js`. Die deutsche Datenschutzerklärung lädt `nw-analytics.js` direkt. Bei einem Relaunch diese Einbindung und beide Datenschutzhinweise beibehalten. Die Statistik beginnt erst nach aktiver Einwilligung. Produktlinks auf https://apps.apple.com werden automatisch erkannt. Account- und Aboverwaltung zählen nicht. Keinen weiteren Umami-Tracker einbauen.

Neue Seiten benötigen die Freigabe im Tracker und in der serverseitigen Pfadliste. Bei Änderungen `python3 scripts/check_signature.py` und `node --check nw-analytics.js` ausführen. Die vorhandene GitHub-Prüfung meldet fehlende Integrationen bei Push, Pull Request und täglich.
