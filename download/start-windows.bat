@echo off
chcp 65001 >nul
echo ========================================
echo 🚀 Egyptian Lawyers Network - Setup
echo ========================================
echo.

echo [1/4] Installing dependencies...
call npm install
if %errorlevel% neq 0 (
    echo ❌ Error installing dependencies
    pause
    exit /b 1
)

echo.
echo [2/4] Setting up database...
call npx prisma db push
if %errorlevel% neq 0 (
    echo ❌ Error setting up database
    pause
    exit /b 1
)

echo.
echo [3/4] Seeding database with initial data...
call npx tsx prisma/seed.ts

echo.
echo [4/4] Starting development server...
echo.
echo ✅ Server will start on http://localhost:3000
echo 📝 Login with admin@lawyers.com / admin123
echo.
echo Press Ctrl+C to stop the server
echo ========================================
echo.

call npm run dev
