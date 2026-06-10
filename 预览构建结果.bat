@echo off
chcp 65001 >nul 2>&1
title Fitness Tracker - Preview

echo.
echo   ========================================
echo     健身记录APP - 预览构建结果
echo   ========================================
echo.

cd /d "%~dp0"

if not exist "dist" (
    echo   [错误] dist 目录不存在，请先运行「生产构建.bat」
    echo.
    pause
    exit /b 1
)

echo   [启动] 预览服务器已启动
echo   [地址] http://localhost:4173
echo   [关闭] 按 Ctrl+C 或直接关闭此窗口
echo.

npx vite preview --host

pause
