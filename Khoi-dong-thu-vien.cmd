@echo off
chcp 65001 >nul
cd /d "%~dp0"
if not exist "thu-vien\node_modules\" (
  echo Dang cai dat thu vien JavaScript lan dau cho STEM Square...
  call npm ci --prefix thu-vien
  if errorlevel 1 (
    echo Khong cai duoc thu vien. Hay kiem tra Node.js 22 da duoc cai dat chua.
    pause
    exit /b 1
  )
)
echo Dang khoi dong Thu vien STEM Square tai http://localhost:8766/ ...
start "" http://localhost:8766/
node thu-vien\server.mjs
pause
