param(
    [int]$Port = 8765,
    [switch]$NoOpen
)

$ErrorActionPreference = 'Stop'
$root = $PSScriptRoot
if (-not $root) { $root = Split-Path -Parent $MyInvocation.MyCommand.Path }

$prefix = "http://localhost:$Port/"
$listener = [System.Net.HttpListener]::new()
$listener.Prefixes.Add($prefix)

try {
    $listener.Start()
} catch {
    Write-Host ""
    Write-Host "Konnte Port $Port nicht oeffnen: $($_.Exception.Message)" -ForegroundColor Red
    Write-Host "Ist der Port belegt? Anderen Port waehlen: start.bat 9000" -ForegroundColor Yellow
    Read-Host "Enter druecken zum Beenden"
    exit 1
}

Write-Host ""
Write-Host "  LSVGZ Performance - lokaler PWA-Server" -ForegroundColor Cyan
Write-Host "  ---------------------------------------" -ForegroundColor Cyan
Write-Host "  URL:  $prefix" -ForegroundColor Green
Write-Host "  Root: $root" -ForegroundColor DarkGray
Write-Host "  Zum Beenden: Ctrl+C oder Fenster schliessen" -ForegroundColor DarkGray
Write-Host ""

if (-not $NoOpen) {
    Start-Process $prefix | Out-Null
}

$mime = @{
    '.html' = 'text/html; charset=utf-8'
    '.htm'  = 'text/html; charset=utf-8'
    '.js'   = 'application/javascript; charset=utf-8'
    '.mjs'  = 'application/javascript; charset=utf-8'
    '.css'  = 'text/css; charset=utf-8'
    '.svg'  = 'image/svg+xml'
    '.png'  = 'image/png'
    '.jpg'  = 'image/jpeg'
    '.jpeg' = 'image/jpeg'
    '.gif'  = 'image/gif'
    '.webp' = 'image/webp'
    '.ico'  = 'image/x-icon'
    '.json' = 'application/json; charset=utf-8'
    '.webmanifest' = 'application/manifest+json; charset=utf-8'
    '.txt'  = 'text/plain; charset=utf-8'
    '.woff' = 'font/woff'
    '.woff2'= 'font/woff2'
    '.gz'   = 'application/octet-stream'
    '.bin'  = 'application/octet-stream'
    '.pbf'  = 'application/x-protobuf'
    '.glb'  = 'model/gltf-binary'
}

$rootFull = [System.IO.Path]::GetFullPath($root)

while ($listener.IsListening) {
    try {
        $ctx = $listener.GetContext()
    } catch {
        break
    }
    $req = $ctx.Request
    $res = $ctx.Response
    try {
        $rawPath = [Uri]::UnescapeDataString($req.Url.LocalPath).TrimStart('/')
        if ([string]::IsNullOrEmpty($rawPath) -or $rawPath.EndsWith('/')) {
            $rawPath = $rawPath + 'index.html'
        }
        $file = Join-Path $root $rawPath
        $full = [System.IO.Path]::GetFullPath($file)

        if (-not $full.StartsWith($rootFull, [StringComparison]::OrdinalIgnoreCase)) {
            $res.StatusCode = 403
            $body = [Text.Encoding]::UTF8.GetBytes('403 Forbidden')
            $res.OutputStream.Write($body, 0, $body.Length)
        } elseif (Test-Path -LiteralPath $full -PathType Leaf) {
            $ext  = [System.IO.Path]::GetExtension($full).ToLower()
            $type = if ($mime.ContainsKey($ext)) { $mime[$ext] } else { 'application/octet-stream' }
            $res.ContentType = $type
            # Service Worker file must not be cached aggressively by the browser
            if ($rawPath -ieq 'sw.js') {
                $res.Headers.Add('Cache-Control', 'no-cache, no-store, must-revalidate')
                $res.Headers.Add('Service-Worker-Allowed', '/')
            } else {
                $res.Headers.Add('Cache-Control', 'no-cache')
            }
            if ($ext -eq '.gz') {
                $res.Headers.Add('Content-Encoding', 'gzip')
            }
            $bytes = [System.IO.File]::ReadAllBytes($full)
            $res.ContentLength64 = $bytes.LongLength
            if ($req.HttpMethod -ne 'HEAD') {
                $res.OutputStream.Write($bytes, 0, $bytes.Length)
            }
            Write-Host ("  {0}  {1}" -f $req.HttpMethod, $rawPath) -ForegroundColor DarkGray
        } else {
            $res.StatusCode = 404
            $body = [Text.Encoding]::UTF8.GetBytes("404 Not Found: $rawPath")
            if ($req.HttpMethod -ne 'HEAD') {
                $res.OutputStream.Write($body, 0, $body.Length)
            }
            Write-Host ("  404 {0}" -f $rawPath) -ForegroundColor DarkYellow
        }
    } catch {
        try { $res.StatusCode = 500 } catch {}
        Write-Host ("  500 {0}" -f $_.Exception.Message) -ForegroundColor Red
    } finally {
        try { $res.Close() } catch {}
    }
}
