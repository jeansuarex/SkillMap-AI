# Levanta todo SkillMap AI en UNA sola ventana (la llama iniciar.bat).
#   1. Base de datos: PostgreSQL y n8n en Docker si backend\.env usa PostgreSQL; si Docker no
#      arranca, el backend usa SQLite para que la app funcione igual.
#   2. Ollama (IA local, de respaldo de Groq): solo el servidor, sin abrir su ventana.
#   3. El backend (FastAPI, puerto 8000) y la página (Vite, puerto 5173), ocultos.
#   4. Abre el navegador; la página muestra «Cargando…» hasta que el backend responde.
# Lo que imprime cada servidor queda en logs\*.log. Una tecla en esta ventana apaga todo.

$ErrorActionPreference = 'Continue'
$raiz = Split-Path -Parent $PSScriptRoot
Set-Location $raiz
$logs = Join-Path $raiz 'logs'
New-Item -ItemType Directory -Force $logs | Out-Null
$archivoPids = Join-Path $logs 'pids.txt'

function Test-Url($url) {
    try { Invoke-WebRequest $url -UseBasicParsing -TimeoutSec 2 | Out-Null; return $true } catch { return $false }
}

function Stop-Arbol($id) {
    & taskkill.exe /PID $id /T /F *> $null
}

function Start-Oculto($nombre, $comando, $carpeta) {
    # cmd /c para poder mandar la salida a un log; la ventana no se ve.
    $log = Join-Path $logs "$nombre.log"
    $p = Start-Process cmd.exe -ArgumentList '/c', "$comando > `"$log`" 2>&1" `
        -WorkingDirectory $carpeta -WindowStyle Hidden -PassThru
    Add-Content $archivoPids $p.Id
    return $p
}

Write-Host ''
Write-Host '  =========================================='
Write-Host '    SkillMap AI - iniciando todo'
Write-Host '  =========================================='
Write-Host ''

# ---------- Restos de una vez anterior (si se cerró la ventana con la X) ----------
if (Test-Path $archivoPids) {
    Get-Content $archivoPids | Where-Object { $_ } | ForEach-Object { Stop-Arbol $_ }
    Remove-Item $archivoPids -Force
}

# ---------- Reiniciar la página y el backend si ya estaban prendidos ----------
# (de otra ventana, de un arranque a mano, etc.). Docker y Ollama no se tocan: tardan en volver.
$ocupados = Get-NetTCPConnection -LocalPort 5173, 8000 -State Listen -ErrorAction SilentlyContinue |
    Select-Object -ExpandProperty OwningProcess -Unique | Where-Object { $_ -gt 4 }
if ($ocupados) {
    Write-Host '  Reiniciando la página y el backend que ya estaban prendidos...'
    $ocupados | ForEach-Object { Stop-Arbol $_ }
    for ($s = 0; $s -lt 10; $s++) {
        if (-not (Get-NetTCPConnection -LocalPort 5173, 8000 -State Listen -ErrorAction SilentlyContinue)) { break }
        Start-Sleep 1
    }
}

# ---------- Requisitos ----------
foreach ($req in @(@('npm', 'Node.js/npm: https://nodejs.org'), @('uv', 'uv (Python): https://docs.astral.sh/uv/'))) {
    if (-not (Get-Command $req[0] -ErrorAction SilentlyContinue)) {
        Write-Host "  [ERROR] Falta $($req[1])" -ForegroundColor Red
        Read-Host '  Enter para salir' | Out-Null
        exit 1
    }
}
if (-not (Test-Path 'node_modules')) {
    Write-Host '  Instalando dependencias de la página (primera vez)...'
    & npm install
}

# ---------- 1. Base de datos ----------
$usaPg = (Test-Path 'backend\.env') -and (Select-String -Path 'backend\.env' -Pattern '^DATABASE_URL=postgresql' -Quiet)
$conN8n = $false
if (-not $usaPg) {
    Write-Host '  [1/4] Base de datos: SQLite (no hace falta Docker).'
} else {
    Write-Host '  [1/4] Base de datos: PostgreSQL en Docker...'
    & docker info *> $null
    $dockerOk = ($LASTEXITCODE -eq 0)
    $dockerExe = "$env:ProgramFiles\Docker\Docker\Docker Desktop.exe"
    if (-not $dockerOk -and (Test-Path $dockerExe)) {
        # Que Docker Desktop arranque sin abrir su panel.
        $ajustes = "$env:APPDATA\Docker\settings-store.json"
        if (Test-Path $ajustes) {
            try {
                $json = Get-Content $ajustes -Raw | ConvertFrom-Json
                if (-not $json.OpenUIOnStartupDisabled) {
                    $json | Add-Member -NotePropertyName OpenUIOnStartupDisabled -NotePropertyValue $true -Force
                    $json | ConvertTo-Json -Depth 20 | Set-Content $ajustes -Encoding ascii
                }
            } catch { }
        }
        Write-Host '        Abriendo Docker (puede tardar 1 minuto)...'
        Start-Process $dockerExe -WindowStyle Minimized
        for ($s = 0; $s -lt 150; $s += 3) {
            Start-Sleep 3
            & docker info *> $null
            if ($LASTEXITCODE -eq 0) { $dockerOk = $true; break }
        }
    }
    if ($dockerOk) {
        & docker compose up -d --wait *> (Join-Path $logs 'docker.log')
        if ($LASTEXITCODE -eq 0) { $conN8n = $true; Write-Host '        PostgreSQL y n8n listos.' }
        else { $dockerOk = $false }
    }
    if (-not $dockerOk) {
        Write-Host '        [AVISO] Docker no arrancó: esta vez se usa SQLite (sin n8n).' -ForegroundColor Yellow
        $env:DATABASE_URL = 'sqlite:///./skillmap.db'
    }
}

