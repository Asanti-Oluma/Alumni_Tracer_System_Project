-- ==========================================
-- Alumni Tracer System
-- Database Schema
-- Description: Defines the database tables,
-- relationships, constraints, and indexes.
-- ==========================================

-- 1: ROLES, USERS AND ADMIN


-- TABLE 1: ROLES

CREATE TABLE roles (
    role_id SERIAL PRIMARY KEY,

    role_name VARCHAR(50) NOT NULL UNIQUE
);

-- TABLE 2: USERS

CREATE TABLE users (
    user_id SERIAL PRIMARY KEY,

    name VARCHAR(100) NOT NULL,

    email VARCHAR(150) NOT NULL UNIQUE,

    password_hash VARCHAR(255) NOT NULL,

    phone VARCHAR(20),

    role_id INTEGER NOT NULL,

    status VARCHAR(20) NOT NULL DEFAULT 'ACTIVE',

    failed_attempts INTEGER NOT NULL DEFAULT 0,

    locked_until TIMESTAMPTZ,

    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,

    -- Foreign key relationship
    CONSTRAINT fk_user_role
        FOREIGN KEY (role_id)
        REFERENCES roles(role_id),

    -- Account status validation
    CONSTRAINT chk_user_status
        CHECK (status IN ('ACTIVE', 'DEACTIVATED')),

    -- Failed attempts cannot be negative
    CONSTRAINT chk_failed_attempts
        CHECK (failed_attempts >= 0)
);

-- TABLE 3: ADMIN

CREATE TABLE admin (
    admin_id SERIAL PRIMARY KEY,

    user_id INTEGER NOT NULL UNIQUE,

    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_admin_user
        FOREIGN KEY (user_id)
        REFERENCES users(user_id)
);