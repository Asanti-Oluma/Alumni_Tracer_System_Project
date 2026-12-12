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

-- ==========================================
-- TABLE 4: SURVEYS
-- Member 4: Bontu
-- ==========================================

CREATE TABLE surveys (
    survey_id SERIAL PRIMARY KEY,

    admin_id INTEGER NOT NULL,
    title VARCHAR(255) NOT NULL,
    description TEXT,

    created_by INTEGER NOT NULL,

    open_date TIMESTAMPTZ NOT NULL,
    close_date TIMESTAMPTZ NOT NULL,

    status VARCHAR(20) NOT NULL DEFAULT 'DRAFT',

    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_survey_admin
        FOREIGN KEY (admin_id)
        REFERENCES admin(admin_id),

    CONSTRAINT fk_survey_creator
        FOREIGN KEY (created_by)
        REFERENCES users(user_id),

    CONSTRAINT chk_survey_title
        CHECK (LENGTH(TRIM(title)) > 0),

    CONSTRAINT chk_survey_dates
        CHECK (open_date < close_date),

    CONSTRAINT chk_survey_status
        CHECK (
            status IN (
                'DRAFT',
                'SCHEDULED',
                'OPEN',
                'CLOSED',
                'ARCHIVED'
            )
        )
);
-- TABLE: DEPARTMENTS

CREATE TABLE departments (
    department_id SERIAL PRIMARY KEY,

    department_name VARCHAR(100) NOT NULL UNIQUE
);

-- ==========================================
-- TABLE 5: SURVEY_TARGETS
-- Member 4: Bontu
-- ==========================================

CREATE TABLE survey_targets (
    survey_id INTEGER NOT NULL,

    department_id INTEGER NOT NULL,

    graduation_year INTEGER NOT NULL,

    CONSTRAINT pk_survey_targets
        PRIMARY KEY (
            survey_id,
            department_id,
            graduation_year
        ),

    CONSTRAINT fk_target_survey
        FOREIGN KEY (survey_id)
        REFERENCES surveys(survey_id)
        ON DELETE CASCADE,

    CONSTRAINT fk_target_department
        FOREIGN KEY (department_id)
        REFERENCES departments(department_id),

    CONSTRAINT chk_graduation_year
        CHECK (graduation_year BETWEEN 1950 AND 2100)
);

-- TABLE: SURVEY QUESTION
CREATE TABLE survey_questions (
    question_id SERIAL PRIMARY KEY,
    admin_id INTEGER NOT NULL,
    survey_id INTEGER NOT NULL,
    question_text TEXT NOT NULL,
    question_type VARCHAR(50) NOT NULL 
        CHECK (
            question_type IN (
                'text', 
                'single choice', 
                'multiple choice',
                'number', 
                'rating'
            )
        ),
    options JSONB,
    is_required BOOLEAN NOT NULL DEFAULT FALSE,
    CONSTRAINT fk_question_survey
        FOREIGN KEY (survey_id) 
        REFERENCES surveys(survey_id) 
        ON DELETE CASCADE
);

-- TABLE: SURVEY RESPONSE
CREATE TABLE survey_responses (
    response_id SERIAL PRIMARY KEY,
    survey_id INTEGER NOT NULL,
    alumni_id INTEGER NOT NULL,
    answers JSONB NOT NULL,
    submitted_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_response_survey 
        FOREIGN KEY (survey_id) 
        REFERENCES surveys(survey_id) 
        ON DELETE CASCADE,
    CONSTRAINT fk_response_alumni 
        FOREIGN KEY (alumni_id) 
        REFERENCES alumni(alumni_id) 
        ON DELETE CASCADE,
    CONSTRAINT unique_alumni_survey_response UNIQUE (survey_id, alumni_id)
);



-- NOTIFICATIONS 

CREATE TABLE notifications (
    notification_id SERIAL PRIMARY KEY,
    survey_id INTEGER NOT NULL,
    alumni_id INTEGER NOT NULL,
    type VARCHAR(50) NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'Pending',
    sent_at TIMESTAMPTZ,

    CONSTRAINT fk_notification_survey
        FOREIGN KEY (survey_id)
        REFERENCES surveys(survey_id),

    CONSTRAINT fk_notification_alumni
        FOREIGN KEY (alumni_id)
        REFERENCES alumni(alumni_id),

    CONSTRAINT chk_notification_type
        CHECK (type IN ('Opening notice', 'Reminder')),

    CONSTRAINT chk_notification_status
        CHECK (status IN ('Pending', 'Sent', 'Failed', 'Retried'))
);



-- AUDIT LOGS 

CREATE TABLE audit_logs (
    log_id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL,
    action VARCHAR(255) NOT NULL,
    target VARCHAR(255) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_audit_user
        FOREIGN KEY (user_id)
        REFERENCES users(user_id)
);



-- AUDIT LOG FUTURE DATE VALIDATION

CREATE OR REPLACE FUNCTION check_audit_log_date()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.created_at > CURRENT_TIMESTAMP THEN
        RAISE EXCEPTION 'Audit log creation date cannot be in the future';
    END IF;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql;


CREATE TRIGGER trg_check_audit_log_date
BEFORE INSERT OR UPDATE ON audit_logs
FOR EACH ROW
EXECUTE FUNCTION check_audit_log_date();