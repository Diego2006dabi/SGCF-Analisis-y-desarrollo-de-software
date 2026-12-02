@echo off
chcp 65001 >nul
cd /d "%~dp0backend"
echo.
echo ==========================================
echo  SGCF - Iniciando sistema
 echo ==========================================
echo.
call npm run dev
pause
