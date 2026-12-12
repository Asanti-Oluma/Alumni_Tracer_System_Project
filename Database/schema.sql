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

CREATE TABLE alumni (
    alumni_id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL UNIQUE,
    student_id VARCHAR(50) NOT NULL UNIQUE,
    department_id INTEGER NOT NULL,
    degree VARCHAR(100) NOT NULL,
    graduation_year INTEGER NOT NULL,
    address TEXT,
    cgpa NUMERIC(3,2),
    major_cgpa NUMERIC(3,2),
    exit_exam_score NUMERIC(5,2),
    exit_exam_status VARCHAR(4)
        GENERATED ALWAYS AS (
            CASE
                WHEN exit_exam_score IS NULL THEN NULL
                WHEN exit_exam_score >= 50 THEN 'PASS'
                ELSE 'FAIL'
            END
        ) STORED,
    profile_picture TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_alumni_user
        FOREIGN KEY (user_id) REFERENCES users(user_id),

    CONSTRAINT fk_alumni_department
        FOREIGN KEY (department_id) REFERENCES departments(department_id),

    CONSTRAINT chk_alumni_graduation_year
        CHECK (graduation_year BETWEEN 1900 AND 2100),
    CONSTRAINT chk_alumni_cgpa
        CHECK (cgpa IS NULL OR cgpa BETWEEN 0 AND 4),
    CONSTRAINT chk_alumni_major_cgpa
        CHECK (major_cgpa IS NULL OR major_cgpa BETWEEN 0 AND 4),
    CONSTRAINT chk_alumni_exit_exam_score
        CHECK (exit_exam_score IS NULL OR exit_exam_score BETWEEN 0 AND 100)
);


CREATE TABLE employment_records (
    record_id SERIAL PRIMARY KEY,
    alumni_id INTEGER NOT NULL,
    status VARCHAR(30) NOT NULL,
    employer VARCHAR(150),
    job_title VARCHAR(150),
    sector VARCHAR(30),
    start_date DATE,
    employer_email VARCHAR(254),
    months_to_find_job INTEGER,
    recorded_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_employment_alumni
        FOREIGN KEY (alumni_id) REFERENCES alumni(alumni_id),

    CONSTRAINT chk_employment_status
        CHECK (status IN ('employed', 'self-employed', 'unemployed', 'further study')),

    CONSTRAINT chk_employment_sector
        CHECK (sector IS NULL OR sector IN ('government', 'private', 'NGO', 'other')),

    CONSTRAINT chk_months_to_find_job
        CHECK (months_to_find_job IS NULL OR months_to_find_job >= 0),

    CONSTRAINT chk_employment_start_not_future
        CHECK (start_date IS NULL OR start_date <= CURRENT_DATE),

    CONSTRAINT chk_employment_email_format
        CHECK (
            employer_email IS NULL
            OR employer_email ~* '^[A-Z0-9.!#$%&''*+/=?^_`{|}~-]+@[A-Z0-9-]+(\.[A-Z0-9-]+)+$'
        ),

    CONSTRAINT chk_employment_details_required
        CHECK (
            status NOT IN ('employed', 'self-employed')
            OR (
                employer IS NOT NULL
                AND job_title IS NOT NULL
                AND sector IS NOT NULL
                AND start_date IS NOT NULL
            )
        )
);

CREATE INDEX idx_employment_records_alumni_id
    ON employment_records(alumni_id);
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
