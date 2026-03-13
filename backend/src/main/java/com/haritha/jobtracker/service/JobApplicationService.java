package com.haritha.jobtracker.service;

import com.haritha.jobtracker.dto.DTOs.*;
import com.haritha.jobtracker.model.JobApplication;
import com.haritha.jobtracker.model.JobApplication.ApplicationStatus;
import com.haritha.jobtracker.model.User;
import com.haritha.jobtracker.repository.JobApplicationRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class JobApplicationService {

    private final JobApplicationRepository jobRepo;
    private final AIAnalysisService aiService;
    private final UserService userService;

    @Transactional
    public JobApplicationResponse createApplication(String userEmail, JobApplicationRequest req) {
        User user = userService.getUserByEmail(userEmail);

        JobApplication app = JobApplication.builder()
                .user(user)
                .companyName(req.getCompanyName())
                .jobTitle(req.getJobTitle())
                .jobUrl(req.getJobUrl())
                .location(req.getLocation())
                .salaryRange(req.getSalaryRange())
                .jobDescription(req.getJobDescription())
                .status(req.getStatus() != null ? req.getStatus() : ApplicationStatus.APPLIED)
                .appliedDate(req.getAppliedDate() != null ? req.getAppliedDate() : LocalDate.now())
                .followUpDate(req.getFollowUpDate())
                .interviewDate(req.getInterviewDate())
                .notes(req.getNotes())
                .build();

        // Run AI analysis if JD is provided
        if (req.getJobDescription() != null && !req.getJobDescription().isBlank()) {
            log.info("🤖 Running AI analysis for {} at {}", req.getJobTitle(), req.getCompanyName());
            try {
                AIAnalysisResponse analysis = aiService.analyzeJobFit(
                        req.getJobDescription(),
                        user.getResumeText() != null ? user.getResumeText() : ""
                );
                app.setMatchScore(analysis.getMatchScore());
                app.setAiMatchAnalysis(analysis.getMatchAnalysis());
                app.setMissingSkills(analysis.getMissingSkills());
                app.setAiCoverLetter(analysis.getCoverLetter());
            } catch (Exception e) {
                log.warn("AI analysis skipped: {}", e.getMessage());
            }
        }

        JobApplication saved = jobRepo.save(app);
        log.info("✅ Job application saved: {} at {}", saved.getJobTitle(), saved.getCompanyName());
        return mapToResponse(saved);
    }

    public List<JobApplicationResponse> getAllApplications(String userEmail) {
        User user = userService.getUserByEmail(userEmail);
        return jobRepo.findByUserIdOrderByCreatedAtDesc(user.getId())
                .stream().map(this::mapToResponse).collect(Collectors.toList());
    }

    public JobApplicationResponse getApplicationById(String userEmail, Long id) {
        User user = userService.getUserByEmail(userEmail);
        JobApplication app = jobRepo.findByIdAndUserId(id, user.getId())
                .orElseThrow(() -> new RuntimeException("Application not found"));
        return mapToResponse(app);
    }

    @Transactional
    public JobApplicationResponse updateApplication(String userEmail, Long id, JobApplicationRequest req) {
        User user = userService.getUserByEmail(userEmail);
        JobApplication app = jobRepo.findByIdAndUserId(id, user.getId())
                .orElseThrow(() -> new RuntimeException("Application not found"));

        app.setCompanyName(req.getCompanyName());
        app.setJobTitle(req.getJobTitle());
        app.setJobUrl(req.getJobUrl());
        app.setLocation(req.getLocation());
        app.setSalaryRange(req.getSalaryRange());
        app.setStatus(req.getStatus());
        app.setFollowUpDate(req.getFollowUpDate());
        app.setInterviewDate(req.getInterviewDate());
        app.setNotes(req.getNotes());
        app.setUpdatedAt(LocalDateTime.now());

        return mapToResponse(jobRepo.save(app));
    }

    @Transactional
    public JobApplicationResponse updateStatus(String userEmail, Long id, ApplicationStatus status) {
        User user = userService.getUserByEmail(userEmail);
        JobApplication app = jobRepo.findByIdAndUserId(id, user.getId())
                .orElseThrow(() -> new RuntimeException("Application not found"));
        app.setStatus(status);
        app.setUpdatedAt(LocalDateTime.now());
        return mapToResponse(jobRepo.save(app));
    }

    public void deleteApplication(String userEmail, Long id) {
        User user = userService.getUserByEmail(userEmail);
        JobApplication app = jobRepo.findByIdAndUserId(id, user.getId())
                .orElseThrow(() -> new RuntimeException("Application not found"));
        jobRepo.delete(app);
    }

    public DashboardStats getDashboardStats(String userEmail) {
        User user = userService.getUserByEmail(userEmail);
        Long uid = user.getId();
        Double avg = jobRepo.findAverageMatchScoreByUserId(uid);

        return DashboardStats.builder()
                .totalApplications(jobRepo.countByUserId(uid))
                .applied(jobRepo.countByUserIdAndStatus(uid, ApplicationStatus.APPLIED))
                .interviews(jobRepo.countByUserIdAndStatus(uid, ApplicationStatus.INTERVIEW) +
                           jobRepo.countByUserIdAndStatus(uid, ApplicationStatus.PHONE_SCREEN) +
                           jobRepo.countByUserIdAndStatus(uid, ApplicationStatus.TECHNICAL))
                .offers(jobRepo.countByUserIdAndStatus(uid, ApplicationStatus.OFFER))
                .rejected(jobRepo.countByUserIdAndStatus(uid, ApplicationStatus.REJECTED))
                .wishlist(jobRepo.countByUserIdAndStatus(uid, ApplicationStatus.WISHLIST))
                .averageMatchScore(avg != null ? Math.round(avg * 10.0) / 10.0 : 0.0)
                .build();
    }

    private JobApplicationResponse mapToResponse(JobApplication app) {
        return JobApplicationResponse.builder()
                .id(app.getId())
                .companyName(app.getCompanyName())
                .jobTitle(app.getJobTitle())
                .jobUrl(app.getJobUrl())
                .location(app.getLocation())
                .salaryRange(app.getSalaryRange())
                .jobDescription(app.getJobDescription())
                .status(app.getStatus())
                .appliedDate(app.getAppliedDate())
                .followUpDate(app.getFollowUpDate())
                .interviewDate(app.getInterviewDate())
                .aiMatchAnalysis(app.getAiMatchAnalysis())
                .matchScore(app.getMatchScore())
                .aiCoverLetter(app.getAiCoverLetter())
                .missingSkills(app.getMissingSkills())
                .notes(app.getNotes())
                .createdAt(app.getCreatedAt())
                .build();
    }
}
