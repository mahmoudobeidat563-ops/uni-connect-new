@echo off
cd /d "%~dp0"
title UniConnect MVP - checks
where node >nul 2>&1 || (echo Node.js is required. & pause & exit /b 1)
echo Building...
call npm.cmd run build
if errorlevel 1 goto fail
echo Testing...
call npm.cmd test
if errorlevel 1 goto fail
echo Checking source...
call npm.cmd run scan
if errorlevel 1 goto fail
echo.
echo BUILD, TEST, AND LOCAL SOURCE CHECKS PASSED.
echo Docker runtime and GitHub Actions should be verified separately.
pause
exit /b 0
:fail
echo A check failed. Review the output above.
pause
exit /b 1
