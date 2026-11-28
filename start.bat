@echo off
rem Double-click to start Dalga and open it in your browser.
cd /d "%~dp0"
where python >nul 2>nul && (python server.py --open) || (py server.py --open)
pause
