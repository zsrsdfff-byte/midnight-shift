@echo off
chcp 65001 >nul
echo ====================================================
echo   夜班零点 (Midnight Shift) - v1.5 启动中...
echo ====================================================
cd /d "%~dp0"
start "" "http://127.0.0.1:8765/"
python serve.py 8765
pause
