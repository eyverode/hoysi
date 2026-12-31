@echo off
cd /d "%~dp0"
where python >nul 2>nul || (echo Instala Python 3 desde https://www.python.org y vuelve a abrir este archivo. & pause & exit /b 1)
echo Hoysi en http://127.0.0.1:8080  (cierra esta ventana para apagar)
start "" http://127.0.0.1:8080
python scripts\servir.py
pause
