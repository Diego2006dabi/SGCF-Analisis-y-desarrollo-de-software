@echo off
setlocal
cd /d "%~dp0\backend"

echo ============================================
echo   SGCF - SERVIDOR LOCAL
echo ============================================
echo URL: http://localhost:3000
echo Cierra esta ventana para detener el servidor.
echo.

call npm run dev
pause
