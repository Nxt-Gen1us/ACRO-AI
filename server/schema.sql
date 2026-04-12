CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

CREATE TABLE IF NOT EXISTS candidates (
    id         UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    full_name  VARCHAR(255) NOT NULL,
    email      VARCHAR(255) NOT NULL UNIQUE,
    phone      VARCHAR(50),
    location   VARCHAR(255),
    summary    TEXT,
    job_role   VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS candidate_skills (
    id                SERIAL PRIMARY KEY,
    candidate_id      UUID NOT NULL REFERENCES candidates(id) ON DELETE CASCADE,
    raw_skill         VARCHAR(255) NOT NULL,
    normalized_skill  VARCHAR(255),
    skill_type        VARCHAR(50) CHECK (skill_type IN ('technical','soft','domain','tool','language')),
    years_experience  NUMERIC(4,1),
    created_at        TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at        TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS candidate_experience (
    id               SERIAL PRIMARY KEY,
    candidate_id     UUID NOT NULL REFERENCES candidates(id) ON DELETE CASCADE,
    company_name     VARCHAR(255) NOT NULL,
    role             VARCHAR(255) NOT NULL,
    start_date       DATE,
    end_date         DATE,
    duration         VARCHAR(100),
    responsibilities TEXT,
    created_at       TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at       TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS candidate_education (
    id               SERIAL PRIMARY KEY,
    candidate_id     UUID NOT NULL REFERENCES candidates(id) ON DELETE CASCADE,
    institution      VARCHAR(255) NOT NULL,
    degree           VARCHAR(255),
    field_of_study   VARCHAR(255),
    graduation_year  SMALLINT,
    created_at       TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at       TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS candidate_projects (
    id                SERIAL PRIMARY KEY,
    candidate_id      UUID NOT NULL REFERENCES candidates(id) ON DELETE CASCADE,
    title             VARCHAR(255) NOT NULL,
    description       TEXT,
    technologies_used JSONB,
    created_at        TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at        TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS candidate_certifications (
    id             SERIAL PRIMARY KEY,
    candidate_id   UUID NOT NULL REFERENCES candidates(id) ON DELETE CASCADE,
    name           VARCHAR(255) NOT NULL,
    issuing_org    VARCHAR(255),
    issue_date     DATE,
    expiry_date    DATE,
    credential_url TEXT,
    created_at     TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at     TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS candidate_publications (
    id           SERIAL PRIMARY KEY,
    candidate_id UUID NOT NULL REFERENCES candidates(id) ON DELETE CASCADE,
    title        TEXT NOT NULL,
    publisher    VARCHAR(255),
    publish_date DATE,
    url          TEXT,
    description  TEXT,
    created_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS uploaded_resumes (
    id           SERIAL PRIMARY KEY,
    candidate_id UUID REFERENCES candidates(id) ON DELETE CASCADE,
    file_name    VARCHAR(255) NOT NULL,
    file_path    TEXT NOT NULL,
    file_type    VARCHAR(50),
    file_size_kb INTEGER,
    parse_status VARCHAR(50) DEFAULT 'pending' CHECK (parse_status IN ('pending','processing','completed','failed')),
    parsed_data  JSONB,
    created_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS job_descriptions (
    id               UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title            VARCHAR(255) NOT NULL,
    company          VARCHAR(255) NOT NULL,
    description      TEXT,
    required_skills  JSONB,
    preferred_skills JSONB,
    location         VARCHAR(255),
    employment_type  VARCHAR(50),
    job_role         VARCHAR(255),
    posted_at        DATE DEFAULT CURRENT_DATE,
    created_at       TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at       TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS candidate_matches (
    id                 SERIAL PRIMARY KEY,
    candidate_id       UUID NOT NULL REFERENCES candidates(id) ON DELETE CASCADE,
    job_id             UUID NOT NULL REFERENCES job_descriptions(id) ON DELETE CASCADE,
    match_score        NUMERIC(5,2) CHECK (match_score BETWEEN 0 AND 100),
    missing_skills     JSONB,
    recommended_skills JSONB,
    match_details      JSONB,
    created_at         TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at         TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE (candidate_id, job_id)
);

CREATE TABLE IF NOT EXISTS skill_taxonomy (
    id          SERIAL PRIMARY KEY,
    skill_name  VARCHAR(255) NOT NULL UNIQUE,
    category    VARCHAR(100),
    aliases     JSONB,
    description TEXT,
    created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS normalized_skills (
    id          SERIAL PRIMARY KEY,
    raw_skill   VARCHAR(255) NOT NULL UNIQUE,
    taxonomy_id INTEGER REFERENCES skill_taxonomy(id) ON DELETE SET NULL,
    confidence  NUMERIC(4,3) CHECK (confidence BETWEEN 0 AND 1),
    created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_candidates_email       ON candidates(email);
CREATE INDEX IF NOT EXISTS idx_candidates_job_role    ON candidates(job_role);
CREATE INDEX IF NOT EXISTS idx_candidate_skills_cid   ON candidate_skills(candidate_id);
CREATE INDEX IF NOT EXISTS idx_candidate_skills_name  ON candidate_skills(normalized_skill);
CREATE INDEX IF NOT EXISTS idx_experience_cid         ON candidate_experience(candidate_id);
CREATE INDEX IF NOT EXISTS idx_education_cid          ON candidate_education(candidate_id);
CREATE INDEX IF NOT EXISTS idx_projects_cid           ON candidate_projects(candidate_id);
CREATE INDEX IF NOT EXISTS idx_certifications_cid     ON candidate_certifications(candidate_id);
CREATE INDEX IF NOT EXISTS idx_publications_cid       ON candidate_publications(candidate_id);
CREATE INDEX IF NOT EXISTS idx_resumes_cid            ON uploaded_resumes(candidate_id);
CREATE INDEX IF NOT EXISTS idx_jobs_title             ON job_descriptions(title);
CREATE INDEX IF NOT EXISTS idx_jobs_job_role          ON job_descriptions(job_role);
CREATE INDEX IF NOT EXISTS idx_matches_candidate_id   ON candidate_matches(candidate_id);
CREATE INDEX IF NOT EXISTS idx_matches_job_id         ON candidate_matches(job_id);
CREATE INDEX IF NOT EXISTS idx_taxonomy_skill_name    ON skill_taxonomy(skill_name);

-- Sample data
INSERT INTO candidates (id, full_name, email, phone, location, summary) VALUES
('a1b2c3d4-0000-0000-0000-000000000001','Jane Doe','jane.doe@example.com','+1-555-0100','San Francisco, CA','Full-stack engineer with 6 years of experience.')
ON CONFLICT (email) DO NOTHING;

INSERT INTO candidate_skills (candidate_id, raw_skill, normalized_skill, skill_type, years_experience) VALUES
('a1b2c3d4-0000-0000-0000-000000000001','Python','Python','technical',6.0),
('a1b2c3d4-0000-0000-0000-000000000001','ReactJS','React','technical',4.0),
('a1b2c3d4-0000-0000-0000-000000000001','Team Leadership','Team Leadership','soft',3.0)
ON CONFLICT DO NOTHING;

INSERT INTO job_descriptions (id, title, company, description, required_skills, preferred_skills, location, employment_type) VALUES
('b2c3d4e5-0000-0000-0000-000000000002','Senior Software Engineer','Acme Corp','Lead backend services and mentor junior developers.','["Python","PostgreSQL","REST APIs"]','["React","Docker","AWS"]','Remote','Full-time')
ON CONFLICT DO NOTHING;

INSERT INTO skill_taxonomy (skill_name, category, aliases) VALUES
('Python','Programming Language','["python3","py"]'),
('React','Frontend Framework','["ReactJS","React.js"]'),
('Team Leadership','Soft Skill','["leadership","team lead"]')
ON CONFLICT (skill_name) DO NOTHING;
