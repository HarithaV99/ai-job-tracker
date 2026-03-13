package com.haritha.jobtracker.service;

import com.haritha.jobtracker.dto.DTOs.*;
import com.haritha.jobtracker.model.User;
import com.haritha.jobtracker.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public AuthResponse register(RegisterRequest req) {
        if (userRepository.existsByEmail(req.getEmail())) {
            throw new RuntimeException("Email already registered");
        }
        User user = User.builder()
                .name(req.getName())
                .email(req.getEmail())
                .password(passwordEncoder.encode(req.getPassword()))
                .resumeText("")
                .build();
        userRepository.save(user);
        return AuthResponse.builder()
                .token(jwtService.generateToken(user.getEmail()))
                .name(user.getName())
                .email(user.getEmail())
                .message("Registration successful! Welcome to AI Job Tracker.")
                .build();
    }

    public AuthResponse login(LoginRequest req) {
        User user = userRepository.findByEmail(req.getEmail())
                .orElseThrow(() -> new RuntimeException("User not found"));
        if (!passwordEncoder.matches(req.getPassword(), user.getPassword())) {
            throw new RuntimeException("Invalid credentials");
        }
        return AuthResponse.builder()
                .token(jwtService.generateToken(user.getEmail()))
                .name(user.getName())
                .email(user.getEmail())
                .message("Login successful")
                .build();
    }

    public User getUserByEmail(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));
    }

    public void updateResume(String email, String resumeText) {
        User user = getUserByEmail(email);
        user.setResumeText(resumeText);
        userRepository.save(user);
    }
}
