@echo off
rem The fight in the Schwellenring from Nebelakten, with the Ermittler as hero.
cd /d "%~dp0"
where node >nul 2>nul || (echo Node.js is needed: https://nodejs.org & pause & exit /b 1)
node launch.mjs "?hero=ermittler&arena=schwellenring" || pause
