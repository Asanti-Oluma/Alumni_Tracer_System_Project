-- ==========================================
-- Alumni Tracer System
-- Database Schema
-- Description: Defines the database tables,
-- relationships, constraints, and indexes.
-- ==========================================

-- 2  Department and Department Head 

-- TABLE 1 : Departments
CREATE TABLE departments (
    department_id   SERIAL PRIMARY KEY,
    department_name VARCHAR(150) NOT NULL UNIQUE,
    faculty         VARCHAR(150) NOT NULL
);
CREATE INDEX departments_faculty_idx
    ON departments(faculty);

-- TABLE 2: Department Heads

CREATE TABLE department_heads (
    head_id       SERIAL PRIMARY KEY,
    user_id       INTEGER NOT NULL UNIQUE,
    department_id INTEGER NOT NULL,
    created_at    TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_head_user
        FOREIGN KEY (user_id)
        REFERENCES users(user_id),
    CONSTRAINT fk_head_department
        FOREIGN KEY (department_id)
        REFERENCES departments(department_id)
);
CREATE INDEX department_heads_department_idx
    ON department_heads(department_id);


