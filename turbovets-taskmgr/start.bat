@echo off
REM Secure Task Management System - Quick Start Script for Windows

echo.
echo 🚀 Starting Secure Task Management System...
echo.

REM Check if node_modules exists
if not exist "node_modules\" (
    echo 📦 Installing dependencies...
    call npm install
    echo.
)

echo ✅ Dependencies ready!
echo.
echo Starting services...
echo   - Backend (API): http://localhost:3000/api
echo   - Frontend (Web): http://localhost:4200
echo.
echo Demo Credentials:
echo   Owner:  owner@turbovets.com   / owner123
echo   Admin:  admin@turbovets.com   / admin123
echo   Viewer: viewer@turbovets.com  / viewer123
echo.
echo Press Ctrl+C to stop the services
echo.

REM Start backend in new window
start "Task Manager API" cmd /k npx nx serve api

REM Wait a moment for backend to start
timeout /t 5 /nobreak > nul

REM Start frontend in new window
start "Task Manager Web" cmd /k npx nx serve web

echo.
echo ✅ Both services are starting in separate windows
echo.
pause

