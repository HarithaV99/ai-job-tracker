package com.haritha.jobtracker.controller;

import com.haritha.jobtracker.dto.DTOs.*;
import com.haritha.jobtracker.model.JobApplication.ApplicationStatus;
import com.haritha.jobtracker.service.JobApplicationService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/applications")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class JobApplicationController {

    private final JobApplicationService jobService;

    @PostMapping
    public ResponseEntity<JobApplicationResponse> create(
            Authentication auth, @RequestBody JobApplicationRequest req) {
        return ResponseEntity.ok(jobService.createApplication(auth.getName(), req));
    }

    @GetMapping
    public ResponseEntity<List<JobApplicationResponse>> getAll(Authentication auth) {
        return ResponseEntity.ok(jobService.getAllApplications(auth.getName()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<JobApplicationResponse> getById(Authentication auth, @PathVariable Long id) {
        return ResponseEntity.ok(jobService.getApplicationById(auth.getName(), id));
    }

    @PutMapping("/{id}")
    public ResponseEntity<JobApplicationResponse> update(
            Authentication auth, @PathVariable Long id, @RequestBody JobApplicationRequest req) {
        return ResponseEntity.ok(jobService.updateApplication(auth.getName(), id, req));
    }

    @PutMapping("/{id}/status")
    public ResponseEntity<JobApplicationResponse> updateStatus(
            Authentication auth, @PathVariable Long id, @RequestParam ApplicationStatus status) {
        return ResponseEntity.ok(jobService.updateStatus(auth.getName(), id, status));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<String> delete(Authentication auth, @PathVariable Long id) {
        jobService.deleteApplication(auth.getName(), id);
        return ResponseEntity.ok("Application deleted successfully");
    }

    @GetMapping("/dashboard")
    public ResponseEntity<DashboardStats> getDashboard(Authentication auth) {
        return ResponseEntity.ok(jobService.getDashboardStats(auth.getName()));
    }
}
