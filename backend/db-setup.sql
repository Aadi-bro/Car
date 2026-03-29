-- Run this script in PostgreSQL (psql or pgAdmin) as a superuser.
-- Update password values before running in production.
-- If role/database already exists, PostgreSQL will return an error; remove
-- the duplicate statement and re-run the remaining commands.

CREATE ROLE car_app_user LOGIN PASSWORD 'car_app_password';
CREATE DATABASE car_app OWNER car_app_user;
GRANT ALL PRIVILEGES ON DATABASE car_app TO car_app_user;
