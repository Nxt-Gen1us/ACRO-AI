-- ============================================================
-- SEED DATA — Multi-Agent Resume Parsing & Job Matching
-- ============================================================

-- CANDIDATES
INSERT INTO candidates (id, full_name, email, phone, location, summary, job_role) VALUES
('c0000001-0000-0000-0000-000000000001', 'Sarah Chen',     'sarah.chen@email.com',    '+1-555-0101', 'San Francisco, CA', 'Senior frontend engineer with 6 years building scalable React apps.', 'Frontend Developer'),
('c0000001-0000-0000-0000-000000000002', 'Alex Rivera',    'alex.rivera@email.com',   '+1-555-0102', 'Austin, TX',        'Full-stack developer passionate about Python and cloud infrastructure.', 'Full Stack Developer'),
('c0000001-0000-0000-0000-000000000003', 'Priya Patel',    'priya.patel@email.com',   '+1-555-0103', 'New York, NY',      'ML engineer with deep expertise in TensorFlow and MLOps pipelines.', 'Data Scientist'),
('c0000001-0000-0000-0000-000000000004', 'James Wilson',   'james.wilson@email.com',  '+1-555-0104', 'Seattle, WA',       'DevOps lead with 7 years managing Kubernetes clusters and CI/CD.', 'DevOps Engineer'),
('c0000001-0000-0000-0000-000000000005', 'Emily Zhang',    'emily.zhang@email.com',   '+1-555-0105', 'Boston, MA',        'Backend engineer specializing in Go microservices and gRPC.', 'Backend Developer'),
('c0000001-0000-0000-0000-000000000006', 'Marcus Johnson', 'marcus.johnson@email.com','+1-555-0106', 'Chicago, IL',       'Data scientist with strong SQL, Spark, and visualization skills.', 'Data Scientist'),
('c0000001-0000-0000-0000-000000000007', 'Aisha Malik',    'aisha.malik@email.com',   '+1-555-0107', 'Toronto, Canada',   'Cloud architect with AWS and GCP certifications, 8 years experience.', 'DevOps Engineer'),
('c0000001-0000-0000-0000-000000000008', 'David Kim',      'david.kim@email.com',     '+1-555-0108', 'Los Angeles, CA',   'Mobile developer focused on React Native and iOS Swift apps.', 'Mobile Developer')
ON CONFLICT (email) DO NOTHING;

