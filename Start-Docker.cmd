@echo off
setlocal
cd /d "%~dp0"
title UniConnect MVP - Docker demo

echo Starting UniConnect with Docker...
where docker.exe >nul 2>&1 || (
    echo Docker Desktop is not installed or Docker is missing from PATH.
    goto failed
)
if not exist "docker-compose.yml" (
    echo Extract the project completely and keep this file beside docker-compose.yml.
    goto failed
)
docker.exe compose version >nul 2>&1 || (
    echo Docker Compose is unavailable. Check Docker Desktop installation.
    goto failed
)

docker.exe info >nul 2>&1
if not errorlevel 1 goto run

echo Waiting for Docker Engine...
if exist "%ProgramFiles%\Docker\Docker\Docker Desktop.exe" (
    start "" "%ProgramFiles%\Docker\Docker\Docker Desktop.exe"
) else (
    echo Open Docker Desktop now and wait until the engine is running.
)
set /a attempts=0
:wait
timeout /t 3 /nobreak >nul
docker.exe info >nul 2>&1
if not errorlevel 1 goto run
set /a attempts+=1
if %attempts% LSS 40 goto wait
echo Docker Engine is not ready. Open Docker Desktop, check its status, and retry.
goto failed

:run
echo.
echo Building and starting the demo. The first build may take a few minutes.
docker.exe compose up --build -d --wait --wait-timeout 120 demo
if errorlevel 1 (
    echo Could not start the demo. Check the Docker error above.
    echo If port 8080 is busy, stop the old Start.cmd or another server first.
    goto failed
)
docker.exe compose ps demo
echo.
echo Copy the most recent temporary demo password shown below.
docker.exe compose logs --tail 40 demo
echo.
echo UniConnect is ready at http://127.0.0.1:8080
echo The container keeps running after this window closes.
echo To stop it later, run: docker compose down
start "" "http://127.0.0.1:8080"
pause
exit /b 0

:failed
echo.
echo UniConnect Docker startup did not complete.
pause
exit /b 1
