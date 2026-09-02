@echo off
REM TicketFlow Quick Start Script for Windows
REM This script helps you set up the TicketFlow ticket management system

echo.
echo ===============================================
echo.  TicketFlow - Quick Start Setup (Windows)
echo.
echo ===============================================
echo.

REM Check for Node.js
echo Checking for Node.js...
where node >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo Error: Node.js is not installed. Please install Node.js first.
    echo Visit: https://nodejs.org/
    pause
    exit /b 1
)
echo OK - Node.js found
echo.

REM Setup server
echo Setting up server...
cd server

if not exist .env (
    echo Creating .env file...
    (
        echo DATABASE_URL=postgresql://username:password@localhost:5432/ticket_system
        echo JWT_SECRET=your_jwt_secret_key_here_change_in_production
        echo PORT=5000
        echo NODE_ENV=development
    ) > .env
    echo OK - .env file created
    echo Please edit server\.env with your PostgreSQL credentials
) else (
    echo OK - .env file already exists
)

echo Installing server dependencies...
call npm install

cd ..
echo OK - Server setup complete
echo.

REM Setup client
echo Setting up client...
cd client

if not exist .env (
    echo Creating .env file...
    echo VITE_API_URL=http://localhost:5000/api > .env
    echo OK - .env file created
) else (
    echo OK - .env file already exists
)

echo Installing client dependencies...
call npm install

cd ..
echo OK - Client setup complete
echo.

echo ===============================================
echo OK - Setup complete!
echo ===============================================
echo.
echo Next steps:
echo.
echo 1. Set up PostgreSQL database:
echo    - Create a new database called "ticket_system"
echo    - Run: psql -U username ticket_system < server/schema.sql
echo.
echo 2. Update server\.env with your database credentials
echo.
echo 3. Start the server (open new terminal):
echo    - cd server
echo    - npm run dev
echo.
echo 4. Start the client (open another new terminal):
echo    - cd client
echo    - npm run dev
echo.
echo 5. Open http://localhost:5173 in your browser
echo.
echo ===============================================
pause