-- CANDIDATE SKILLS
INSERT INTO candidate_skills (candidate_id, raw_skill, normalized_skill, skill_type, years_experience) VALUES
-- Sarah Chen
('c0000001-0000-0000-0000-000000000001', 'React',        'React',       'technical', 6.0),
('c0000001-0000-0000-0000-000000000001', 'TypeScript',   'TypeScript',  'technical', 5.0),
('c0000001-0000-0000-0000-000000000001', 'Next.js',      'Next.js',     'technical', 3.0),
('c0000001-0000-0000-0000-000000000001', 'GraphQL',      'GraphQL',     'technical', 2.0),
('c0000001-0000-0000-0000-000000000001', 'Leadership',   'Team Leadership', 'soft',  4.0),
-- Alex Rivera
('c0000001-0000-0000-0000-000000000002', 'Python',       'Python',      'technical', 4.0),
('c0000001-0000-0000-0000-000000000002', 'React',        'React',       'technical', 3.0),
('c0000001-0000-0000-0000-000000000002', 'AWS',          'AWS',         'technical', 3.0),
('c0000001-0000-0000-0000-000000000002', 'Docker',       'Docker',      'tool',      2.0),
('c0000001-0000-0000-0000-000000000002', 'PostgreSQL',   'PostgreSQL',  'technical', 3.0),
-- Priya Patel
('c0000001-0000-0000-0000-000000000003', 'Python',       'Python',      'technical', 5.0),
('c0000001-0000-0000-0000-000000000003', 'TensorFlow',   'TensorFlow',  'technical', 4.0),
('c0000001-0000-0000-0000-000000000003', 'PyTorch',      'PyTorch',     'technical', 3.0),
('c0000001-0000-0000-0000-000000000003', 'MLOps',        'MLOps',       'domain',    2.0),
('c0000001-0000-0000-0000-000000000003', 'Kubernetes',   'Kubernetes',  'tool',      1.5),
-- James Wilson
('c0000001-0000-0000-0000-000000000004', 'Kubernetes',   'Kubernetes',  'technical', 7.0),
('c0000001-0000-0000-0000-000000000004', 'Terraform',    'Terraform',   'tool',      5.0),
('c0000001-0000-0000-0000-000000000004', 'AWS',          'AWS',         'technical', 6.0),
('c0000001-0000-0000-0000-000000000004', 'CI/CD',        'CI/CD',       'domain',    7.0),
('c0000001-0000-0000-0000-000000000004', 'Ansible',      'Ansible',     'tool',      4.0),
-- Emily Zhang
('c0000001-0000-0000-0000-000000000005', 'Go',           'Go',          'language',  3.0),
('c0000001-0000-0000-0000-000000000005', 'PostgreSQL',   'PostgreSQL',  'technical', 3.0),
('c0000001-0000-0000-0000-000000000005', 'gRPC',         'gRPC',        'technical', 2.0),
('c0000001-0000-0000-0000-000000000005', 'Redis',        'Redis',       'tool',      2.0),
-- Marcus Johnson
('c0000001-0000-0000-0000-000000000006', 'Python',       'Python',      'technical', 5.0),
('c0000001-0000-0000-0000-000000000006', 'SQL',          'SQL',         'technical', 5.0),
('c0000001-0000-0000-0000-000000000006', 'Apache Spark', 'Apache Spark','technical', 3.0),
('c0000001-0000-0000-0000-000000000006', 'Tableau',      'Tableau',     'tool',      4.0),
-- Aisha Malik
('c0000001-0000-0000-0000-000000000007', 'AWS',          'AWS',         'technical', 8.0),
('c0000001-0000-0000-0000-000000000007', 'GCP',          'GCP',         'technical', 5.0),
('c0000001-0000-0000-0000-000000000007', 'Terraform',    'Terraform',   'tool',      6.0),
('c0000001-0000-0000-0000-000000000007', 'Docker',       'Docker',      'tool',      5.0),
-- David Kim
('c0000001-0000-0000-0000-000000000008', 'React Native', 'React Native','technical', 4.0),
('c0000001-0000-0000-0000-000000000008', 'Swift',        'Swift',       'language',  3.0),
('c0000001-0000-0000-0000-000000000008', 'TypeScript',   'TypeScript',  'technical', 3.0),
('c0000001-0000-0000-0000-000000000008', 'Firebase',     'Firebase',    'tool',      2.0)
ON CONFLICT DO NOTHING;

-- CANDIDATE EXPERIENCE
INSERT INTO candidate_experience (candidate_id, company_name, role, start_date, end_date, duration, responsibilities) VALUES
('c0000001-0000-0000-0000-000000000001', 'TechCorp',      'Senior Frontend Engineer', '2021-03-01', NULL,         '3+ years',  'Led UI architecture for a SaaS dashboard serving 50k users. Mentored 3 junior devs.'),
('c0000001-0000-0000-0000-000000000001', 'WebAgency',     'Frontend Developer',       '2018-06-01', '2021-02-28', '2.5 years', 'Built responsive React apps for 10+ clients. Introduced TypeScript to the team.'),
('c0000001-0000-0000-0000-000000000002', 'StartupXYZ',    'Full Stack Developer',     '2020-01-01', NULL,         '4+ years',  'Developed REST APIs in Python/FastAPI and React dashboards. Deployed on AWS ECS.'),
('c0000001-0000-0000-0000-000000000003', 'AI Labs',       'ML Engineer',              '2019-07-01', NULL,         '4+ years',  'Built and deployed NLP models using TensorFlow. Managed MLOps pipelines on GCP.'),
('c0000001-0000-0000-0000-000000000004', 'CloudScale',    'DevOps Lead',              '2017-04-01', NULL,         '7+ years',  'Managed 200+ node Kubernetes cluster. Reduced deployment time by 60% with CI/CD.'),
('c0000001-0000-0000-0000-000000000005', 'FinTechCo',     'Backend Engineer',         '2021-09-01', NULL,         '2.5 years', 'Designed gRPC microservices in Go handling 1M+ daily transactions.'),
('c0000001-0000-0000-0000-000000000006', 'DataInsights',  'Data Scientist',           '2019-02-01', NULL,         '5+ years',  'Built Spark pipelines processing 10TB daily. Created Tableau dashboards for C-suite.'),
('c0000001-0000-0000-0000-000000000007', 'MegaCloud Inc', 'Cloud Architect',          '2016-05-01', NULL,         '8+ years',  'Architected multi-region AWS infrastructure for Fortune 500 clients.'),
('c0000001-0000-0000-0000-000000000008', 'AppStudio',     'Mobile Developer',         '2020-03-01', NULL,         '4+ years',  'Shipped 5 React Native apps to App Store and Play Store with 4.8+ ratings.');

