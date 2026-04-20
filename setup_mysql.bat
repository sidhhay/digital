@echo off
echo Setting up MySQL for Digital Twin Diabetes Management System
echo.

echo Step 1: Starting MySQL service...
net start mysql

echo.
echo Step 2: Creating database and user...
mysql -u root -p < "%~dp0sql\setup_mysql.sql"

echo.
echo Step 3: Testing connection...
mysql -u root -p -e "USE digitaltwin; SHOW TABLES;"

echo.
echo Setup complete! Update your .env.local file with your MySQL password.
echo Then run: npm run dev
pause