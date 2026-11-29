@echo off
chcp 65001 >nul
setlocal
cd /d "%~dp0"
where node >nul 2>nul || (echo Node.js غير مثبت. ثبته من nodejs.org ثم اعد المحاولة. & pause & exit /b 1)
if not exist "api\.env" copy "api\.env.example" "api\.env" >nul
findstr /C:"CHANGE_ME" "api\.env" >nul && (echo عدل الملف api\.env ووضع كلمة مرور postgres مكان CHANGE_ME. & pause & exit /b 1)
echo تشغيل الخدمة والواجهة ...
start "Printer API" "%~dp0api\start-api.cmd"
start "Printer Web" "%~dp0web\start-web.cmd"
echo.
echo انتظر بضع ثوان ثم افتح المتصفح على:  http://localhost:3000
timeout /t 6 >nul
start "" http://localhost:3000
