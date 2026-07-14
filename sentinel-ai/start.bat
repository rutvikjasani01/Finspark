@echo off
echo ========================================
echo  SentinelAI XDR - Quick Start (Windows)
echo ========================================
echo.
echo REQUIREMENTS:
echo   - MySQL Community Server running on localhost:3306
echo   - Node.js 18+
echo   - Python 3.10+
echo.
echo FIRST TIME SETUP:
echo   1. Open MySQL Workbench
echo   2. Run:  CREATE DATABASE sentinelai;
echo   3. Edit server\.env and set DB_PASSWORD to your MySQL root password
echo   4. Run:  cd server ^& npm run seed
echo.
echo THEN start these in 3 separate terminals:
echo.
echo [1] AI Service (Python):
echo     cd ai-service
echo     pip install -r requirements.txt
echo     python -m uvicorn main:app --host 0.0.0.0 --port 8000 --reload
echo.
echo [2] Backend (Node.js):
echo     cd server
echo     npm run dev
echo.
echo [3] Frontend (Vite):
echo     cd client
echo     npm run dev
echo.
echo Open http://localhost:5173
echo.
echo Demo Login Accounts:
echo   Admin:    admin@sentinelai.com    / password123
echo   Analyst:  analyst@sentinelai.com / password123
echo   Employee: rahul.sharma@company.com / password123 (suspicious user)
echo   Employee: priya.patel@company.com  / password123 (normal user)
echo.
pause
