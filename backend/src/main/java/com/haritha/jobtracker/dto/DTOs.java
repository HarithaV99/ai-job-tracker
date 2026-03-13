package com.haritha.jobtracker.dto;

import com.haritha.jobtracker.model.JobApplication.ApplicationStatus;
import lombok.*;
import java.time.LocalDate;
import java.time.LocalDateTime;

public class DTOs {

    // ── Auth ──────────────────────────────────────────────────
    @Data @NoArgsConstructor @AllArgsConstructor
    public static class RegisterRequest {
        private String name;
        private String email;
        private String password;
    }

    @Data @NoArgsConstructor @AllArgsConstructor
    public static class LoginRequest {
        private String email;
        private String password;
    }

    @Data @Builder @NoArgsConstructor @AllArgsConstructor
    public static class AuthResponse {
        private String token;
        private String name;
        private String email;
        private String message;
    }

    // ── Job Application ───────────────────────────────────────
    @Data @NoArgsConstructor @AllArgsConstructor
    public static class JobApplicationRequest {
        private String companyName;
        private String jobTitle;
        private String jobUrl;
        private String location;
        private String salaryRange;
        private String jobDescription;
        private ApplicationStatus status;
        private LocalDate appliedDate;
        private LocalDate followUpDate;
        private LocalDate interviewDate;
        private String notes;
    }

    @Data @Builder @NoArgsConstructor @AllArgsConstructor
    public static class JobApplicationResponse {
        private Long id;
        private String companyName;
        private String jobTitle;
        private String jobUrl;
        private String location;
        private String salaryRange;
        private String jobDescription;
        private ApplicationStatus status;
        private LocalDate appliedDate;
        private LocalDate followUpDate;
        private LocalDate interviewDate;
        private String aiMatchAnalysis;
        private Integer matchScore;
        private String aiCoverLetter;
        private String missingSkills;
        private String notes;
        private LocalDateTime createdAt;
    }

    // ── AI Analysis ───────────────────────────────────────────
    @Data @NoArgsConstructor @AllArgsConstructor
    public static class AIAnalysisRequest {
        private String jobDescription;
        private String resumeText;
    }

    @Data @Builder @NoArgsConstructor @AllArgsConstructor
    public static class AIAnalysisResponse {
        private Integer matchScore;
        private String matchAnalysis;
        private String missingSkills;
        private String recommendations;
        private String coverLetter;
    }

    // ── Dashboard Stats ───────────────────────────────────────
    @Data @Builder @NoArgsConstructor @AllArgsConstructor
    public static class DashboardStats {
        private long totalApplications;
        private long applied;
        private long interviews;
        private long offers;
        private long rejected;
        private long wishlist;
        private double averageMatchScore;
        private String topMissingSkill;
    }

    // ── Resume Update ─────────────────────────────────────────
    @Data @NoArgsConstructor @AllArgsConstructor
    public static class ResumeUpdateRequest {
        private String resumeText;
    }
}
