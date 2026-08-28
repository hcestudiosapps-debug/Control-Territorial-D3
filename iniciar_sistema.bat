@echo off
title Sistema de Control Territorial D3 Campeche
color 0B

echo ================================================================
echo       SISTEMA DE CONTROL TERRITORIAL & GESTION GEORREFERENCIADA
echo                         DISTRITO 03 CAMPECHE
echo ================================================================
echo.
echo Iniciando servidor local...
echo.

:: Verificar si Python esta instalado
where python >nul 2>nul
if %ERRORLEVEL% equ 0 (
    echo [OK] Python detectado en el sistema.
    start "" http://localhost:8080
    python server.py
    goto end
)

:: Si no hay Python, probar con Node/Npx
where npx >nul 2>nul
if %ERRORLEVEL% equ 0 (
    echo [OK] Node.js detectado. Iniciando servidor web...
    start "" http://localhost:8080
    npx -y serve -p 8080 .
    goto end
)

:: Si no hay servidor local instalado, abrir index.html directamente en el navegador
echo [AVISO] No se detecto Python ni Node.js. Abriendo directamente en tu navegador...
start "" index.html

:end
pause
