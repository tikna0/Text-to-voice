@echo off
setlocal
cd /d "%~dp0"

if exist ".venv\Scripts\python.exe" goto run

echo.
echo  Setting up Voice Agent for the first time...
echo.
py -3 -m venv .venv 2>nul
if not exist ".venv\Scripts\python.exe" python -m venv .venv
if not exist ".venv\Scripts\python.exe" goto fail

".venv\Scripts\python.exe" -m pip install --disable-pip-version-check -q -r requirements.txt
if errorlevel 1 goto fail

:run
".venv\Scripts\python.exe" server.py %*
if errorlevel 1 pause
exit /b 0

:fail
echo.
echo  Setup failed. Install Python 3.10 or newer from https://www.python.org/downloads/
echo  and make sure "Add Python to PATH" is ticked, then run this file again.
echo.
pause
exit /b 1
