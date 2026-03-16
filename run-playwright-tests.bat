@echo off
REM SADS Project - Playwright Test Runner (Batch Version)
REM This script runs the PowerShell test runner

echo.
echo ========================================
echo   SADS Playwright Test Suite Runner
echo ========================================
echo.

REM Check if PowerShell is available
where powershell >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo ERROR: PowerShell is not available
    echo Please run the PowerShell script directly: .\run-playwright-tests.ps1
    pause
    exit /b 1
)

REM Run the PowerShell script
echo Starting test runner...
echo.
powershell -ExecutionPolicy Bypass -File "%~dp0run-playwright-tests.ps1"

echo.
pause
