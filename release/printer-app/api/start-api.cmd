@echo off
chcp 65001 >nul
cd /d "%~dp0"
title Printer API
echo === خدمة البرنامج (API) — لا تغلق هذه النافذة ===
node --env-file=.env dist\main.js
echo.
echo توقفت الخدمة.
pause
