@echo off
echo Testing Oracle Connection for Digital Twin System
echo.

set /p ORACLE_PASSWORD="Enter your Oracle SYSTEM password: "

echo.
echo Testing connection...
sqlplus SYSTEM/%ORACLE_PASSWORD%@localhost:1521/XE << EOF
SELECT 'Connection successful!' as status FROM dual;
SELECT username FROM all_users WHERE username IN ('SYSTEM', 'SYS') ORDER BY username;
exit;
EOF

echo.
echo If you see "Connection successful!" above, your credentials work.
echo Update your .env.local file with the correct password.
echo.
pause