@echo off
rem Instala el kit de la base de conocimiento para Claude Code (ver instalar.ps1).
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0instalar.ps1" %*
set RESULTADO=%ERRORLEVEL%
pause
exit /b %RESULTADO%
