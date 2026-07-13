# LSVGZ Performance

Progressive Web App für Leistungsberechnung und Fluginformationen für Luftfahrzeuge.

## Zwei Wege zum Starten

### 1. Als installierbare PWA — `start.bat` (empfohlen)

Doppelklick auf **`start.bat`**. Ein lokaler Server wird gestartet (Port 8765), der Browser öffnet automatisch `http://localhost:8765/`.

- Service Worker registriert sich → App wird komplett offline nutzbar
- Chrome/Edge zeigt „App installieren" (Symbol rechts in der Adressleiste bzw. Menü → „App installieren")
- Nach der Installation läuft die App im eigenen Fenster, offline, mit Icon im Startmenü

Anderer Port, falls 8765 belegt:
```
start.bat 9000
```

**Voraussetzungen:** Windows 10/11 mit PowerShell (Standard). Keine weitere Software erforderlich — der Server ist rein PowerShell/.NET.

### 2. Ohne Server — `index.html` per Doppelklick

Öffnet die App direkt aus dem Dateisystem. Kein Service Worker (Browser blockieren SWs für `file://`), aber die App ist trotzdem komplett funktionsfähig — Manifest und Icon sind inline. Nicht „installierbar" als PWA.

## Deployment auf GitHub Pages

Wenn du GitHub Pages aktivierst, ist die installierbare PWA global unter deiner Pages-URL verfügbar:

1. GitHub → Repo → Settings → Pages → Source: `main` / `/ (root)`
2. Nach Deploy: `https://<user>.github.io/LSVGZ-Performance-Alex/`
3. `.nojekyll` verhindert die Jekyll-Verarbeitung

## Dateien

| Datei | Zweck |
|---|---|
| `index.html` | Standalone-PWA — Manifest + Icon inline |
| `sw.js` | Service Worker (nur bei HTTP(S) aktiv) |
| `start.bat` | Ein-Klick-Launcher (Windows) |
| `start-pwa.ps1` | Lokaler HTTP-Server in PowerShell |
| `LSVGZ-Aircraft-Alex.html` | Original-Quelle |

## Version

v1.5 · 07-06-2026 · Designed by Alexander Ott
