# LSVGZ Performance

Progressive Web App für Leistungsberechnung und Fluginformationen für Luftfahrzeuge.

## Als installierbare PWA auf Android & iPhone

Damit PWA-Installation und Service Worker auf dem Smartphone funktionieren, muss die App per **HTTPS** ausgeliefert werden. Der lokale Server (`start.bat`) reicht dafür **nicht** — er läuft nur auf `localhost`, nicht öffentlich mit HTTPS.

### Hosting-Optionen (alle unterstützen private Quelle → öffentliche/geschützte HTTPS-URL)

| Anbieter | Kosten | Setup |
|---|---|---|
| **GitHub Pages** | kostenlos, aber **nur bei public Repo** oder mit GitHub Pro/Team | Repo public schalten → Settings → Pages → Source `main`/`/ (root)` |
| **Cloudflare Pages** | kostenlos, unterstützt private GitHub-Repos | `pages.cloudflare.com` → Connect to Git → `LSVGZ-Performance-Alex` |
| **Netlify** | kostenlos, unterstützt private GitHub-Repos | `app.netlify.com` → Add new site → Import from Git |
| **Vercel** | kostenlos, unterstützt private GitHub-Repos | `vercel.com/new` → Import Git Repository |

Alle drei liefern ohne Buildschritt (`Framework: Other`, kein Build-Command, Publish-Verzeichnis: `/`).

> Hinweis: Beim aktuellen Repo-/Plan-Status ist GitHub Pages von der API abgelehnt worden („Your current plan does not support GitHub Pages for this repository"). Cloudflare Pages ist der bequemste Ersatz.

### Installation auf Android (Chrome / Edge / Samsung Internet)
1. HTTPS-URL im Browser öffnen
2. Adressleisten-Menü ⋮ → **„App installieren"** / „Zum Startbildschirm hinzufügen"
3. App startet im eigenen Fenster (kein Browser-Chrome), Icon liegt im App-Drawer

### Installation auf iPhone / iPad (Safari)
1. HTTPS-URL in **Safari** öffnen (Chrome auf iOS unterstützt PWA-Installation nicht)
2. Teilen-Icon (Rechteck mit Pfeil nach oben) → **„Zum Home-Bildschirm"**
3. Name bestätigen → App startet standalone im eigenen Fenster

## Lokal ausprobieren

### Windows: `start.bat`
Doppelklick auf **`start.bat`** — lokaler PowerShell-Server läuft auf `http://localhost:8765/`, Browser öffnet automatisch. Service Worker registriert sich (localhost gilt bei Chrome als „secure context"), sodass „App installieren" bereits auf dem PC funktioniert.

Anderer Port: `start.bat 9000`

### `index.html` per Doppelklick (Fallback)
Läuft aus dem Dateisystem, aber ohne PWA-Installation (Browser blockieren Service Worker unter `file://`). Alle Ressourcen liegen im selben Ordner und werden vom Browser dennoch geladen.

## Dateien

| Datei | Zweck |
|---|---|
| `index.html` | React-App (inline gebündelt) |
| `manifest.webmanifest` | PWA-Manifest — Name, Farben, PNG-Icons |
| `sw.js` | Service Worker — cached alle Assets für Offline-Nutzung |
| `pwa-icon.svg` | Browser-Favicon (SVG, HiDPI-freundlich) |
| `favicon-32.png` | PNG-Fallback-Favicon |
| `apple-touch-icon.png` | iOS Home-Screen-Icon (180×180 PNG) |
| `icons/icon-192.png` | Android Launcher-Icon (192×192) |
| `icons/icon-512.png` | Android Launcher-Icon (512×512) |
| `icons/icon-*-maskable.png` | Android Maskable-Icons (Safe Zone berücksichtigt) |
| `start.bat` / `start-pwa.ps1` | Windows-Launcher inkl. lokalem HTTP-Server |
| `.nojekyll` | verhindert Jekyll-Verarbeitung auf GitHub Pages |

## Version

v1.5 · 07-06-2026 · Designed by Alexander Ott
