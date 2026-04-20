-- Connect to your local Oracle XE as SYS or SYSTEM user
-- For Oracle XE, default credentials might be:
-- User: system
-- Password: manager (or whatever you set during installation)
-- Connect String: localhost:1521/XE

-- Or for SYS:
-- User: sys
-- Password: oracle (as sysdba)
-- Connect String: localhost:1521/XE

-- Once connected, run:

ALTER SESSION SET CONTAINER = XEPDB1;

CREATE USER diabetes IDENTIFIED BY 1234;
GRANT CONNECT, RESOURCE TO diabetes;
GRANT CREATE SESSION TO diabetes;
GRANT UNLIMITED TABLESPACE TO diabetes;

-- Then you can connect as diabetes/1234@localhost:1521/XEPDB1