-- ==============================================================================
-- EduSphere AI Microservices - Database Initialization Script
-- ==============================================================================
-- NOTE: PostgreSQL does not natively support 'CREATE DATABASE IF NOT EXISTS'.
-- The commands below use standard CREATE DATABASE statements.
-- If running via the command line 'psql', you can use the \gexec trick:
-- SELECT 'CREATE DATABASE edusphere_auth' WHERE NOT EXISTS (SELECT FROM pg_database WHERE datname = 'edusphere_auth')\gexec;
-- ==============================================================================

-- 1. Authentication Service Database
-- Purpose: Stores user credentials, roles, permissions, and manages authentication sessions.
SELECT 'CREATE DATABASE edusphere_auth'
WHERE NOT EXISTS (SELECT FROM pg_database WHERE datname = 'edusphere_auth')\gexec;

-- Fallback for standard SQL clients (will throw an error if DB already exists):
-- CREATE DATABASE edusphere_auth;

-- 2. Student Service Database
-- Purpose: Manages core student profiles, academic records, enrollments, and personal details.
SELECT 'CREATE DATABASE edusphere_student'
WHERE NOT EXISTS (SELECT FROM pg_database WHERE datname = 'edusphere_student')\gexec;

-- Fallback for standard SQL clients:
-- CREATE DATABASE edusphere_student;

-- 3. Placement Service Database
-- Purpose: Handles job postings, company profiles, student applications, and placement drive data.
SELECT 'CREATE DATABASE edusphere_placement'
WHERE NOT EXISTS (SELECT FROM pg_database WHERE datname = 'edusphere_placement')\gexec;

-- Fallback for standard SQL clients:
-- CREATE DATABASE edusphere_placement;

-- 4. Attendance Service Database
-- Purpose: Tracks student attendance records, daily logs, and class schedules.
SELECT 'CREATE DATABASE edusphere_attendance'
WHERE NOT EXISTS (SELECT FROM pg_database WHERE datname = 'edusphere_attendance')\gexec;

-- Fallback for standard SQL clients:
-- CREATE DATABASE edusphere_attendance;

-- 5. Notification Service Database
-- Purpose: Stores notification history, preferences, and email/SMS templates.
SELECT 'CREATE DATABASE edusphere_notification'
WHERE NOT EXISTS (SELECT FROM pg_database WHERE datname = 'edusphere_notification')\gexec;

-- Fallback for standard SQL clients:
-- CREATE DATABASE edusphere_notification;
