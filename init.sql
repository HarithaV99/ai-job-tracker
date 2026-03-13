-- AI Job Tracker - Database Initialization
-- Author: Haritha Vankayalapati

-- Users table is auto-created by JPA/Hibernate
-- This file seeds demo data for development

-- Demo user (password: demo123)
INSERT INTO users (name, email, password, resume_text, created_at)
VALUES (
  'Haritha Vankayalapati',
  'demo@haritha.com',
  '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2uheWG/igi.',
  'Java Full Stack Developer with 3+ years experience. Skills: Java, Spring Boot, React, AWS, Docker, Kubernetes, PostgreSQL, Apache Kafka, Microservices, REST APIs.',
  NOW()
) ON CONFLICT (email) DO NOTHING;
