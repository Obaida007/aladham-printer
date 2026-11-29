@echo off
chcp 65001 >nul
cd /d "%~dp0"
title Printer Web
if "%API_URL%"=="" set "API_URL=http://localhost:3001"
echo === واجهة البرنامج — لا تغلق هذه النافذة ===
node node_modules\next\dist\bin\next start -p 3000
echo.
echo توقفت الواجهة.
pause
