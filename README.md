# LSVGZ Performance

Progressive Web App für Leistungsberechnung und Fluginformationen für Luftfahrzeuge.

## Selbstständige Nutzung — `index.html` per Doppelklick

Die `index.html` ist vollständig **eigenständig lauffähig**: alle Assets (React-Bundle, Manifest, App-Icon) sind inline. Datei einfach doppelklicken — es läuft im Browser ohne zusätzlichen Server.

> Hinweis: Beim Öffnen via `file://` wird der Service Worker automatisch übersprungen (Browser blockieren SWs außerhalb von HTTP(S)). Die App funktioniert trotzdem komplett offline, da alles im HTML enthalten ist. „Als App installieren" braucht HTTP(S) — siehe unten.

## Optionale HTTP(S)-Bereitstellung (installierbare PWA)

Wenn die App als installierbare PWA verhalten soll (Add to Home Screen, echter Offline-Cache über Service Worker, Standalone-Fenster), von einem Webserver ausliefern. `sw.js` sorgt für Offline-Caching.

### Lokal
```powershell
python -m http.server 8080
# oder
npx serve .
```
Dann `http://localhost:8080/` öffnen.

### GitHub Pages
1. Settings → Pages → Source: `main` / `/ (root)`
2. App erscheint unter `https://<user>.github.io/LSVGZ-Performance-Alex/`
3. `.nojekyll` verhindert die Jekyll-Verarbeitung

## Dateien

- `index.html` — Standalone-PWA (Manifest + Icon inline)
- `sw.js` — Service Worker (nur bei HTTP(S) aktiv)
- `LSVGZ-Aircraft-Alex.html` — Original-Quelle

## Version

v1.5 · 07-06-2026 · Designed by Alexander Ott
