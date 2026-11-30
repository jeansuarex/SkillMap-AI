@echo off
title SkillMap AI
cd /d "%~dp0"

where npm >nul 2>nul
if errorlevel 1 (
    echo [ERROR] No se encontro Node.js/npm. Instalalo desde https://nodejs.org
    pause
    exit /b 1
)

if not exist "node_modules" (
    echo Instalando dependencias por primera vez...
    call npm install
    if errorlevel 1 (
        echo [ERROR] Fallo npm install.
        pause
        exit /b 1
    )
)

echo Iniciando SkillMap AI en http://localhost:5173 ...
start "" cmd /c "timeout /t 3 >nul & start http://localhost:5173"
call npm run dev

pause
