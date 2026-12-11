@echo off
title BLOOD PHYSICS 3D - Local Server
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0start-game.ps1" -Port 8080 -OpenBrowser
pause
