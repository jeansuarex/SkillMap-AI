@echo off
chcp 65001 >nul
title SkillMap AI - Inicio
cd /d "%~dp0"

rem  Levanta todo SkillMap AI:
rem    1. La página (Vite, puerto 5173) y abre el navegador enseguida: mientras lo demás arranca,
rem       la página muestra «Cargando…» y cuando todo responde dice «¡Listo!».
rem    2. Docker Desktop + PostgreSQL y n8n (solo si backend\.env usa PostgreSQL).
rem       Si Docker no arranca, el backend usa SQLite para que la app funcione igual.
rem    3. Ollama (IA local, de respaldo de Groq).
rem    4. El backend (FastAPI, puerto 8000).
rem  Cada servidor corre en su propia ventana. Al final, una tecla aquí los apaga todos.

echo.
echo  ==========================================
echo    SkillMap AI - iniciando todo
echo  ==========================================
echo.

rem ---------- Requisitos ----------
where npm >nul 2>nul
if errorlevel 1 (
    echo [ERROR] No se encontró Node.js/npm. Instálalo desde https://nodejs.org
    pause
    exit /b 1
)
where uv >nul 2>nul
if errorlevel 1 (
    echo [ERROR] No se encontró uv ^(Python^). Instálalo: https://docs.astral.sh/uv/
    pause
    exit /b 1
)

if not exist "node_modules" (
    echo [1/5] Instalando dependencias de la página ^(primera vez^)...
    call npm install
    if errorlevel 1 (
        echo [ERROR] Falló npm install.
        pause
        exit /b 1
    )
)

rem ---------- 1. Página ----------
echo [1/5] Página: abriendo http://localhost:5173 ...
start "SkillMap - Pagina" /min cmd /k "npm run dev"
start "" cmd /c "timeout /t 3 >nul & start http://localhost:5173"

rem ---------- 2. Base de datos ----------
set "USA_PG="
if exist "backend\.env" (
    findstr /r /c:"^DATABASE_URL=postgresql" "backend\.env" >nul 2>nul && set "USA_PG=1"
)

if not defined USA_PG (
    echo [2/5] Base de datos: SQLite ^(backend\skillmap.db^), no hace falta Docker.
    goto :ollama
)

echo [2/5] Base de datos: PostgreSQL en Docker.
docker info >nul 2>nul
if not errorlevel 1 goto :docker_listo

if exist "%ProgramFiles%\Docker\Docker\Docker Desktop.exe" (
    echo       Abriendo Docker Desktop ^(puede tardar 1 minuto^)...
    start "" "%ProgramFiles%\Docker\Docker\Docker Desktop.exe"
) else (
    echo       [AVISO] No encontré Docker Desktop.
    goto :sin_docker
)

set /a ESPERA=0
:esperar_docker
timeout /t 3 /nobreak >nul
docker info >nul 2>nul
if not errorlevel 1 goto :docker_listo
set /a ESPERA+=3
if %ESPERA% geq 150 goto :sin_docker
echo       ...esperando a Docker ^(%ESPERA% s^)
goto :esperar_docker

:sin_docker
echo       [AVISO] Docker no arrancó: esta vez el backend usará SQLite ^(sin n8n^).
set "DATABASE_URL=sqlite:///./skillmap.db"
goto :ollama

:docker_listo
echo       Docker listo. Levantando PostgreSQL y n8n...
docker compose up -d --wait
if errorlevel 1 (
    echo       [AVISO] PostgreSQL no quedó listo: esta vez el backend usará SQLite.
    set "DATABASE_URL=sqlite:///./skillmap.db"
)

rem ---------- 3. Ollama ----------
:ollama
echo [3/5] IA local: Ollama...
curl -s -o nul --max-time 2 http://127.0.0.1:11434/api/tags
if not errorlevel 1 (
    echo       Ollama ya estaba corriendo.
    goto :backend
)
if exist "%LOCALAPPDATA%\Programs\Ollama\ollama app.exe" (
    start "" "%LOCALAPPDATA%\Programs\Ollama\ollama app.exe"
    echo       Ollama iniciado.
) else (
    where ollama >nul 2>nul && (start "SkillMap - Ollama" /min ollama serve & echo       Ollama iniciado.) || echo       [AVISO] Ollama no está instalado: la IA usará solo Groq ^(o el modo sin IA^).
)

rem ---------- 4. Backend ----------
:backend
echo [4/5] Backend: preparando la base de datos...
pushd backend
uv run python -m alembic upgrade head >nul 2>nul
if errorlevel 1 echo       [AVISO] No se pudieron aplicar las migraciones; el backend lo intentará igual.
popd
echo       Arrancando el backend en http://localhost:8000 ...
start "SkillMap - Backend" /min cmd /k "cd /d backend && uv run python -m uvicorn app.main:app --reload"

rem ---------- 5. Esperar a que todo responda ----------
echo [5/5] Esperando a que el backend responda...
set /a ESPERA=0
:esperar_backend
timeout /t 2 /nobreak >nul
curl -s -o nul --max-time 2 -f http://127.0.0.1:8000/api/salud
if not errorlevel 1 goto :listo
set /a ESPERA+=2
if %ESPERA% geq 120 (
    echo       [AVISO] El backend no responde. Abre la ventana «SkillMap - Backend» para ver el error.
    goto :fin
)
goto :esperar_backend

:listo
echo.
echo  ==========================================
echo    LISTO. SkillMap AI está corriendo:
echo      Página:   http://localhost:5173
echo      Backend:  http://localhost:8000/docs
if defined USA_PG if not defined DATABASE_URL echo      n8n:      http://localhost:5678
echo  ==========================================

:fin
echo.
echo  Deja esta ventana abierta mientras usas la app.
echo  Presiona una tecla para APAGAR la página y el backend
echo  ^(Docker y Ollama siguen abiertos^).
pause >nul
taskkill /fi "WINDOWTITLE eq SkillMap - Backend*" /t /f >nul 2>nul
taskkill /fi "WINDOWTITLE eq SkillMap - Pagina*" /t /f >nul 2>nul
taskkill /fi "WINDOWTITLE eq SkillMap - Ollama*" /t /f >nul 2>nul
echo  Apagado.
timeout /t 2 >nul