-- CANDIDATE EDUCATION
INSERT INTO candidate_education (candidate_id, institution, degree, field_of_study, graduation_year) VALUES
('c0000001-0000-0000-0000-000000000001', 'Stanford University',          'B.S.',  'Computer Science',          2018),
('c0000001-0000-0000-0000-000000000002', 'UT Austin',                    'B.S.',  'Software Engineering',      2019),
('c0000001-0000-0000-0000-000000000003', 'MIT',                          'M.S.',  'Artificial Intelligence',   2019),
('c0000001-0000-0000-0000-000000000004', 'University of Washington',     'B.S.',  'Information Systems',       2017),
('c0000001-0000-0000-0000-000000000005', 'Harvard University',           'B.S.',  'Computer Science',          2021),
('c0000001-0000-0000-0000-000000000006', 'University of Chicago',        'M.S.',  'Data Science',              2019),
('c0000001-0000-0000-0000-000000000007', 'University of Toronto',        'B.Eng.','Electrical Engineering',    2016),
('c0000001-0000-0000-0000-000000000008', 'UCLA',                         'B.S.',  'Computer Science',          2020);

-- CANDIDATE PROJECTS
INSERT INTO candidate_projects (candidate_id, title, description, technologies_used) VALUES
('c0000001-0000-0000-0000-000000000001', 'Design System Library',   'Built a reusable component library used across 5 products.',         '["React","TypeScript","Storybook","Tailwind CSS"]'),
('c0000001-0000-0000-0000-000000000002', 'Cloud Cost Optimizer',    'Tool that analyzes AWS spend and suggests savings automatically.',    '["Python","AWS Lambda","React","PostgreSQL"]'),
('c0000001-0000-0000-0000-000000000003', 'Resume Parser AI',        'NLP pipeline that extracts structured data from PDF resumes.',       '["Python","spaCy","TensorFlow","FastAPI"]'),
('c0000001-0000-0000-0000-000000000004', 'K8s Auto-Scaler',         'Custom Kubernetes operator for predictive pod auto-scaling.',        '["Go","Kubernetes","Prometheus","Grafana"]'),
('c0000001-0000-0000-0000-000000000005', 'Payment Microservice',    'High-throughput gRPC payment service with sub-10ms latency.',        '["Go","gRPC","Redis","PostgreSQL"]'),
('c0000001-0000-0000-0000-000000000006', 'Real-time Analytics Dashboard', 'Streaming dashboard for e-commerce KPIs using Spark Streaming.','["Python","Apache Spark","Kafka","Tableau"]'),
('c0000001-0000-0000-0000-000000000007', 'Multi-Cloud Migration',   'Migrated monolith to microservices across AWS and GCP.',             '["Terraform","Docker","Kubernetes","AWS","GCP"]'),
('c0000001-0000-0000-0000-000000000008', 'Fitness Tracker App',     'Cross-platform mobile app with 50k+ downloads.',                    '["React Native","Firebase","TypeScript","Redux"]');

