# LSVGZ Performance

Progressive Web App für Leistungsberechnung und Fluginformationen für Luftfahrzeuge.

## Inhalt

- `index.html` — Single-File-App (React inline gebündelt)
- `manifest.webmanifest` — PWA-Manifest
- `sw.js` — Service Worker (Offline-Cache)
- `pwa-icon.svg` — App-Icon
- `LSVGZ-Aircraft-Alex.html` — Original-Quelle

## Lokal starten

Ein einfacher Static-Server reicht (Service Worker benötigt HTTP, kein `file://`):

```powershell
# Beispiel 1: mit Python
python -m http.server 8080

# Beispiel 2: mit Node
npx serve .
```

Dann `http://localhost:8080/` im Browser öffnen und über das Browser-Menü "Zum Startbildschirm hinzufügen" / "Installieren" wählen.

## Deployment via GitHub Pages

1. Settings → Pages → Source: `main` / `/ (root)`
2. Nach dem Deploy ist die App unter `https://<user>.github.io/LSVGZ-Performance-Alex/` erreichbar.
3. Die `.nojekyll`-Datei verhindert die Jekyll-Verarbeitung.

## Version

v1.5 · 07-06-2026 · Designed by Alexander Ott
