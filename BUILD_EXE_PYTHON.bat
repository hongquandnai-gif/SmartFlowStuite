@echo off
chcp 65001 >nul
setlocal

echo ==============================================================
echo   MEP WATER MASTER PRO — DONG GOI FILE .EXE GON NHE (PYTHON)
echo ==============================================================
echo.

where python >nul 2>nul
if errorlevel 1 (
  echo [LOI] May chua cai Python. Hay cai Python hoac dung BUILD_EXE_NODE.bat.
  pause
  exit /b 1
)

if not exist "dist\index.html" (
  where node >nul 2>nul
  if errorlevel 1 (
    echo [LOI] Chua co thu muc dist\ va may chua co Node.js de build giao dien.
    pause
    exit /b 1
  )
  if not exist "node_modules" call npm install
  echo [1/3] Dang build giao dien web (dist/)...
  call npm run build
  if errorlevel 1 (
    echo [LOI] Build giao dien web that bai.
    pause
    exit /b 1
  )
)

echo [2/3] Kiem tra PyInstaller...
python -m PyInstaller --version >nul 2>nul
if errorlevel 1 (
  echo Dang cai dat PyInstaller...
  python -m pip install pyinstaller
  if errorlevel 1 (
    echo [LOI] Khong cai duoc PyInstaller.
    pause
    exit /b 1
  )
)

if not exist "release" mkdir release

echo [3/3] Dang dong goi thanh file release\MEP_Water_Master_Pro.exe ...
python -m PyInstaller ^
  --noconfirm ^
  --clean ^
  --onefile ^
  --name "MEP_Water_Master_Pro" ^
  --distpath "release" ^
  --add-data "dist;dist" ^
  build-exe\launcher.py

if errorlevel 1 (
  echo [LOI] Dong goi PyInstaller that bai.
  pause
  exit /b 1
)

echo.
echo ==============================================================
echo   THANH CONG! File .exe gon nhe da san sang tai:
echo   %cd%\release\MEP_Water_Master_Pro.exe
echo ==============================================================
pause
