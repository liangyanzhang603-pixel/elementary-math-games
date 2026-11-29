@echo off
chcp 65001 >nul
title Setup command-line push (one time)
cd /d "%~dp0.."
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0setup-push.ps1" %*
echo.
pause