-- CANDIDATE CERTIFICATIONS
INSERT INTO candidate_certifications (candidate_id, name, issuing_org, issue_date, expiry_date) VALUES
('c0000001-0000-0000-0000-000000000004', 'Certified Kubernetes Administrator',  'CNCF',   '2022-01-15', '2025-01-15'),
('c0000001-0000-0000-0000-000000000007', 'AWS Solutions Architect Professional', 'Amazon', '2021-06-01', '2024-06-01'),
('c0000001-0000-0000-0000-000000000007', 'Google Cloud Professional Architect',  'Google', '2022-03-10', '2025-03-10'),
('c0000001-0000-0000-0000-000000000003', 'TensorFlow Developer Certificate',     'Google', '2021-09-20', NULL),
('c0000001-0000-0000-0000-000000000002', 'AWS Developer Associate',              'Amazon', '2022-11-05', '2025-11-05');

-- JOB DESCRIPTIONS
INSERT INTO job_descriptions (id, title, company, description, required_skills, preferred_skills, location, employment_type, job_role) VALUES
('d1000001-0000-0000-0000-000000000001', 'Senior Frontend Engineer',  'TechCorp',    'Build next-gen React dashboards for our SaaS platform.',          '["React","TypeScript","Next.js"]',          '["GraphQL","Tailwind CSS","Testing"]',    'Remote',          'Full-time', 'Frontend Developer'),
('d1000001-0000-0000-0000-000000000002', 'ML Engineer',               'AI Labs',     'Train and deploy NLP models at scale using TensorFlow.',          '["Python","TensorFlow","MLOps"]',           '["Kubernetes","Spark","PyTorch"]',        'San Francisco, CA','Full-time', 'Data Scientist'),
('d1000001-0000-0000-0000-000000000003', 'Full Stack Developer',      'StartupXYZ',  'Own the full product stack from API to UI.',                      '["Python","React","AWS"]',                  '["Docker","CI/CD","PostgreSQL"]',         'Austin, TX',      'Full-time', 'Full Stack Developer'),
('d1000001-0000-0000-0000-000000000004', 'DevOps Lead',               'CloudScale',  'Lead our platform reliability and deployment automation.',         '["Kubernetes","Terraform","AWS"]',          '["GCP","Monitoring","Ansible"]',          'Remote',          'Full-time', 'DevOps Engineer'),
('d1000001-0000-0000-0000-000000000005', 'Backend Engineer Go',       'FinTechCo',   'Build high-performance microservices for financial transactions.',  '["Go","gRPC","PostgreSQL"]',                '["Redis","Kafka","Docker"]',              'Boston, MA',      'Full-time', 'Backend Developer'),
('d1000001-0000-0000-0000-000000000006', 'Data Scientist',            'DataInsights','Analyze large datasets and build predictive models.',              '["Python","SQL","Apache Spark"]',           '["Tableau","Kafka","Airflow"]',           'Chicago, IL',     'Full-time', 'Data Scientist'),
('d1000001-0000-0000-0000-000000000007', 'Cloud Architect',           'MegaCloud',   'Design and implement enterprise cloud infrastructure.',            '["AWS","Terraform","Docker"]',              '["GCP","Kubernetes","CI/CD"]',            'Remote',          'Contract', 'DevOps Engineer'),
('d1000001-0000-0000-0000-000000000008', 'Mobile Developer',          'AppStudio',   'Build cross-platform mobile apps for iOS and Android.',            '["React Native","TypeScript","Firebase"]',  '["Swift","Redux","Jest"]',               'Los Angeles, CA', 'Full-time', 'Mobile Developer')
ON CONFLICT DO NOTHING;

