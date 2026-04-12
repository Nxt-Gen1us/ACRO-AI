@echo off
echo ========================================
echo Running Job Role Migration
echo ========================================
echo.

REM Check if PostgreSQL is accessible
psql --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ERROR: PostgreSQL is not installed or not in PATH
    echo Please install PostgreSQL or add it to your PATH
    pause
    exit /b 1
)

echo Running migration script...
echo.

REM Run the migration
psql -U postgres -d talent_match -f server\migrations\add_job_role.sql

if %errorlevel% equ 0 (
    echo.
    echo ========================================
    echo Migration completed successfully!
    echo ========================================
    echo.
    echo Next steps:
    echo 1. Restart your backend server: cd ai-backend ^&^& python -m uvicorn main:app --reload --port 8000
    echo 2. Restart your Express server: cd server ^&^& node index.js
    echo 3. Test the job role filtering in the Job Ranking page
) else (
    echo.
    echo ========================================
    echo Migration failed!
    echo ========================================
    echo Please check the error messages above
)

echo.
pause
