@echo off
cd /d "%~dp0"
echo Anteprima su http://localhost:8000  (chiudi questa finestra per fermarla)
start "" http://localhost:8000
python -m http.server 8000
