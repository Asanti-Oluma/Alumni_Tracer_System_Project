-- ==========================================
-- Alumni Tracer System
-- Database Schema
-- Description: Defines the database tables,
-- relationships, constraints, and indexes.
-- ==========================================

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