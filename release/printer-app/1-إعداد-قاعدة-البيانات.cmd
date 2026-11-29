@echo off
chcp 65001 >nul
setlocal
cd /d "%~dp0"
echo ====================================================
echo   انشاء قاعدة البيانات printer واستعادة البيانات
echo ====================================================
echo.
set /p PGUSER_IN=اسم مستخدم PostgreSQL [postgres]: 
if "%PGUSER_IN%"=="" set PGUSER_IN=postgres
set /p PGPASSWORD=كلمة مرور المستخدم %PGUSER_IN%: 
set "PSQL=psql"
rem نأخذ psql من أحدث إصدار PostgreSQL مثبّت على الجهاز
for /d %%d in ("C:\Program Files\PostgreSQL\*") do if exist "%%d\bin\psql.exe" set "PSQL=%%d\bin\psql.exe"
echo.
echo [1/2] انشاء قاعدة البيانات printer ...
"%PSQL%" -U %PGUSER_IN% -h localhost -d postgres -c "CREATE DATABASE printer" 2>nul
echo [2/2] استعادة الجداول والبيانات ...
"%PSQL%" -U %PGUSER_IN% -h localhost -d printer -v ON_ERROR_STOP=1 -f "database\printer-backup.sql"
if errorlevel 1 goto failed
echo.
echo تم. الان عدل الملف api\.env ووضع كلمة المرور مكان CHANGE_ME
echo ثم شغل الملف: 2-تشغيل-البرنامج.cmd
goto end
:failed
echo.
echo فشلت الاستعادة. راجع الرسالة اعلاه.
:end
echo.
pause
