@echo off
chcp 65001 >nul
cd /d "%~dp0backend"
echo.
echo ==========================================
echo  SGCF - Preparacion del backend
echo ==========================================
echo.
call npm install
if errorlevel 1 goto error
node src\utils\seedAuthData.js
if errorlevel 1 goto error
echo.
echo ==========================================
echo Preparacion finalizada correctamente.
echo ==========================================
echo Usuario administrador: alejandro.acosta@sgcf.local
echo Clave beta: revisa SGCF_DEMO_PASSWORD en backend\.env
pause
exit /b 0
:error
echo.
echo Ocurrio un error durante la preparacion.
echo Si indica que faltan tablas, ejecuta primero:
echo database\scripts\01_schema.sql en MySQL Workbench.
pause
exit /b 1
