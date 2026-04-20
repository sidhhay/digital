-- Oracle setup script for Digital Twin Diabetes Management System
-- Run this in SQL*Plus or SQL Developer to create the schema

-- Create user (run as SYS or SYSTEM)
-- CREATE USER diabetes_user IDENTIFIED BY your_password;
-- GRANT CONNECT, RESOURCE TO diabetes_user;
-- ALTER USER diabetes_user QUOTA UNLIMITED ON USERS;

-- Switch to the user schema
-- CONNECT diabetes_user/your_password;

-- The DDL will be executed by the /api/setup endpoint
-- This file is for reference only