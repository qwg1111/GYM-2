@echo off
chcp 65001 >nul 2>&1
title Fitness Tracker - Build

echo.
echo   ========================================
echo     健身记录APP - 生产构建
echo   ========================================
echo.

cd /d "%~dp0"

if not exist "node_modules" (
    echo   [提示] 首次运行，正在安装依赖...
    echo.
    npm install
    echo.
)

echo   [构建] 正在打包...
echo.
call npm run build

echo.
echo   ========================================
echo     构建完成！输出目录: dist/
echo   ========================================
echo.

explorer dist

pause
