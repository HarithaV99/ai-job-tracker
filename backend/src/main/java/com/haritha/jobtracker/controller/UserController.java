package com.haritha.jobtracker.controller;

import com.haritha.jobtracker.dto.DTOs.*;
import com.haritha.jobtracker.model.User;
import com.haritha.jobtracker.service.AIAnalysisService;
import com.haritha.jobtracker.service.UserService;
import lombok.*;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/user")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class UserController {

    private final UserService userService;
    private final AIAnalysisService aiService;

    @GetMapping("/profile")
    public ResponseEntity<?> getProfile(Authentication auth) {
        User user = userService.getUserByEmail(auth.getName());
        return ResponseEntity.ok(UserResponse.builder()
                .id(user.getId())
                .name(user.getName())
                .email(user.getEmail())
                .hasResume(user.getResumeText() != null && !user.getResumeText().isBlank())
                .build());
    }

    @PutMapping("/resume")
    public ResponseEntity<String> updateResume(
            Authentication auth, @RequestBody ResumeUpdateRequest req) {
        userService.updateResume(auth.getName(), req.getResumeText());
        return ResponseEntity.ok("Resume updated successfully! AI analysis will use this for future applications.");
    }

    @PostMapping("/analyze")
    public ResponseEntity<AIAnalysisResponse> analyzeJob(
            Authentication auth, @RequestBody AIAnalysisRequest req) {
        User user = userService.getUserByEmail(auth.getName());
        String resume = req.getResumeText() != null ? req.getResumeText() : user.getResumeText();
        AIAnalysisResponse response = aiService.analyzeJobFit(req.getJobDescription(), resume);
        return ResponseEntity.ok(response);
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    static class UserResponse {
        private Long id;
        private String name;
        private String email;
        private boolean hasResume;
    }
}
