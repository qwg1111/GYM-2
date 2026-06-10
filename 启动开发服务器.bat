@echo off
chcp 65001 >nul 2>&1
title Fitness Tracker - Dev Server

echo.
echo   ========================================
echo     健身记录APP - 开发服务器
echo   ========================================
echo.

cd /d "%~dp0"

if not exist "node_modules" (
    echo   [提示] 首次运行，正在安装依赖...
    echo.
    npm install
    echo.
)

echo   [启动] 开发服务器已启动
echo   [地址] http://localhost:5173
echo   [关闭] 按 Ctrl+C 或直接关闭此窗口
echo.

npx vite --host

pause
