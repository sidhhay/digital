-- MySQL setup script for Digital Twin Diabetes Management System
-- Run this in your MySQL client to create the database and user

-- Create the database
CREATE DATABASE IF NOT EXISTS digitaltwin CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- Create a dedicated user (optional, you can also use root)
-- Uncomment and modify these lines if you want to create a dedicated user:
-- CREATE USER IF NOT EXISTS 'digitaltwin_user'@'localhost' IDENTIFIED BY 'your_secure_password';
-- GRANT ALL PRIVILEGES ON digitaltwin.* TO 'digitaltwin_user'@'localhost';
-- FLUSH PRIVILEGES;

-- Show databases to confirm creation
SHOW DATABASES;