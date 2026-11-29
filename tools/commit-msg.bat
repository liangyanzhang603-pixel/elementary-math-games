@echo off
chcp 65001 >nul
title Commit message helper
cd /d "%~dp0.."
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0commit-msg.ps1" %*
echo.
echo ============================================================
echo  Paste the Summary into GitHub Desktop's summary box,
echo  and the Description into the box below it.
echo ============================================================
pause
