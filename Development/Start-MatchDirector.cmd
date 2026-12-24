@echo off
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0Start-DevEditor.ps1" -Network %*
if errorlevel 1 pause