-- CANDIDATE MATCHES
INSERT INTO candidate_matches (candidate_id, job_id, match_score, missing_skills, recommended_skills) VALUES
('c0000001-0000-0000-0000-000000000001', 'd1000001-0000-0000-0000-000000000001', 94.00, '[]',                        '["Testing","Storybook"]'),
('c0000001-0000-0000-0000-000000000002', 'd1000001-0000-0000-0000-000000000003', 87.00, '["CI/CD"]',                 '["Docker","Terraform"]'),
('c0000001-0000-0000-0000-000000000003', 'd1000001-0000-0000-0000-000000000002', 91.00, '[]',                        '["Spark","Kubeflow"]'),
('c0000001-0000-0000-0000-000000000004', 'd1000001-0000-0000-0000-000000000004', 96.00, '[]',                        '["GCP","Monitoring"]'),
('c0000001-0000-0000-0000-000000000005', 'd1000001-0000-0000-0000-000000000005', 89.00, '["Kafka"]',                 '["Redis","Docker"]'),
('c0000001-0000-0000-0000-000000000006', 'd1000001-0000-0000-0000-000000000006', 85.00, '["Airflow"]',               '["Kafka","dbt"]'),
('c0000001-0000-0000-0000-000000000007', 'd1000001-0000-0000-0000-000000000007', 98.00, '[]',                        '["Azure"]'),
('c0000001-0000-0000-0000-000000000008', 'd1000001-0000-0000-0000-000000000008', 92.00, '[]',                        '["Jest","Detox"]'),
-- Cross matches
('c0000001-0000-0000-0000-000000000002', 'd1000001-0000-0000-0000-000000000001', 72.00, '["TypeScript","Next.js"]',  '["GraphQL"]'),
('c0000001-0000-0000-0000-000000000003', 'd1000001-0000-0000-0000-000000000003', 68.00, '["React"]',                 '["Docker","AWS"]'),
('c0000001-0000-0000-0000-000000000004', 'd1000001-0000-0000-0000-000000000007', 88.00, '["GCP"]',                   '["Azure"]'),
('c0000001-0000-0000-0000-000000000007', 'd1000001-0000-0000-0000-000000000004', 90.00, '[]',                        '["Ansible"]')
ON CONFLICT (candidate_id, job_id) DO NOTHING;

-- SKILL TAXONOMY
INSERT INTO skill_taxonomy (skill_name, category, aliases) VALUES
('React',          'Frontend Framework',    '["ReactJS","React.js"]'),
('TypeScript',     'Programming Language',  '["TS","ts"]'),
('Next.js',        'Frontend Framework',    '["NextJS","Next"]'),
('GraphQL',        'API Technology',        '["gql"]'),
('Python',         'Programming Language',  '["python3","py"]'),
('TensorFlow',     'ML Framework',          '["TF","tf2"]'),
('PyTorch',        'ML Framework',          '["torch"]'),
('MLOps',          'Domain',               '["ml ops","ml operations"]'),
('Kubernetes',     'DevOps Tool',           '["K8s","k8s"]'),
('Terraform',      'Infrastructure Tool',   '["tf","IaC"]'),
('AWS',            'Cloud Platform',        '["Amazon Web Services","amazon aws"]'),
('GCP',            'Cloud Platform',        '["Google Cloud","Google Cloud Platform"]'),
('Docker',         'DevOps Tool',           '["docker container","containerization"]'),
('CI/CD',          'Domain',               '["continuous integration","continuous deployment"]'),
('Go',             'Programming Language',  '["Golang","golang"]'),
('PostgreSQL',     'Database',             '["postgres","psql"]'),
('gRPC',           'API Technology',        '["grpc","protobuf"]'),
('Redis',          'Database',             '["redis cache"]'),
('SQL',            'Database',             '["structured query language"]'),
('Apache Spark',   'Data Engineering',      '["Spark","pyspark"]'),
('Tableau',        'Data Visualization',    '["tableau desktop"]'),
('React Native',   'Mobile Framework',      '["RN","react-native"]'),
('Swift',          'Programming Language',  '["swift ios","apple swift"]'),
('Firebase',       'Backend Service',       '["google firebase","firestore"]'),
('Team Leadership','Soft Skill',            '["leadership","team lead","people management"]')
ON CONFLICT (skill_name) DO NOTHING;
