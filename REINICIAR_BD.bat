@echo off
setlocal
cd /d "%~dp0\backend"

echo ATENCION: se eliminara y recreara la base local SGCF.
choice /C SN /M "Deseas continuar"
if errorlevel 2 exit /b 0

call npm run db:reset
pause
