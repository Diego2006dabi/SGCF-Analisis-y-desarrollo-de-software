@echo off
setlocal
cd /d "%~dp0"

echo ============================================
echo   SGCF - PREPARACION LOCAL
echo ============================================

if not exist "backend\.env" (
  copy "backend\.env.example" "backend\.env" >nul
  echo.
  echo Se creo backend\.env desde el ejemplo.
  echo Abre el archivo y configura DB_PASSWORD si tu MySQL usa contrasena.
  echo Luego ejecuta nuevamente este archivo.
  echo.
  pause
  exit /b 0
)

cd backend
echo Instalando dependencias...
call npm install
if errorlevel 1 goto error

echo.
echo Preparando base de datos MySQL local...
call npm run db:init
if errorlevel 1 goto error

echo.
echo ============================================
echo SGCF PREPARADO CORRECTAMENTE
echo Ejecuta INICIAR_SGCF.bat
echo ============================================
pause
exit /b 0

:error
echo.
echo Ocurrio un error. Revisa MySQL y backend\.env.
pause
exit /b 1
