@echo off
setlocal
set "PORT=%~1"
if "%PORT%"=="" set "PORT=8765"
echo.
echo   LSVGZ Performance - PWA Launcher
echo   --------------------------------
echo   Starte lokalen Server auf Port %PORT% ...
echo.
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0start-pwa.ps1" -Port %PORT%
if errorlevel 1 pause
endlocal
