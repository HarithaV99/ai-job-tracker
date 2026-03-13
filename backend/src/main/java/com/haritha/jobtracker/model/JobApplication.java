package com.haritha.jobtracker.model;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "job_applications")
@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class JobApplication {

    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(nullable = false)
    private String companyName;

    @Column(nullable = false)
    private String jobTitle;

    private String jobUrl;
    private String location;
    private String salaryRange;

    @Column(columnDefinition = "TEXT")
    private String jobDescription;

    @Enumerated(EnumType.STRING)
    @Builder.Default
    private ApplicationStatus status = ApplicationStatus.APPLIED;

    private LocalDate appliedDate;
    private LocalDate followUpDate;
    private LocalDate interviewDate;

    // AI-generated fields
    @Column(columnDefinition = "TEXT")
    private String aiMatchAnalysis;

    private Integer matchScore; // 0-100

    @Column(columnDefinition = "TEXT")
    private String aiCoverLetter;

    @Column(columnDefinition = "TEXT")
    private String missingSkills;

    @Column(columnDefinition = "TEXT")
    private String notes;

    @Builder.Default
    private LocalDateTime createdAt = LocalDateTime.now();

    @Builder.Default
    private LocalDateTime updatedAt = LocalDateTime.now();

    public enum ApplicationStatus {
        WISHLIST, APPLIED, PHONE_SCREEN, INTERVIEW, TECHNICAL, OFFER, REJECTED, WITHDRAWN
    }
}
