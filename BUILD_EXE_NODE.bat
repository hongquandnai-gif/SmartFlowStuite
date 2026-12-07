@echo off
chcp 65001 >nul
setlocal

echo ==============================================================
echo   MEP WATER MASTER PRO — DONG GOI FILE .EXE (NODE.JS)
echo ==============================================================
echo.

where node >nul 2>nul
if errorlevel 1 (
  echo [LOI] May chua cai Node.js. Vui long tai Node.js LTS tai https://nodejs.org
  pause
  exit /b 1
)

if not exist "node_modules" (
  echo [1/3] Dang cai dat thu vien Node.js...
  call npm install
  if errorlevel 1 (
    echo [LOI] Cai dat thu vien that bai.
    pause
    exit /b 1
  )
)

echo [2/3] Dang build giao dien web san xuat (dist/)...
call npm run build
if errorlevel 1 (
  echo [LOI] Build web that bai.
  pause
  exit /b 1
)

if not exist "release" mkdir release

echo [3/3] Dang dong goi thanh file release\MEP_Water_Master_Pro.exe ...
call npx --yes @yao-pkg/pkg . --targets node20-win-x64 --output release\MEP_Water_Master_Pro.exe
if errorlevel 1 (
  echo [LOI] Dong goi .exe that bai.
  pause
  exit /b 1
)

echo.
echo ==============================================================
echo   THANH CONG! File .exe da san sang tai:
echo   %cd%\release\MEP_Water_Master_Pro.exe
echo   Ban co the copy file .exe nay sang bat ky may Windows nao de chay.
echo ==============================================================
pause
