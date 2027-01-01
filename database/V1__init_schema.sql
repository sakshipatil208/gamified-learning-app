-- ============================================================================
-- EDUQUEST - THE LEARNING UNIVERSE
-- Normalized MySQL 8+ Database Schema (V1)
-- Covers Nursery to 10th Standard | Maharashtra State Board, CBSE & Extensible
-- ============================================================================

CREATE DATABASE IF NOT EXISTS eduquest CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE eduquest;

-- 1. ROLES & USERS
CREATE TABLE IF NOT EXISTS roles (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(40) NOT NULL UNIQUE,
    description VARCHAR(255)
);

CREATE TABLE IF NOT EXISTS users (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(160) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(120) NOT NULL,
    role_id BIGINT NOT NULL,
    preferred_language VARCHAR(10) NOT NULL DEFAULT 'en',
    active BOOLEAN NOT NULL DEFAULT TRUE,
    email_verified BOOLEAN NOT NULL DEFAULT FALSE,
    deleted_at DATETIME NULL,
    reset_token VARCHAR(120) NULL,
    reset_token_expiry DATETIME NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_users_role FOREIGN KEY (role_id) REFERENCES roles(id),
    INDEX idx_users_role (role_id),
    INDEX idx_users_email (email)
);

-- 2. CURRICULUM CORE HIERARCHY
CREATE TABLE IF NOT EXISTS education_boards (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    code VARCHAR(40) NOT NULL UNIQUE,
    name VARCHAR(150) NOT NULL,
    country VARCHAR(80) NOT NULL DEFAULT 'India',
    description TEXT,
    verification_status VARCHAR(30) NOT NULL DEFAULT 'PENDING_VERIFICATION',
    active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS academic_years (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    board_id BIGINT NOT NULL,
    label VARCHAR(30) NOT NULL,
    start_date DATE NULL,
    end_date DATE NULL,
    is_current BOOLEAN NOT NULL DEFAULT FALSE,
    CONSTRAINT fk_ay_board FOREIGN KEY (board_id) REFERENCES education_boards(id),
    UNIQUE KEY uk_board_year (board_id, label)
);

CREATE TABLE IF NOT EXISTS curriculum_sources (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    board_id BIGINT NOT NULL,
    academic_year_id BIGINT NULL,
    title VARCHAR(255) NOT NULL,
    source_url VARCHAR(500),
    document_type VARCHAR(50) NOT NULL DEFAULT 'OFFICIAL_SYLLABUS_PDF',
    verified_by VARCHAR(120),
    verified_at DATETIME NULL,
    notes TEXT,
    CONSTRAINT fk_cs_board FOREIGN KEY (board_id) REFERENCES education_boards(id),
    CONSTRAINT fk_cs_ay FOREIGN KEY (academic_year_id) REFERENCES academic_years(id)
);

CREATE TABLE IF NOT EXISTS curriculum_versions (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    board_id BIGINT NOT NULL,
    academic_year_id BIGINT NOT NULL,
    version_tag VARCHAR(40) NOT NULL,
    status VARCHAR(30) NOT NULL DEFAULT 'DRAFT',
    source_id BIGINT NULL,
    changelog TEXT,
    published_at DATETIME NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_cv_board FOREIGN KEY (board_id) REFERENCES education_boards(id),
    CONSTRAINT fk_cv_ay FOREIGN KEY (academic_year_id) REFERENCES academic_years(id),
    CONSTRAINT fk_cv_source FOREIGN KEY (source_id) REFERENCES curriculum_sources(id)
);

CREATE TABLE IF NOT EXISTS classes (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    code VARCHAR(30) NOT NULL UNIQUE,
    name VARCHAR(60) NOT NULL,
    display_order INT NOT NULL,
    stage VARCHAR(30) NOT NULL, -- NURSERY_UKG, PRIMARY_1_2, PRIMARY_3_5, MIDDLE_6_8, SECONDARY_9_10
    ui_mode VARCHAR(20) NOT NULL DEFAULT 'PLAYFUL' -- PLAYFUL or EXPLORER
);

CREATE TABLE IF NOT EXISTS subjects (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    board_id BIGINT NOT NULL,
    class_id BIGINT NOT NULL,
    academic_year_id BIGINT NULL,
    code VARCHAR(50) NOT NULL,
    name VARCHAR(120) NOT NULL,
    name_mr VARCHAR(120) NULL,
    name_hi VARCHAR(120) NULL,
    planet_name VARCHAR(80) NOT NULL DEFAULT 'Knowledge Planet',
    planet_color VARCHAR(20) NOT NULL DEFAULT '#6366f1',
    icon VARCHAR(40) NOT NULL DEFAULT 'book',
    description TEXT,
    verification_status VARCHAR(30) NOT NULL DEFAULT 'PENDING_VERIFICATION',
    published BOOLEAN NOT NULL DEFAULT FALSE,
    source_reference VARCHAR(255) NULL,
    INDEX idx_subjects_board_class (board_id, class_id),
    CONSTRAINT fk_sub_board FOREIGN KEY (board_id) REFERENCES education_boards(id),
    CONSTRAINT fk_sub_class FOREIGN KEY (class_id) REFERENCES classes(id),
    CONSTRAINT fk_sub_ay FOREIGN KEY (academic_year_id) REFERENCES academic_years(id)
);

CREATE TABLE IF NOT EXISTS chapters (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    subject_id BIGINT NOT NULL,
    chapter_number INT NOT NULL,
    title VARCHAR(200) NOT NULL,
    title_mr VARCHAR(200) NULL,
    title_hi VARCHAR(200) NULL,
    summary TEXT,
    verification_status VARCHAR(30) NOT NULL DEFAULT 'PENDING_VERIFICATION',
    published BOOLEAN NOT NULL DEFAULT FALSE,
    version_tag VARCHAR(40) NOT NULL DEFAULT 'v1.0',
    source_reference VARCHAR(255) NULL,
    INDEX idx_chapters_subject (subject_id),
    CONSTRAINT fk_ch_subject FOREIGN KEY (subject_id) REFERENCES subjects(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS topics (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    chapter_id BIGINT NOT NULL,
    topic_order INT NOT NULL,
    title VARCHAR(220) NOT NULL,
    title_mr VARCHAR(220) NULL,
    title_hi VARCHAR(220) NULL,
    difficulty VARCHAR(20) NOT NULL DEFAULT 'MEDIUM',
    estimated_minutes INT NOT NULL DEFAULT 20,
    verification_status VARCHAR(30) NOT NULL DEFAULT 'PENDING_VERIFICATION',
    published BOOLEAN NOT NULL DEFAULT FALSE,
    source_reference VARCHAR(255) NULL,
    INDEX idx_topics_chapter (chapter_id),
    CONSTRAINT fk_tp_chapter FOREIGN KEY (chapter_id) REFERENCES chapters(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS subtopics (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    topic_id BIGINT NOT NULL,
    subtopic_order INT NOT NULL,
    title VARCHAR(220) NOT NULL,
    description TEXT,
    verification_status VARCHAR(30) NOT NULL DEFAULT 'PENDING_VERIFICATION',
    CONSTRAINT fk_st_topic FOREIGN KEY (topic_id) REFERENCES topics(id) ON DELETE CASCADE
);

-- 3. ROLE PROFILES & RELATIONSHIPS
CREATE TABLE IF NOT EXISTS students (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL UNIQUE,
    student_code VARCHAR(20) NOT NULL UNIQUE,
    board_id BIGINT NULL,
    class_id BIGINT NULL,
    avatar_id VARCHAR(50) NOT NULL DEFAULT 'astronaut-blue',
    xp INT NOT NULL DEFAULT 0,
    coins INT NOT NULL DEFAULT 0,
    level INT NOT NULL DEFAULT 1,
    daily_time_limit_minutes INT NOT NULL DEFAULT 120,
    ai_tutor_enabled BOOLEAN NOT NULL DEFAULT TRUE,
    notifications_enabled BOOLEAN NOT NULL DEFAULT TRUE,
    parental_consent_given BOOLEAN NOT NULL DEFAULT FALSE,
    city_state_json LONGTEXT NULL,
    CONSTRAINT fk_stu_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT fk_stu_board FOREIGN KEY (board_id) REFERENCES education_boards(id),
    CONSTRAINT fk_stu_class FOREIGN KEY (class_id) REFERENCES classes(id)
);

CREATE TABLE IF NOT EXISTS parents (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL UNIQUE,
    phone_optional VARCHAR(30) NULL,
    CONSTRAINT fk_par_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS teachers (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL UNIQUE,
    specialization VARCHAR(120) NULL,
    school_name VARCHAR(180) NULL,
    CONSTRAINT fk_tea_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS parent_child_links (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    parent_id BIGINT NOT NULL,
    student_id BIGINT NOT NULL,
    verified BOOLEAN NOT NULL DEFAULT TRUE,
    relationship_label VARCHAR(40) NOT NULL DEFAULT 'Parent',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY uk_parent_student (parent_id, student_id),
    CONSTRAINT fk_pcl_parent FOREIGN KEY (parent_id) REFERENCES parents(id) ON DELETE CASCADE,
    CONSTRAINT fk_pcl_student FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE
);

-- 4. LEARNING CONTENT (20-SECTION TOPIC ENGINE)
CREATE TABLE IF NOT EXISTS lessons (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    topic_id BIGINT NOT NULL UNIQUE,
    introduction TEXT,
    objectives_json LONGTEXT,
    simple_explanation LONGTEXT,
    detailed_explanation LONGTEXT,
    visual_explanation LONGTEXT,
    animation_config_json LONGTEXT,
    real_life_examples_json LONGTEXT,
    definitions_json LONGTEXT,
    formulas_json LONGTEXT,
    step_by_step_examples_json LONGTEXT,
    interactive_activity_json LONGTEXT,
    easy_questions_json LONGTEXT,
    medium_questions_json LONGTEXT,
    advanced_questions_json LONGTEXT,
    topic_challenge_json LONGTEXT,
    flashcards_json LONGTEXT,
    worksheet_json LONGTEXT,
    common_mistakes_json LONGTEXT,
    summary TEXT,
    translations_json LONGTEXT,
    verification_status VARCHAR(30) NOT NULL DEFAULT 'PENDING_VERIFICATION',
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_lesson_topic FOREIGN KEY (topic_id) REFERENCES topics(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS learning_resources (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    topic_id BIGINT NOT NULL,
    title VARCHAR(200) NOT NULL,
    resource_type VARCHAR(30) NOT NULL, -- VIDEO, AUDIO, IMAGE, DIAGRAM, PDF, WORKSHEET, INTERACTIVE
    url VARCHAR(500) NOT NULL,
    language VARCHAR(10) NOT NULL DEFAULT 'en',
    description TEXT,
    CONSTRAINT fk_res_topic FOREIGN KEY (topic_id) REFERENCES topics(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS learning_activities (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    topic_id BIGINT NOT NULL,
    game_module VARCHAR(60) NOT NULL,
    title VARCHAR(200) NOT NULL,
    config_json LONGTEXT,
    xp_reward INT NOT NULL DEFAULT 30,
    coin_reward INT NOT NULL DEFAULT 15,
    CONSTRAINT fk_act_topic FOREIGN KEY (topic_id) REFERENCES topics(id) ON DELETE CASCADE
);

-- 5. QUIZZES & EXAMINATIONS
CREATE TABLE IF NOT EXISTS quizzes (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(200) NOT NULL,
    quiz_type VARCHAR(40) NOT NULL DEFAULT 'TOPIC_QUIZ', -- TOPIC_QUIZ, CHAPTER_TEST, SUBJECT_EXAM, WEEKLY, MONTHLY, MOCK, BOARD_PREP
    board_id BIGINT NULL,
    class_id BIGINT NULL,
    subject_id BIGINT NULL,
    chapter_id BIGINT NULL,
    topic_id BIGINT NULL,
    duration_minutes INT NOT NULL DEFAULT 15,
    total_marks INT NOT NULL DEFAULT 10,
    passing_percentage INT NOT NULL DEFAULT 40,
    published BOOLEAN NOT NULL DEFAULT TRUE,
    created_by_user_id BIGINT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_q_subject FOREIGN KEY (subject_id) REFERENCES subjects(id) ON DELETE SET NULL,
    CONSTRAINT fk_q_topic FOREIGN KEY (topic_id) REFERENCES topics(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS questions (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    quiz_id BIGINT NOT NULL,
    question_type VARCHAR(30) NOT NULL DEFAULT 'MCQ', -- MCQ, TRUE_FALSE, FILL_BLANK, MATCH, SHORT_ANSWER, LONG_ANSWER, DIAGRAM
    difficulty VARCHAR(20) NOT NULL DEFAULT 'MEDIUM',
    prompt TEXT NOT NULL,
    options_json LONGTEXT NULL,
    correct_answer TEXT NOT NULL,
    explanation TEXT,
    marks INT NOT NULL DEFAULT 2,
    topic_tag VARCHAR(120) NULL,
    CONSTRAINT fk_qn_quiz FOREIGN KEY (quiz_id) REFERENCES quizzes(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS answers (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    attempt_id BIGINT NOT NULL,
    question_id BIGINT NOT NULL,
    submitted_answer TEXT,
    is_correct BOOLEAN NOT NULL DEFAULT FALSE,
    marks_awarded INT NOT NULL DEFAULT 0,
    CONSTRAINT fk_ans_question FOREIGN KEY (question_id) REFERENCES questions(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS student_attempts (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    student_id BIGINT NOT NULL,
    quiz_id BIGINT NOT NULL,
    marks_obtained INT NOT NULL DEFAULT 0,
    total_marks INT NOT NULL DEFAULT 0,
    percentage DOUBLE NOT NULL DEFAULT 0,
    correct_count INT NOT NULL DEFAULT 0,
    incorrect_count INT NOT NULL DEFAULT 0,
    time_taken_seconds INT NOT NULL DEFAULT 0,
    suggested_revision_json LONGTEXT NULL,
    xp_awarded INT NOT NULL DEFAULT 0,
    coins_awarded INT NOT NULL DEFAULT 0,
    submitted_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_att_student (student_id),
    CONSTRAINT fk_att_student FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE,
    CONSTRAINT fk_att_quiz FOREIGN KEY (quiz_id) REFERENCES quizzes(id) ON DELETE CASCADE
);

-- 6. PROGRESS & MASTERY (SEPARATE FROM OPENING A LESSON)
CREATE TABLE IF NOT EXISTS student_progress (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    student_id BIGINT NOT NULL,
    topic_id BIGINT NOT NULL,
    lesson_opened BOOLEAN NOT NULL DEFAULT FALSE,
    lesson_completed BOOLEAN NOT NULL DEFAULT FALSE,
    time_spent_seconds INT NOT NULL DEFAULT 0,
    sections_completed_json TEXT NULL,
    last_accessed_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY uk_stu_topic_prog (student_id, topic_id),
    CONSTRAINT fk_sp_student FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE,
    CONSTRAINT fk_sp_topic FOREIGN KEY (topic_id) REFERENCES topics(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS topic_mastery (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    student_id BIGINT NOT NULL,
    topic_id BIGINT NOT NULL,
    mastery_score DOUBLE NOT NULL DEFAULT 0, -- 0..100 verified via activities & quizzes
    mastery_level VARCHAR(25) NOT NULL DEFAULT 'NOT_STARTED', -- NOT_STARTED, EXPLORING, PRACTICING, MASTERED
    best_quiz_percentage DOUBLE NOT NULL DEFAULT 0,
    attempts_count INT NOT NULL DEFAULT 0,
    next_revision_at DATETIME NULL,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY uk_stu_topic_mastery (student_id, topic_id),
    CONSTRAINT fk_tm_student FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE,
    CONSTRAINT fk_tm_topic FOREIGN KEY (topic_id) REFERENCES topics(id) ON DELETE CASCADE
);

-- 7. CLASSROOMS & ASSIGNMENTS
CREATE TABLE IF NOT EXISTS classrooms (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    teacher_id BIGINT NOT NULL,
    name VARCHAR(120) NOT NULL,
    invite_code VARCHAR(16) NOT NULL UNIQUE,
    board_id BIGINT NULL,
    class_id BIGINT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_cr_teacher FOREIGN KEY (teacher_id) REFERENCES teachers(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS classroom_students (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    classroom_id BIGINT NOT NULL,
    student_id BIGINT NOT NULL,
    joined_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY uk_cs_pair (classroom_id, student_id),
    CONSTRAINT fk_cs_classroom FOREIGN KEY (classroom_id) REFERENCES classrooms(id) ON DELETE CASCADE,
    CONSTRAINT fk_cs_student FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS assignments (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    classroom_id BIGINT NOT NULL,
    teacher_id BIGINT NOT NULL,
    title VARCHAR(200) NOT NULL,
    description TEXT,
    assignment_type VARCHAR(30) NOT NULL DEFAULT 'LESSON', -- LESSON, HOMEWORK, QUIZ
    topic_id BIGINT NULL,
    quiz_id BIGINT NULL,
    due_date DATE NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_as_classroom FOREIGN KEY (classroom_id) REFERENCES classrooms(id) ON DELETE CASCADE,
    CONSTRAINT fk_as_teacher FOREIGN KEY (teacher_id) REFERENCES teachers(id) ON DELETE CASCADE
);

-- 8. GAMIFICATION & REWARDS (ANTI-CHEAT SERVER-SIDE)
CREATE TABLE IF NOT EXISTS rewards (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    student_id BIGINT NOT NULL,
    source_type VARCHAR(40) NOT NULL, -- QUIZ, GAME, LESSON_COMPLETE, MISSION, FLASHCARD
    source_key VARCHAR(120) NOT NULL, -- idempotency/anti-cheat key
    xp_delta INT NOT NULL DEFAULT 0,
    coin_delta INT NOT NULL DEFAULT 0,
    reason VARCHAR(255),
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_rewards_student (student_id),
    CONSTRAINT fk_rew_student FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS achievements (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    code VARCHAR(60) NOT NULL UNIQUE,
    title VARCHAR(120) NOT NULL,
    description VARCHAR(255),
    icon VARCHAR(40) NOT NULL DEFAULT 'trophy',
    category VARCHAR(40) NOT NULL DEFAULT 'LEARNING',
    xp_reward INT NOT NULL DEFAULT 50,
    coin_reward INT NOT NULL DEFAULT 25
);

CREATE TABLE IF NOT EXISTS student_achievements (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    student_id BIGINT NOT NULL,
    achievement_id BIGINT NOT NULL,
    unlocked_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY uk_sa_pair (student_id, achievement_id),
    CONSTRAINT fk_sa_student FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE,
    CONSTRAINT fk_sa_ach FOREIGN KEY (achievement_id) REFERENCES achievements(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS missions (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    code VARCHAR(60) NOT NULL UNIQUE,
    title VARCHAR(150) NOT NULL,
    description VARCHAR(255),
    mission_type VARCHAR(25) NOT NULL DEFAULT 'DAILY', -- DAILY, WEEKLY, MONTHLY
    target_count INT NOT NULL DEFAULT 1,
    xp_reward INT NOT NULL DEFAULT 40,
    coin_reward INT NOT NULL DEFAULT 20,
    action_type VARCHAR(40) NOT NULL DEFAULT 'TOPIC_STUDY'
);

CREATE TABLE IF NOT EXISTS mission_progress (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    student_id BIGINT NOT NULL,
    mission_id BIGINT NOT NULL,
    current_count INT NOT NULL DEFAULT 0,
    completed BOOLEAN NOT NULL DEFAULT FALSE,
    period_key VARCHAR(20) NOT NULL,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY uk_mp_unique (student_id, mission_id, period_key),
    CONSTRAINT fk_mp_student FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE,
    CONSTRAINT fk_mp_mission FOREIGN KEY (mission_id) REFERENCES missions(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS learning_streaks (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    student_id BIGINT NOT NULL UNIQUE,
    current_streak INT NOT NULL DEFAULT 0,
    longest_streak INT NOT NULL DEFAULT 0,
    last_activity_date DATE NULL,
    CONSTRAINT fk_ls_student FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE
);

-- 9. AI CONVERSATIONS, NOTIFICATIONS, CONSENT & AUDIT
CREATE TABLE IF NOT EXISTS ai_conversations (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    student_id BIGINT NOT NULL,
    topic_id BIGINT NULL,
    language VARCHAR(10) NOT NULL DEFAULT 'en',
    role VARCHAR(20) NOT NULL, -- USER, ASSISTANT
    message LONGTEXT NOT NULL,
    safety_flag VARCHAR(30) NOT NULL DEFAULT 'SAFE',
    provider_used VARCHAR(40) NOT NULL DEFAULT 'local-safe-tutor',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_ai_student (student_id),
    CONSTRAINT fk_ai_student FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS notifications (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    title VARCHAR(180) NOT NULL,
    body TEXT NOT NULL,
    category VARCHAR(40) NOT NULL DEFAULT 'INFO', -- MISSION, ASSIGNMENT, ACHIEVEMENT, REPORT, ANNOUNCEMENT, REVISION
    is_read BOOLEAN NOT NULL DEFAULT FALSE,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_notif_user (user_id),
    CONSTRAINT fk_notif_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS consent_records (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    consent_type VARCHAR(60) NOT NULL, -- DPDP_PARENTAL_CONSENT, AI_TUTOR_CONSENT, NOTIFICATIONS_CONSENT, ANALYTICS_CONSENT
    granted BOOLEAN NOT NULL,
    recorded_by_user_id BIGINT NULL,
    recorded_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    notes VARCHAR(255),
    CONSTRAINT fk_cr_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS audit_logs (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NULL,
    actor_email VARCHAR(160) NULL,
    action VARCHAR(80) NOT NULL,
    entity_type VARCHAR(60) NULL,
    entity_id VARCHAR(60) NULL,
    details TEXT NULL,
    ip_address VARCHAR(60) NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_audit_action (action),
    INDEX idx_audit_created (created_at)
);
