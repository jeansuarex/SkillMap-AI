@echo off
rem  Doble clic aquí para levantar todo SkillMap AI en una sola ventana.
rem  El trabajo lo hace scripts\iniciar.ps1; lo que imprime cada servidor queda en logs\.
title SkillMap AI
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0scripts\iniciar.ps1"
