@echo off
cd /d "%~dp0"
echo Private network playtest only. Keep this window open.
ipconfig | findstr IPv4
set BEACON_BIND=0.0.0.0
where py >nul 2>nul
if errorlevel 1 (python relay.py) else (py -3 relay.py)
pause