# ---------- 2. Ollama ----------
$ollamaNuestro = $null
if (Test-Url 'http://127.0.0.1:11434/api/tags') {
    Write-Host '  [2/4] IA local: Ollama ya estaba corriendo.'
} else {
    $ollama = "$env:LOCALAPPDATA\Programs\Ollama\ollama.exe"
    if (-not (Test-Path $ollama)) { $ollama = (Get-Command ollama -ErrorAction SilentlyContinue).Source }
    if ($ollama) {
        # Solo el servidor (ollama serve): la app de escritorio abre una ventana que aquí no hace falta.
        $ollamaNuestro = Start-Oculto 'ollama' "`"$ollama`" serve" $raiz
        Write-Host '  [2/4] IA local: Ollama iniciado.'
    } else {
        Write-Host '  [2/4] IA local: Ollama no está instalado; se usa solo Groq.' -ForegroundColor Yellow
    }
}

# ---------- 3. Backend y página ----------
Write-Host '  [3/4] Backend y página...'
Push-Location backend
& uv run python -m alembic upgrade head *> (Join-Path $logs 'migraciones.log')
if ($LASTEXITCODE -ne 0) { Write-Host '        [AVISO] Las migraciones fallaron (ver logs\migraciones.log).' -ForegroundColor Yellow }
Pop-Location
Start-Oculto 'backend' 'uv run python -m uvicorn app.main:app --reload' (Join-Path $raiz 'backend') | Out-Null
Start-Oculto 'pagina' 'npm run dev -- --strictPort' $raiz | Out-Null

for ($s = 0; $s -lt 60 -and -not (Test-Url 'http://localhost:5173'); $s++) { Start-Sleep 1 }
Start-Process 'http://localhost:5173'

# n8n en otra pestaña, abierta directo en el flujo de ofertas (si no lo encuentra, en la lista de flujos).
if ($conN8n) {
    for ($s = 0; $s -lt 30 -and -not (Test-Url 'http://localhost:5678/healthz'); $s++) { Start-Sleep 1 }
    $urlN8n = 'http://localhost:5678'
    $flujo = & docker compose exec -T n8n n8n list:workflow 2>$null |
        Where-Object { $_ -match '^(\w+)\|SkillMap' } | Select-Object -First 1
    if ($flujo -match '^(\w+)\|') { $urlN8n = "http://localhost:5678/workflow/$($Matches[1])" }
    Start-Process $urlN8n
}

# ---------- 4. Esperar al backend ----------
Write-Host '  [4/4] Esperando al backend...'
$listo = $false
for ($s = 0; $s -lt 120; $s += 2) {
    if (Test-Url 'http://127.0.0.1:8000/api/salud') { $listo = $true; break }
    Start-Sleep 2
}

Write-Host ''
if ($listo) {
    Write-Host '  =========================================='
    Write-Host '    LISTO. SkillMap AI está corriendo:' -ForegroundColor Green
    Write-Host '      Página:   http://localhost:5173'
    Write-Host '      Backend:  http://localhost:8000/docs'
    if ($conN8n) { Write-Host '      n8n:      http://localhost:5678' }
    Write-Host '  =========================================='
} else {
    Write-Host '  [AVISO] El backend no responde. Mira logs\backend.log' -ForegroundColor Yellow
}

Write-Host ''
Write-Host '  Deja esta ventana abierta (puedes minimizarla).'
Write-Host '  Presiona una tecla aquí para APAGAR todo (Docker queda abierto).'
[void][System.Console]::ReadKey($true)

if (Test-Path $archivoPids) {
    Get-Content $archivoPids | Where-Object { $_ } | ForEach-Object { Stop-Arbol $_ }
    Remove-Item $archivoPids -Force
}
Write-Host '  Apagado.'
Start-Sleep 1
