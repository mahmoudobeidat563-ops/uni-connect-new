@echo off
cd /d "%~dp0"
title UniConnect MVP - demo
where node >nul 2>&1 || (echo Install Node.js 26.15.1, reopen this folder and try again. & pause & exit /b 1)
node -e "require('node:sqlite')" >nul 2>&1 || (echo This project requires a Node.js version with built-in SQLite. & pause & exit /b 1)
set APP_MODE=demo
set PORT=8080
set HOST=127.0.0.1
echo.
echo UC demo: open http://127.0.0.1:8080 in your browser after the server starts.
echo Keep this window open and copy the temporary demo password printed below.
echo Demo uses fictional accounts only. No university system connection.
echo.
node --env-file-if-exists=.env server/main.js
if errorlevel 1 echo Startup failed. If the port is occupied, close the old server or follow START-HERE-AR.md.
pause
