@echo off
rem The same fight with the detective from Nebelakten instead of the knight.
cd /d "%~dp0"
where node >nul 2>nul || (echo Node.js is needed: https://nodejs.org & pause & exit /b 1)
node launch.mjs "?hero=ermittler" || pause
